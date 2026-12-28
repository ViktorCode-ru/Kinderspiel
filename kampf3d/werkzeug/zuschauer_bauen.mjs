// Zuschauer-Modelle (Phase 8b) bauen: vereinfachte Figur in Ruhe-Pose, dazu zwei Jubel-Posen als Morph-Ziele.
// Aufruf über tests/kampf3d/zuschauer.py (liefert /tmp/zuschauer/<tier>.json + Textur), danach meshopt-Packen.
import fs from 'node:fs';
const NM = '/home/claude/.npm-global/lib/node_modules/@gltf-transform/cli/node_modules/';
const { Document, NodeIO } = await import(NM + '@gltf-transform/core/dist/index.js');
const { EXTTextureWebP } = await import(NM + '@gltf-transform/extensions/dist/index.js');
const { MeshoptSimplifier } = await import(NM + 'meshoptimizer/index.js');
const [, , ein, aus, zielDreiecke = '8000'] = process.argv;
const d = JSON.parse(fs.readFileSync(ein, 'utf8')), N = d.N;
const f32 = b => new Float32Array(Buffer.from(b, 'base64').buffer.slice(0));
const u32 = b => new Uint32Array(Buffer.from(b, 'base64').buffer.slice(0));
const posen = d.posen.map(f32), uv = f32(d.uv), idx = u32(d.index);
await MeshoptSimplifier.ready;
const ziel = Math.min(idx.length, +zielDreiecke * 3);
const [neu, fehler] = MeshoptSimplifier.simplify(idx, posen[0], 3, ziel, 0.02, ['LockBorder']);
const alt = new Map(), liste = []; for (const i of neu) if (!alt.has(i)) { alt.set(i, liste.length); liste.push(i); }
const M = liste.length, ix = new Uint32Array(neu.length); for (let i = 0; i < neu.length; i++) ix[i] = alt.get(neu[i]);
const nimm = (a, n) => { const o = new Float32Array(M * n); liste.forEach((v, j) => { for (let c = 0; c < n; c++) o[j * n + c] = a[v * n + c]; }); return o; };
const P0 = nimm(posen[0], 3), UV = nimm(uv, 2), ziele = posen.slice(1).map(p => { const q = nimm(p, 3); for (let i = 0; i < q.length; i++) q[i] -= P0[i]; return q; });
const doc = new Document(), buf = doc.createBuffer(); doc.createExtension(EXTTextureWebP).setRequired(true);
const acc = (a, t) => doc.createAccessor().setArray(a).setType(t).setBuffer(buf);
const tex = doc.createTexture('haut').setImage(fs.readFileSync(d.textur)).setMimeType('image/webp');
const mat = doc.createMaterial('zuschauer').setBaseColorTexture(tex).setRoughnessFactor(0.8).setMetallicFactor(0);
const prim = doc.createPrimitive().setAttribute('POSITION', acc(P0, 'VEC3')).setAttribute('TEXCOORD_0', acc(UV, 'VEC2')).setIndices(acc(ix, 'SCALAR')).setMaterial(mat);
for (const z of ziele) prim.addTarget(doc.createPrimitiveTarget().setAttribute('POSITION', acc(z, 'VEC3')));
const mesh = doc.createMesh('zuschauer').addPrimitive(prim).setWeights(ziele.map(() => 0));
doc.createScene().addChild(doc.createNode('zuschauer').setMesh(mesh));
await new NodeIO().registerExtensions([EXTTextureWebP]).write(aus, doc);
console.log(JSON.stringify({ dreiecke: ix.length / 3, punkte: M, fehler: +fehler.toFixed(4) }));
