import assert from 'node:assert'; import * as THREE from 'three';
import { buildCharacter } from '../src/rig.js'; import { sampleCharacter } from '../src/timeline.js';
import { planWalk, armPose, armReach, bodyPose, grow, POSES } from '../src/anim.js';
const spec = { height_m: 1.75, look: { top: { kind: 'tee', color: '#c41e2c' }, hair: { style: 'swept', color: '#3a2620' } } };
const mk = () => ({ fps: 30, duration: 10, characters: { a: spec }, tracks: {}, walks: [], speech: [] });
const v3 = o => o.getWorldPosition(new THREE.Vector3()); const near = (a, b, tol, m = '') => assert.ok(Math.abs(a - b) <= tol, `${m} ${a} vs ${b}`);

// 1. walk 5 m: each planted foot stays where it landed (< 2 cm), the stance foot is on the ground, the body never sinks
{
  const tl = mk(), c = buildCharacter({ ...spec, id: 'a' }), w = planWalk({ id: 'a', from: [0, 0], to: [3, 4], t0: 0, u: c.u }); tl.walks.push(w);
  const runs = { L: [], R: [] }, last = { L: false, R: false }; let minY = 9, worstGround = 0;
  for (let n = 0; n <= Math.floor(w.t1 * 30); n++) {
    const st = sampleCharacter(tl, 'a', n / 30); c.apply(st); const feet = walkF(w, n / 30);
    for (const S of ['L', 'R']) { const planted = feet[S].planted, p = v3(c.sockets['foot' + S]); minY = Math.min(minY, p.y);
      if (planted) { if (!last[S]) runs[S].push([]); runs[S][runs[S].length - 1].push(p); } last[S] = planted; }
    const stanceLow = Math.min(...['L', 'R'].filter(S => feet[S].planted).map(S => v3(c.sockets['foot' + S]).y)); if (isFinite(stanceLow)) worstGround = Math.max(worstGround, Math.abs(stanceLow));
  }
  let worstSlide = 0, steps = 0; for (const S of ['L', 'R']) for (const r of runs[S]) { if (r.length < 3) continue; steps++; for (const p of r) worstSlide = Math.max(worstSlide, p.distanceTo(r[0])); }
  assert.ok(steps >= 4, 'few planted steps: ' + steps); assert.ok(worstSlide < 0.02, `foot slide ${(worstSlide * 100).toFixed(2)} cm`); assert.ok(minY > -0.02, 'foot below ground ' + minY); assert.ok(worstGround < 0.02, `stance foot off the ground by ${worstGround}`);
  const end = sampleCharacter(tl, 'a', w.t1); near(end.pos[0], 3, 1e-6); near(end.pos[2], 4, 1e-6);
  console.log(`walk ok: ${steps} planted steps, slide ${(worstSlide * 1000).toFixed(1)} mm, stance foot ${(worstGround * 1000).toFixed(1)} mm from ground`);
}
import { walkFrame } from '../src/anim.js'; function walkF(w, t) { return walkFrame(w, t).feet; }

// 2. reach: the rigid arm points at a world target; the hand is on it when the target is one arm-length from the shoulder (within 3 cm), and the prop goes with the hand
{
  const tl = mk(), c = buildCharacter({ ...spec, id: 'a' }); new THREE.Scene().add(c.root); c.apply({ pos: [0, 0, 0], rotY: 0, scale: 1, joints: {}, breath: 1 });
  const sh = v3(c.joints.shoulderL), dir = new THREE.Vector3(0.3, 0.1, 0.9).normalize(), tgt = sh.clone().addScaledVector(dir, 2 * c.u);   // exactly one arm away
  armReach(tl.tracks, 'a', 'L', tgt.toArray(), 0.5); const st = sampleCharacter(tl, 'a', 1.5), miss = c.apply(st).handL; assert.ok(miss < 0.03, 'reach miss ' + miss);
  const prop = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1)); c.sockets.handL.add(prop); c.apply(st); assert.ok(v3(prop).distanceTo(v3(c.sockets.handL)) < 1e-9);
  console.log('reach ok, miss mm', (miss * 1000).toFixed(2));
}
// 3. gestures are curves: anticipation goes the other way first, overshoots, settles; pose names are checked
{
  const tl = mk(); armPose(tl.tracks, 'a', 'L', 'up', 1);
  const z = tl.tracks['a.j.shoulderL'].map(x => x.v[2]); assert.ok(z[1] < z[0], 'anticipation'); assert.ok(z[2] > z[3], 'overshoot'); near(z[3], 3.0, 1e-9);
  const R = mk(); armPose(R.tracks, 'a', 'R', 'out', 1); near(R.tracks['a.j.shoulderR'].at(-1).v[2], -1.5, 1e-9);
  assert.throws(() => armPose(mk().tracks, 'a', 'L', 'nope', 0)); assert.throws(() => { const q = mk(); armPose(q.tracks, 'a', 'L', 'up', 2); armPose(q.tracks, 'a', 'L', 'down', 1); });
  assert.ok(Object.keys(POSES.arm).length >= 20 && Object.keys(POSES.body).length >= 12);
}
// 4. every body pose keeps the feet on the ground (sit is exempt: it needs a seat at hip height)
{
  const c = buildCharacter({ ...spec, id: 'a' }); new THREE.Scene().add(c.root);
  for (const n of Object.keys(POSES.body).filter(n => n !== 'sit')) { const tl = mk(); bodyPose(tl.tracks, 'a', n, 0); c.apply(sampleCharacter(tl, 'a', 2)); const b = c.bodyBox(); assert.ok(Math.abs(b.min.y) < 0.12 * c.height_m / 1.75 + 0.05, `${n}: lowest point ${b.min.y}`); }
}
// 5. growth to 12 m: feet stay planted every frame, ends at the stated height, no overshoot beyond 6 %
{
  const tl = mk(), c = buildCharacter({ ...spec, id: 'a' }), s = 12 / 1.75, tEnd = grow(tl.tracks, 'a', s, 0.5, 2.5); let maxTop = 0;
  for (let n = 0; n <= tEnd * 30 + 3; n++) { c.apply(sampleCharacter(tl, 'a', n / 30)); assert.ok(Math.abs(c.bodyBox().min.y) < 1e-6, 'feet left the ground'); maxTop = Math.max(maxTop, c.topOfHead()); }
  near(c.topOfHead() / 12, 1, 0.02); assert.ok(maxTop < 12 * 1.06, 'overshoot ' + maxTop); console.log('growth ok, top', c.topOfHead().toFixed(2), 'peak', maxTop.toFixed(2));
}
console.log('p2 ok');
