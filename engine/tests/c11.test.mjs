// C11 continuity critic: one clean synthetic timeline passes every rule; each fixture below breaks exactly one rule and must make it fire.
// ACCESSORY: no expression may resolve to a face-pack face that draws glasses or a hat (accessories come only from the bible's wear).
import assert from 'node:assert'; import fs from 'node:fs'; import { c11, ledgerMd } from '../critics/c11_continuity.mjs'; import { FACE_OF } from '../src/face.js';
const lk = c => ({ top: { kind: 'tee', color: c }, hair: { style: 'swept', color: '#3a2620' } });
// 2 one-second shots of a and b side by side, a static camera 8 m in front; a lamp prop stands on the ground at the right
const clean = () => ({ fps: 30, duration: 2, characters: { a: { height_m: 1.4, look: lk('#3a6ea5') }, b: { height_m: 1.3, look: lk('#d0453a') } }, walks: [],
  tracks: { 'a.pos': [{ t: 0, v: [-1, 0, 0] }], 'b.pos': [{ t: 0, v: [1, 0, 0] }], 'cam.pos': [{ t: 0, v: [0, 1.5, 8] }], 'cam.target': [{ t: 0, v: [0, 1, 0] }], 'cam.fov': [{ t: 0, v: 35 }] },
  worlds: [{ id: 'w', t0: 0, t1: 2, origin: [0, 0, 0] }], props: { lamp: { kind: 'lamp', size_m: 0.3, stages: [{ t0: 0, world: [2, 0.5, 0] }], lit: [{ t: 0, v: 1 }] } }, propActs: [],
  shots: [0, 1].map(i => ({ id: 's' + i, world: 'w', f0: i * 30, f1: i * 30 + 29, hide: [], intent: { subjects: ['a', 'b'], size: 'full', sizeWritten: 'full' } })) });
const rules = r => [...r.warns, ...r.errors].map(w => w.rule);
const fires = (rule, tl, n = 1) => { const r = c11(tl, {}); assert.ok(r.warns.filter(w => w.rule === rule).length >= n, `${rule} fixture did not fire: ${JSON.stringify(r.warns)}`); console.log(`PASS ${rule}: fixture fires (${r.warns.filter(w => w.rule === rule).length})`); return r; };
{ const r = c11(clean(), {}); assert.deepStrictEqual(r.warns, [], 'clean timeline must give no C11 warning: ' + JSON.stringify(r.warns)); assert.ok(r.ok); assert.deepStrictEqual(r.metrics.skipped, []); console.log('PASS clean: no C11 findings', JSON.stringify(r.metrics)); }
// PRESENCE: b is hidden in s1 but stands in the middle of the frame; a hidden figure out of shot (30 m to the side) is fine; a prop in the hidden b's hand vanishes too
{ const t = clean(); t.shots[1].hide = ['b']; fires('PRESENCE', t); t.tracks['b.pos'] = [{ t: 0, v: [30, 0, 0] }]; assert.ok(!rules(c11(t, {})).includes('PRESENCE'), 'a hidden figure outside the frame is not flagged'); }
{ const t = clean(); t.shots[1].hide = ['b']; t.props.lamp.stages = [{ t0: 0, parent: { char: 'b', socket: 'handR' } }]; const r = fires('PRESENCE', t, 2); assert.ok(r.warns.some(w => /lamp \(held by b\)/.test(w.msg)), 'the held prop is flagged with its holder'); }
// PROP_TELEPORT: the lamp jumps 2.3 m from b's hand to the ground (hand reach); a prop on the ground moves 10 cm (5 cm limit); an act behind it does not excuse a jump
{ const t = clean(); t.props.lamp.stages = [{ t0: 0, parent: { char: 'b', socket: 'handR' } }, { t0: 1, world: [-1.3, 0.5, 0] }]; t.propActs = [{ id: 'lamp', act: 'prop', t0: 1, t1: 1.3 }]; const r = fires('PROP_TELEPORT', t); assert.ok(/hand reach/.test(r.warns.find(w => w.rule === 'PROP_TELEPORT').msg)); assert.ok(!rules(r).includes('PROP_TOUCH'), 'a PROP_TELEPORT jump is not also a PROP_TOUCH'); }
{ const t = clean(); t.props.lamp.stages.push({ t0: 1, world: [2.1, 0.5, 0] }); t.propActs = [{ id: 'lamp', act: 'prop', t0: 1, t1: 1.3 }]; const r = fires('PROP_TELEPORT', t); assert.ok(/5 cm/.test(r.warns.find(w => w.rule === 'PROP_TELEPORT').msg));
  t.props.lamp.stages[1].world = [2.02, 0.5, 0]; assert.ok(!rules(c11(t, {})).includes('PROP_TELEPORT'), 'a 2 cm nudge is under the limit'); }
