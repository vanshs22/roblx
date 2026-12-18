// "Ember Street" (v10, about 30 s): the SAME narration is also built as a Remotion project (blocky-studio/projects/ember-street) for the engine comparison.
// Written to the fixed skill rules (references/variety-and-payoff.md): five locations (lamp row at dusk, market, bakery, lamp row at night, the row again after a cut),
// a face and an action for every verb, the stranger introduced by the narrator before it is shown, a grade arc (magenta dusk, day haze, warm amber, ember red),
// blocky characters, lamp_row set, embers, Blender GLB pieces (watchtower, market stall, lamp row) in the market.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const D = path.dirname(fileURLToPath(import.meta.url)) + '/', wr = (f, o) => fs.writeFileSync(D + f, JSON.stringify(o, null, 1));
const face = (who, v, at = 'start') => ({ act: 'face', who, v, at }), em = (kind, who, at = 'start', o = {}) => ({ act: 'emote', kind, who, at, ...o }), arm = (who, side, pose, at = 'start') => ({ act: 'arm', who, side, pose, at });
const lamp = (i, to, at, o = {}) => ({ act: 'lamp', i, to, at, ...o }), sfx = (kind, at, gain = 1) => ({ act: 'sfx', kind, at, gain }), look = (who, target, at = 'start', o = {}) => ({ act: 'lookat', who, at: target, at_t: at, pitch: -0.45, ...o });
const shake = (at, amp = 0.012, dur = 0.35) => ({ act: 'shake', at, amp, dur }), embers = (at, dur, centre, half, seed = 1) => ({ act: 'fx', kind: 'embers', at, dur, centre, half, seed });
const S = (subjects, size, at, purpose, o = {}) => ({ subjects: [].concat(subjects), size, angle: 'eye', at, purpose, ...o });
const HERO = (subject, size, at, purpose, o = {}) => S(subject, size, at, purpose, { insert: !['pip', 'nana', 'shade'].includes(subject), anchor: false, ...o });
const FAR = { at: [90, 60], rotY: 0 };
const beats = [], B = (beat, o) => beats.push({ beat, mood: 'nocturne', ...o });

// ---- b0 lamp row at dusk: Pip lights the lamps (flame, embers, lamp pools)
B(0, { world: 'row1', mood: 'dusk_town', grade: 'magenta_dusk', place: { pip: { at: [-3.4, -4.2], rotY: -0.5 }, nana: FAR, shade: FAR },
  ir: { loc: 'Ember Street at dusk', purpose: 'hook: every dusk Pip lights the lamps', chars: 'Pip lifts a taper to the lamp and it flares alight; embers drift up the row' },
  do: [lamp('all', 0, 'start', { dur: 0.01, sfx: false }), face('pip', 'happy', 'start'), look('pip', 'lamp0', 'start'), arm('pip', 'R', 'up', 'w:light'), lamp(0, 1, 'w:lamps', { dur: 0.4 }), embers('w:lamps', 3.4, [-5, 1.6, -6], [5, 2.6, 9]), sfx('pop', 'w:lamps', 0.6), arm('pip', 'R', 'down', 'w:on'), lamp(1, 1, 'w:on', { dur: 0.4 }), sfx('pop', 't:0.1', 0.4), shake('w:lamps', 0.008, 0.25)],
  shots: [S('pip', 'medium', 'start', 'Pip, every dusk, lifts a taper to the lamp', { angle: 'low', crop: true, tag: 'hook', newPlace: true, lens: 35, move: { kind: 'push', amount: 0.12 } }),
    HERO('lamp0', 'landmark', 'w:lamps', 'the lamp flares alight and its warm pool spreads on the cobbles', { angle: 'low', tag: 'insert', lens: 50 }),
    S('pip', 'wide', 'w:on', 'the whole street of lamps recedes into the magenta haze with Pip small in front', { angle: 'eye', back: true, tag: 'establish', lens: 28, move: { kind: 'push', amount: 0.1 } })] });
