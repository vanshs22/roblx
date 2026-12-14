// "Nine O'Clock" (Part 1 teaser, 10 s): written fresh in the reference voice (first person, past tense, 2-6 word fragments, hook inside 3 s) for the Sculta + three.js engine.
// Night street dressed with Sculta GLB backgrounds (set street_night_v3), teal_night post look, shot library: one-point portrait, whip into the dread shot, dutch tilt + red wash.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const D = path.dirname(fileURLToPath(import.meta.url)) + '/', wr = (f, o) => fs.writeFileSync(D + f, JSON.stringify(o, null, 1));
const face = (who, v, at = 'start') => ({ act: 'face', who, v, at }), em = (kind, who, at = 'start', o = {}) => ({ act: 'emote', kind, who, at, ...o }), arm = (who, side, pose, at = 'start') => ({ act: 'arm', who, side, pose, at });
const lamp = (i, to, at, o = {}) => ({ act: 'lamp', i, to, at, ...o }), sfx = (kind, at, gain = 1) => ({ act: 'sfx', kind, at, gain }), look = (who, at, t, o = {}) => ({ act: 'lookat', who, at, ...(typeof t === 'string' ? { at_t: t } : {}), ...o });
const badge = (label, value, at, x = 0.5, y = 0.2) => ({ act: 'badge', label, value, at, x, y });
const S = (subjects, size, at, purpose, o = {}) => ({ subjects: [].concat(subjects), size, angle: 'eye', at, purpose, ...o });
const ME = [-8, -6.6], JU = [-6.6, -6.6];
const beats = [], B = (beat, o) => beats.push({ beat, world: 'town', mood: 'horror', ...o });
B(0, { place: { me: { at: ME, rotY: 0 }, juno: { at: JU, rotY: 0 }, lamplighter: { at: [24.6, -7.4], rotY: -1.57 } },
  ir: { loc: 'the town street at nine o\'clock', purpose: 'hook: the lamplighter under the far lamp, which dies', chars: 'the lamplighter holds his lantern under lamp4; it flickers and goes out' },
  do: [face('lamplighter', 'sleepy'), arm('lamplighter', 'R', 'hold_out', 'start'), lamp(4, 0.6, 't:0.35', { dur: 0.1, sfx: false }), lamp(4, 1, 't:0.6', { dur: 0.1, sfx: false }), badge('Time', '9:00 PM', 'start'), lamp(4, 0, 'w:die', { dur: 0.25 }), sfx('stinger', 'w:die', 0.5)],
  shots: [S(['lamp4', 'lamplighter'], 'wide', 'start', 'frame 1: a tall figure in a top hat under the far lamp, holding a lantern', { angle: 'low', move: { kind: 'snap', amount: 0.2, dur: 0.4 }, newPlace: true, tag: 'hook', foreground: ['me', 'juno'] }),
    S('lamplighter', 'full', 'w:first', 'he looks down the street: the lamp above him flickers', { angle: 'ground', tag: 'dread' }),
    S('lamp4', 'landmark', 'w:die', 'the first lamp dies', { angle: 'low', insert: true, anchor: false })] });
B(1, { place: {}, ir: { loc: 'the street', purpose: 'rule: each lamp that dies, the lamplighter walks closer to the kids', chars: 'the two kids stand under lamp1 and watch; lamps 3 and 2 die in turn while the lamplighter walks toward them' },
  do: [face('me', 'worried', 'start'), face('juno', 'scared', 'start'), look('me', 'lamp3', 'start', { dur: 0.4 }), look('juno', 'lamp3', 'start', { dur: 0.4 }), lamp(3, 0, 'w:after', { dur: 0.2 }), lamp(2, 0, 'w:closer', { dur: 0.2 }), sfx('stinger', 'w:closer', 0.4), { act: 'walk', who: 'lamplighter', to: [14.5, -7.4], at: 'start', speed: 3.6 }],
  shots: [S('lamplighter', 'medium', 'start', 'he walks toward the kids under the dying lamps, tall in the dark', { angle: 'low', tag: 'dread', move: { kind: 'follow', amount: 1 }, lens: 35 }), S(['me', 'juno'], 'wide', 'w:closer', 'two small kids on an empty street as the lamps go out', { newPlace: true, angle: 'ground' })] });
