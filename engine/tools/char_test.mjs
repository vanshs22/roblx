// Character test sheets: node tools/char_test.mjs <outDir> [faces|body]. Builds a tiny timeline (4 characters, one face or arm pose
// per half second), renders stills with the real player and tiles them into sheet_*.png (needs ffmpeg on PATH).
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { open, grab } from '../render.mjs';
import { NEW_FACES } from '../src/face.js';
const out = path.resolve(process.argv[2] ?? 'out/char_test'), mode = process.argv[3] ?? 'faces'; fs.mkdirSync(out, { recursive: true });
export const CAST = {
  pip: { height_m: 1.4, look: { body: 'girl', top: { kind: 'hoodie', color: '#f2c230' }, pants: { color: '#2b3a67' }, hair: { style: 'bun', color: '#2a6f6a' } } },
  nana: { height_m: 1.55, look: { body: 'woman', top: { kind: 'blouse', color: '#c9532f' }, pants: { color: '#4a3a5a' }, hair: { style: 'bun', color: '#cfcfd6' } } },
  rex: { height_m: 1.8, look: { body: 'normal', skin: '#8a6248', skinKeep: true, top: { kind: 'tee', color: '#2f7de8' }, pants: { color: '#333840' }, hair: { style: 'spiky', color: '#161616' } } },
  shade: { height_m: 1.4, look: { body: 'girl', skin: '#d8d0c4', skinKeep: true, eyeColor: '#050505', voidEyes: true, top: { kind: 'hoodie', color: '#f2c230' }, pants: { color: '#2b3a67' }, hair: { style: 'bun', color: '#2a6f6a' } } },
};
const FACES = ['neutral', 'laugh', 'shock', 'grin', 'worried', 'sad', 'angry', ...NEW_FACES], POSES = ['down', 'up', 'point', 'stop', 'hold_out', 'on_chin', 'hand_on_chest', 'cover_face'];
const ARM = { down: [0, 0.1], up: [-3.0, 0.2], point: [-1.57, 0.1], stop: [-1.5, 0.3], hold_out: [-1.2, 0.5], on_chin: [-2.3, 0.2], hand_on_chest: [-1.0, -0.2], cover_face: [-2.6, 0.1] };
const pose = (a) => ({ t: 0, v: [ARM[a][0], 0, ARM[a][1]] });
const per = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const n = mode === 'faces' ? FACES.length : POSES.length, tracks = { 'cam.pos': [{ t: 0, v: mode === 'faces' ? [0, 1.5, 1.15] : [0, 1.0, 4.3] }], 'cam.target': [{ t: 0, v: mode === 'faces' ? [0, 1.45, 0] : [0, 0.85, 0] }], 'cam.fov': [{ t: 0, v: mode === 'faces' ? 30 : 34 }] };
const ids = Object.keys(CAST), xs = { pip: -1.4, nana: -0.45, rex: 0.5, shade: 1.4 };
for (const id of ids) { const x = mode === 'faces' ? (id === (process.argv[4] ?? 'nana') ? 0 : 60) : xs[id]; Object.assign(tracks, { [id + '.pos']: [{ t: 0, v: [x, 0, 0] }], [id + '.rotY']: [{ t: 0, v: 0 }], [id + '.noblink']: [{ t0: 0, t1: 99 }] })
  tracks[id + '.face'] = per(n, (i) => ({ t: i * 0.5, expr: mode === 'faces' ? FACES[i] : 'smile' }))
  if (mode === 'body') for (const s of ['L', 'R']) tracks[`${id}.j.shoulder${s}`] = per(n, (i) => ({ t: i * 0.5, v: (s === 'L' ? [pose(POSES[(i + ids.indexOf(id)) % n]).v[0], 0, pose(POSES[(i + ids.indexOf(id)) % n]).v[2]] : [pose(POSES[(i + ids.indexOf(id) + 3) % n]).v[0], 0, -pose(POSES[(i + ids.indexOf(id) + 3) % n]).v[2]]) })) }
const tl = { fps: 30, duration: n * 0.5 + 0.5, characters: CAST, tracks, speech: [] }
fs.writeFileSync(path.join(out, 'timeline.json'), JSON.stringify(tl));
const { p, close } = await open('player.html', 540, 960, { dirs: { '/data/': out }, query: '&tl=/data/timeline.json' });
const chars = mode === 'faces' ? ids : ['all']
for (let i = 0; i < n; i++) { const { png } = await grab(p, i * 15 + 8); fs.writeFileSync(path.join(out, `s${String(i).padStart(2, '0')}.png`), png) }
await close()
const cols = 6, label = mode === 'faces' ? FACES : POSES
spawnSync('ffmpeg', ['-loglevel', 'error', '-y', '-pattern_type', 'glob', '-i', path.join(out, 's*.png'), '-vf', `scale=270:480,tile=${cols}x${Math.ceil(n / cols)}`, path.join(out, `sheet_${mode}.png`)], { stdio: 'inherit' })
console.log(label.map((l, i) => i + ':' + l).join(' '))
