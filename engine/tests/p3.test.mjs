import assert from 'node:assert'; import fs from 'node:fs'; import * as THREE from 'three';
import { buildSet, MOODS } from '../src/world.js';
const fake = Object.fromEntries(['tex_grass', 'tex_asphalt', 'tex_concrete', 'tex_cobble', 'tex_wood', 'tex_brick'].map(k => [k, new THREE.Texture()]));
const load = n => JSON.parse(fs.readFileSync(new URL(`../sets/${n}.json`, import.meta.url)));
for (const n of ['park', 'street', 'bakery_in']) {
  const def = load(n), set = buildSet(def, fake); assert.ok(set.colliders.length > 5, n + ' colliders'); assert.ok(Object.keys(set.marks).length >= 4, n + ' marks'); assert.ok(set.lanes.length >= 2, n + ' lanes');
  for (const [m, v] of Object.entries(set.marks)) assert.ok(v.length === 3 && v.every(Number.isFinite), `${n}.${m}`);
  assert.ok(MOODS[def.mood], n + ' mood');
}
// landmarks are declared, never random: the bible's size wins over the set file
const park = load('park'); let s = buildSet(park, fake); near(s.landmarks.statue.height_m, 12.19, 1e-9); near(s.landmarks.statue.topY, 12.19 + 2.2, 1e-9);
s = buildSet(park, fake, { landmarks: { statue: { height_m: 6.1 } } }); near(s.landmarks.statue.height_m, 6.1, 1e-9);
s.root.updateMatrixWorld(true); near(s.landmarks.statue.crownSocket.getWorldPosition(new THREE.Vector3()).y, 6.1 + 2.2, 0.01);   // measured top of the head, not just declared
assert.throws(() => buildSet({ pieces: [{ kind: 'nope' }] }, fake)); for (const m of Object.values(MOODS)) assert.ok(m.sky.startsWith('sky_'));
function near(a, b, t) { assert.ok(Math.abs(a - b) <= t, `${a} vs ${b}`); }
console.log('p3 ok');
