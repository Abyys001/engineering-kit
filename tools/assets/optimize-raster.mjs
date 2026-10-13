// Raster → AVIF/WebP size ladder + thumbhash.
//   node optimize-raster.mjs <in> <outDir> <name> [--sizes 128,256,512] [--formats avif,webp] [--quality 70]
// Prints JSON: { files: [relative names], thumbhash: base64 }
import sharp from 'sharp';
import { rgbaToThumbHash } from 'thumbhash';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const [input, outDir, name, ...rest] = process.argv.slice(2);
if (!input || !outDir || !name) {
  console.error('usage: optimize-raster.mjs <in> <outDir> <name> [--sizes …] [--formats …] [--quality n]');
  process.exit(2);
}
const opt = (flag, fallback) => {
  const i = rest.indexOf(flag);
  return i === -1 ? fallback : rest[i + 1];
};
const sizes = opt('--sizes', '128,256,512').split(',').map(Number);
const formats = opt('--formats', 'avif,webp').split(',');
const quality = Number(opt('--quality', '70'));

await mkdir(outDir, { recursive: true });
const files = [];
for (const size of sizes) {
  for (const fmt of formats) {
    const file = `${name}-${size}.${fmt}`;
    await sharp(input)
      .resize(size, size, { fit: 'inside', withoutEnlargement: true })
      .toFormat(fmt, { quality, effort: fmt === 'avif' ? 6 : 5 })
      .toFile(join(outDir, file));
    files.push(file);
  }
}
// thumbhash needs ≤100px RGBA input.
const { data, info } = await sharp(input)
  .resize(100, 100, { fit: 'inside' })
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const thumbhash = Buffer.from(rgbaToThumbHash(info.width, info.height, data)).toString('base64');
console.log(JSON.stringify({ files, thumbhash }));
