// C12 direction critic + direction sheet: one clean synthetic timeline gives no finding; each fixture below breaks exactly one rule and must make it fire.
// Tolerant: a real old story (examples/taller-v3) gives warnings only and never throws; junk input never throws.
import assert from 'node:assert'; import fs from 'node:fs'; import { c12 } from '../critics/c12_direction.mjs'; import { directionMd, resolveActs, STEP } from '../tools/direction_sheet.mjs';
// character a stands still facing a static camera 6 m away; shots: [seconds, size, move]; acts: [t, dur, label]; faces: [t, expr]; a caption (voice) runs the whole film
const mk = ({ shots = [[2, 'full', { kind: 'push', amount: 0.05 }], [2, 'medium', { kind: 'snap', amount: 0.2 }]], acts = [[0, 1.7, 'wave'], [2, 1, 'nod'], [3, 1.2, 'point']], faces = [[0, 'smile'], [2.5, 'happy']], sfx = [{ t: 2, kind: 'hit' }], line = 'we went home' } = {}) => {
  let t = 0; const S = shots.map(([d, size, move], i) => { const s = { id: 's' + i, beat: 0, world: 'w', t0: t, f0: Math.round(t * 30), f1: Math.round((t + d) * 30) - 1, hide: [], intent: { subjects: ['a'], size, move } }; t += d; return s; });
  return { tl: { fps: 30, duration: t, characters: { a: { height_m: 1.4 } }, walks: [], speech: [], props: {}, sfx, hud: [{ kind: 'caption', t0: 0, t1: t, text: 'x' }],
    tracks: { 'a.pos': [{ t: 0, v: [0, 0, 0] }], 'a.face': faces.map(([t, expr]) => ({ t, expr })), 'cam.pos': [{ t: 0, v: [0, 1.5, 6] }], 'cam.target': [{ t: 0, v: [0, 1, 0] }], 'cam.fov': [{ t: 0, v: 35 }] }, shots: S },
    acts: acts.map(([t, d, kind]) => ({ who: 'a', act: 'emote', t, end: t + d, label: 'emote ' + kind, body: true })), timing: { lines: [{ text: line, start: 0.2, end: 3.8, words: line.split(' ').map((word, k) => ({ word, start: 0.2 + k * 0.6, end: 0.7 + k * 0.6 })) }] } };
};
const rules = r => [...r.warns, ...r.errors].map(w => w.rule);
const fires = (rule, f) => { const r = c12(f.tl, { acts: f.acts, timing: f.timing }), n = r.warns.filter(w => w.rule === rule).length; assert.ok(n >= 1, `${rule} fixture did not fire: ${JSON.stringify(r.warns)}`); console.log(`PASS ${rule}: fixture fires (${n})`); return r; };
{ const f = mk(), r = c12(f.tl, { acts: f.acts, timing: f.timing }); assert.deepStrictEqual(r.warns, [], 'clean timeline must give no C12 warning: ' + JSON.stringify(r.warns)); assert.ok(r.ok); assert.deepStrictEqual(r.metrics.skipped, []); console.log('PASS clean: no C12 findings', JSON.stringify(r.metrics)); }
// MOVE_UNDECIDED: a 3 s shot with the compiler's auto push; a declared hold silences it
{ const f = mk({ shots: [[3, 'full', { kind: 'push', amount: 0.035, auto: true }], [1, 'medium', { kind: 'snap' }]] }); fires('MOVE_UNDECIDED', f); f.tl.shots[0].hold = 'let the room breathe'; assert.ok(!rules(c12(f.tl, { acts: f.acts })).includes('MOVE_UNDECIDED'), 'a declared hold silences MOVE_UNDECIDED'); }
// MOVE_TOO_LONG: a 5 s push (max 4 s); MOVE_TOO_SHORT: a 0.5 s push (min 1 s)
fires('MOVE_TOO_LONG', mk({ shots: [[5, 'full', { kind: 'push', amount: 0.05 }]], acts: [[0, 1.5, 'wave'], [1.5, 1.5, 'nod'], [3, 2.1, 'point']] }));
fires('MOVE_TOO_SHORT', mk({ shots: [[0.5, 'full', { kind: 'push', amount: 0.02 }], [1.5, 'full', { kind: 'push', amount: 0.05 }], [2, 'medium', { kind: 'snap' }]] }));
// ZOOM_UNMOTIVATED: the snap at 2 s has only the compiler's own whoosh and no act near it; a hit sfx at 2.2 s motivates it
{ const f = mk({ sfx: [{ t: 2, kind: 'whoosh' }], acts: [[0, 1.7, 'wave'], [2.5, 1.6, 'nod']] }); fires('ZOOM_UNMOTIVATED', f); f.tl.sfx.push({ t: 2.2, kind: 'hit' }); assert.ok(!rules(c12(f.tl, { acts: f.acts })).includes('ZOOM_UNMOTIVATED'), 'a hit within 0.3 s motivates the snap'); }
// BODY_FROZEN: full shots (hands/face rules off), the caption runs, a stands with no gesture from 0.5 s to 4 s
fires('BODY_FROZEN', mk({ shots: [[2, 'full', { kind: 'push', amount: 0.05 }], [2, 'full', { kind: 'push', amount: 0.05 }]], acts: [[0, 0.4, 'nod'], [4, 0.5, 'wave']] }));
// HANDS_UNDIRECTED: medium shots, no caption (BODY_FROZEN off), arms down for 5 s, faces change every 2 s
{ const f = mk({ shots: [[2.5, 'medium', { kind: 'push', amount: 0.05 }], [2.5, 'medium', { kind: 'push', amount: 0.05 }]], acts: [[0, 0.1, 'nod'], [5, 0.5, 'wave']], faces: [[0, 'smile'], [2, 'happy'], [4, 'proud']] }); f.tl.hud = []; fires('HANDS_UNDIRECTED', f); }
// FACE_UNDIRECTED: medium shots, gestures all the way, one face for 5 s
fires('FACE_UNDIRECTED', mk({ shots: [[2.5, 'medium', { kind: 'push', amount: 0.05 }], [2.5, 'medium', { kind: 'push', amount: 0.05 }]], acts: [[0, 1.7, 'wave'], [1.7, 1.7, 'point'], [3.4, 1.7, 'nod']], faces: [[0, 'smile']], sfx: [] }));
// NO_NEXT: a's acts end at 1 s, the film runs to 4 s; a declared hold on both shots silences it
{ const f = mk({ acts: [[0, 1, 'wave']] }); fires('NO_NEXT', f); for (const s of f.tl.shots) s.hold = 'ending beat'; assert.ok(!rules(c12(f.tl, { acts: f.acts })).includes('NO_NEXT')); }
// HOLD_ACTION: the line says "ran" (word at 0.8 s, shot s0) while a stands still; a walking at 1 m/s is quiet; a line without word timing falls back to its span
{ const f = mk({ line: 'so I ran home' }), r = fires('HOLD_ACTION', f); assert.ok(/says ran but a stands still/.test(r.warns.find(w => w.rule === 'HOLD_ACTION').msg) && r.warns.find(w => w.rule === 'HOLD_ACTION').shot === 's0');
  f.tl.tracks['a.pos'] = [{ t: 0, v: [0, 0, 0] }, { t: 4, v: [4, 0, 0] }]; assert.ok(!rules(c12(f.tl, { acts: f.acts, timing: f.timing })).includes('HOLD_ACTION'), 'a moving speaker is quiet'); }
{ const f = mk({ line: 'I did not stop once' }); delete f.timing.lines[0].words; fires('HOLD_ACTION', f); }
// strict turns findings into errors
{ const f = mk({ acts: [[0, 1, 'wave']] }), r = c12(f.tl, { acts: f.acts, strict: true }); assert.ok(!r.ok && r.errors.some(e => e.rule === 'NO_NEXT'), 'strict turns findings into errors'); console.log('PASS strict: findings become errors'); }
// sheet: one row per 0.5 s keyframe per shot, a camera row per keyframe, the cut line, no undefined/NaN
{ const f = mk(), md = directionMd(f.tl, f.acts); assert.strictEqual(md.split('\n').filter(l => /^\| \d+\.\d\d \| a \|/.test(l)).length, 2 * (2 / STEP)); assert.ok(/cut to s1: full -> medium/.test(md) && /motivated by/.test(md), md); assert.ok(!/undefined|NaN/.test(md)); console.log('PASS sheet: 8 character rows, cut line'); }
// tolerant: a real old story gives only warnings and a clean sheet; junk never throws
{ const ex = new URL('../../skills/roblox-story-studio/examples/taller-v3/', import.meta.url), rd = f => JSON.parse(fs.readFileSync(new URL(f, ex)));
  const tl = rd('timeline.json'), timing = rd('voice/timing.json'), acts = resolveActs(tl, rd('scene.json'), timing), r = c12(tl, { acts, timing }), md = directionMd(tl, acts, r.warns);
  assert.ok(r.ok && !r.errors.length && acts.length > 0, JSON.stringify(r.metrics)); assert.ok(!/undefined|NaN/.test(md), 'sheet has no undefined/NaN'); assert.deepStrictEqual(c12(tl).metrics.skipped, ['NO_NEXT: no resolved acts (no scene.json/timing, or an old story)', 'HOLD_ACTION: no voice timing']);
  for (const junk of [{}, { shots: [{ id: 'x', f0: 0, f1: 9 }] }, { fps: 30, characters: { q: {} }, shots: [{ id: 'x', f0: 0, f1: 9, intent: { subjects: ['q'], size: 'face' } }], props: { p: {} } }]) { assert.doesNotThrow(() => c12(junk, { acts: [{ who: 'q', t: 0, end: 1, label: 'x' }] })); assert.doesNotThrow(() => directionMd(junk)); }
  console.log(`PASS tolerant: taller-v3 ${tl.shots.length} shots, ${acts.length} acts, ${r.warns.length} warnings, 0 errors`); }
console.log('c12 ok');
