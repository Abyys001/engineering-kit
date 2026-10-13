#!/usr/bin/env node
// Seeded, offline decorative SVG generator. Same seed + palette → byte-identical SVG, so each
// product gets its own reproducible backgrounds.
//
//   node generate.mjs <kind> [--seed 7] [--width 1600] [--height 900] [--out file.svg]
//                            [--palette "#0f172a,#2563eb,#93c5fd"]
//                            [--tokens path/to/tokens.json --group palette.blue]
//
// kinds: mesh-gradient | grain | topographic | isometric-grid | blobs | all (writes <kind>-<seed>.svg)
// Default palette: the `palette.blue` group of tokens/xfam-tokens.json. Re-palette per product.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const kind = args[0];
const opt = (flag, fallback) => {
  const i = args.indexOf(flag);
  return i === -1 ? fallback : args[i + 1];
};
const seed = Number(opt('--seed', '1'));
const W = Number(opt('--width', '1600'));
const H = Number(opt('--height', '900'));

// mulberry32: tiny deterministic PRNG.
function rng(s) {
  let a = s >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r2 = (n) => Math.round(n * 100) / 100;

function palette() {
  const explicit = opt('--palette', null);
  if (explicit) return explicit.split(',').map((c) => c.trim());
  const tokens = JSON.parse(readFileSync(resolve(opt('--tokens', join(here, '../../../tokens/xfam-tokens.json'))), 'utf8'));
  let node = tokens;
  for (const key of opt('--group', 'palette.blue').split('.')) node = node?.[key];
  if (!node) throw new Error('token group not found');
  const out = Object.entries(node)
    .filter(([, v]) => typeof v?.$value === 'string' && v.$value.startsWith('#'))
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([, v]) => v.$value);
  if (out.length < 2) throw new Error('token group needs at least 2 hex colours');
  return out;
}

const svg = (body, defs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">` +
  (defs ? `<defs>${defs}</defs>` : '') + body + '</svg>\n';

function meshGradient(rand, colours) {
  const blobs = Array.from({ length: 5 }, (_, i) => {
    const c = colours[Math.floor(rand() * colours.length)];
    const rx = r2(W * (0.25 + rand() * 0.35));
    const ry = r2(H * (0.3 + rand() * 0.4));
    return `<ellipse cx="${r2(rand() * W)}" cy="${r2(rand() * H)}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${r2(0.55 + rand() * 0.4)}" data-i="${i}"/>`;
  }).join('');
  const blur = r2(Math.min(W, H) * 0.12);
  return svg(
    `<rect width="${W}" height="${H}" fill="${colours[0]}"/><g filter="url(#b)">${blobs}</g>`,
    `<filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${blur}"/></filter>`,
  );
}

function grain(rand) {
  // feTurbulence is deterministic for a given seed attribute; tile it as an overlay with mix-blend-mode.
  return svg(
    `<rect width="${W}" height="${H}" filter="url(#n)" opacity="0.18"/>`,
    `<filter id="n"><feTurbulence type="fractalNoise" baseFrequency="${r2(0.6 + rand() * 0.3)}" numOctaves="3" seed="${seed}" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>`,
  );
}

function valueNoise(rand, cols, rows) {
  const lattice = Array.from({ length: 9 }, () => Array.from({ length: 9 }, rand));
  const smooth = (t) => t * t * (3 - 2 * t);
  const sample = (x, y) => {
    const gx = (x / cols) * 7, gy = (y / rows) * 7;
    const x0 = Math.floor(gx), y0 = Math.floor(gy);
    const tx = smooth(gx - x0), ty = smooth(gy - y0);
    const a = lattice[y0][x0], b = lattice[y0][x0 + 1], c = lattice[y0 + 1][x0], d = lattice[y0 + 1][x0 + 1];
    return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
  };
  return Array.from({ length: rows + 1 }, (_, y) => Array.from({ length: cols + 1 }, (_, x) => sample(x, y)));
}

function topographic(rand, colours) {
  const cols = 64, rows = Math.round((64 * H) / W);
  const field = valueNoise(rand, cols, rows);
  const sx = W / cols, sy = H / rows;
  const levels = 12;
  const paths = [];
  for (let l = 1; l < levels; l++) {
    const iso = l / levels;
    let d = '';
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        // Marching squares: emit the segment crossing this cell at the iso level.
        const v = [field[y][x], field[y][x + 1], field[y + 1][x + 1], field[y + 1][x]];
        const corners = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]];
        const pts = [];
        for (let e = 0; e < 4; e++) {
          const a = v[e], b = v[(e + 1) % 4];
          if ((a < iso) !== (b < iso)) {
            const t = (iso - a) / (b - a);
            const [ax, ay] = corners[e], [bx, by] = corners[(e + 1) % 4];
            pts.push([r2((ax + (bx - ax) * t) * sx), r2((ay + (by - ay) * t) * sy)]);
          }
        }
        for (let i = 0; i + 1 < pts.length; i += 2) d += `M${pts[i][0]} ${pts[i][1]}L${pts[i + 1][0]} ${pts[i + 1][1]}`;
      }
    }
    if (d) paths.push(`<path d="${d}" stroke="${colours[l % colours.length]}" opacity="${r2(0.35 + (l / levels) * 0.5)}"/>`);
  }
  return svg(`<g fill="none" stroke-width="1.25" stroke-linecap="round">${paths.join('')}</g>`);
}

