import assert from 'node:assert'; import fs from 'node:fs';
import { buildCharacter } from '../src/rig.js'; import { sampleTrack, sampleCharacter, exprWeights } from '../src/timeline.js';
import { EXPRESSIONS, FACE_OF, FACE_OF_V10, NEW_FACES, blinkAt } from '../src/face.js'; import { ease } from '../src/ease.js';
const tl = JSON.parse(fs.readFileSync(new URL('./fixtures/p1.json', import.meta.url)));
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a} vs ${b}`);

// golden: stated heights are real heights
for (const [id, spec] of Object.entries(tl.characters)) { const c = buildCharacter({ ...spec, id }); near(c.topOfHead() / spec.height_m, 1, 0.02, `${id} height`); }
const baker = buildCharacter({ ...tl.characters.baker, id: 'baker' }), adult = buildCharacter({ ...tl.characters.adult, id: 'adult' });
near(baker.topOfHead() / adult.topOfHead(), 2.74 / 1.75, 0.03, 'baker/adult ratio');
baker.apply({ pos: [0, 0, 0], rotY: 0, scale: 12 / 2.74, joints: {}, breath: 1 }); near(baker.topOfHead(), 12, 0.24, 'scale to 12 m');

// ease + sampler
for (const [n, f] of Object.entries(ease)) { near(f(0), 0, 1e-9, n + '(0)'); near(f(1), 1, 1e-9, n + '(1)'); }
const keys = [{ t: 0, v: 0, e: 'linear' }, { t: 1, v: 10, e: 'hold' }, { t: 2, v: 20 }];
near(sampleTrack(keys, 0.5), 5, 1e-9, 'linear'); near(sampleTrack(keys, 1.5), 10, 1e-9, 'hold'); near(sampleTrack(keys, -1), 0, 0, 'clamp lo'); near(sampleTrack(keys, 9), 20, 0, 'clamp hi');
assert.throws(() => sampleTrack([{ t: 0, v: 0, e: 'nope' }, { t: 1, v: 1 }], 0.5));
assert.equal(EXPRESSIONS.length - NEW_FACES.length, 24); assert.ok(EXPRESSIONS.every(e => FACE_OF[e] ?? FACE_OF_V10[e]), 'every expression maps to a face-pack face');

// face: smile -> shock swaps once, on the beat (no flicker); the weights always sum to 1
const fk = tl.tracks['adult.face'], names = []; for (let n = 40; n < 80; n++) { const w = exprWeights(fk, n / 30); near(w.reduce((a, b) => a + b[1], 0), 1, 1e-9, 'weights'); names.push(sampleCharacter(tl, 'adult', n / 30).faceName); }
const swaps = names.filter((x, i) => i && x !== names[i - 1]).length; assert.equal(swaps, 1, 'face swapped ' + swaps + ' times: ' + names.join()); assert.equal(names[0], FACE_OF.smile); assert.equal(names.at(-1), FACE_OF.shock);
// mouth: moves only for the speaker's own dialogue line; never for narration
let opened = false; for (let n = 15; n < 52; n++) { const m = sampleCharacter(tl, 'adult', n / 30).mouth; if (m && m.open > 0.2) opened = true; }
assert.ok(opened, 'speaker mouth never opened');
for (let n = 66; n < 102; n++) assert.equal(sampleCharacter(tl, 'baker', n / 30).mouth, null, 'narration must keep the mouth closed');
for (let n = 60; n < 150; n++) assert.equal(sampleCharacter(tl, 'adult', n / 30).mouth, null, 'adult silent after his line');
// blinks: seeded, 2.5-5 s apart, deterministic
let blinks = 0, was = 0; for (let n = 0; n < 900; n++) { const b = blinkAt(123, n / 30) > 0.5 ? 1 : 0; if (b && !was) blinks++; was = b; }
assert.ok(blinks >= 6 && blinks <= 12, 'blinks in 30 s: ' + blinks); assert.equal(blinkAt(123, 7.1), blinkAt(123, 7.1));
console.log('p1 ok');