// ---- b1 same row: Pip hurries down the street, lamp after lamp
B(1, { world: 'row1', mood: 'dusk_town', grade: 'magenta_dusk', place: {},
  ir: { loc: 'Ember Street', purpose: 'rule: every single lamp, all the way down the hill', chars: 'Pip raises the taper; the lamps light one after another down the street' },
  do: [face('pip', 'happy', 'start'), arm('pip', 'R', 'up', 'w:single'), arm('pip', 'R', 'down', 'w:hill'), look('pip', 'lamp2', 'start'), lamp(2, 1, 'w:single', { dur: 0.3 }), lamp(3, 1, 'w:way', { dur: 0.3 }), lamp(4, 1, 'w:hill', { dur: 0.3 }), embers('start', 3.2, [-4, 1.6, -14], [5, 2.6, 12], 2)],
  shots: [S('pip', 'full', 'start', 'Pip lights the line of lamps', { angle: 'low', tag: 'reveal', lens: 28 }),
    HERO('lamp3', 'wide', 'w:down', 'down the hill: the long row of lit lamps', { angle: 'low', tag: 'reveal', lens: 28, move: { kind: 'push', amount: 0.12 } })] });
// ---- b2 market (Blender GLB watchtower and stall): Nana's rule
B(2, { world: 'market', mood: 'dusk_town', grade: 'day_haze', place: { nana: { at: [11.6, -4.7], rotY: -1.1 }, pip: { at: [8.8, -4.5], rotY: 1.1 }, shade: FAR },
  ir: { loc: 'the market', purpose: 'Nana says a lit lamp keeps the night away', chars: 'Nana raises a hand beside the stall: a lit lamp keeps the night away' },
  do: [face('nana', 'smile', 'start'), face('pip', 'neutral', 'start'), arm('nana', 'R', 'hand_on_chest', 'w:says'), embers('w:lit', 2.4, [11, 1.8, -6], [1.6, 1.4, 1.6], 3), arm('nana', 'R', 'up', 'w:keeps'), face('nana', 'determined', 'w:keeps'), sfx('pop', 'w:lit', 0.5)],
  shots: [S('nana', 'medium', 'start', 'the market: Nana at her stall', { angle: 'low', crop: true, tag: 'establish', newPlace: true, lens: 35, move: { kind: 'push', amount: 0.1 } }),
    S('pip', 'medium', 'w:Nana', 'Pip listens as Nana speaks', { angle: 'eye', crop: true, tag: 'reaction', lens: 35 }),
    S('nana', 'medium', 'w:lit', 'Nana raises a hand: a lit lamp keeps the night away', { angle: 'low', crop: true, tag: 'reaction', lens: 50, move: { kind: 'push', amount: 0.1 } }),
    ] });
// ---- b3 bakery (interior)
B(3, { world: 'bakery', mood: 'interior', grade: 'warm_amber', place: { nana: { at: [1.0, 0.5], rotY: -0.9 }, pip: { at: [-1.2, 0.7], rotY: 0.9 }, shade: FAR },
  ir: { loc: 'the bakery', purpose: 'her bakery stays warm, so I laughed', chars: 'Nana kneads behind the counter; Pip laughs' },
  do: [arm('nana', 'R', 'down', 'start'), face('nana', 'smile', 'start'), face('pip', 'happy', 'start'), embers('start', 3.3, [4.2, 1.4, -3.4], [1.2, 1, 1.2], 4), face('pip', 'cackle', 'w:laughed'), shake('w:laughed', 0.008, 0.3), em('nod', 'nana', 'w:stays'), sfx('pop', 'start', 0.3)],
  shots: [S('nana', 'medium', 'start', 'Nana behind the counter, the oven glowing behind her', { angle: 'eye', crop: true, tag: 'establish', newPlace: true, lens: 35, move: { kind: 'push', amount: 0.1 } }),
    S('pip', 'face', 'w:so', 'Pip bursts out laughing', { crop: true, tag: 'reaction', lens: 50, move: { kind: 'push', amount: 0.1 } })] });
B(4, { world: 'bakery', mood: 'interior', grade: 'warm_amber', place: {},
  ir: { loc: 'the bakery', purpose: 'I thought she was joking', chars: 'Pip smirks; Nana does not smile' },
  do: [face('pip', 'smirk', 'start'), face('nana', 'deadpan', 'w:was'), embers('start', 1.9, [4.2, 1.4, -3.4], [1.2, 1, 1.2], 8), shake('w:joking', 0.008, 0.3), arm('pip', 'R', 'shrug', 'w:thought')],
  shots: [S('pip', 'medium', 'start', 'I thought she was joking: Pip smirks', { crop: true, tag: 'reaction', lens: 50 }),
    S('nana', 'face', 'w:joking', 'Nana does not smile', { crop: true, tag: 'dread', lens: 85, move: { kind: 'push', amount: 0.1 } })] });
