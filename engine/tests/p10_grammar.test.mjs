// Phase 3 cinematic grammar: roll (dutch), whip, wash, shot library, one-point framing and the C14 grammar critic. Each C14 rule has a fixture that must fire.
import assert from 'node:assert'; import fs from 'node:fs'; import path from 'node:path';
import { rollAt, whipAt, washAt, sampleCamera, MAX_ROLL_DEG } from '../src/timeline.js'; import { camFrame, screenBox, corners } from '../src/camera.js';
import { compile, solveCameras, loadSets } from '../src/compile.js'; import { c3 } from '../critics/c3_storyboard.mjs'; import { c14 } from '../critics/c14_grammar.mjs'; import { makeBoxes } from '../src/boxes.js';
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a} vs ${b}`);

// 1. pure samplers
{ const tl = { fps: 30, shots: [{ f0: 0, f1: 59, intent: {} }, { f0: 60, f1: 149, intent: { roll: 6 } }], whips: [{ f: 60, dir: [1, 0], len: 0.1 }], hud: [{ kind: 'wash', t0: 1, t1: 3, alpha: 0.5, color: [1, 0, 0] }] };
  near(rollAt(tl, 1.0), 0, 1e-9, 'level on the first frame of the tilted shot'); near(rollAt(tl, 2.0 + 0.5), 6 * Math.PI / 180, 1e-9, 'full tilt after 0.5 s'); assert.ok(rollAt(tl, 2.1) > 0 && rollAt(tl, 2.1) < 6 * Math.PI / 180, 'eased in between'); assert.equal(rollAt(tl, 0.5), 0, 'a shot without roll is level');
  assert.deepEqual(whipAt(tl, 50), [0, 0]); assert.ok(whipAt(tl, 59)[0] > whipAt(tl, 57)[0], 'blur ramps up into the cut'); assert.ok(whipAt(tl, 60)[0] >= whipAt(tl, 62)[0] && whipAt(tl, 62)[0] > 0, 'and falls away after it'); assert.deepEqual(whipAt(tl, 70), [0, 0]);
  near(washAt(tl, 2)[0], 0.5, 1e-9, 'wash peaks mid-way'); assert.equal(washAt(tl, 0.5)[0], 0); console.log('PASS rollAt, whipAt, washAt'); }

// 2. camFrame with roll tilts the horizon by the roll angle; roll 0 is the old frame
{ const a = camFrame([0, 1.5, 5], [0, 1.5, 0], 35), b = camFrame([0, 1.5, 5], [0, 1.5, 0], 35, 6 * Math.PI / 180); near(a.r[1], 0, 1e-12, 'unrolled right vector is horizontal'); near(b.r[1], Math.sin(6 * Math.PI / 180), 1e-9, 'rolled right vector tilts by sin(roll)'); near(Math.hypot(...b.r), 1, 1e-9, 'still unit'); console.log('PASS camFrame roll'); }

// 3. real story, solved cameras
const root = new URL('..', import.meta.url).pathname, dir = root + '../skills/roblox-story-studio/examples/night-lamps-v3/';
const rd = f => JSON.parse(fs.readFileSync(dir + f)), defs = {}; for (const f of fs.readdirSync(root + 'sets')) defs[f.replace('.json', '')] = JSON.parse(fs.readFileSync(root + 'sets/' + f));
const prof = JSON.parse(fs.readFileSync(root + '../skills/roblox-story-studio/data/profiles.json'));
const scene = rd('scene.json'), bible = rd('bible.json'), beats = rd('beats.json'), timing = rd('voice/timing.json'), ws = loadSets(defs, scene.worlds), set = { lanes: [], colliders: Object.values(ws).flatMap(w => w.colliders) };
const make = (mut = () => { }) => { const sc = structuredClone(scene); mut(sc); const tl = compile({ bible, beats, scene: sc, timing }, ws); assert.ok(solveCameras(tl, ws).every(c => c.ok)); return tl; };
const base = make(), shots = base.shots, body = shots.find(s => s.intent.size === 'full' || s.intent.size === 'medium');

// 3a. C3 roll rule: a declared tilt passes, an over-limit tilt is an ERROR
{ const ok = make(); ok.shots.find(s => s.id === body.id).intent.roll = 5; assert.ok(!c3(ok, set).errors.some(e => e.rule === 'roll'), 'a declared 5 deg tilt is allowed');
  const bad = make(); bad.shots.find(s => s.id === body.id).intent.roll = 12; assert.ok(c3(bad, set).errors.some(e => e.rule === 'roll'), 'a 12 deg tilt is over the limit (' + MAX_ROLL_DEG + ')'); console.log('PASS C3 roll: 5 deg allowed, 12 deg ERROR'); }

// 3b. the shot library expands in the compiler; the shot's own fields win
{ const tl = make(sc => { const b = sc.beats.find(b => (b.shots || []).length); const s0 = b.shots[0]; s0.lib = 'one_point'; delete s0.size; s0.tag = 'reveal'; b.shots[1] && (b.shots[1].lib = 'dutch_climax'); });
  const sym = tl.shots.filter(s => s.intent.symmetric), dut = tl.shots.filter(s => s.intent.roll === 5); assert.ok(sym.length === 1 && dut.length <= 1, 'one_point expanded'); assert.equal(sym[0].tag, 'reveal'); console.log('PASS shot library expansion (one_point, dutch_climax)'); }
{ let msg = ''; try { make(sc => { sc.beats.find(b => (b.shots || []).length).shots[0].lib = 'nope'; }); } catch (e) { msg = e.message; } assert.ok(/unknown shot lib/.test(msg), 'an unknown lib name is refused: ' + msg); }

// 4. C14 fixtures: each one breaks exactly one grammar rule
const r0 = c14(base, prof.plan_gate, { bible }); assert.ok(r0.ok && r0.metrics.variety > 40, 'a real story scores: ' + JSON.stringify(r0.metrics)); const rules = r => r.warns.map(w => w.rule);
{ const tl = structuredClone(base); const s = tl.shots.find(x => !tl.beats[x.beat].peak && !x.tag); s.intent.roll = 6; assert.ok(rules(c14(tl, prof.plan_gate, { bible })).includes('dutch_unmotivated'), 'tilt on a non-peak shot'); console.log('PASS dutch_unmotivated'); }
{ const tl = structuredClone(base); tl.shots.filter((x, i) => i % 5 === 0).forEach(x => (x.intent.roll = 4)); assert.ok(rules(c14(tl, prof.plan_gate, { bible })).includes('dutch_many'), 'too many tilts'); console.log('PASS dutch_many'); }
{ const tl = structuredClone(base); tl.whips = [{ f: tl.shots[3].f0, dir: [1, 0], len: 0.1 }, { f: tl.shots[4].f0, dir: [-1, 0], len: 0.1 }]; const r = rules(c14(tl, prof.plan_gate, { bible })); assert.ok(r.includes('whip_unmotivated') && r.includes('whip_close'), 'untagged whips close together: ' + r); console.log('PASS whip_unmotivated, whip_close'); }
{ const tl = structuredClone(base); tl.shots.forEach(s => { s.intent.size = 'full'; s.intent.angle = 'eye'; s.intent.move = { kind: 'static' }; s.intent.subjects = [s.intent.subjects[0]]; }); const r = c14(tl, prof.plan_gate, { bible }); assert.ok(r.warns.some(w => w.rule === 'variety') && r.metrics.variety < r0.metrics.variety, 'identical framings score low: ' + r.metrics.variety); console.log('PASS variety'); }
// 4b. 180 degree line: mirror the camera of one shot across the line between two characters; C14 must see the swap
{ const tl = structuredClone(base), B = makeBoxes(tl, undefined, true); let done = false;
  const sides = new Map(); const sideOf = s => { const f = Math.round((s.f0 + s.f1) / 2), k = sampleCamera(tl, f / tl.fps), c = camFrame(k.pos, k.target, k.fov), seen = []; for (const [id, e] of Object.entries(B.at(f))) { if (e.landmark || (s.hide || []).includes(id)) continue; const b = screenBox(c, corners(e.full)); if (b.valid && b.x1 > -1 && b.x0 < 1) seen.push([id, (b.x0 + b.x1) / 2, e.feet]); } return seen.sort((a, b) => a[1] - b[1]); };
  const before = c14(tl, prof.plan_gate, { bible }).metrics.line_flips;
  for (let i = 1; i < tl.shots.length && !done; i++) { const a = sideOf(tl.shots[i]), p = sideOf(tl.shots[i - 1]); if (a.length >= 2 && p.length >= 2 && a[0][0] === p[0][0] && a.at(-1)[0] === p.at(-1)[0] && Math.abs(a[0][1] - a.at(-1)[1]) > 0.2) {
      const A = a[0][2], Z = a.at(-1)[2], dx = Z[0] - A[0], dz = Z[2] - A[2], l = Math.hypot(dx, dz), n = [-dz / l, dx / l], mir = v => { const d = (v[0] - A[0]) * n[0] + (v[2] - A[2]) * n[1]; return [v[0] - 2 * d * n[0], v[1], v[2] - 2 * d * n[1]]; }, s = tl.shots[i];
      for (const tr of ['cam.pos', 'cam.target']) for (const k of tl.tracks[tr]) if (k.t >= s.f0 / tl.fps - 1e-9 && k.t <= (s.f1 + 1) / tl.fps) k.v = mir(k.v); done = true; } }
  assert.ok(done, 'found two consecutive two-person shots to mirror'); const r = c14(tl, prof.plan_gate, { bible }); assert.ok(r.metrics.line_flips > before && r.warns.some(w => w.rule === 'line_180'), 'a mirrored camera must be reported as crossing the 180 line'); console.log('PASS line_180 (flips', before, '->', r.metrics.line_flips + ')'); }
console.log('p10_grammar ok');
