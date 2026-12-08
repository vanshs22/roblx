// Sub-frame accumulation maths (src/subframe.js): deterministic samples, centred shutter clamped at cuts, lens disc, weights, focus-plane shear.
import assert from 'node:assert/strict';
import { halton, subTime, shutterFor, disc, jitter, weights, shear, SHUTTER } from '../src/subframe.js';
const near = (a, b, e = 1e-12) => assert.ok(Math.abs(a - b) < e, `${a} != ${b}`);
near(halton(1, 2), 0.5); near(halton(2, 2), 0.25); near(halton(3, 2), 0.75); near(halton(1, 3), 1 / 3); near(halton(4, 3), 4 / 9);
const fps = 30, t = 40 / fps;
for (const n of [2, 4, 8]) {
  const ts = Array.from({ length: n }, (_, k) => subTime(t, k, n, fps));
  near(ts.reduce((a, b) => a + b, 0) / n, t, 1e-12);                               // centred on the frame
  near(ts.at(-1) - ts[0], SHUTTER / fps * (n - 1) / n, 1e-12);                     // 180-degree shutter span
  ts.forEach((v, k) => near(v - t, t - ts[n - 1 - k], 1e-12));                     // symmetric
  near(weights(n).reduce((a, b) => a + b, 0), 1, 1e-12);
}
assert.equal(subTime(t, 0, 4, fps, t), t);   // clamped at a cut: never samples the previous shot
assert.equal(subTime(t, 3, 4, fps, -Infinity, t), t);
const d = Array.from({ length: 16 }, (_, k) => disc(k, 0.01));
assert.ok(d.every(([x, y]) => Math.hypot(x, y) <= 0.01 + 1e-15));
assert.ok(Math.abs(d.reduce((a, p) => a + p[0], 0) / 16) < 0.002 && Math.abs(d.reduce((a, p) => a + p[1], 0) / 16) < 0.002);
assert.deepEqual(disc(5, 0), [0, 0]);
const j = Array.from({ length: 8 }, (_, k) => jitter(k)); assert.ok(j.every(p => p.every(v => v >= -0.5 && v < 0.5)));
assert.deepEqual(j, Array.from({ length: 8 }, (_, k) => jitter(k)));   // pure: same samples every call
assert.notDeepEqual(j[0], j[1]);
// shear keeps a point on the focus plane fixed in NDC when the eye moves by (lx, ly)
const e = [1.5, 0, 0, 0, 0, 2.5, 0, 0, 0, 0, -1.001, -1, 0, 0, -0.2, 0], F = 5, lx = 0.01, ly = -0.02, s = shear(e.slice(), lx, ly, F, 0, 0, 720, 1280);
const ndc = (m, x, y, z) => [(m[0] * x + m[4] * y + m[8] * z + m[12]) / -z, (m[1] * x + m[5] * y + m[9] * z + m[13]) / -z];
const p0 = ndc(e, 0.3, 0.2, -F), p1 = ndc(s, 0.3 - lx, 0.2 - ly, -F); near(p0[0], p1[0], 1e-12); near(p0[1], p1[1], 1e-12);
const far = ndc(s, 0.3 - lx, 0.2 - ly, -50); assert.ok(Math.abs(far[0] - ndc(e, 0.3, 0.2, -50)[0]) > 1e-4);   // off the focus plane it blurs
const jx = shear(e.slice(), 0, 0, F, 0.5, 0, 720, 1280); near(ndc(jx, 0, 0, -F)[0] * 360, -0.5, 1e-9);   // half-pixel shift
// adaptive shutter: full 180 degrees when still, narrower as motion grows, never outside 0.2..0.5; more sub-frames keep it wider
const pxs = [0, 1, 10, 24, 30, 60, 120, 240, 1000, 1e6], sh = pxs.map(px => shutterFor(px, 8));
assert.equal(sh[0], SHUTTER); assert.ok(sh.every(v => v >= 0.2 && v <= 0.5));
sh.slice(1).forEach((v, i) => assert.ok(v <= sh[i], `shutterFor not monotone at ${pxs[i + 1]}`));
assert.ok(shutterFor(60, 8) < SHUTTER && shutterFor(60, 8) > 0.2); assert.equal(shutterFor(1e6, 8), 0.2); assert.ok(shutterFor(120, 16) > shutterFor(120, 8));
// jittered sub-frames (u in [0, 1)) stay in their own stratum and inside [lo, hi]; same inputs give the same time
for (const s of [0.2, 0.35, 0.5]) for (let k = 0; k < 8; k++) for (const u of [0, 0.3, halton(40 * 8 + k + 1, 17), 0.999]) {
  const ts = subTime(t, k, 8, fps, -Infinity, Infinity, s, u), w = s / fps / 8, a = t - s / fps / 2 + k * w;
  assert.ok(ts >= a - 1e-12 && ts < a + w + 1e-12, `sub-frame ${k} left its stratum`);
  const c = subTime(t, k, 8, fps, t - 0.001, t + 0.002, s, u); assert.ok(c >= t - 0.001 && c <= t + 0.002);
  assert.equal(subTime(t, k, 8, fps, -Infinity, Infinity, s, u), ts);
}
assert.equal(subTime(t, 2, 4, fps, -Infinity, Infinity, SHUTTER, 0.5), subTime(t, 2, 4, fps));   // defaults are the old centred samples
console.log('subframe ok');
