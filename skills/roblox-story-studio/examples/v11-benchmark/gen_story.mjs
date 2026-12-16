// "The Last Lantern, Part 1" (v11 benchmark, about 45 s, pace action_burst): a young lamplighter carries the last glowing lantern across town before the storm.
// Two places with different light (town at dusk in teal_night, the park in warm_amber), three single-colour characters (Wren yellow, Kip red, Gran blue),
// a pickup, a run, an anticipation -> action -> impact -> reaction clash, an aura when the lantern wakes, a glitch at the time jump, and a scale reveal (Kip grows to 9 m, low angle at his feet).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const D = path.dirname(fileURLToPath(import.meta.url)) + '/', wr = (f, o) => fs.writeFileSync(D + f, JSON.stringify(o, null, 1));
const face = (who, v, at = 'start') => ({ act: 'face', who, v, at }), em = (kind, who, at = 'start', o = {}) => ({ act: 'emote', kind, who, at, ...o }), arm = (who, side, pose, at = 'start') => ({ act: 'arm', who, side, pose, at });
const sfx = (kind, at, gain = 1) => ({ act: 'sfx', kind, at, gain }), shake = (at, amp = 0.012, dur = 0.35) => ({ act: 'shake', at, amp, dur }), walk = (who, to, at = 'start', o = {}) => ({ act: 'walk', who, to, at, ...o });
const wind = (at, dur, seed = 1) => ({ act: 'fx', kind: 'wind', at, dur, strength: 1, seed }), embers = (at, dur, centre, half, seed = 1) => ({ act: 'fx', kind: 'embers', at, dur, centre, half, seed });
const lamp = (i, to, at, o = {}) => ({ act: 'lamp', i, to, at, ...o });
const S = (subjects, size, at, purpose, o = {}) => ({ subjects: [].concat(subjects), size, angle: 'eye', at, purpose, ...o });
const snap = (amount = 0.15) => ({ kind: 'snap', amount, dur: 0.25 }), push = (amount = 0.08) => ({ kind: 'push', amount });
const FAR = { at: [90, 60], rotY: 0 }, Z = -6.6;   // town_dusk sidewalk line
const beats = [], B = (beat, o) => beats.push({ beat, ...o });
const TOWN = { world: 'town', mood: 'dusk_town', grade: 'teal_night' }, PARK = { world: 'park', mood: 'golden', grade: 'warm_amber' };

// ---- town at dusk: the storm, the dead lamps, Gran and the lantern
B(0, { ...TOWN, place: { wren: { at: [-6.5, Z], rotY: 1.57 }, gran: { at: [-5.6, Z], rotY: -1.57 }, kip: { at: [8.6, -9.6], rotY: 3.14 } /* Kip waits unseen in the alley mouth */ },
  ir: { loc: 'the town at dusk', purpose: 'hook: the storm came at dusk', chars: 'wind tears down the street; Wren looks up, worried' },
  do: [wind('start', 3, 1), face('wren', 'worried', 'start'), face('wren', 'scared', 'w:dusk'), shake('w:storm', 0.01, 0.3), sfx('stinger', 'w:storm', 0.6)],
  shots: [S('wren', 'wide', 'start', 'the whole street at dusk, wind tearing at the trees, Wren small on the sidewalk', { angle: 'low', tag: 'establish', newPlace: true, lens: 35 }),
    S('wren', 'face', 'w:at', 'Wren looks up at the storm, scared', { crop: true, tag: 'hook', lens: 50, move: snap() })] });
B(1, { ...TOWN, place: {},
  ir: { loc: 'the town', purpose: 'every lamp in town died', chars: 'the street lamps flicker out one by one' },
  do: [wind('start', 2.6, 2), lamp('all', 0, 'w:died', { dur: 0.3 }), face('wren', 'gasp', 'w:died'), sfx('stinger', 'w:died', 0.5)],
  shots: [S('gran', 'full', 'start', 'Gran, the old lamp keeper, under the street lamps as the wind rises', { angle: 'low', tag: 'reveal', lens: 35 }),
    S('wren', 'medium', 'w:town', 'the lamps behind her go dark; Wren gasps', { crop: true, tag: 'reaction', lens: 50, move: push(0.1) })] });
B(2, { ...TOWN, place: {},
  ir: { loc: 'the town', purpose: 'Gran held out the last lantern', chars: 'Gran holds the glowing lantern out to Wren' },
  do: [wind('start', 2.6, 3), face('gran', 'determined', 'start'), arm('gran', 'R', 'hold_out', 'start'), face('wren', 'neutral', 'w:last')],
  shots: [S('gran', 'medium', 'start', 'Gran holds out the last glowing lantern', { angle: 'low', crop: true, tag: 'establish', foreground: ['lantern'], lens: 35 }),
    S('wren', 'face', 'w:last', 'Wren stares at the lantern', { crop: true, tag: 'reaction', lens: 50 }),
    S('gran', 'medium', 'w:lantern', 'the lantern glows in Gran\'s hand', { crop: true, tag: 'insert', insert: true, foreground: ['lantern'], lens: 85 })] });
