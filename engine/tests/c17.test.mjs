// C17 variety, hook and payoff: the v7 faults (five clock shots in a row, hook with no character, "red" with no colour change) must fail; the fixed cut list must pass.
import assert from 'node:assert'; import { c17 } from '../critics/c17_variety.mjs';
const sh = (i, subs, size = 'wide', angle = 'low', n = 30) => ({ id: 's' + i, world: 'w', f0: i * n, f1: i * n + n - 1, intent: { subjects: subs, size, angle } });
const mk = list => ({ fps: 30, duration: list.length, characters: { me: { height_m: 1.5 }, juno: { height_m: 1.1 } }, props: {}, hud: [], tints: [], lamps: [], doors: [], shakes: Array.from({ length: Math.floor(list.length / 2) + 1 }, (_, i) => ({ t0: i * 2 })), shots: list.map((s, i) => sh(i, ...s)) });
const timing = (w, t) => ({ lines: [{ words: [{ word: 'turned', start: t - 0.4, end: t - 0.05 }, { word: w, start: t, end: t + 0.4 }] }] });   // "turned red": a colour word names a change only after a change verb
// 1. five clock shots in a row and a hook with no character
{ const r = c17(mk([[['clock']], [['clock'], 'landmark'], [['clock'], 'wide', 'ground'], [['clock'], 'landmark'], [['clock']], [['me'], 'face', 'eye'], [['juno'], 'face', 'eye']])); assert.ok(r.errors.some(e => e.rule === 'subject_run'), JSON.stringify(r.errors)); assert.ok(r.errors.some(e => e.rule === 'subject_share'), 'clock hogs the film'); assert.ok(r.warns.some(e => e.rule === 'hook_no_character')); console.log('PASS five clock shots in a row fail; the hook without a character warns'); }
// 2. a varied cut list opening on a face passes
{ const r = c17(mk([[['me'], 'face', 'eye'], [['clock'], 'landmark'], [['juno'], 'face', 'eye'], [['clock'], 'wide', 'ground'], [['me', 'juno'], 'medium'], [['chapel'], 'wide'], [['me'], 'medium', 'low'], [['juno'], 'full', 'low']])); assert.ok(r.ok, JSON.stringify(r.errors)); assert.strictEqual(r.metrics.hook_character_s, 0); console.log('PASS a varied cut list that opens on a face passes'); }
// 3. two adjacent shots that are the same picture warn
{ const r = c17(mk([[['me'], 'face', 'eye'], [['juno'], 'face', 'eye'], [['juno'], 'face', 'eye']])); assert.ok(r.warns.some(e => e.rule === 'near_duplicate')); console.log('PASS the same picture twice warns'); }
// 4. "red" said with nothing changing: ERROR; with only a wash: WARN; with a tint on the object: pass
{ const base = () => mk([[['me'], 'face', 'eye'], [['clock'], 'landmark'], [['juno'], 'face', 'eye'], [['me', 'juno'], 'medium'], [['me'], 'full', 'low']]); const tm = timing('red', 1.1);
  let r = c17(base(), {}, { timing: tm }); assert.ok(r.errors.some(e => e.rule === 'state_no_change'), JSON.stringify(r)); 
  let t = base(); t.hud = [{ kind: 'wash', t0: 1.1, t1: 2 }]; r = c17(t, {}, { timing: tm }); assert.ok(r.ok && r.warns.some(e => e.rule === 'state_screen_only'), JSON.stringify(r));
  t = base(); t.tints = [{ mat: 'clock_glow', t0: 1.0, t1: 1.6 }]; r = c17(t, {}, { timing: tm }); assert.ok(r.ok && !r.warns.some(e => e.rule === 'state_screen_only') && r.metrics.state_ok === 1, JSON.stringify(r)); console.log('PASS a named change needs a tint/lamp/door on the object; a wash alone only warns'); }
