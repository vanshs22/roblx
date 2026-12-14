// v5 "The Red Car" (comedy, day, 37 s): v4-red-car with the reference-driven upgrades: day_clean look (post chain), Sculta GLB set dressing (street_day_glb),
// one-point shot on Dad at the payoff, whip into the amber-light crisis, tags for the critic. Outfit ids dropped (textured outfit assets are not in this workspace).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const D = path.dirname(fileURLToPath(import.meta.url)) + '/', SRC = D + '../v4-red-car/', rd = f => JSON.parse(fs.readFileSync(SRC + f)), wr = (f, o) => { fs.mkdirSync(path.dirname(D + f), { recursive: true }); fs.writeFileSync(D + f, JSON.stringify(o, null, 1)); };
const scene = rd('scene.json'), bible = rd('bible.json'), B = i => scene.beats.find(b => b.beat === i), sh = (i, k) => B(i).shots[k];
scene.worlds.street.set = 'street_day_glb';
Object.assign(sh(0, 0), { tag: 'hook' }); Object.assign(sh(5, 0), { whip: true, tag: 'threat' }); Object.assign(sh(8, 0), { symmetric: true, tag: 'payoff' });
bible.look = 'day_clean'; bible.pace = 'reel_short'; bible.title = 'The Red Car'; // Staging: Rae blue hoodie + cap, Dad green zip jacket + shades, Pru yellow blouse + bun; no shared colours, none red (the car is the only red thing).
const LOOKS = {
  rae: { body: 'boy', top: { kind: 'hoodie', color: '#2f7fe0' }, pants: { color: '#2d3340' }, hair: { style: 'messy', color: '#3a2a1c' }, wear: [['cap', '#2f7fe0']] },
  sam: { top: { kind: 'zip', color: '#3c6e47' }, pants: { color: '#2a2c33' }, hair: { style: 'buzz', color: '#262626' }, wear: ['shades'] },
  pru: { body: 'woman', top: { kind: 'blouse', color: '#f0c030' }, pants: { color: '#5a4a7a' }, hair: { style: 'bun', color: '#b8863c' } },
};
for (const [id, c] of Object.entries(bible.cast)) c.look = LOOKS[id] ?? { top: { kind: 'tee', color: '#6a8f4e' } };
wr('scene.json', scene); wr('bible.json', bible); wr('beats.json', rd('beats.json')); fs.mkdirSync(D + 'voice', { recursive: true }); for (const f of fs.readdirSync(SRC + 'voice')) fs.copyFileSync(SRC + 'voice/' + f, D + 'voice/' + f);
console.log('v5-red-car derived');