// ---- b5 lamp row at night (ember red): Pip lights them all and walks home
B(5, { world: 'row2', mood: 'nocturne', grade: 'ember_red', place: { pip: { at: [-3.4, -3.0], rotY: 3.14 }, nana: FAR, shade: { at: [5.3, -13.6], rotY: 0 } },
  ir: { loc: 'Ember Street at night', purpose: 'Tonight Pip lit them all and walked home alone', chars: 'the lamps flare; Pip walks away down the row, small and alone' },
  do: [lamp('all', 0, 'start', { dur: 0.01, sfx: false }), face('pip', 'determined', 'start'), lamp(0, 1, 'w:lit', { dur: 0.3 }), lamp(1, 1, 'w:all', { dur: 0.3 }), lamp(2, 1, 'w:and', { dur: 0.3 }), lamp(3, 1, 'w:walked', { dur: 0.3 }), embers('start', 3.4, [0, 1.8, -12], [6, 2.8, 12], 5), { act: 'walk', who: 'pip', to: [-3.4, -7.4], speed: 1.45, at: 'start' }, sfx('pop', 'w:lit', 0.5), face('pip', 'worried', 'w:alone')],
  shots: [HERO('lamp0', 'landmark', 'start', 'the lamps flare up one after another in the dark', { angle: 'low', tag: 'establish', newPlace: true, lens: 35 }),
    S('pip', 'full', 'w:them', 'Pip walks away down the lamp row, seen from behind', { angle: 'low', back: true, tag: 'reveal', lens: 28, move: { kind: 'push', amount: 0.1 } }),
    ] });
B(6, { world: 'row2', mood: 'nocturne', grade: 'ember_red', place: {},
  ir: { loc: 'Ember Street', purpose: 'the last lamp went out', chars: 'Pip stops and turns; the last lamp flickers and dies' },
  do: [face('pip', 'worried', 'start'), lamp(1, 0.4, 'w:went', { dur: 0.1, sfx: false }), lamp(1, 0, 'w:out', { dur: 0.25 }), sfx('stinger', 'w:out', 0.6), shake('w:out', 0.012, 0.3), em('gulp', 'pip', 'w:went')],
  shots: [S('pip', 'face', 'start', 'Pip turns, worried', { crop: true, tag: 'reaction', lens: 50 }),
    HERO('lamp1', 'landmark', 'w:lamp', 'the last lamp flickers and goes out', { angle: 'low', tag: 'dread', lens: 50, move: { kind: 'snap', amount: 0.18, dur: 0.3 } }),
    ] });
// ---- b7 the row again after a cut (new world, same set): the stranger. It is introduced by the narrator before it appears as a shot subject.
B(7, { world: 'row3', mood: 'nocturne', grade: 'ember_red', place: { pip: { at: [-3.4, -7.4], rotY: 3.14 }, nana: FAR, shade: { at: [5.3, -13.6], rotY: 0 } },
  ir: { loc: 'Ember Street, the dead lamp', purpose: 'a stranger stood in the dark where the lamp died', chars: 'a pale figure with black eyes stands where the lamp died' },
  do: [lamp(1, 0, 'start', { dur: 0.01, sfx: false }), lamp(0, 1, 'start', { dur: 0.01, sfx: false }), lamp(2, 1, 'start', { dur: 0.01, sfx: false }), face('shade', 'void', 'start'), face('pip', 'scared', 'w:stranger'), lamp('all', 0.3, 'w:dark', { dur: 0.5, sfx: false }), sfx('stinger', 'w:stranger', 0.8), shake('w:stood', 0.012, 0.3), em('gulp', 'pip', 'w:stood'), embers('start', 2.7, [4, 1.6, -12], [3, 2.4, 5], 6)],
  shots: [HERO('shade', 'full', 'start', 'a stranger: a pale figure with black eyes stands very still where the lamp died', { angle: 'low', tag: 'dread', newPlace: true, lens: 35, move: { kind: 'push', amount: 0.12 } }),
    S(['pip', 'shade'], 'full', 'w:dark', 'over Pip\'s shoulder, the stranger small and still in the dark', { angle: 'ots', back: true, tag: 'dread', lens: 35 })] });
