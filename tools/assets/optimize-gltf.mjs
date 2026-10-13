// glTF/GLB → optimised GLB: dedup, prune, weld, resample, WebP textures, meshopt geometry.
//   node optimize-gltf.mjs <in.gltf|glb> <out.glb> [--texture 512] [--budget 300000] [--simplify 0.5]
// --simplify keeps that ratio of triangles (meshopt simplifier, 0.1% error cap) for dense meshes.
// Prints JSON { bytes, budget, ok }. KTX2 is not used: it needs the external `toktx` binary.
import { Logger, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, resample, simplify, textureCompress, meshopt, flatten, join } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import { stat } from 'node:fs/promises';

const [input, out, ...rest] = process.argv.slice(2);
if (!input || !out) {
  console.error('usage: optimize-gltf.mjs <in> <out.glb> [--texture 512] [--budget bytes]');
  process.exit(2);
}
const opt = (flag, fallback) => {
  const i = rest.indexOf(flag);
  return i === -1 ? fallback : Number(rest[i + 1]);
};
const texture = opt('--texture', 512);
const budget = opt('--budget', 300_000);
const ratio = opt('--simplify', 1);

await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
await MeshoptSimplifier.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(input);
// Keep stdout clean for the JSON result; transforms log at INFO.
doc.setLogger(new Logger(Logger.Verbosity.WARN));
await doc.transform(
  dedup(),
  flatten(),
  join(),
  weld(),
  ...(ratio < 1 ? [simplify({ simplifier: MeshoptSimplifier, ratio, error: 0.001 })] : []),
  resample(),
  prune(),
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [texture, texture], quality: 80 }),
  meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
);
await io.write(out, doc);
const { size } = await stat(out);
console.log(JSON.stringify({ bytes: size, budget, ok: size <= budget }));
