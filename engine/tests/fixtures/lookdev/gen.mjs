// Look-dev fixture: one pair of characters in every set/mood, to compare lighting, depth and grade. Usage: node tests/fixtures/lookdev/gen.mjs <outDir>
import fs from 'node:fs'; const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const W = JSON.parse(process.env.LOOKDEV || 'null') || [['park_day', 'day', [-2, 1.2], [0.5]], ['park_day', 'golden', [-2, 1.2], [0.5]], ['street', 'day', [0, -6], [0]], ['street_night', 'night', [-6, -7], [0]], ['town_night', 'horror', [-8, -6.6], [0]], ['park_day', 'dusk', [-9, 3.2], [0]], ['bakery_in', 'interior', [0, 1], [3.14]]];
const worlds = {}, beats = [], lines = [];
W.forEach(([set, mood, at, rot], i) => { worlds['w' + i] = { set, mood, origin: [i * 1000, 0, 0] };
  beats.push({ beat: i, world: 'w' + i, place: { a: { at, rotY: rot[0] }, b: { at: [at[0] + 1.3, at[1] + 0.2], rotY: rot[0] + 0.4 } }, ir: { loc: set + ' ' + mood, purpose: 'look-dev', chars: 'stand' }, do: [{ act: 'face', who: 'a', v: 'smile', at: 'start' }],
    shots: [{ subjects: ['a', 'b'], size: 'wide', angle: 'eye', at: 'start', purpose: 'wide look' }, { subjects: ['a'], size: 'full', angle: 'eye', at: 'w:two', purpose: 'full look' }] });
  lines.push({ id: 'l' + i, line: `Look number ${i}. Two kids here.`, pad: 0.2 }); });
fs.writeFileSync(out + '/scene.json', JSON.stringify({ worlds, beats })); fs.writeFileSync(out + '/beats.json', JSON.stringify(lines));
fs.writeFileSync(out + '/bible.json', JSON.stringify({ title: 'lookdev', profile: 'comedy', cast: {
  a: { height_m: 1.4, look: { body: 'boy', top: { kind: 'hoodie', color: '#c0392b' }, pants: { kind: 'jeans', color: '#1c2a4a' }, hair: { style: 'messy', color: '#3a2620' } } },
  b: { height_m: 1.25, look: { body: 'girl', top: { kind: 'tee', color: '#f5b041' }, pants: { kind: 'skirt', color: '#6b4a34' }, hair: { style: 'pigtails', color: '#b5651d' } } } }, facts: [] }));
