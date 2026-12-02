import assert from 'node:assert'; import fs from 'node:fs';
import { buildCharacter } from '../src/rig.js'; import { sampleTrack, sampleCharacter, exprWeights } from '../src/timeline.js';
import { faceParams, EXPRESSIONS, blinkAt } from '../src/face.js'; import { ease } from '../src/ease.js';
const tl = JSON.parse(fs.readFileSync(new URL('./fixtures/p1.json', import.meta.url)));
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a} vs ${b}`);

// golden: stated heights are real heights
for (const [id, spec] of Object.entries(tl.characters)) { const c = buildCharacter({ ...spec, id }); near(c.topOfHead() / spec.height_m, 1, 0.02, `${id} height`); }
const baker = buildCharacter({ ...tl.characters.baker, id: 'baker' }), adult = buildCharacter({ ...tl.characters.adult, id: 'adult' });
near(baker.topOfHead() / adult.topOfHead(), 2.74 / 1.75, 0.03, 'baker/adult ratio');
baker.apply({ pos: [0, 0, 0], rotY: 0, scale: 12 / 2.74, joints: {}, face: {}, breath: 1 }); near(baker.topOfHead(), 12, 0.24, 'scale to 12 m');

// ease + sampler
for (const [n, f] of Object.entries(ease)) { near(f(0), 0, 1e-9, n + '(0)'); near(f(1), 1, 1e-9, n + '(1)'); }
const keys = [{ t: 0, v: 0, e: 'linear' }, { t: 1, v: 10, e: 'hold' }, { t: 2, v: 20 }];
near(sampleTrack(keys, 0.5), 5, 1e-9, 'linear'); near(sampleTrack(keys, 1.5), 10, 1e-9, 'hold'); near(sampleTrack(keys, -1), 0, 0, 'clamp lo'); near(sampleTrack(keys, 9), 20, 0, 'clamp hi');
assert.throws(() => sampleTrack([{ t: 0, v: 0, e: 'nope' }, { t: 1, v: 1 }], 0.5)); assert.throws(() => faceParams([['nope', 1]]));
assert.equal(EXPRESSIONS.length, 24);

// face: smile -> shock over 4 frames, no pop, no overshoot
const fk = tl.tracks['adult.face'], f = n => faceParams(exprWeights(fk, 2 + n / 30), {});
for (const k of ['mCurve', 'mOpen', 'browY', 'eyeW']) {
  const a = f(-1)[k], b = f(5)[k], tot = Math.abs(b - a), vals = [0, 1, 2, 3, 4].map(n => f(n)[k]);
  near(f(-1)[k], faceParams([['smile', 1]])[k], 1e-12, k + ' start'); near(f(4)[k], faceParams([['shock', 1]])[k], 1e-9, k + ' end');
  for (let i = 1; i < vals.length; i++) assert.ok(Math.abs(vals[i] - vals[i - 1]) <= 0.55 * tot + 1e-9, `${k} pops: ${vals}`);
  vals.forEach(v => assert.ok(v >= Math.min(a, b) - 1e-9 && v <= Math.max(a, b) + 1e-9, `${k} overshoots`));
}
// mouth: moves only for the speaker's own dialogue line
const mouth = (id, t) => sampleCharacter(tl, id, t).face.mAmount ?? sampleCharacter(tl, id, t).face.mOpen;
let moved = false; for (let n = 15; n < 52; n++) if (mouth('adult', n / 30) > 0.2) moved = true;
assert.ok(moved, 'speaker mouth never opened');
for (let n = 66; n < 102; n++) near(mouth('baker', n / 30), faceParams([['proud', 1]]).mOpen, 1e-9, 'narration must keep the mouth closed');
for (let n = 60; n < 150; n++) near(mouth('adult', n / 30), faceParams(exprWeights(tl.tracks['adult.face'], n / 30), {}).mOpen, 1e-9, 'adult silent after his line');
// blinks: seeded, between 2.5 and 5 s apart, deterministic
let blinks = 0, was = 0; for (let n = 0; n < 900; n++) { const b = blinkAt(123, n / 30) > 0.5 ? 1 : 0; if (b && !was) blinks++; was = b; }
assert.ok(blinks >= 6 && blinks <= 12, 'blinks in 30 s: ' + blinks); assert.equal(blinkAt(123, 7.1), blinkAt(123, 7.1));
console.log('p1 ok');
