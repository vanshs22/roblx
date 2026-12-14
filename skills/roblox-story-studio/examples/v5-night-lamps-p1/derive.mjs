// v5 Part 1 of "Night Lamps": the first 6 beats of night-lamps-v3 (hook, rule, cost, Juno, want, crisis), 37 s, ending on a cliffhanger. Reference-driven upgrades:
// teal-night look (post chain), wet town set with Sculta GLB props, Part tag + end card, shot library (one-point portrait, whip into the threat, dutch tilt + red wash on the last shot).
// Characters are built from colours (the textured outfit assets are not in this workspace): outfit ids are dropped from the bible.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const D = path.dirname(fileURLToPath(import.meta.url)) + '/', SRC = D + '../night-lamps-v3/', N = 6, rd = f => JSON.parse(fs.readFileSync(SRC + f)), wr = (f, o) => { fs.mkdirSync(path.dirname(D + f), { recursive: true }); fs.writeFileSync(D + f, JSON.stringify(o, null, 1)); };
const beats = rd('beats.json').slice(0, N), scene = rd('scene.json'), bible = rd('bible.json'), timing = rd('voice/timing.json');
scene.beats = scene.beats.filter(b => b.beat < N); scene.worlds.town.set = 'town_night_glb'; if (scene.worlds.town2) scene.worlds.town2.set = 'town_night_glb';
for (const w of Object.values(scene.worlds)) if (w.mood === 'dusk') w.look = 'warm_amber';   // the park beat keeps its dusk colours
const B = i => scene.beats.find(b => b.beat === i), sh = (i, k) => B(i).shots[k];
Object.assign(sh(0, 0), { tag: 'hook' }); Object.assign(sh(3, 0), { symmetric: true, tag: 'example', angle: 'eye' });   // one-point portrait of Juno
Object.assign(sh(5, 0), { whip: true, tag: 'threat' });                                                                  // the cut to the first lamp going dark is whip-blurred
const last = B(5).shots.at(-1); Object.assign(last, { roll: 5, tag: 'dread', hold: true, fx: [...(last.fx || []), { act: 'wash', color: [0.9, 0.18, 0.15], alpha: 0.4, dur: 1.8, after: 0.1 }] });   // dutch tilt + red wash on the last line
B(5).peak = true;
bible.facts = bible.facts.filter(f => ['F1'].includes(f.id)); bible.look = 'teal_night'; bible.pace = 'reel_short'; bible.part = { n: 1 }; bible.end_card = { text: 'Part 2 soon', sub: 'Follow for part 2' }; bible.title = 'Night Lamps, Part 1';
// Staging: one garment colour + one silhouette feature per character, none shared (the references: green striped sweater + spiky hair; red suit + fedora; cyan goggles).
// The textured outfit assets are not in this workspace, so each look is built from colours, a body type, a hair style and a wearable.
const LOOKS = {
  me: { body: 'boy', top: { kind: 'hoodie', color: '#e8a91e' }, pants: { color: '#2b3550' }, hair: { style: 'messy', color: '#2a1d16' }, wear: [['beanie', '#e8a91e']] },        // warm yellow pops against the teal night
  juno: { body: 'girl', top: { kind: 'jacket', color: '#e8607a' }, pants: { color: '#3a3f5c' }, hair: { style: 'pigtails', color: '#5a3b22' } },                               // coral jacket, pigtails
  lamplighter: { body: 'man', top: { kind: 'jacket', color: '#15161c' }, pants: { color: '#101114' }, hair: { style: 'none' }, wear: ['tophat'], face: 'neutral' },         // tall black coat and top hat: the silhouette under the lamp
};
for (const [id, c] of Object.entries(bible.cast)) c.look = LOOKS[id] ?? { top: { kind: 'tee', color: '#6a8f4e' } };
timing.lines = timing.lines.slice(0, N); timing.duration = +(timing.lines.at(-1).end + 1.4).toFixed(3);
wr('beats.json', beats); wr('scene.json', scene); wr('bible.json', bible); wr('voice/timing.json', timing);
for (const f of fs.readdirSync(SRC + 'voice')) if (/^(line-0[0-5]|pad-.*)\.mp3$|^gap\.mp3$/.test(f)) { fs.mkdirSync(D + 'voice', { recursive: true }); fs.copyFileSync(SRC + 'voice/' + f, D + 'voice/' + f); }
console.log('v5-night-lamps-p1:', beats.length, 'beats, voice', timing.duration, 's');
