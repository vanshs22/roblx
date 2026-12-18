// C8 direction critic: one clean synthetic timeline passes every rule; each fixture below breaks exactly one rule and must make it fire.
import assert from 'node:assert'; import { c8 } from '../critics/c8_direct.mjs'; import { c3 } from '../critics/c3_storyboard.mjs';
const lk = c => ({ top: { kind: 'tee', color: c }, hair: { style: 'swept', color: '#3a2620' } });
const G = { size_budget: { face_max: 0.5, wide_min: 0.2 }, ending: 'accelerate' }, sets = { w: { colliders: [{ x0: -2, x1: 2, z0: 3, z1: 4, h: 1 }] } };
// 12 one-second shots: wide a+b, face a, full b (place, detail, person), four times; a static camera in front of both
const clean0 = () => ({ fps: 30, duration: 12, characters: { a: { height_m: 1.4, look: lk('#3a6ea5') }, b: { height_m: 1.3, look: lk('#d0453a') } }, walks: [], props: {},
  tracks: { 'a.pos': [{ t: 0, v: [-1, 0, 0] }], 'b.pos': [{ t: 0, v: [1, 0, 0] }], 'cam.pos': [{ t: 0, v: [0, 1.5, 8] }], 'cam.target': [{ t: 0, v: [0, 1, 0] }], 'cam.fov': [{ t: 0, v: 35 }] },
  worlds: [{ id: 'w', t0: 0, t1: 12, origin: [0, 0, 0] }], effects: Array.from({ length: 10 }, (_, i) => ({ kind: 'sparkle', t0: i })),
  shots: Array.from({ length: 12 }, (_, i) => ({ id: 's' + i, world: 'w', f0: i * 30, f1: i * 30 + 29, intent: [{ subjects: ['a', 'b'], size: 'wide' }, { subjects: ['a'], size: 'face' }, { subjects: ['b'], size: 'full' }][i % 3] })).map(s => ({ ...s, intent: { ...s.intent, angle: 'eye' } })) });
// the face shots of a (s1, s4, s7, s10) get their own close camera, so a's head reads (FACE_READ); the wide/full shots keep the far one
const closeUps = t => { const far = { pos: [0, 1.5, 8], tg: [0, 1, 0] }, near = { pos: [-1, 1.25, 1.3], tg: [-1, 1.25, 0] }, key = (n, f) => Array.from({ length: 12 }, (_, i) => [{ t: i, v: (i % 3 === 1 ? near : far)[n] }, { t: i + 0.98, v: (i % 3 === 1 ? near : far)[n] }]).flat();
  t.tracks['cam.pos'] = key('pos'); t.tracks['cam.target'] = key('tg'); return t; };
const clean = () => closeUps(clean0());
const fires = (rule, tl, g = G, opts = { worldSets: sets }) => { const r = c8(tl, g, opts); assert.ok(r.warns.some(w => w.rule === rule), `${rule} fixture did not fire: ${JSON.stringify(r.warns)}`); console.log(`PASS ${rule}: fixture fires (${r.warns.filter(w => w.rule === rule).length})`); };
{ const r = c8(clean(), G, { worldSets: sets }); assert.deepStrictEqual(r.warns, [], 'clean timeline must give no C8 warning: ' + JSON.stringify(r.warns)); assert.ok(r.ok); console.log('PASS clean: no C8 findings', JSON.stringify(r.metrics)); }
{ const t = clean(); t.shots[3].intent.angle = 'low'; fires('MOTIVE', t); t.shots[3].why = 'he looms over her'; assert.ok(!c8(t, G, { worldSets: sets }).warns.some(w => w.rule === 'MOTIVE'), 'a why silences MOTIVE'); }
{ const t = clean(); t.tracks['cam.pos'] = [{ t: 0, v: [0, 1.5, 8] }, { t: 0.99, v: [0, 1.5, 8] }, { t: 1, v: [0, 1.5, -8] }]; fires('AXIS', t); }
{ const t = clean(); delete t.tracks['a.pos']; t.walks = [{ id: 'a', from: [-3, 0], to: [3, 0], t0: 0, t1: 3 }]; t.tracks['cam.pos'] = [{ t: 0, v: [0, 1.5, 8] }, { t: 0.99, v: [0, 1.5, 8] }, { t: 1, v: [0, 1.5, -8] }]; fires('SCREENDIR', t); }
fires('SIZE_BUDGET', clean(), { ...G, size_budget: { face_max: 0.1, wide_min: 0 } });
fires('SIZE_BUDGET', clean(), { ...G, size_budget: { face_max: 1, wide_min: 0.5 } });
{ const t = clean(); t.shots = [...t.shots.slice(0, 8), { ...t.shots[8], f1: 299 }, { ...t.shots[10], f0: 300, f1: 359 }]; fires('RHYTHM', t); assert.ok(!c8(t, { ...G, ending: 'hold' }, { worldSets: sets }).warns.some(w => w.rule === 'RHYTHM'), 'a hold ending never warns'); }
fires('LAYERS', clean(), G, {});
{ const t = clean(); t.shots[0].intent.scale = true; t.shots[3].intent.scale = true; t.shots[6].intent.scale = true; t.shots[9].intent.scale = true; assert.ok(!c8(t, G, {}).warns.some(w => w.rule === 'LAYERS'), 'scale:true exempts LAYERS'); }
{ const t = clean(); t.effects = []; fires('LIFE', t); }
{ const t = clean(); for (const s of t.shots) if (s.intent.size === 'face') s.intent.size = 'medium'; fires('DETAIL_INSERT', t); }
{ const t = clean(); t.shots[3].intent.angle = 'high'; const r = c8(t, G, { worldSets: sets, strict: true }); assert.ok(!r.ok && r.errors.some(e => e.rule === 'MOTIVE'), 'strict turns findings into errors'); }
{ const r = c8({ fps: 30, duration: 3, characters: {}, tracks: {}, shots: [{ id: 'x', f0: 0, f1: 89, intent: { subjects: ['lamp'], size: 'medium' } }] }, {}); assert.ok(r.metrics.skipped.length >= 3, 'an old/minimal timeline is skipped with notes, not thrown on'); console.log('PASS tolerant:', r.metrics.skipped.join(' | ')); }
// scale:true exempts a shot from C3's "the biggest character must read" (too_small) rule: a tiny figure far away on purpose
{ const t = clean(); t.tracks['cam.pos'] = [{ t: 0, v: [0, 1.5, 40] }]; t.shots = [{ id: 'far', world: 'w', f0: 0, f1: 29, intent: { subjects: ['a'], size: 'full', angle: 'eye' } }];
  assert.ok(c3(t, {}).errors.some(e => e.rule === 'too_small'), 'a far full shot must be too_small'); t.shots[0].intent.scale = true; assert.ok(!c3(t, {}).errors.some(e => e.rule === 'too_small'), 'scale:true must exempt too_small'); console.log('PASS scale: C3 too_small exempted by scale:true'); }
