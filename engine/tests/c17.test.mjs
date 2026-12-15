// C17 variety, hook and payoff: the v7 faults (five clock shots in a row, hook with no character, "red" with no colour change) must fail; the fixed cut list must pass.
import assert from 'node:assert'; import { c17 } from '../critics/c17_variety.mjs';
const sh = (i, subs, size = 'wide', angle = 'low', n = 30) => ({ id: 's' + i, world: 'w', f0: i * n, f1: i * n + n - 1, intent: { subjects: subs, size, angle } });
const mk = list => ({ fps: 30, duration: list.length, characters: { me: { height_m: 1.5 }, juno: { height_m: 1.1 } }, props: {}, hud: [], tints: [], lamps: [], doors: [], shots: list.map((s, i) => sh(i, ...s)) });
const timing = (w, t) => ({ lines: [{ words: [{ word: w, start: t, end: t + 0.4 }] }] });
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
console.log('c17 ok');
