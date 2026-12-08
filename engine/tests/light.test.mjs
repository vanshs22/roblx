// Night interior + practical light: a night room (bakery_in, mood night, set lamps dimmed to 0.15) must read dark, and a lantern prop with lit=1
// must visibly light it. One frame with the lantern unlit, one lit, measured in L* (the units of profiles.json look_targets.mood_bands).
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { open, grab } from '../render.mjs'; import { tone } from '../tools/tone.mjs';
const band = JSON.parse(fs.readFileSync(new URL('../../skills/roblox-story-studio/data/profiles.json', import.meta.url))).look_targets.mood_bands.night;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'light-')), fps = 30;
const tl = { fps, duration: 3, worlds: [{ id: 'room', set: 'bakery_in', mood: 'night', origin: [0, 0, 0], t0: 0, t1: 10 }], characters: {}, effects: [], hud: [], shots: [],
  tracks: { 'cam.pos': [{ t: 0, v: [0, 2.2, 4] }], 'cam.target': [{ t: 0, v: [0, 1.2, -1] }], 'cam.fov': [{ t: 0, v: 55 }] },
  lamps: [{ i: 'all', t0: 0, t1: 0.01, to: 0.15 }],
  props: { lantern: { kind: 'lantern', size_m: 0.35, stages: [{ t0: 0, world: [0, 1.13, -1.0] }], lit: [{ t: 0, v: 0 }, { t: 1, v: 0 }, { t: 1.2, v: 1 }] } } };
fs.writeFileSync(path.join(dir, 'timeline.json'), JSON.stringify(tl));
const { p, close } = await open('player.html', 270, 480, { dirs: { '/data/': dir }, query: '&tl=/data/timeline.json' });
const off = tone((await grab(p, 6)).png), on = tone((await grab(p, 2 * fps)).png); await close(); fs.rmSync(dir, { recursive: true });
const fail = m => { console.error('FAIL light: ' + m, JSON.stringify({ off, on })); process.exit(1); };
if (!(off.mean <= band.mean_L[1])) fail(`the unlit night room must be under the night ceiling L* ${band.mean_L[1]}`);
if (!(off.p95 <= band.p95_max)) fail(`the unlit night room's p95 must be under ${band.p95_max}`);
if (!(on.mean - off.mean >= 6)) fail('lighting the lantern must brighten the room by at least 6 L*');
console.log(`light ok: night room L* ${off.mean.toFixed(1)} (p95 ${off.p95.toFixed(0)}) unlit, ${on.mean.toFixed(1)} lit`);
