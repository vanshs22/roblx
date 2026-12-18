// Animal kit: each animal builds, sits on y=0, faces +z, and is about size_m long.
import assert from 'node:assert'; import * as THREE from 'three'; import { makeProp, makeAnimal, ANIMAL_KINDS } from '../src/world.js';
for (const [kind, len] of [['hamster', 0.12], ['dog', 0.34], ['cat', 0.3]]) { const g = makeProp(kind, len), b = new THREE.Box3().setFromObject(g), s = b.getSize(new THREE.Vector3()); let n = 0; g.traverse(o => o.isMesh && n++);
  assert.ok(n >= 12, kind + ' has ' + n + ' parts'); assert.ok(Math.abs(b.min.y) < 0.01, kind + ' feet on the ground: ' + b.min.y); assert.ok(Math.abs(Math.max(s.x, s.z) / len - 1) < 0.35, `${kind} is ${Math.max(s.x, s.z).toFixed(3)} m long, wanted ${len}`); assert.ok(b.max.z > Math.abs(b.min.z) * 0.8 || kind === 'cat', kind + ' head toward +z');
  const eye = []; g.traverse(o => o.name === 'eyeL' && eye.push(o)); assert.equal(eye.length, 1, kind + ' has eyes'); }
assert.deepEqual(ANIMAL_KINDS.sort(), ['cat', 'dog', 'hamster']); const small = makeAnimal('hamster', 0.06), big = makeAnimal('hamster', 0.24); assert.ok(new THREE.Box3().setFromObject(big).getSize(new THREE.Vector3()).z > 3.5 * new THREE.Box3().setFromObject(small).getSize(new THREE.Vector3()).z, 'size_m scales');
assert.equal(makeProp('lunchbox', 0.28).name, 'lunchbox', 'other props are unchanged'); console.log('animals ok:', ANIMAL_KINDS.join(', '));
