// C16 word-to-picture: the teaser failure ("lamp die" said over a man in a suit) must fail; the same line with the lamp as the hero must pass.
import assert from 'node:assert'; import { c16 } from '../critics/c16_wordshot.mjs';
const lk = c => ({ top: { kind: 'tee', color: c }, hair: { style: 'swept', color: '#3a2620' } });
// world w has a landmark "lamp1" at (0,0) 3 m tall. Man m stands beside it. Words: "watched"(0-0.4) "lamp"(1.0-1.4) "die"(1.4-1.8)
const sets = { w: { landmarks: { lamp1: { at: [0, 0], topY: 3, height_m: 3, plinth_m: 0, hw: 0.4, facing: [0, 1], noblock: true } }, colliders: [] } };
const timing = { lines: [{ words: [{ word: 'I', start: 0, end: 0.2 }, { word: 'watched', start: 0.2, end: 0.6 }, { word: 'the', start: 0.6, end: 0.9 }, { word: 'lamp', start: 1.0, end: 1.4 }, { word: 'die.', start: 1.4, end: 1.8 }] }] };
const base = () => ({ fps: 30, duration: 2, characters: { m: { height_m: 1.8, look: lk('#222') } }, props: {}, walks: [],
  tracks: { 'm.pos': [{ t: 0, v: [1.2, 0, 0] }], 'cam.pos': [{ t: 0, v: [0, 1.5, 9] }], 'cam.target': [{ t: 0, v: [0, 1.5, 0] }], 'cam.fov': [{ t: 0, v: 35 }] },
  worlds: [{ id: 'w', t0: 0, t1: 2, origin: [0, 0, 0] }],
  shots: [{ id: 's0', world: 'w', f0: 0, f1: 59, intent: { subjects: ['m'], size: 'full' } }] });
const bible = { hero: [{ word: 'lamp', subject: 'lamp1' }] };
const run = (tl, b = bible) => c16(tl, b, { worldSets: sets, timing });

// 1. the man is on screen while "lamp" is said: ERROR word_hero_missing (this is the teaser bug)
{ const r = run(base()); assert.ok(!r.ok, 'a lamp word over a man must fail'); assert.ok(r.errors.some(e => e.rule === 'word_hero_missing'), JSON.stringify(r.errors)); console.log('PASS word said over the wrong subject fails'); }

// 2. lamp is the shot subject and fills the frame: pass
const lampShot = () => { const t = base(); t.shots = [{ id: 's0', world: 'w', f0: 0, f1: 28, intent: { subjects: ['m'], size: 'full' } }, { id: 's1', world: 'w', f0: 29, f1: 59, intent: { subjects: ['lamp1'], size: 'landmark', insert: true } }];
  t.tracks['cam.pos'] = [{ t: 0, v: [0, 1.5, 9] }, { t: 0.96, v: [0, 1.5, 9] }, { t: 0.97, v: [0, 2.2, 4] }]; t.tracks['cam.target'] = [{ t: 0, v: [0, 1.5, 0] }, { t: 0.96, v: [0, 1.5, 0] }, { t: 0.97, v: [0, 2.4, 0] }]; return t; };
{ const r = run(lampShot()); assert.ok(r.ok, 'lamp as the hero must pass: ' + JSON.stringify(r.errors)); assert.strictEqual(r.rows[0].status, 'ok'); assert.ok(r.rows[0].h >= 0.18); console.log('PASS lamp hero shot passes, h=' + r.rows[0].h); }

// 3. lamp is the subject but a speck (camera 60 m away): word_hero_small
{ const t = lampShot(); t.tracks['cam.pos'] = [{ t: 0, v: [0, 1.5, 9] }, { t: 0.96, v: [0, 1.5, 9] }, { t: 0.97, v: [0, 2.2, 70] }]; const r = run(t); assert.ok(r.errors.some(e => e.rule === 'word_hero_small'), JSON.stringify(r.errors)); console.log('PASS a speck-sized hero fails'); }

// 4. the lamp shot arrives a second after the word: word_hero_late
{ const t = lampShot(); t.shots[0].f1 = 58 + 30; t.shots[1].f0 = 59 + 30; t.shots[1].f1 = 119; t.duration = 4; const t2 = t; t2.tracks['cam.pos'] = [{ t: 0, v: [0, 1.5, 9] }, { t: 1.96, v: [0, 1.5, 9] }, { t: 1.97, v: [0, 2.2, 4] }]; t2.tracks['cam.target'] = [{ t: 0, v: [0, 1.5, 0] }, { t: 1.96, v: [0, 1.5, 0] }, { t: 1.97, v: [0, 2.4, 0] }];
  const r = run(t2); assert.ok(r.errors.some(e => e.rule === 'word_hero_missing' || e.rule === 'word_hero_late'), JSON.stringify(r.errors)); console.log('PASS a picture that arrives after the word fails'); }

// 5. a word row for a word nobody says, and a subject that does not exist
{ assert.ok(run(base(), { hero: [{ word: 'zombie', subject: 'lamp1' }] }).errors.some(e => e.rule === 'word_hero_unspoken')); assert.ok(run(base(), { hero: [{ word: 'lamp', subject: 'ghost' }] }).errors.some(e => e.rule === 'word_hero_subject')); console.log('PASS unspoken word and unknown subject fail'); }

// 6. no plan at all: undeclared picture-worthy words are a WARN, not an error
{ const r = run(base(), {}); assert.ok(r.ok && r.warns.some(w => w.rule === 'word_hero_undeclared'), JSON.stringify(r)); console.log('PASS undeclared lamp word warns'); }
console.log('c16 ok');