B(2, { place: {}, ir: { loc: 'under lamp1', purpose: 'cliffhanger: Juno whispers; the lamp above them dies', chars: 'Juno grips my hand and whispers; I freeze' },
  do: [{ act: 'walk', who: 'lamplighter', to: [1, -7.4], at: 'start', speed: 4.2 }, arm('juno', 'R', 'point', 'start'), face('juno', 'scared', 'start'), em('gulp', 'me', 'w:look'), face('me', 'scared', 'w:look'), lamp(1, 0, 'w:whispered', { dur: 0.2 }), sfx('stinger', 'w:whispered', 0.6), { act: 'wash', at: 'w:whispered', color: [0.9, 0.18, 0.15], alpha: 0.38, dur: 1.4 }],
  shots: [S('juno', 'face', 'start', 'Juno grips his hand, eyes on the dark', { symmetric: true, tag: 'reveal', crop: true, lens: 50 }),
    S('me', 'face', 'w:look', 'he freezes: he knows what is behind them', { crop: true, whip: true, tag: 'threat' }),
    S('lamplighter', 'full', 'w:whispered', 'the last lamp goes out, the lamplighter looms right behind them', { angle: 'low', hold: true, lens: 35, insert: true, anchor: false, roll: 5, tag: 'dread' })] });
beats[1].peak = false; beats[2].peak = true; beats[0].peak = true;
const scene = { music: { mood: 'dark' }, worlds: { town: { set: 'street_night_v3', mood: 'horror', origin: [0, 0, 0], rim: 0.4 } }, beats };
const LOOK = {
  me: { body: 'boy', top: { kind: 'hoodie', color: '#e8a91e' }, pants: { color: '#2b3550' }, hair: { style: 'messy', color: '#2a1d16' }, wear: [['beanie', '#e8a91e']] },
  juno: { body: 'girl', top: { kind: 'jacket', color: '#e8607a' }, pants: { color: '#3a3f5c' }, hair: { style: 'pigtails', color: '#5a3b22' } },
  lamplighter: { body: 'man', top: { kind: 'jacket', color: '#15161c' }, pants: { color: '#101114' }, hair: { style: 'none' }, wear: ['tophat'] },
};
const bible = { title: "Nine O'Clock (Part 1 teaser)", profile: 'horror', pace: 'reel_short', look: 'teal_night', part: { n: 1 }, voice: { name: 'en-US-AvaNeural', rate: '+32', pitch: '-6Hz' }, keys: ['lamp', 'die', 'closer', 'look', 'whispered'], captionColors: ['#ffd21f', '#ff8a1f'],
  rule: 'when the lamps die, do not look back', cast: { me: { height_m: 1.5, look: LOOK.me, name: 'Me', role: 'the narrator, yellow hoodie' }, juno: { height_m: 1.1, look: LOOK.juno, name: 'Juno', role: 'little sister, coral jacket, pigtails' }, lamplighter: { height_m: 2.3, look: LOOK.lamplighter, name: 'The lamplighter', role: 'tall, black coat, top hat, lantern' } },
  props: { lantern: { size_m: 0.45, start: { char: 'lamplighter', socket: 'handR' } } }, facts: [] };
const lines = [['hook', "Nine o'clock. I watched the first lamp die.", 0.3], ['rule', 'I counted. Lamp after lamp, he came closer.', 0.25], ['button', "Juno gripped my hand. Don't look back, she whispered.", 0.9]];
wr('scene.json', scene); wr('bible.json', bible); wr('beats.json', lines.map(([job, line, pad], i) => ({ id: 'b' + i, job, line, pad, ...(i === 2 ? { withheld: true } : {}) })));
console.log('teaser written');
