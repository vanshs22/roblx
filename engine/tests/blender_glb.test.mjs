// The Blender-exported GLBs and the street_blender set: every bl_* GLB is a valid glTF 2.0 binary with meshes, a POSITION bounds that matches sizes.json,
// every glb piece of the set has a file and a size, and the set builds.
import assert from 'node:assert'; import fs from 'node:fs'; import path from 'node:path';
import * as THREE from 'three'; import '../src/classic/dom-shim.js';
const dir = new URL('../props/glb/', import.meta.url).pathname, sizes = JSON.parse(fs.readFileSync(path.join(dir, 'sizes.json')));
const bl = fs.readdirSync(dir).filter(f => /^bl_.*\.glb$/.test(f)); assert.ok(bl.length >= 4, 'four Blender GLBs: ' + bl);
for (const f of bl) {
  const b = fs.readFileSync(path.join(dir, f)), name = f.replace('.glb', '');
  assert.equal(b.readUInt32LE(0), 0x46546c67, f + ' glTF magic'); assert.equal(b.readUInt32LE(4), 2, f + ' version 2'); assert.equal(b.readUInt32LE(8), b.length, f + ' length header');
  const jl = b.readUInt32LE(12); assert.equal(b.readUInt32LE(16), 0x4e4f534a, f + ' JSON chunk'); const j = JSON.parse(b.subarray(20, 20 + jl).toString());
  assert.ok(j.meshes?.length && j.accessors?.length && j.nodes?.length, f + ' has meshes, accessors, nodes');
  const pos = j.meshes.flatMap(m => m.primitives.map(p => j.accessors[p.attributes.POSITION])); assert.ok(pos.length && pos.every(a => a.min && a.max && a.count > 0), f + ' POSITION accessors have bounds');
  assert.ok(sizes[name], f + ' listed in sizes.json'); assert.ok(sizes[name].every(v => v > 0.1 && v < 40), f + ' size sane: ' + sizes[name]);
  const ext = [0, 1, 2].map(i => Math.max(...pos.map(a => a.max[i])) - Math.min(...pos.map(a => a.min[i]))), big = Math.max(...ext), want = Math.max(...sizes[name]);
  assert.ok(Math.abs(big - want) / want < 0.35, `${f} accessor extent ${big.toFixed(2)} agrees with sizes.json ${want} (node transforms allowed)`);
}
await import('../src/compile.js'); const { buildSet } = await import('../src/world.js'), def = JSON.parse(fs.readFileSync(new URL('../sets/street_blender.json', import.meta.url)));
const glbs = def.pieces.filter(p => p.kind === 'glb'); assert.ok(glbs.length >= 4, 'street_blender places glb pieces');
for (const p of glbs) { assert.ok(fs.existsSync(path.join(dir, p.file + '.glb')), `piece file ${p.file}.glb exists`); assert.ok(sizes[p.file], `${p.file} has a size`) }
assert.ok(glbs.some(p => bl.includes(p.file + '.glb')), 'at least one Blender (bl_*) piece is placed');
const set = buildSet(def, Object.fromEntries(['tex_grass', 'tex_asphalt', 'tex_concrete', 'tex_cobble', 'tex_wood', 'tex_brick'].map(k => [k, new THREE.Texture()])), {}); assert.ok(set.root.children.length > 10 && set.colliders.length, 'street_blender builds with colliders');
console.log('blender glb ok', bl.length, glbs.length);
