import assert from 'node:assert'; import { buildCharacter } from '../src/rig.js';
const c = buildCharacter({ id: 'a', height_m: 1.75, palette: { skin: '#fc0', shirt: '#00f', pants: '#333' } });
const rest = { pos: [0, 0, 0], rotY: 0, scale: 1, joints: {}, face: {}, breath: 1 };
// hand reaches any point inside the arm's range within 3 cm; also with a rotated, scaled character
let worst = 0, tested = 0;
for (const [pos, rotY, scale] of [[[0, 0, 0], 0, 1], [[2, 0, -1], 1.1, 1], [[0, 0, 0], 0.4, 2.5]]) {
  const u = c.u * scale;
  for (const t of [[0.3, 1.3, 0.5], [-0.3, 1.0, 0.6], [0.6, 1.9, 0.2], [0, 1.0, 0.9], [-0.7, 1.4, 0.0], [0.2, 0.9, -0.3]]) for (const n of ['handL', 'handR']) {
    const st = { ...rest, pos, rotY, scale }; c.apply(st);
    const tgt = [pos[0] + t[0] * scale, t[1] * scale, pos[2] + t[2] * scale];   // some targets are out of reach for the opposite arm: measure only reachable
    const shoulder = c.joints[n === 'handL' ? 'shoulderL' : 'shoulderR'].getWorldPosition(new c.root.position.constructor());
    const dist = Math.hypot(tgt[0] - shoulder.x, tgt[1] - shoulder.y, tgt[2] - shoulder.z);
    const miss = c.apply({ ...st, ik: { [n]: { target: tgt } } })[n];
    if (dist < 1.95 * u) { tested++; worst = Math.max(worst, miss); } else assert.ok(miss > 0, 'unreachable target must report a miss');
  }
}
assert.ok(tested >= 12, 'only ' + tested + ' reachable cases');
assert.ok(worst < 0.01, 'IK miss ' + worst);
// prop in the hand follows the socket exactly (parented, never floats)
import * as THREE from 'three'; const prop = new THREE.Object3D(); c.sockets.handR.add(prop);
c.apply({ ...rest, ik: { handR: { target: [-0.4, 1.2, 0.5] } } });
assert.ok(prop.getWorldPosition(new THREE.Vector3()).distanceTo(c.sockets.handR.getWorldPosition(new THREE.Vector3())) < 1e-9);
{ // elbow points down/back, not through the body: reach forward -> elbow below the hand line and not behind the shoulder
  c.apply({ ...rest, ik: { handL: { target: [0.49, 1.31, 0.6] } } });
  const e = c.joints.elbowL.getWorldPosition(new THREE.Vector3()); assert.ok(e.y < 1.31 + 1e-6 && e.z > 0, 'elbow placement ' + [e.x, e.y, e.z]);
}
console.log('ik ok, cases', tested, ', worst miss mm:', (worst * 1000).toFixed(2));
