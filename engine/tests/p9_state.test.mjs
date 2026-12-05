// P9: character state. A posture persists until an explicit stance change; hiding is measured; narration verbs must be shown.
// Regression story: the "hide behind the flower crates" sequence of examples/night-lamps-v2 (the v1 plan only played a 1.3 s cower emote in the open street, shown here as a plan with no hide action).
import fs from 'node:fs'; import path from 'node:path';
import { compile, loadSets } from '../src/compile.js'; import { c0 } from '../critics/c0_state.mjs';
const root = new URL('..', import.meta.url).pathname, dir = path.join(root, '../skills/roblox-story-studio/examples/night-lamps-v2/');
const rd = f => JSON.parse(fs.readFileSync(dir + f)), defs = {}; for (const f of fs.readdirSync(path.join(root, 'sets'))) defs[f.replace('.json', '')] = JSON.parse(fs.readFileSync(path.join(root, 'sets', f)));
const scene = rd('scene.json'), bible = rd('bible.json'), beats = rd('beats.json'), timing = rd('voice/timing.json'), ws = loadSets(defs, scene.worlds);
const build = sc => compile({ bible, beats, scene: sc, timing }, ws), check = tl => c0(tl, ws, { beats, sceneBeats: sc0.beats });
const sc0 = scene, ok = check(build(scene)), assert = (c, m) => { if (!c) { console.error('FAIL p9: ' + m); process.exit(1); } };
assert(ok.ok, 'the v2 plan must pass C0: ' + ok.errors.map(e => e.msg).join(' | '));
assert(ok.facts.length === 2 && ok.facts.every(f => f.crouched >= 0.95 && f.hidden >= 0.45), 'both kids crouched and at least 45 % hidden: ' + JSON.stringify(ok.facts));

// 1. the old behaviour: "hid" with no hide or stance action must be reported as not shown
const old = structuredClone(scene), b8 = old.beats.find(b => b.beat === 8); b8.do = b8.do.filter(a => a.act !== 'hide' && a.act !== 'peek'); delete b8.expect;
for (const b of old.beats) if (b.beat > 8) delete b.expect;
const r1 = c0(build(old), ws, { beats, sceneBeats: old.beats });
assert(r1.errors.some(e => e.rule === 'narration_unshown' && e.beat === 8), 'a hide line with no hide action must fail C0 (narration_unshown)');

// 2. a walk while crouched is refused at compile time (no silent stand-up)
const bad = structuredClone(scene), b9 = bad.beats.find(b => b.beat === 9); b9.do.push({ act: 'walk', who: 'me', to: [10, -8], at: 't:0.5', speed: 1.2 });
let msg = ''; try { build(bad); } catch (e) { msg = e.message; } assert(/cannot walk/.test(msg), 'walking while crouched must be refused: ' + msg);

// 3. an emote while crouched keeps the crouch (a laugh is merged with the stance, not reset to standing)
const keep = structuredClone(scene), b9k = keep.beats.find(b => b.beat === 9); b9k.do.push({ act: 'emote', kind: 'laugh', who: 'me', at: 't:0.1', dur: 0.8 });
const r3 = check(build(keep)); assert(!r3.errors.some(e => e.rule === 'posture_reset'), 'an emote must not stand a crouching character up: ' + r3.errors.map(e => e.msg).join(' | '));
// 4. the detector is not vacuous: forge a silent stand-up in the compiled tracks and C0 must see it
const forged = build(scene), py = forged.tracks['me.pelvisY']; py.push({ t: 50.0, v: py.at(-1).v, e: 'hold' }, { t: 50.3, v: 2.0, e: 'hold' }); py.sort((x, y) => x.t - y.t);
const r4 = check(forged); assert(r4.errors.some(e => e.rule === 'posture_reset'), 'a forged stand-up must be reported as posture_reset');
console.log('p9 ok: C0 passes the hide plan, fails the old one, refuses walk-while-crouched, keeps crouch through emotes');
