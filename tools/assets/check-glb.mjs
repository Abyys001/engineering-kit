// Validate committed GLBs: Khronos validator errors (severity 0) + a full decode through the
// meshopt decoder, since the validator can't look inside EXT_meshopt_compression buffers.
//   node check-glb.mjs <file.glb>…   (exit 1 on any failure)
import validator from 'gltf-validator';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import { readFile } from 'node:fs/promises';

await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
let failed = 0;
for (const file of process.argv.slice(2)) {
  const bytes = new Uint8Array(await readFile(file));
  const report = await validator.validateBytes(bytes, { maxIssues: 50 });
  const errors = report.issues.messages.filter((m) => m.severity === 0);
  let decodeError = null;
  try {
    const doc = await io.readBinary(bytes);
    if (!doc.getRoot().listMeshes().length) decodeError = 'no meshes';
  } catch (err) {
    decodeError = err.message;
  }
  if (errors.length || decodeError) {
    failed++;
    console.error(`FAIL ${file}: ${errors.map((e) => e.code).join(', ')} ${decodeError ?? ''}`);
  }
}
console.log(`check-glb: ${process.argv.length - 2} files, ${failed} failure(s)`);
process.exit(failed ? 1 : 0);