B(3, { ...TOWN, place: {},
  ir: { loc: 'the town', purpose: 'I grabbed it and ran', chars: 'Wren takes the lantern from Gran and bolts' },
  do: [wind('start', 3.2, 4), face('wren', 'determined', 'start'), { act: 'pickup', who: 'wren', prop: 'lantern', side: 'R', at: 'w:I' }, arm('gran', 'R', 'down', 'w:ran'), walk('wren', [-3.4, Z], 't:1.55', { speed: 3, run: true })],
  shots: [S('wren', 'medium', 'start', 'Wren grabs the lantern from Gran', { crop: true, tag: 'action', lens: 35 }),
    S('gran', 'face', 'w:and', 'Gran nods: go', { crop: true, tag: 'reaction', lens: 50 }),
    S('wren', 'face', 'w:ran', 'Wren bolts, the lantern swinging by her face', { crop: true, tag: 'action', lens: 50 })] });
B(4, { ...TOWN, place: {},
  ir: { loc: 'the town', purpose: 'all the way across town', chars: 'Wren runs past houses and dead lamps' },
  do: [wind('start', 2.8, 5), face('wren', 'determined', 'start'), walk('kip', [7.4, Z], 'w:across', { speed: 2.4 }), walk('wren', [3.6, Z], 'start', { speed: 3, run: true })],
  shots: [S('wren', 'wide', 'start', 'Wren runs the length of the street, the storm sky behind her', { tag: 'establish', lens: 28 }),
    S('gran', 'medium', 'w:way', 'Gran watches her run off into the wind', { crop: true, tag: 'reaction', lens: 35 })] });
// ---- the rival
B(5, { ...TOWN, place: {},
  ir: { loc: 'the end of the street', purpose: 'Kip blocked the road', chars: 'Kip steps out of the alley with his hand up' },
  do: [wind('start', 2.6, 6), face('kip', 'smirk', 'start'), arm('kip', 'R', 'stop', 'w:blocked'), face('wren', 'shock', 'w:blocked'), sfx('stinger', 'w:Kip', 0.6)],
  shots: [S('kip', 'face', 'start', 'Kip steps out of the alley, hand up: stop', { angle: 'low', crop: true, tag: 'reveal', lens: 50 }),
    S('wren', 'medium', 'w:road', 'Wren skids to a stop', { crop: true, tag: 'reaction', lens: 35 })] });
B(6, { ...TOWN, place: {},
  ir: { loc: 'the end of the street', purpose: 'he wanted the town dark', chars: 'Kip grins; Wren glares' },
  do: [wind('start', 2.4, 7), face('kip', 'evil_grin', 'start'), face('wren', 'angry', 'w:dark')],
  shots: [S('kip', 'face', 'start', 'Kip grins', { crop: true, tag: 'dread', lens: 50, move: push(0.1) }),
    S(['wren', 'kip'], 'full', 'w:dark', 'over Wren\'s shoulder: Kip between her and the park', { angle: 'ots', tag: 'dread', lens: 35 })] });
// ---- the lantern wakes: aura
B(7, { ...TOWN, peak: true, place: {},
  ir: { loc: 'the end of the street', purpose: 'that is when the lantern woke', chars: 'the lantern flares; a golden aura wraps Wren' },
  do: [wind('start', 2.6, 8), { act: 'prop', id: 'lantern', at: 'w:woke', lit: 1, dur: 0.3 }, { act: 'fx', kind: 'sparkle', at: { prop: 'lantern' }, at_t: 'w:woke', dur: 1 },
    { act: 'aura', who: 'wren', color: '#ffc83a', scale: 1.6, at: 'w:woke' }, { act: 'flash', at: 'w:woke', color: [1, 0.85, 0.4], alpha: 0.3, dur: 0.25 }, face('wren', 'shock', 'start'), face('wren', 'determined', 'w:woke'), face('kip', 'scared', 'w:woke')],
  shots: [S('wren', 'medium', 'start', 'the lantern in Wren\'s hand', { crop: true, tag: 'insert', foreground: ['lantern'], lens: 50 }),
    S('wren', 'full', 'w:woke', 'gold light bursts out and wraps Wren in an aura', { angle: 'low', tag: 'reveal', lens: 28, move: snap(0.18) }),
    S('kip', 'face', 't:1.0', 'Kip flinches from the light', { crop: true, tag: 'reaction', lens: 50 })] });
