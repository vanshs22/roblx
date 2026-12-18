// Render a contact sheet of head close-ups, one per expression, through the real player (head mesh, lighting, post).
// Usage: node tools/face_sheet.mjs <outDir> [expr ...]    e.g. node tools/face_sheet.mjs out/faces worried scared angry grin
// Writes <outDir>/<expr>.png and <outDir>/sheet.png. A cast member is described by LOOK below (edit to test a look).
import fs from 'node:fs'; import path from 'node:path'; import { open, grab } from '../render.mjs';
const [out, ...ex] = process.argv.slice(2); const EXPR = ex.length ? ex : ['neutral', 'happy', 'grin', 'laugh', 'sad', 'cry', 'worried', 'scared', 'shock', 'angry', 'smug', 'sleepy'];
fs.mkdirSync(out, { recursive: true });
const LOOK = JSON.parse(process.env.LOOK || '{"body":"boy","skin":"#f2c79c","top":{"kind":"hoodie","color":"#e8a91e"},"pants":{"color":"#2b3550"},"hair":{"style":"messy","color":"#2a1d16"}}');
const dir = path.resolve(out, '_tl'); fs.mkdirSync(dir, { recursive: true });
const CAM = [0, 1.3, 1.7], TGT = [0, 1.27, 0];
for (const e of EXPR) {
  const tl = { fps: 30, duration: 1, characters: { kid: { height_m: 1.5, look: LOOK } }, props: {}, walks: [], worlds: [{ id: 'w', t0: 0, t1: 1, origin: [0, 0, 0], set: 'park_day', mood: 'day' }], shots: [{ id: 's', f0: 0, f1: 29, world: 'w', intent: { subjects: ['kid'], size: 'face' } }], beats: [], speech: [], effects: [], hud: [],
    tracks: { 'kid.pos': [{ t: 0, v: [0, 0, 0] }], 'kid.rotY': [{ t: 0, v: 0 }], 'kid.face': [{ t: 0, expr: e }], 'kid.noblink': [{ t0: 0, t1: 9 }], 'cam.pos': [{ t: 0, v: CAM }], 'cam.target': [{ t: 0, v: TGT }], 'cam.fov': [{ t: 0, v: 32 }] } };
  fs.writeFileSync(path.join(dir, 'timeline.json'), JSON.stringify(tl));
  const { p, close } = await open('player.html', 540, 540, { dirs: { '/data/': dir }, query: '&tl=/data/timeline.json&nopost' });
  const { png } = await grab(p, 3); fs.writeFileSync(path.join(out, e + '.png'), png); await close(); console.log('face', e);
}
fs.writeFileSync(path.join(out, 'list.txt'), EXPR.join('\n'));
