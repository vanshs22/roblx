// impact act: dust poof + speedlines + 5-frame shake + a persistent crack decal on the nearest surface or the ground.
import assert from 'node:assert/strict'; import { shakeAt } from '../src/timeline.js'; import { compileWith, refuses, fixture, frames, rgb, mean } from './_fx.mjs';
const base = compileWith([]), tl = compileWith([{ act: 'impact', at: { who: 'juno', part: 'head' }, at_t: 'w:seven', power: 1.5 }]);
const poof = tl.effects.find(e => e.kind === 'poof' && !base.effects.some(b => b.t0 === e.t0 && b.kind === 'poof')), d = tl.decals?.[0];
assert.ok(poof, 'impact must add a dust poof'); assert.ok(poof.at[1] > 0.5, 'dust at the head, not the feet: y ' + poof.at[1]);
const sh = tl.shakes.filter(s => !base.shakes.some(b => b.t0 === s.t0)); assert.equal(sh.length, 1); const nf = Math.round((sh[0].t1 - sh[0].t0) * tl.fps); assert.ok(nf >= 4 && nf <= 6, 'shake lasts 4-6 frames: ' + nf);
assert.ok(tl.hud.some(h => h.kind === 'speedlines' && Math.abs(h.t0 - poof.t0) < 1e-9), 'speedlines on the hit');
assert.ok(d && Math.abs(d.t0 - poof.t0) < 1e-9 && Math.hypot(d.at[0] - poof.at[0], d.at[2] - poof.at[2]) < 1, 'a decal near the hit: ' + JSON.stringify(d));
const t = sh[0].t0; assert.ok(Math.hypot(...shakeAt(tl, t + 0.05)) > Math.hypot(...shakeAt(base, t + 0.05)), 'camera shakes during the hit');
assert.match(refuses([{ act: 'impact', at: [0, 1, 0], at_t: 'w:seven', force: 2 }], /unknown field "force"/), /unknown field/);
assert.match(refuses([{ act: 'impact', at: { who: 'juno', part: 'foot' }, at_t: 'w:seven' }], /part must be/), /part must be/);
assert.equal(base.decals, undefined, 'a story without the act gets no decals key');
// render: the same frame without and with a decal in front of the adult's feet (placed at t0 = 0.5, seen 1 s later: it persists)
const f = fixture(); f.decals = [{ t0: 0.5, at: [-1.4, 0.02, 0.9], n: [0, 1, 0], size: 1.4, seed: 3 }];
const [pre] = (await frames(fixture(), [45])).map(rgb), [post] = (await frames(f, [45])).map(rgb), dl = pre.filter((v, i) => i % 3 === 1 && v - post[i] > 25).length;
assert.ok(dl > 40, `the crack decal must darken a patch of ground after the hit: ${dl} pixels darker`);
console.log(`impact ok: shake ${nf} frames, decal darkens ${dl} pixels`);
