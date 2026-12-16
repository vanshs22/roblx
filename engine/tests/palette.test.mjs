// Palette lock: one resolved palette per character, used by every skin part in every shot (hands = arm ends = skin), no capsule or
// sphere geometry in limbs or hands, and the face vocabulary has the v10 expressions.
import assert from 'node:assert'; import * as THREE from 'three';
import '../src/classic/dom-shim.js'; import { setThree } from '../src/classic/core.js'; setThree(THREE);
const { Classic, lockPalette } = await import('../src/classic/classic.js');
const { EXPRESSIONS, NEW_FACES, FACE_OF_V10 } = await import('../src/face.js');
const { FACE_PARAMS } = await import('../src/classic/comic.js');
const looks = [
  { name: 'pip', body: 'girl', top: { kind: 'hoodie', color: '#f2c230' }, pants: { color: '#2b3a67' }, hair: { style: 'bun', color: '#2a6f6a' } },
  { name: 'nana', body: 'woman', top: { kind: 'blouse', color: '#c9532f' }, pants: { color: '#4a3a5a' }, hair: { style: 'bun', color: '#cfcfd6' } },
  { name: 'shade', body: 'girl', skin: '#d8d0c4', skinKeep: true, top: { kind: 'hoodie', color: '#f2c230' }, hair: { style: 'bun' } },
  { name: 'rex', body: 'normal', skin: '#8a6248', skinKeep: true, top: { kind: 'tee', color: '#2f7de8' } },
];
for (const look of looks) {
  const shots = [0, 1, 2].map(() => Classic({ ...look }))   // three shots build the same character again
  const skins = shots.map((C) => { const cols = new Set(); C.root.traverse((m) => { if (m.isMesh) for (const mt of [].concat(m.material)) if (mt.userData?.palette === 'skin') cols.add(mt.color.getHexString()) }); return cols })
  for (const s of skins) assert.equal(s.size, 1, `${look.name}: one skin colour on hands and arms, got ${[...s]}`)
  assert.deepEqual([...skins[0]], [...skins[2]], `${look.name}: same skin in every shot`)
  const pal = shots[0].palette; assert.deepEqual(pal, shots[2].palette, 'palette identical in every shot'); assert.equal(lockPalette(look).skin === pal.skin || !look.skin, true); assert.equal('#' + [...skins[0]][0], pal.skin, `${look.name}: skin parts use the palette skin`)
  assert.ok(Object.isFrozen(pal) && ['skin', 'shirt', 'pants', 'shoe', 'hair'].every((k) => /^#[0-9a-f]{6}$/.test(pal[k])), 'palette complete')
  // limbs and hands: geometry types are boxes only
  for (const k of ['armL', 'armR', 'legL', 'legR', 'torso']) assert.ok(!/Capsule|Sphere|Cylinder/.test(shots[0].parts[k].geometry.type), `${look.name}.${k} is a block`)
  // bevel: the old soft limbs had a larger radius; recover the radius from the corner vertex inset (r * (1 - 1/sqrt3) per axis) and cap it
  for (const k of ['armL', 'armR', 'legL', 'legR']) { const g = shots[0].parts[k].geometry; g.computeBoundingBox(); const bb = g.boundingBox, pa = g.attributes.position; let best = 1e9
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i); if (x > 0 && y > 0 && z > 0) best = Math.min(best, Math.hypot(bb.max.x - x, bb.max.y - y, bb.max.z - z)) }
    const r = best / (Math.sqrt(3) * (1 - 1 / Math.sqrt(3))); assert.ok(g.parameters?.widthSegments >= 3, `${look.name}.${k} is bevelled, not a plain box`); assert.ok(r > 0.005 && r <= 0.075, `${look.name}.${k} bevel radius ${r.toFixed(3)} must be small and hard (<= 0.07)`) }
}
// hands are the skin material: find meshes sharing the skin material under each shoulder
const C = Classic({ ...looks[0] }); let skinMeshes = 0; C.root.traverse((m) => { if (m.isMesh && m.material?.userData?.palette === 'skin') skinMeshes++ }); assert.ok(skinMeshes >= 6, 'hands have palm, knuckles, thumb: ' + skinMeshes)
assert.ok(NEW_FACES.length >= 8, 'at least 8 new faces')
for (const n of NEW_FACES) { assert.ok(EXPRESSIONS.includes(n), n + ' is a director expression'); assert.ok(FACE_PARAMS[FACE_OF_V10[n]], n + ' has face params') }
const sig = (n) => JSON.stringify(FACE_PARAMS[FACE_OF_V10[n]]); const seen = new Set(NEW_FACES.map(sig)); assert.equal(seen.size, NEW_FACES.length, 'new faces all differ')
for (const n of ['laugh', 'shock', 'grin', 'worried', 'sad', 'angry']) assert.ok(EXPRESSIONS.includes(n), n)
console.log('palette ok', skinMeshes, NEW_FACES.length)