// PROP_TOUCH: b picks the lamp up from 0.75 m away (under hand reach, so no PROP_TELEPORT) and puts it down 0.6 m from the hand; with the hand at the spot both are quiet
{ const t = clean(); t.props.lamp.stages = [{ t0: 0, world: [1.05, 1, 0] }, { t0: 1, parent: { char: 'b', socket: 'handR' } }]; t.propActs = [{ id: 'lamp', act: 'pickup', t0: 0.9, t1: 1.1 }]; const r = fires('PROP_TOUCH', t); assert.ok(/no hand within 0.35 m/.test(r.warns.find(w => w.rule === 'PROP_TOUCH').msg));
  t.props.lamp.stages[0].world = [0.7, 0.5, 0]; assert.deepStrictEqual(rules(c11(t, {})), [], 'a pickup from under the hand is clean'); }
{ const t = clean(); t.props.lamp.stages = [{ t0: 0, parent: { char: 'b', socket: 'handR' } }, { t0: 1, world: [0.6, 0.95, 0] }]; t.propActs = [{ id: 'lamp', act: 'prop', t0: 0.9, t1: 1.1 }]; fires('PROP_TOUCH', t);
  t.props.lamp.stages[1].world = [0.65, 0.45, 0]; assert.deepStrictEqual(rules(c11(t, {})), [], 'a place at the hand is clean'); }
// PROP_STATE: the lamp goes dark at 1 s and changes owner with no act; a prop act covering that time silences it
{ const t = clean(); t.props.lamp.lit.push({ t: 0.99, v: 1 }, { t: 1, v: 0 }); fires('PROP_STATE', t); t.propActs = [{ id: 'lamp', act: 'prop', t0: 1, t1: 1.3 }]; assert.ok(!rules(c11(t, {})).includes('PROP_STATE'), 'a prop act at that time silences PROP_STATE'); }
{ const t = clean(); t.props.lamp.stages = [{ t0: 0, world: [1.05, 1, 0] }, { t0: 1, parent: { char: 'b', socket: 'handR' } }]; const r = fires('PROP_STATE', t); assert.ok(/changes owner none -> b.handR/.test(r.warns.find(w => w.rule === 'PROP_STATE').msg)); }
// SIZE_DOWNGRADE: a face shot written without crop:true was compiled as full
{ const t = clean(); t.shots[1].intent.sizeWritten = 'face'; fires('SIZE_DOWNGRADE', t); }
// strict turns findings into errors
{ const t = clean(); t.shots[1].intent.sizeWritten = 'medium'; const r = c11(t, {}, {}, { strict: true }); assert.ok(!r.ok && r.errors.some(e => e.rule === 'SIZE_DOWNGRADE'), 'strict turns findings into errors'); console.log('PASS strict: findings become errors'); }
// an old story (no propActs, no sizeWritten, no camera) is skipped with notes; junk input never throws
{ const t = clean(); delete t.propActs; delete t.tracks['cam.pos']; for (const s of t.shots) delete s.intent.sizeWritten; const r = c11(t, {}); assert.deepStrictEqual(r.warns, []); assert.strictEqual(r.metrics.skipped.length, 3, JSON.stringify(r.metrics.skipped));
  for (const junk of [{}, { shots: [{ id: 'x', f0: 0, f1: 9 }] }, { fps: 30, characters: { q: {} }, shots: [{ id: 'x', f0: 0, f1: 9, intent: {} }], props: { p: {} } }]) assert.doesNotThrow(() => c11(junk));
  console.log('PASS tolerant:', r.metrics.skipped.join(' | ')); }
// ledger: one row per shot, hidden/visible per character, prop owner and light, and the shot's C11 flags
{ const t = clean(); t.shots[1].hide = ['b']; const md = ledgerMd(t, c11(t, {})), rows = md.split('\n').filter(l => /^\| s\d/.test(l)); assert.strictEqual(rows.length, 2);
  assert.ok(/b \(1\.00, 0\.00\) hidden/.test(rows[1]) && /PRESENCE/.test(rows[1]) && /lamp none \(2\.00, 0\.50, 0\.00\) lit 1\.00/.test(rows[0]), md); console.log('PASS ledger:', rows[1]); }
// ACCESSORY: every FACE_OF target is a face whose eyes piece is not 'Cool' (sunglasses) and that has no hat or glasses piece
{ const src = fs.readFileSync(new URL('../tools/make_chars.py', import.meta.url), 'utf8'), FACES = {}; for (const [, n, eyes, mouth, over] of src.matchAll(/'(\w+)': \('(\w+)', '(\w+)', (None|'\w+')\)/g)) FACES[n] = [eyes, mouth, over];
  assert.ok(Object.keys(FACES).length >= 40, 'make_chars.py FACES table parsed'); const ACC = /^(Cool|Glasses|Shades|Hat|Cap|Crown)$/i;
  for (const [expr, face] of Object.entries(FACE_OF)) { assert.ok(FACES[face], `${expr} -> ${face}: no such face in make_chars.py`); assert.ok(!FACES[face].some(p => ACC.test(String(p).replace(/'/g, ''))), `${expr} -> ${face} draws an accessory (${FACES[face].join(', ')})`); }
  console.log(`PASS ACCESSORY: ${Object.keys(FACE_OF).length} expressions map to accessory-free faces`); }
console.log('c11 ok');
