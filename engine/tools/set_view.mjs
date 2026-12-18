// Look at a set before writing a story on it: renders several camera views with the real player, post chain and mood.
// Usage: node tools/set_view.mjs <set> <mood> <outDir> [look]    e.g. node tools/set_view.mjs town_square_night horror out/sv teal_night
// Views are VIEWS below (pos -> target, fov); a set can add "views" to its JSON to override. Writes <outDir>/v*.png and sheet.png (needs python+PIL for the sheet).
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { open, grab } from '../render.mjs';
const [set, mood, out, look = 'auto'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const def = JSON.parse(fs.readFileSync(new URL(`../sets/${set}.json`, import.meta.url)));
const VIEWS = def.views || [{ n: 'plaza_wide', p: [0, 2.2, 22], t: [0, 7, -26], fov: 40 }, { n: 'tower_low', p: [0, 0.6, -6], t: [0, 9, -26], fov: 55 }, { n: 'street_left', p: [-8, 1.6, 12], t: [-23, 2.6, 0], fov: 38 }, { n: 'street_right', p: [8, 1.6, -10], t: [24, 3, 6], fov: 38 }, { n: 'clock', p: [0, 6, -12], t: [0, 8.6, -22], fov: 28 }, { n: 'ground_lights', p: [-9, 0.8, 18], t: [-15, 1.5, -4], fov: 45 }];
const dir = path.resolve(out, '_tl'); fs.mkdirSync(dir, { recursive: true });
for (const v of VIEWS) {
  const tl = { fps: 30, duration: 1, characters: {}, props: {}, walks: [], look, worlds: [{ id: 'w', t0: 0, t1: 1, origin: [0, 0, 0], set, mood }], shots: [{ id: 's', f0: 0, f1: 29, world: 'w', intent: { subjects: [], size: 'wide' } }], beats: [], speech: [], effects: [], hud: [],
    tracks: { 'cam.pos': [{ t: 0, v: v.p }], 'cam.target': [{ t: 0, v: v.t }], 'cam.fov': [{ t: 0, v: v.fov }] } };
  fs.writeFileSync(path.join(dir, 'timeline.json'), JSON.stringify(tl));
  const { p, close } = await open('player.html', 540, 960, { dirs: { '/data/': dir }, query: '&tl=/data/timeline.json' });
  const { png } = await grab(p, 3); fs.writeFileSync(path.join(out, v.n + '.png'), png); await close(); console.log('view', v.n);
}
fs.writeFileSync(path.join(out, 'views.txt'), VIEWS.map(v => v.n).join('\n'));
