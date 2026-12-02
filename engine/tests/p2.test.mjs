import assert from 'node:assert'; import * as THREE from 'three';
import { buildCharacter } from '../src/rig.js'; import { sampleCharacter } from '../src/timeline.js';
import { planWalk, armPose, armReach, armRelease, bodyPose, grow, POSES } from '../src/anim.js';
const spec = { height_m: 1.75, palette: { skin: '#fc0', shirt: '#00f', pants: '#333' } };
const mk = () => ({ fps: 30, duration: 10, characters: { a: spec }, tracks: {}, walks: [], speech: [] });
const v3 = o => o.getWorldPosition(new THREE.Vector3());

// 1. walk 5 m: planted feet do not slide (< 2 cm per step), IK always reaches, character never sinks into the ground
{
  const tl = mk(), c = buildCharacter({ ...spec, id: 'a' }), w = planWalk({ id: 'a', from: [0, 0], to: [3, 4], t0: 0, u: c.u }); tl.walks.push(w);
  const runs = { L: [], R: [] }, last = { L: false, R: false }; let worstMiss = 0, minY = 9;
  for (let n = 0; n <= Math.floor(w.t1 * 30); n++) {
    const t = n / 30, st = sampleCharacter(tl, 'a', t), miss = c.apply(st);
    worstMiss = Math.max(worstMiss, miss.footL, miss.footR);
    for (const [S, key] of [['L', 'footL'], ['R', 'footR']]) {
      const planted = st.ik[key].target[1] === 0, p = v3(c.sockets[key]); minY = Math.min(minY, p.y);
      if (planted) { if (!last[S]) runs[S].push([]); runs[S][runs[S].length - 1].push(p); }
      last[S] = planted;
    }
  }
  let worstSlide = 0, steps = 0;
  for (const S of ['L', 'R']) for (const r of runs[S]) { if (r.length < 3) continue; steps++; for (const p of r) worstSlide = Math.max(worstSlide, p.distanceTo(r[0])); }
  assert.ok(steps >= 4, 'few planted steps: ' + steps);
  assert.ok(worstSlide < 0.02, `foot slide ${(worstSlide * 100).toFixed(2)} cm`); assert.ok(worstMiss < 0.01, `leg IK miss ${(worstMiss * 100).toFixed(2)} cm`);
  assert.ok(minY > -0.01, 'foot below ground ' + minY);
  const end = sampleCharacter(tl, 'a', w.t1); near(end.pos[0], 3, 1e-6); near(end.pos[2], 4, 1e-6);
  console.log(`walk ok: ${steps} planted steps, slide ${(worstSlide * 1000).toFixed(1)} mm, ik miss ${(worstMiss * 1000).toFixed(1)} mm`);
}
function near(a, b, tol) { assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`); }

// 2. grab: the hand reaches a world-space prop within 3 cm, the prop (parented to the socket) goes with it
{
  const tl = mk(), c = buildCharacter({ ...spec, id: 'a' }), prop = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1)); c.root.parent || new THREE.Scene().add(c.root);
  armReach(tl.tracks, 'a', 'L', [0.45, 1.25, 0.45], 0.5);
  const st = sampleCharacter(tl, 'a', 1.5), miss = c.apply({ ...st, pos: [0, 0, 0] }); assert.ok(miss.handL < 0.03, 'grab miss ' + miss.handL);
  c.sockets.handL.add(prop); c.apply({ ...st, pos: [0, 0, 0] });
  assert.ok(v3(prop).distanceTo(v3(c.sockets.handL)) < 1e-9);
  console.log('grab ok, miss mm', (miss.handL * 1000).toFixed(2));
}
// 3. gestures are curves: anticipation goes the other way first, overshoots, settles; pose names are checked
{
  const tl = mk(); armPose(tl.tracks, 'a', 'L', 'up', 1);
  const k = tl.tracks['a.j.shoulderL'], z = k.map(x => x.v[2]); assert.ok(z[1] < z[0], 'anticipation'); assert.ok(z[2] > z[3], 'overshoot'); near(z[3], 3.0, 1e-9);
  const R = mk(); armPose(R.tracks, 'a', 'R', 'out', 1); near(R.tracks['a.j.shoulderR'].at(-1).v[2], -1.5, 1e-9);
  assert.throws(() => armPose(mk().tracks, 'a', 'L', 'nope', 0)); assert.throws(() => { const q = mk(); armPose(q.tracks, 'a', 'L', 'up', 2); armPose(q.tracks, 'a', 'L', 'down', 1); });
  assert.ok(Object.keys(POSES.arm).length >= 20 && Object.keys(POSES.body).length >= 12);
}
// 4. every IK pose is reachable (hand within 2 cm) and body poses keep the feet on the ground
{
  const c = buildCharacter({ ...spec, id: 'a' }); new THREE.Scene().add(c.root);
  for (const [n, p] of Object.entries(POSES.arm)) if (p.ik) for (const side of ['L', 'R']) {
    const tl = mk(); armPose(tl.tracks, 'a', side, n, 0); const miss = c.apply(sampleCharacter(tl, 'a', 2))['hand' + side]; assert.ok(miss < 0.02, `${n} ${side} miss ${miss}`);
  }
  for (const n of Object.keys(POSES.body)) { const tl = mk(); bodyPose(tl.tracks, 'a', n, 0); c.apply(sampleCharacter(tl, 'a', 2)); const b = c.bodyBox(); assert.ok(Math.abs(b.min.y) < 0.06, `${n}: body bottom at ${b.min.y}`); }
}
// 5. growth to 12 m: feet stay planted every frame, ends at the stated height, no overshoot beyond 5 %
{
  const tl = mk(), c = buildCharacter({ ...spec, id: 'a' }), s = 12 / 1.75; const tEnd = grow(tl.tracks, 'a', s, 0.5, 2);
  let maxTop = 0; for (let n = 0; n <= tEnd * 30 + 3; n++) { const st = sampleCharacter(tl, 'a', n / 30); c.apply(st); assert.ok(Math.abs(c.bodyBox().min.y) < 1e-6, 'feet left the ground'); maxTop = Math.max(maxTop, c.topOfHead()); }
  near(c.topOfHead() / 12, 1, 0.02); assert.ok(maxTop < 12 * 1.06, 'overshoot ' + maxTop);
  console.log('growth ok, top', c.topOfHead().toFixed(2), 'peak', maxTop.toFixed(2));
}
console.log('p2 ok');
