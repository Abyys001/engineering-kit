// Radiance .hdr (RGBE) → tone-mapped AVIF preview. sharp can't decode HDR, so decode here.
//   node hdr-preview.mjs <in.hdr> <out.avif> [width=512]
import sharp from 'sharp';
import { readFile } from 'node:fs/promises';

const [input, out, widthArg = '512'] = process.argv.slice(2);
if (!input || !out) {
  console.error('usage: hdr-preview.mjs <in.hdr> <out.avif> [width]');
  process.exit(2);
}
const buf = await readFile(input);
let pos = 0;
const line = () => {
  const end = buf.indexOf(0x0a, pos);
  const s = buf.toString('latin1', pos, end);
  pos = end + 1;
  return s;
};
if (!line().startsWith('#?')) throw new Error('not a Radiance HDR file');
while (line() !== '');
const m = /-Y (\d+) \+X (\d+)/.exec(line());
if (!m) throw new Error('unsupported HDR orientation');
const height = Number(m[1]);
const width = Number(m[2]);

const rgbe = new Uint8Array(width * height * 4);
for (let y = 0; y < height; y++) {
  const row = rgbe.subarray(y * width * 4, (y + 1) * width * 4);
  if (buf[pos] === 2 && buf[pos + 1] === 2 && width >= 8 && width < 32768) {
    pos += 4; // new-style RLE: each of the 4 channels stored separately
    for (let c = 0; c < 4; c++) {
      for (let x = 0; x < width; ) {
        let count = buf[pos++];
        if (count > 128) {
          count -= 128;
          const v = buf[pos++];
          while (count--) row[(x++) * 4 + c] = v;
        } else {
          while (count--) row[(x++) * 4 + c] = buf[pos++];
        }
      }
    }
  } else {
    row.set(buf.subarray(pos, pos + width * 4));
    pos += width * 4;
  }
}

// ACES filmic approximation (Narkowicz) + sRGB gamma, exposure normalised to the median luminance.
const lum = new Float32Array(width * height);
const rgb = new Float32Array(width * height * 3);
for (let i = 0; i < width * height; i++) {
  const e = rgbe[i * 4 + 3];
  const f = e ? Math.pow(2, e - 136) : 0;
  const r = rgbe[i * 4] * f, g = rgbe[i * 4 + 1] * f, b = rgbe[i * 4 + 2] * f;
  rgb.set([r, g, b], i * 3);
  lum[i] = 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const median = Float32Array.from(lum).sort()[lum.length >> 1] || 1;
const exposure = 0.18 / median;
const aces = (x) => Math.min(1, Math.max(0, (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)));
const srgb = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);
const out8 = Buffer.alloc(width * height * 3);
for (let i = 0; i < rgb.length; i++) out8[i] = Math.round(srgb(aces(rgb[i] * exposure)) * 255);

await sharp(out8, { raw: { width, height, channels: 3 } })
  .resize(Number(widthArg))
  .avif({ quality: 60, effort: 6 })
  .toFile(out);