function isometricGrid(rand, colours) {
  const step = 24 + Math.floor(rand() * 4) * 8;
  const dx = r2(step * Math.sqrt(3));
  const c = colours[Math.floor(colours.length / 2)];
  return svg(
    `<rect width="${W}" height="${H}" fill="url(#iso)"/>`,
    `<pattern id="iso" width="${dx}" height="${step}" patternUnits="userSpaceOnUse">` +
      `<path d="M0 0L${dx} ${step}M${dx} 0L0 ${step}M0 ${step / 2}H${dx}" stroke="${c}" stroke-width="1" opacity="0.35" fill="none"/></pattern>`,
  );
}

function blobs(rand, colours) {
  const shapes = Array.from({ length: 4 }, () => {
    const cx = rand() * W, cy = rand() * H, base = Math.min(W, H) * (0.12 + rand() * 0.18);
    const n = 7;
    const pts = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2, rad = base * (0.7 + rand() * 0.5);
      return [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad];
    });
    // Closed Catmull-Rom → cubic Bézier for a smooth organic outline.
    let d = `M${r2(pts[0][0])} ${r2(pts[0][1])}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += `C${r2(p1[0] + (p2[0] - p0[0]) / 6)} ${r2(p1[1] + (p2[1] - p0[1]) / 6)} ${r2(p2[0] - (p3[0] - p1[0]) / 6)} ${r2(p2[1] - (p3[1] - p1[1]) / 6)} ${r2(p2[0])} ${r2(p2[1])}`;
    }
    return `<path d="${d}Z" fill="${colours[Math.floor(rand() * colours.length)]}" opacity="${r2(0.5 + rand() * 0.4)}"/>`;
  });
  return svg(shapes.join(''));
}

const KINDS = { 'mesh-gradient': meshGradient, grain, topographic, 'isometric-grid': isometricGrid, blobs };

if (!KINDS[kind] && kind !== 'all') {
  console.error(`usage: generate.mjs <${Object.keys(KINDS).join('|')}|all> [--seed n] [--palette …] [--out file]`);
  process.exit(2);
}
const colours = palette();
const run = (k) => KINDS[k](rng(seed * 7919 + k.length), colours);
if (kind === 'all') {
  const dir = resolve(opt('--out', '.'));
  mkdirSync(dir, { recursive: true });
  for (const k of Object.keys(KINDS)) writeFileSync(join(dir, `${k}-${seed}.svg`), run(k));
} else {
  const out = opt('--out', null);
  if (out) writeFileSync(out, run(kind));
  else process.stdout.write(run(kind));
}