B(8, { world: 'row3', mood: 'nocturne', grade: 'ember_red', place: {}, 
  ir: { loc: 'Ember Street', purpose: 'it smiled and whispered thank you', chars: 'the stranger smiles, then its eyes go fully black as it whispers' },
  do: [face('shade', 'void_grin', 'w:smiled'), face('pip', 'terror', 'w:whispered'), face('shade', 'void', 'w:thank'), shake('w:thank', 0.012, 0.35), sfx('stinger', 'w:thank', 0.8), { act: 'flash', at: 'w:thank', color: [1, 0.55, 0.3], alpha: 0.2, dur: 0.3 }, embers('start', 3.2, [4, 1.6, -12], [3, 2.4, 5], 7)],
  shots: [HERO('shade', 'medium', 'start', 'it smiled: the stranger grins in the dark', { angle: 'low', tag: 'dread', crop: true, lens: 50, move: { kind: 'push', amount: 0.1 } }),
    S('pip', 'face', 'w:and', 'Pip, wide-eyed', { crop: true, tag: 'reaction', lens: 50 }),
    HERO('shade', 'face', 'w:thank', 'thank you: black void eyes stare into the lens', { angle: 'eye', tag: 'reveal', crop: true, lens: 85, move: { kind: 'snap', amount: 0.15, dur: 0.3 } })] });
beats[0].peak = true; beats[6].peak = true; beats[7].peak = true; beats[8].peak = true;
const scene = { music: { mood: 'dark' }, worlds: {
  row1: { set: 'lamp_row', mood: 'dusk_town', origin: [0, 0, 0], rim: 0.7 }, market: { set: 'street_blender', mood: 'dusk_town', origin: [2000, 0, 0] }, bakery: { set: 'bakery_in', mood: 'interior', origin: [3000, 0, 0] },
  row2: { set: 'lamp_row', mood: 'nocturne', origin: [4000, 0, 0], rim: 0.7 }, row3: { set: 'lamp_row', mood: 'nocturne', origin: [5000, 0, 0], rim: 0.7 } }, beats };
const LOOK = {
  pip: { body: 'girl', top: { kind: 'hoodie', color: '#f2c230' }, pants: { color: '#2b3a67' }, hair: { style: 'bun', color: '#2a6f6a' } },
  nana: { body: 'woman', top: { kind: 'blouse', color: '#c9532f' }, pants: { color: '#4a3a5a' }, hair: { style: 'bun', color: '#cfcfd6' } },
  shade: { body: 'girl', skin: '#d8d0c4', skinKeep: true, eyeColor: '#050505', voidEyes: true, top: { kind: 'hoodie', color: '#f2c230' }, pants: { color: '#2b3a67' }, hair: { style: 'bun', color: '#2a6f6a' } },
};
const bible = { title: 'Ember Street (comparison story 2)', profile: 'horror', pace: 'reel_short', look: 'teal_night', voice: { name: 'en-US-AvaNeural', rate: '+6', pitch: '-2Hz' },
  keys: ['lamps', 'lit', 'night', 'laughed', 'joking', 'last', 'stranger', 'dark', 'thank'], captionColors: ['#ffd21f', '#ff8a1f'], rule: 'every dusk the lamps are lit',
  hero: [{ word: 'lamps', subject: 'lamp0' }, { word: 'lamp', nth: 2, subject: 'lamp1' }, { word: 'stranger', subject: 'shade' }],
  payoffs: [{ subject: 'shade', intro: 'stranger', payoff: 'thank' }],
  cast: { pip: { height_m: 1.4, look: LOOK.pip, name: 'Pip', role: 'the narrator who lights the lamps' }, nana: { height_m: 1.55, look: LOOK.nana, name: 'Nana', role: 'her grandmother, a baker' }, shade: { height_m: 1.4, look: LOOK.shade, name: 'The stranger', role: 'pale, black eyes' } },
  props: {}, facts: [] };
const lines = JSON.parse(fs.readFileSync(D + 'lines.json', 'utf8'));
wr('scene.json', scene); wr('bible.json', bible); wr('beats.json', lines);
console.log('story written');
