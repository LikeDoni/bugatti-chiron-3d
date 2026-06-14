// Liest nur den JSON-Chunk einer .glb-Datei (ohne die großen Buffer)
// und gibt Material- und Mesh-Namen aus.
import { openSync, readSync, closeSync } from 'node:fs';

const path = process.argv[2] || './public/uploads_files_5377535_chiron.glb';
const fd = openSync(path, 'r');

// GLB-Header (12 Byte) + Chunk-Header (8 Byte)
const head = Buffer.alloc(20);
readSync(fd, head, 0, 20, 0);

const magic = head.toString('ascii', 0, 4);
if (magic !== 'glTF') { console.error('Keine gültige GLB-Datei:', magic); process.exit(1); }

const jsonLen = head.readUInt32LE(12);
const jsonBuf = Buffer.alloc(jsonLen);
readSync(fd, jsonBuf, 0, jsonLen, 20);
closeSync(fd);

const gltf = JSON.parse(jsonBuf.toString('utf8'));

console.log('\n=== MATERIALS ===');
(gltf.materials || []).forEach((m, i) => {
  const c = m.pbrMetallicRoughness?.baseColorFactor;
  const col = c ? `[${c.map((v) => v.toFixed(2)).join(', ')}]` : '—';
  console.log(`#${i}  ${m.name ?? '(ohne Namen)'}   baseColor=${col}`);
});

console.log('\n=== MESHES ===');
(gltf.meshes || []).forEach((m, i) => console.log(`#${i}  ${m.name ?? '(ohne Namen)'}`));

console.log(`\nAnzahl: ${(gltf.materials || []).length} Materialien, ${(gltf.meshes || []).length} Meshes`);
