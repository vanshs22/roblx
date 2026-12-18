// "Lamps" comparison story: the SAME 34-word narration as the Drive skill's example (blocky-3d-story-video/projects/example), told with our engine.
// Purpose: a fair side-by-side of the two engines on one script and one voice. Written to the fixed skill rules (references/variety-and-payoff.md).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const D = path.dirname(fileURLToPath(import.meta.url)) + '/', wr = (f, o) => fs.writeFileSync(D + f, JSON.stringify(o, null, 1));
const face = (who, v, at = 'start') => ({ act: 'face', who, v, at }), em = (kind, who, at = 'start', o = {}) => ({ act: 'emote', kind, who, at, ...o }), arm = (who, side, pose, at = 'start') => ({ act: 'arm', who, side, pose, at });
const lamp = (i, to, at, o = {}) => ({ act: 'lamp', i, to, at, ...o }), sfx = (kind, at, gain = 1) => ({ act: 'sfx', kind, at, gain }), look = (who, target, at = 'start', o = {}) => ({ act: 'lookat', who, at: target, at_t: at, pitch: -0.45, ...o });
const shake = (at, amp = 0.012, dur = 0.35) => ({ act: 'shake', at, amp, dur });
const S = (subjects, size, at, purpose, o = {}) => ({ subjects: [].concat(subjects), size, angle: 'eye', at, purpose, ...o });
const HERO = (subject, size, at, purpose, o = {}) => S(subject, size, at, purpose, { insert: !['pip', 'nana', 'shade'].includes(subject), anchor: false, ...o });
const PIP = [-2.6, -8], NANA = [-1.0, -8];
const beats = [], B = (beat, o) => beats.push({ beat, world: 'town', mood: 'nocturne', ...o });

B(0, { place: { pip: { at: PIP, rotY: -0.25 }, nana: { at: NANA, rotY: 0.25 }, shade: { at: [0.5, -19.4], rotY: 0 } },
  ir: { loc: 'the town square at night', purpose: 'hook: every night Pip lights the lamps', chars: 'Pip lifts a taper to a lamp and lights it; the lamp pool grows' },
  do: [lamp('all', 0, 'start', { dur: 0.01, sfx: false }), face('pip', 'happy', 'start'), arm('pip', 'R', 'up', 'w:light'), lamp(4, 1, 'w:light', { dur: 0.4 }), lamp(5, 1, 'w:lamps', { dur: 0.4 }), sfx('pop', 'w:light', 0.6), look('pip', 'lamp4', 'start'), face('nana', 'smile', 'start')],
  shots: [S('pip', 'medium', 'start', 'Pip, every night, lifts a taper to the lamp', { angle: 'low', crop: true, tag: 'hook', newPlace: true, lens: 35, move: { kind: 'push', amount: 0.06 } }),
    HERO('lamp4', 'landmark', 'w:light', 'the lamp flares alight and its warm pool spreads on the cobbles', { angle: 'low', tag: 'insert', lens: 50 }),
    S(['pip', 'nana'], 'medium', 'w:lamps', 'both watch the lit lamps', { angle: 'low', crop: true, tag: 'reaction', lens: 35 })] });
B(1, { place: {}, ir: { loc: 'the square', purpose: 'every single one', chars: 'Pip lights lamp after lamp down the street' },
  do: [arm('pip', 'R', 'down', 'start'), lamp(3, 1, 'start', { dur: 0.3 }), lamp(2, 1, 'w:single', { dur: 0.3 }), lamp(1, 1, 'w:one', { dur: 0.3 }), face('pip', 'happy', 'start')],
  shots: [HERO('lamp5', 'landmark', 'start', 'lamp after lamp lights down the street', { angle: 'low', tag: 'insert', lens: 35, move: { kind: 'push', amount: 0.05 } }),
    S('pip', 'full', 'w:single', 'Pip walks the line of lit lamps', { angle: 'low', tag: 'reveal', lens: 28 })] });
B(2, { place: {}, ir: { loc: 'the square', purpose: 'Nana says it keeps the dark away', chars: 'Nana explains with a gentle gesture' },
  do: [face('nana', 'smile', 'start'), lamp(2, 0.5, 'w:keeps', { dur: 0.15, sfx: false }), lamp(2, 1, 'w:dark', { dur: 0.25, sfx: false }), shake('w:dark', 0.008, 0.3), arm('nana', 'R', 'hand_on_chest', 'w:keeps'), face('nana', 'determined', 'w:dark'), arm('nana', 'R', 'down', 'w:away')],
  shots: [S('nana', 'face', 'start', 'Nana says it keeps the dark away', { crop: true, tag: 'reaction', lens: 50 }),
    HERO('shade', 'medium', 'w:dark', 'the dark beyond the last lamp: a pale shape stands very still at the edge of the light', { angle: 'low', tag: 'dread', crop: true, lens: 50 })] });