// FACING: a turned away from the lens in its face shots; why + profile:true makes it a deliberate back view; a speaking second subject is checked too
{ const t = clean(); t.tracks['a.rotY'] = [{ t: 0, v: Math.PI }]; fires('FACING', t); for (const s of t.shots) if (s.intent.size === 'face') s.intent.why = 'she turns away from us';
  assert.ok(c8(t, G, { worldSets: sets }).warns.some(w => w.rule === 'FACING'), 'a why alone does not silence FACING'); for (const s of t.shots) if (s.intent.size === 'face') s.intent.profile = true;
  assert.ok(!c8(t, G, { worldSets: sets }).warns.some(w => w.rule === 'FACING'), 'why + profile:true silences FACING'); }
{ const t = clean(); t.tracks['a.rotY'] = [{ t: 0, v: 0 }, { t: 1.99, v: 0, e: 'hold' }, { t: 2, v: Math.PI }, { t: 2.98, v: Math.PI, e: 'hold' }, { t: 3, v: 0 }]; t.shots[2].intent.subjects = ['b', 'a'];
  assert.ok(!c8(t, G, { worldSets: sets }).warns.some(w => w.rule === 'FACING'), 'a silent second subject is not checked'); t.speech = [{ who: 'a', mode: 'dialogue', t0: 2.2, t1: 2.8 }]; fires('FACING', t); }
// FACE_READ: the face shots of a from the far camera (head 7 % of frame); a medium from 8 m too
fires('FACE_READ', clean0()); { const t = clean0(); for (const s of t.shots) if (s.intent.size === 'face') s.intent.size = 'medium'; fires('FACE_READ', t); }
// review rules (proof-lantern): each fixture breaks one rule; the paired clean case silences it
const quiet = (rule, tl, g = G) => assert.ok(!c8(tl, g, { worldSets: sets }).warns.some(w => w.rule === rule), `${rule} clean case fired`);
{ const t = clean(); t.props = { lamp: { kind: 'lamp', stages: [{ t0: 0, world: [50, 0.5, 0] }] } }; t.hud = [{ kind: 'caption', t0: 0.2, t1: 0.8, text: 'the lamp' }]; fires('NAMED_IN_FRAME', t); t.props.lamp.stages[0].world = [-1, 0.5, 0]; quiet('NAMED_IN_FRAME', t); }
{ const t = clean(); t.shots[1].shows = ['b']; fires('NAMED_IN_FRAME', t); t.shots[1].shows = ['a']; quiet('NAMED_IN_FRAME', t); }
{ const t = clean(); t.shots.forEach((s, i) => { s.beat = i && i < 3 ? 1 : 0; }); t.beats = [{ i: 0, job: 'hook' }, { i: 1, job: 'button' }]; fires('TWO_SHOT_PAYOFF', t); t.shots[0].beat = 1; quiet('TWO_SHOT_PAYOFF', t); }
{ const t = clean(); t.shots[0].f1 = 19; t.shots[1].f0 = 20; fires('MIN_SHOT', t); quiet('MIN_SHOT', t, { ...G, min_shot_s: 0.6 }); }
{ const t = clean(); t.shots[2].intent = { subjects: ['a'], size: 'face', angle: 'eye' }; t.effects = t.effects.filter(e => e.t0 !== 2); fires('JUMP_CUT', t); t.effects.push({ kind: 'poof', t0: 2 }); quiet('JUMP_CUT', t); }
{ const t = clean(); t.hud = [{ kind: 'caption', t0: 1, t1: 1.5, text: 'hurry' }]; fires('TIME_PRESSURE', t); t.lamps = [{ i: 'all', t0: 5, t1: 6, to: 0.3 }]; quiet('TIME_PRESSURE', t); }
console.log('c8 ok');
