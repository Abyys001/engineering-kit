// Optimise SVGs with svgo.config.mjs; with --current-color, recolour single-colour files to currentColor.
//   node optimize-svg.mjs <in.svg> <out.svg> [--current-color] [--map "#000=--illustration-ink,#f56=--illustration-accent"]
// --map turns each listed fill/stroke colour into style="fill:var(--name, <colour>)": inline SVGs re-palette
// from CSS, while <img> use keeps the original colour (presentation attributes can't hold var()).
import { optimize } from 'svgo';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import config from './svgo.config.mjs';

const [input, out, ...flags] = process.argv.slice(2);
const flag = flags.includes('--current-color') ? '--current-color' : null;
const mapArg = flags.includes('--map') ? flags[flags.indexOf('--map') + 1] : null;
if (!input || !out) {
  console.error('usage: optimize-svg.mjs <in.svg> <out.svg> [--current-color]');
  process.exit(2);
}
let { data } = optimize(await readFile(input, 'utf8'), { ...config, path: input });
if (flag === '--current-color') {
  const colours = new Set(
    [...data.matchAll(/(?:fill|stroke)="(#[0-9a-fA-F]{3,8}|black|white)"/g)].map((m) => m[1].toLowerCase()),
  );
  colours.delete('none');
  // Only single-colour art is recoloured; multi-colour art keeps its palette.
  if (colours.size === 1) {
    const [c] = colours;
    data = data.replaceAll(new RegExp(`(fill|stroke)="${c}"`, 'gi'), '$1="currentColor"');
  }
}
if (mapArg) {
  for (const pair of mapArg.split(',')) {
    const [colour, variable] = pair.split('=');
    data = data.replace(
      new RegExp(`(fill|stroke)="${colour.replace('#', '#?')}"`, 'gi'),
      (_, prop) => `style="${prop}:var(${variable}, ${colour})"`,
    );
  }
}
await mkdir(dirname(out), { recursive: true });
await writeFile(out, data);