B(3, { place: {}, ir: { loc: 'the square', purpose: 'I thought she was joking', chars: 'Pip smirks and shrugs' },
  do: [face('pip', 'smug', 'start'), arm('pip', 'R', 'shrug', 'w:joking'), lamp(5, 0.3, 'w:was', { dur: 0.1, sfx: false }), lamp(5, 1, 'w:joking', { dur: 0.15, sfx: false })],
  shots: [S('pip', 'face', 'start', 'I thought she was joking: Pip smirks', { crop: true, tag: 'reaction', lens: 50 }),
    S(['pip', 'nana'], 'medium', 'w:joking', 'Nana does not smile', { angle: 'low', crop: true, tag: 'reaction', lens: 35 })] });
B(4, { place: {}, ir: { loc: 'the square', purpose: 'then one lamp went out', chars: 'lamp 4 flickers and goes out; the square shakes a little' },
  do: [lamp(4, 0.4, 'w:one', { dur: 0.1, sfx: false }), lamp(4, 1, 'w:lamp', { dur: 0.1, sfx: false }), lamp(4, 0, 'w:out', { dur: 0.25 }), face('pip', 'worried', 'w:Then'), face('nana', 'worried', 'w:lamp'), sfx('stinger', 'w:out', 0.6), shake('w:out', 0.012, 0.3)],
  shots: [S('pip', 'face', 'start', 'Pip turns, worried', { crop: true, tag: 'reaction', lens: 50 }),
    HERO('lamp4', 'landmark', 'w:lamp', 'one lamp flickers and goes out', { angle: 'low', tag: 'dread', lens: 50 })] });
B(5, { place: {}, ir: { loc: 'the square', purpose: 'something in the dark said thank you', chars: 'a pale figure with black eyes stands in the dark where the lamp died' },
  do: [face('shade', 'smile', 'start'), em('nod', 'shade', 'w:something'), face('shade', 'neutral', 'w:said'), face('pip', 'scared', 'w:something'), face('nana', 'scared', 'start'), shake('w:said', 0.012, 0.3), sfx('stinger', 'w:dark', 0.8), { act: 'flash', at: 'w:thank', color: [0.5, 0.7, 1], alpha: 0.2, dur: 0.3 }],
  shots: [HERO('shade', 'full', 'w:something', 'something in the dark: a pale figure with black eyes, just beyond the dead lamp', { angle: 'low', tag: 'dread', lens: 35, move: { kind: 'push', amount: 0.06 } }),
    HERO('shade', 'face', 'w:said', 'it said thank you', { angle: 'eye', tag: 'reveal', crop: true, lens: 85, move: { kind: 'push', amount: 0.08 } })] });
beats[0].peak = true; beats[4].peak = true; beats[5].peak = true;
const scene = { music: { mood: 'dark' }, worlds: { town: { set: 'town_square_night', mood: 'nocturne', origin: [0, 0, 0], rim: 0.7 } }, beats };
const LOOK = {
  pip: { body: 'girl', top: { kind: 'hoodie', color: '#f2c230' }, pants: { color: '#2b3a67' }, hair: { style: 'bun', color: '#2a6f6a' } },
  nana: { body: 'woman', top: { kind: 'blouse', color: '#c9532f' }, pants: { color: '#4a3a5a' }, hair: { style: 'bun', color: '#cfcfd6' } },
  shade: { body: 'girl', skin: '#d8d0c4', skinKeep: true, eyeColor: '#050505', voidEyes: true, top: { kind: 'hoodie', color: '#f2c230' }, pants: { color: '#2b3a67' }, hair: { style: 'bun', color: '#2a6f6a' } },
};
const bible = { title: 'Lamps (comparison story)', profile: 'horror', pace: 'reel_short', look: 'teal_night', voice: { name: 'en-US-AvaNeural', rate: '+12', pitch: '-2Hz' }, threat: 'shade',
  keys: ['lamps', 'dark', 'lamp', 'thank'], captionColors: ['#ffd21f', '#ff8a1f'], rule: 'every night the lamps are lit', hero: [],
  cast: { pip: { height_m: 1.4, look: LOOK.pip, name: 'Pip', role: 'the narrator who lights the lamps' }, nana: { height_m: 1.55, look: LOOK.nana, name: 'Nana', role: 'her grandmother' }, shade: { height_m: 1.4, look: LOOK.shade, name: 'The thing in the dark', role: 'pale, black eyes' } },
  props: {}, facts: [] };
const lines = [['hook', 'Every night, I light the lamps.', 0.12], ['rule', 'Every single one.', 0.12], ['example', 'Nana says it keeps the dark away.', 0.12], ['consequence', 'I thought she was joking.', 0.12], ['twist', 'Then one lamp went out.', 0.12], ['button', 'And something in the dark said thank you', 0.6]];
wr('scene.json', scene); wr('bible.json', bible); wr('beats.json', lines.map(([job, line, pad], i) => ({ id: 'b' + i, job, line, pad, ...(i === 5 ? { withheld: true } : {}) })));
console.log('story written');
