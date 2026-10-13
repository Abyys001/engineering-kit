// Pack AO / roughness / metalness greyscale maps into one glTF-style ARM WebP (R=AO, G=rough, B=metal).
//   node pack-arm.mjs <out.webp> <size> <ao|-> <roughness> <metalness|->
// "-" means a constant: AO → white (no occlusion), metalness → black (dielectric).
import sharp from 'sharp';

const [out, sizeArg, ao, rough, metal] = process.argv.slice(2);
if (!out || !sizeArg || !rough) {
  console.error('usage: pack-arm.mjs <out.webp> <size> <ao|-> <roughness> <metalness|->');
  process.exit(2);
}
const size = Number(sizeArg);
const channel = async (file, constant) => {
  if (!file || file === '-') {
    return Buffer.alloc(size * size, constant);
  }
  return sharp(file).resize(size, size, { fit: 'fill' }).greyscale().extractChannel(0).raw().toBuffer();
};
const [r, g, b] = await Promise.all([channel(ao, 255), channel(rough, 128), channel(metal, 0)]);
await sharp(r, { raw: { width: size, height: size, channels: 1 } })
  .joinChannel([g, b], { raw: { width: size, height: size, channels: 1 } })
  .webp({ quality: 85, effort: 5 })
  .toFile(out);
