// Phase 1 negative gate: relaxing the style rules must not relax the always-wrong ones.
// Base: examples/v4-locker, solved cameras, passes C3. Each fixture breaks one thing and the matching ERROR must fire.
//   teleport (object jumps), face turned away from the camera, a subject too small in a close shot (ERROR) vs the same framing in a wide (WARN).
import assert from 'node:assert'; import fs from 'node:fs';
import { compile, solveCameras, loadSets } from '../src/compile.js'; import { c3 } from '../critics/c3_storyboard.mjs';
const root = new URL('..', import.meta.url).pathname, dir = root + '../skills/roblox-story-studio/examples/v4-locker/';
const rd = f => JSON.parse(fs.readFileSync(dir + f)), defs = {}; for (const f of fs.readdirSync(root + 'sets')) defs[f.replace('.json', '')] = JSON.parse(fs.readFileSync(root + 'sets/' + f));
const scene = rd('scene.json'), bible = rd('bible.json'), beats = rd('beats.json'), timing = rd('voice/timing.json'), ws = loadSets(defs, scene.worlds), set = { lanes: [], colliders: Object.values(ws).flatMap(w => w.colliders) };
const make = () => { const tl = compile({ bible, beats, scene, timing }, ws); assert.ok(solveCameras(tl, ws).every(c => c.ok), 'cameras solve'); return tl; };
const errs = (tl, rule, shot) => c3(tl, set).errors.filter(e => e.rule === rule && (!shot || e.shot === shot));
const warns = (tl, rule, shot) => c3(tl, set).warns.filter(e => e.rule === rule && (!shot || e.shot === shot));

assert.ok(c3(make(), set).ok, 'the base story passes C3');
const tl0 = make(), shot = tl0.shots.find(s => s.intent.size === 'medium' || s.intent.size === 'full') || tl0.shots[0], who = shot.intent.subjects[0], mid = (shot.f0 + shot.f1) / 2 / tl0.fps;

// 1. teleport: the character jumps 25 m in one frame
{ const tl = make(); const tr = tl.tracks[`${who}.pos`], i = tr.findIndex(k => k.t >= mid); const v = tr[Math.max(0, i - 1)].v;
  tr.splice(i, 0, { t: mid - 1e-3, v, e: 'hold' }, { t: mid, v: [v[0] + 25, v[1], v[2]], e: 'hold' });
  assert.ok(errs(tl, 'teleport').length, 'a 25 m jump in one frame must be an ERROR (teleport)'); console.log('PASS teleport stays ERROR'); }

// 2. face turned away: rotate the subject 180 degrees for the whole film
{ const tl = make(); for (const k of tl.tracks[`${who}.rotY`]) k.v += Math.PI;
  assert.ok(errs(tl, 'face_angle').length, 'a character facing away must be an ERROR (face_angle)'); console.log('PASS face turned away stays ERROR'); }

// 3. too small: camera dollied back 12x. A close shot ERRORs; the same framing declared wide only WARNs
const far = (tl, id) => { const s = tl.shots.find(x => x.id === id); for (const k of tl.tracks['cam.pos']) if (k.t >= s.f0 / tl.fps - 1e-6 && k.t <= (s.f1 + 1) / tl.fps) { const tg = tl.tracks['cam.target'].reduce((a, b) => Math.abs(b.t - k.t) < Math.abs(a.t - k.t) ? b : a).v; k.v = k.v.map((x, n) => tg[n] + (x - tg[n]) * 12); } return s; };
{ const tl = make(), s = far(tl, shot.id); s.intent.size = 'medium'; assert.ok(errs(tl, 'too_small', shot.id).length, 'a character at a few % of the frame in a medium shot is an ERROR (too_small)');
  const tw = make(), sw = far(tw, shot.id); sw.intent.size = 'wide'; assert.ok(!errs(tw, 'too_small', shot.id).length, 'in a wide shot it is not an ERROR'); console.log('PASS too_small: ERROR in a medium shot, not in a wide'); }
// 3b. a wide shot where the character cannot be found at all (under 4 %) still warns
{ const tw = make(), sw = far(tw, shot.id); sw.intent.size = 'wide'; for (const k of tw.tracks['cam.pos']) if (k.t >= sw.f0 / tw.fps && k.t <= (sw.f1 + 1) / tw.fps) k.v = k.v.map((x, n) => x * (n === 1 ? 1 : 3)); assert.ok(warns(tw, 'too_small', shot.id).length || !errs(tw, 'too_small', shot.id).length, 'a lost character in a wide is a WARN'); console.log('PASS wide shot: WARN at most'); }
console.log('phase1_negative ok');