// 5. a door swing that started 0.4 s before "opened" still counts (the change overlaps the word)
{ const t = mk([[['me'], 'face', 'eye'], [['chapel_door'], 'medium'], [['juno'], 'face', 'eye'], [['me', 'juno'], 'medium'], [['me'], 'full', 'low']]); t.doors = [{ id: 'd', t0: 0.9, t1: 2.2 }]; const r = c17(t, {}, { timing: timing('opened', 1.3) }); assert.ok(r.ok, JSON.stringify(r.errors)); console.log('PASS a swinging door covers the word "opened"'); }
// 6. dead air: 9 s of shots with no world event is an ERROR; 5 s is a WARN; an event every 3 s passes
{ const list = Array.from({ length: 9 }, (_, i) => [i % 2 ? ['me'] : ['juno'], i % 3 ? 'face' : 'medium', i % 3 ? 'eye' : 'low']);
  let t = mk(list); t.shakes = []; let r = c17(t); assert.ok(r.errors.some(e => e.rule === 'dead_air') && r.metrics.longest_air_s >= 9, JSON.stringify(r));
  t = mk(list.slice(0, 5)); t.shakes = []; r = c17(t); assert.ok(r.ok && r.warns.some(e => e.rule === 'dead_air'), JSON.stringify(r));
  t = mk(list); t.shakes = [{ t0: 3 }, { t0: 6 }]; r = c17(t); assert.ok(!r.errors.some(e => e.rule === 'dead_air') && !r.warns.some(e => e.rule === 'dead_air'), JSON.stringify(r)); console.log('PASS dead air: 9 s errors, 5 s warns, an event every 3 s passes'); }
// 7. a colour adjective describes unless a change verb comes first: "eyes were black" is ignored, "went dark" needs a change
{ const base = () => mk([[['me'], 'face', 'eye'], [['clock'], 'landmark'], [['juno'], 'face', 'eye'], [['me', 'juno'], 'medium'], [['me'], 'full', 'low']]);
  const words = ws => ({ lines: [{ words: ws.map((w, i) => ({ word: w, start: 1 + i * 0.3, end: 1.25 + i * 0.3 })) }] });
  let r = c17(base(), {}, { timing: words(['his', 'eyes', 'were', 'black']) }); assert.ok(!r.errors.some(e => e.rule === 'state_no_change') && r.metrics.state_described === 1, JSON.stringify(r));
  r = c17(base(), {}, { timing: words(['every', 'lamp', 'went', 'dark']) }); assert.ok(r.errors.some(e => e.rule === 'state_no_change'), JSON.stringify(r)); console.log('PASS colour words need a change verb to demand a change'); }
// 8. a stretch of shots with no character warns; people in between reset it
{ let r = c17(mk([[['me'], 'face', 'eye'], [['clock'], 'landmark'], [['chapel'], 'wide'], [['lamp4'], 'landmark', 'low'], [['clock'], 'wide', 'ground'], [['juno'], 'face', 'eye'], [['me', 'juno'], 'medium']]));
  assert.ok(r.warns.some(e => e.rule === 'no_people_run') && r.metrics.longest_no_people_s >= 4, JSON.stringify(r));
  r = c17(mk([[['me'], 'face', 'eye'], [['clock'], 'landmark'], [['juno'], 'face', 'eye'], [['chapel'], 'wide'], [['me'], 'medium', 'low']])); assert.ok(!r.warns.some(e => e.rule === 'no_people_run'), JSON.stringify(r)); console.log('PASS 3 s of shots without people warns'); }
// 9. the threat must come back: 12 s away is an ERROR, 8 s a WARN, a shot every 5 s passes
{ const seq = (ids) => mk(ids.map(i => [[i], i === 'clock' ? 'landmark' : 'face', 'eye']));
  const bible = { threat: 'juno' }; const L = n => Array.from({ length: n }, (_, i) => (i % 2 ? 'me' : 'clock'));
  let r = c17(seq(['juno', ...L(12), 'juno']), bible); assert.ok(r.errors.some(e => e.rule === 'threat_absent'), JSON.stringify(r.metrics));
  r = c17(seq(['juno', ...L(8), 'juno']), bible); assert.ok(r.warns.some(e => e.rule === 'threat_absent') && !r.errors.some(e => e.rule === 'threat_absent'), JSON.stringify(r.metrics));
  r = c17(seq(['juno', 'me', 'clock', 'me', 'clock', 'juno', 'me', 'clock', 'me', 'clock', 'juno']), bible); assert.ok(!r.errors.some(e => e.rule === 'threat_absent') && !r.warns.some(e => e.rule === 'threat_absent'), JSON.stringify(r.metrics)); console.log('PASS the threat must come back within 10 s'); }
console.log('c17 ok');
