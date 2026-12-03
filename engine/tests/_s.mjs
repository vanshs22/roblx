import * as THREE from 'three'; import { buildCharacter } from '../src/rig.js';
const H = +process.argv[2] || 13.8, c = buildCharacter({ id: 'me', height_m: 1.10, look: { top: { kind: 'tee', color: '#c41e2c' } } });
const crown = [0, 2.2 + 12.19 + 0.05, -14], s = H / 1.10; let best = null;
for (const side of ['R', 'L']) for (let xc = 2; xc <= 14; xc += 0.05) for (const zc of [-14, -13, -12, -11, -10]) {
  const st = { pos: [xc, 0, zc], rotY: 0, scale: s, joints: {}, ik: { ['hand' + side]: { target: crown, w: 1 } }, breath: 1 }; const miss = c.apply(st)['hand' + side];
  const legMin = xc - 1.5 * c.u * s; // inner edge of the leg nearest the statue
  const body = new THREE.Box3().setFromObject(c.root); const clear = (xc - 2.1 * c.u * s) > 4.2 || (xc + 2.1 * c.u * s) < -4.2;   // torso+arms clear of the plinth footprint
  if (!clear) continue; if (!best || miss < best.miss) best = { side, xc, zc, miss, u: c.u * s };
}
console.log(H, JSON.stringify(best));