// ---- the clash: anticipation (Kip winds up), action (Wren strikes), impact, reaction
B(8, { ...TOWN, peak: true, place: {},
  ir: { loc: 'the end of the street', purpose: 'Kip wound up and swung', chars: 'Kip winds up and swings' },
  do: [face('kip', 'angry', 'start'), arm('kip', 'R', 'up', 'w:wound'), arm('kip', 'R', 'hold_out', 'w:swung'), face('wren', 'determined', 'start'), sfx('whoosh', 'w:swung', 0.7)],
  shots: [S('kip', 'medium', 'start', 'anticipation: Kip pulls his fist back', { angle: 'low', crop: true, tag: 'action', lens: 35 }),
    S('wren', 'face', 'w:swung', 'Wren sees it coming', { crop: true, tag: 'reaction', lens: 50, move: snap() })] });
B(9, { ...TOWN, peak: true, place: {},
  ir: { loc: 'the end of the street', purpose: 'I hit back, hard', chars: 'Wren strikes; dust and speedlines burst off Kip' },
  do: [face('wren', 'angry', 'start'), arm('wren', 'L', 'hold_out', 'w:hit'), { act: 'impact', at: { who: 'kip', part: 'torso' }, at_t: 'w:hit', power: 1.3 }, em('recoil', 'kip', 'w:back'), face('kip', 'shock', 'w:back')],
  shots: [S(['wren', 'kip'], 'full', 'start', 'action: Wren lunges at Kip', { tag: 'action', lens: 35 }),
    S('kip', 'medium', 'w:hit', 'impact: dust bursts off Kip', { crop: true, tag: 'action', lens: 35, move: snap(0.2) }),
    S('kip', 'face', 'w:Hard', 'reaction: Kip staggers back, stunned', { crop: true, tag: 'reaction', lens: 50 })] });
// ---- glitch time jump to the park (warm light)
B(10, { ...PARK, place: { wren: { at: [-7, 1.2], rotY: 1.57 }, kip: { at: [4, 1.2], rotY: -1.57 }, gran: FAR },
  ir: { loc: 'the park at golden hour', purpose: 'ten seconds later, the park', chars: 'Wren runs into the park, glowing' },
  do: [{ act: 'glitch', at: 'start', dur: 0.3, label: 'FF' }, face('wren', 'happy', 'start'), walk('wren', [-3, 1.2], 'start', { speed: 2.6, run: true }), { act: 'aura', who: 'wren', color: '#ffc83a', scale: 1.6, at: 'start' }, embers('start', 3, [-2, 1.6, 1], [6, 2.4, 5], 9)],
  shots: [S('wren', 'wide', 'start', 'the park in warm golden light; Wren runs in, glowing', { tag: 'establish', newPlace: true, lens: 28, move: push(0.06) }),
    S('wren', 'face', 'w:park', 'Wren smiles: she made it', { crop: true, tag: 'reaction', lens: 50 })] });
B(11, { ...PARK, place: {},
  ir: { loc: 'the park', purpose: 'Kip was already there', chars: 'Kip waits by the path; Wren stops dead' },
  do: [face('kip', 'smirk', 'start'), face('wren', 'worried', 'w:already'), embers('start', 2.6, [-2, 1.6, 1], [6, 2.4, 5], 10)],
  shots: [S('kip', 'full', 'start', 'Kip is waiting on the path', { angle: 'low', tag: 'dread', lens: 35, move: push(0.08) }),
    S('wren', 'face', 'w:already', 'Wren\'s smile drops', { crop: true, tag: 'reaction', lens: 50 })] });
// ---- the reveal: he grows into the storm
B(12, { ...PARK, peak: true, place: {},
  ir: { loc: 'the park', purpose: 'then he grew, and grew', chars: 'Kip swells upward into a giant' },
  do: [{ act: 'grow', who: 'kip', to_m: 9, at: 'w:grew', dur: 1.2 }, shake('w:grew', 0.016, 0.5), shake('w:And', 0.016, 0.5), face('kip', 'evil_grin', 'start'), face('wren', 'terror', 'w:grew'), wind('start', 3, 11)],
  shots: [S('kip', 'medium', 'start', 'Kip begins to swell', { crop: true, tag: 'dread', lens: 35 }),
    S('kip', 'full', 'w:grew', 'low angle at his feet: Kip towers into the sky', { angle: 'low', tag: 'reveal', lens: 24 }),
    S('wren', 'face', 'w:And', 'Wren stares up in terror', { angle: 'high', crop: true, tag: 'reaction', lens: 50 })] });
