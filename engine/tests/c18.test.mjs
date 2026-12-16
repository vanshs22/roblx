// C18: a verb with no picture fails, the same line with the gesture/face/flame passes; a payoff shown before its intro fails, the right order passes.
import assert from 'node:assert'; import { c18 } from '../critics/c18_actionverb.mjs';
const W = (word, start) => ({ word, start, end: start + 0.3 }), timing = ws => ({ lines: [{ words: ws.map(([w, t]) => W(w, t)) }] });
const mk = () => ({ fps: 30, duration: 6, characters: { pip: { height_m: 1.4 }, shade: { height_m: 1.4 } }, tracks: { 'pip.face': [{ t: 0, expr: 'worried' }], 'pip.j.shoulderR': [{ t: 0, v: [0, 0, 0] }] }, lamps: [], effects: [], tints: [], doors: [], shakes: [],
  shots: [{ id: 's0', f0: 0, f1: 89, intent: { subjects: ['pip'] } }, { id: 's1', f0: 90, f1: 179, intent: { subjects: ['shade'] } }] });
const run = (tl, ws, bible = {}) => c18(tl, bible, { timing: timing(ws) }), has = (r, rule) => r.errors.some(e => e.rule === rule);

// ACTION_VERB_SHOWN, each verb of the brief: fail on a plain picture, pass with its picture
{ let r = run(mk(), [['keeps', 1], ['away', 1.3]]); assert.ok(has(r, 'ACTION_VERB_SHOWN'), 'keeps away with both arms down must fail'); 
  const t = mk(); t.tracks['pip.j.shoulderR'] = [{ t: 0, v: [0, 0, 0] }, { t: 0.9, v: [0, 0, -3] }, { t: 2.5, v: [0, 0, 0] }]; r = run(t, [['keeps', 1], ['away', 1.3]]); assert.ok(r.ok, JSON.stringify(r.errors)); console.log('PASS raised arm on "keeps away"'); }
{ let r = run(mk(), [['joking', 1]]); assert.ok(has(r, 'ACTION_VERB_SHOWN')); const t = mk(); t.tracks['pip.face'] = [{ t: 0, expr: 'worried' }, { t: 0.9, expr: 'cackle' }]; r = run(t, [['joking', 1]]); assert.ok(r.ok, JSON.stringify(r.errors)); console.log('PASS laughing face on "joking"'); }
{ let r = run(mk(), [['thank', 1], ['you', 1.3]]); assert.ok(has(r, 'ACTION_VERB_SHOWN')); const t = mk(); t.tracks['pip.face'] = [{ t: 0.8, expr: 'void' }]; r = run(t, [['thank', 1], ['you', 1.3]]); assert.ok(r.ok, JSON.stringify(r.errors)); console.log('PASS void eyes on "thank you"'); }
{ let r = run(mk(), [['lights', 1], ['the', 1.3], ['lamps', 1.5]]); assert.ok(has(r, 'ACTION_VERB_SHOWN')); const t = mk(); t.lamps = [{ i: 4, t0: 1.0, t1: 1.4, to: 1 }]; r = run(t, [['lights', 1], ['the', 1.3], ['lamps', 1.5]]); assert.ok(r.ok, JSON.stringify(r.errors));
  const e = mk(); e.effects = [{ kind: 'embers', t0: 0, t1: 5 }]; assert.ok(has(run(e, [['lamps', 1.5]]), 'ACTION_VERB_SHOWN'), 'ambient embers must not light a lamp verb');
  e.effects = [{ kind: 'flame', t0: 1.2, t1: 3 }]; const fr = run(e, [['lamps', 1.5]]); assert.ok(fr.ok && fr.metrics.evidence[0].by === 'event', 'a flame does'); console.log('PASS flame/lamp event on "lights the lamps"'); }
// per-beat waiver for a noun use: by word, by word+time, or by word+shot; other uses still fail
{ const bw = v => ({ verb_waivers: v }); assert.ok(has(run(mk(), [['lamps', 1]]), 'ACTION_VERB_SHOWN'));
  let r = run(mk(), [['lamps', 1]], bw([{ word: 'lamps', t: 1.1 }])); assert.ok(r.ok && r.metrics.waived === 1, JSON.stringify(r));
  assert.ok(has(run(mk(), [['lamps', 1], ['lamps', 4]], bw([{ word: 'lamps', t: 1 }])), 'ACTION_VERB_SHOWN'), 'second use at 4 s is not waived');
  assert.ok(run(mk(), [['away', 4]], bw([{ word: 'away', shot: 's1' }])).ok); assert.ok(has(run(mk(), [['away', 4]], bw([{ word: 'away', shot: 's0' }])), 'ACTION_VERB_SHOWN')); console.log('PASS waivers'); }
// no timing: skipped is recorded, never a silent pass
{ const r = c18(mk(), {}, {}); assert.ok(r.metrics.skipped.includes('no voice timing')); }
// evidence for a character who is not in the shot does not count; a word with no verb row is ignored
{ const t = mk(); t.tracks['shade.face'] = [{ t: 0, expr: 'cackle' }]; assert.ok(has(run(t, [['joking', 1]]), 'ACTION_VERB_SHOWN'), 'shade laughing off screen must not satisfy a shot of pip'); assert.ok(run(mk(), [['the', 1], ['street', 1.3]]).ok); console.log('PASS off-screen evidence ignored'); }

// PAYOFF_BEFORE_INTRO: shade is a subject at 3 s; "stranger" (the intro) is said at 4 s: fail. Said at 2 s: pass. Payoff word before intro word: fail.
{ const bible = { payoffs: [{ subject: 'shade', intro: 'stranger', payoff: 'smiled' }] };
  let r = run(mk(), [['stranger', 4], ['smiled', 5]], bible); assert.ok(has(r, 'PAYOFF_BEFORE_INTRO'), 'shown at 3 s, introduced at 4 s must fail');
  r = run(mk(), [['stranger', 2], ['smiled', 5]], bible); assert.ok(r.ok, JSON.stringify(r.errors));
  r = run(mk(), [['smiled', 1], ['stranger', 2.5]], bible); assert.ok(has(r, 'PAYOFF_BEFORE_INTRO'), 'payoff word before intro word must fail');
  r = run(mk(), [['smiled', 5]], bible); assert.ok(has(r, 'PAYOFF_BEFORE_INTRO'), 'intro never spoken must fail'); console.log('PASS payoff order'); }
// SHOT_NO_MOTION_FX: a 3 s shot with nothing moving warns; embers over it clears the warning
{ let r = run(mk(), [['street', 1]]); assert.ok(r.warns.some(w => w.rule === 'SHOT_NO_MOTION_FX') && r.metrics.static_shots === 2, JSON.stringify(r.warns)); const t = mk(); t.effects = [{ kind: 'embers', t0: 0, t1: 6 }]; r = run(t, [['street', 1]]); assert.ok(!r.warns.length, JSON.stringify(r.warns)); console.log('PASS moving effect per long shot'); }
console.log('c18 ok');