B(13, { ...PARK, peak: true, place: {},
  ir: { loc: 'the park', purpose: 'Kip was the storm', chars: 'the giant Kip grins down; the wind howls' },
  do: [face('kip', 'evil_grin', 'start'), face('wren', 'terror', 'start'), wind('start', 3.4, 12), sfx('stinger', 'w:storm', 0.9), shake('w:storm', 0.014, 0.4), { act: 'flash', at: 'w:storm', color: [0.7, 0.8, 1], alpha: 0.25, dur: 0.25 }],
  shots: [S('kip', 'wide', 'start', 'the giant fills the sky over the park', { angle: 'low', tag: 'reveal', lens: 24 }),
    S('kip', 'face', 'w:storm', 'the giant grins down: he was the storm', { angle: 'low', crop: true, tag: 'reveal', lens: 50, move: snap(0.15) })] });

const scene = { music: { mood: 'tense' }, worlds: { town: { set: 'town_dusk', mood: 'dusk_town', origin: [0, 0, 0] }, park: { set: 'park_golden', mood: 'golden', origin: [3000, 0, 0] } }, beats };
const LOOK = {
  wren: { body: 'girl', top: { kind: 'hoodie', color: '#f2c230' }, pants: { color: '#b08a18' }, hair: { style: 'bun', color: '#3a2a1a' } },
  kip: { body: 'boy', top: { kind: 'hoodie', color: '#d1342b' }, pants: { color: '#7a1c18' }, hair: { color: '#1a1a1a' } },
  gran: { body: 'woman', top: { kind: 'blouse', color: '#2f6fc9' }, pants: { color: '#1f3f7a' }, hair: { style: 'bun', color: '#d6d6dc' } },
};
const bible = { title: 'The Last Lantern, Part 1 (v11 benchmark)', profile: 'mystery_night', pace: 'action_burst', look: 'teal_night', voice: { name: 'en-US-AvaNeural', rate: '+6', pitch: '+0Hz' },
  caption_style: 'oneword', caption_roles: { danger: ['storm', 'dark', 'Kip', 'hit'], emotion: ['woke', 'grew'] },
  part: { n: 1 }, end_card: { text: 'Part 2 soon', sub: 'Follow for part 2' },
  keys: ['storm', 'died', 'lantern', 'ran', 'Kip', 'dark', 'woke', 'hit', 'park', 'grew'], rule: 'the last lantern must reach the park before the storm',
  hero: [{ word: 'Gran', subject: 'gran' }, { word: 'Kip', subject: 'kip' }],
  payoffs: [{ subject: 'kip', intro: 'Kip', payoff: 'storm', payoff_nth: 2 }],
  verbs: { blocked: { arm: true }, swung: { arm: true }, hit: { fx: ['poof'] }, woke: { fx: ['sparkle', 'burst'] }, grew: { fx: ['shake'] }, ran: { face: ['determined'] }, died: { face: ['gasp'] } },
  cast: { wren: { height_m: 1.4, look: LOOK.wren, name: 'Wren', role: 'the narrator, a young lamplighter (yellow)' }, kip: { height_m: 1.45, look: LOOK.kip, name: 'Kip', role: 'the rival who wants the town dark (red)' },
    gran: { height_m: 1.55, look: LOOK.gran, name: 'Gran', role: 'the old lamp keeper (blue)' } },
  props: { lantern: { kind: 'lantern', size_m: 0.35, start: { char: 'gran', socket: 'handR' } } }, facts: [] };
const lines = [
  { id: 'b0', job: 'hook', line: 'The storm came at dusk.', pad: 0.6, lead: 0.4 },
  { id: 'b1', job: 'rule', line: 'Every lamp in town died.', pad: 0.5 },
  { id: 'b2', job: 'want', line: 'Gran held out the last lantern.', pad: 0.5 },
  { id: 'b3', job: 'try', line: 'I grabbed it, and ran.', pad: 0.9 },
  { id: 'b4', job: 'try', line: 'All the way across town.', pad: 1.0 },
  { id: 'b5', job: 'obstacle', line: 'Kip blocked the road.', pad: 0.5 },
  { id: 'b6', job: 'obstacle', line: 'He wanted the town dark.', pad: 0.6 },
  { id: 'b7', job: 'turn', line: 'That was when the lantern woke.', pad: 1.0 },
  { id: 'b8', job: 'clash', line: 'Kip wound up, and swung.', pad: 0.6 },
  { id: 'b9', job: 'clash', line: 'I hit back. Hard.', pad: 1.0 },
  { id: 'b10', job: 'jump', line: 'Ten seconds later, the park.', pad: 0.8 },
  { id: 'b11', job: 'crisis', line: 'Kip was already there.', pad: 0.6 },
  { id: 'b12', job: 'reveal', line: 'Then he grew. And grew.', pad: 1.0 },
  { id: 'b13', job: 'button', line: 'Kip was the storm.', pad: 1.8, withheld: true },
];
wr('scene.json', scene); wr('bible.json', bible); wr('beats.json', lines);
console.log('story written');
