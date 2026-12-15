// "Thirteen" (Part 1, about 30 s): the town clock strikes thirteen, the lamps die, and a boy with my face stands in the chapel door.
// Written to the word plan (references/word-plan.md): every spoken noun has its picture on screen on the word. bible.hero lists them; C16 measures them.
// Set town_square_night (Sculta chapel + clock tower, shopfronts, houses, wet cobbles), look teal_night, comic faces, Sculta landmarks: chapel, clock, spire, chapel_door, lamp0..lamp7.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const D = path.dirname(fileURLToPath(import.meta.url)) + '/', wr = (f, o) => fs.writeFileSync(D + f, JSON.stringify(o, null, 1));
const face = (who, v, at = 'start') => ({ act: 'face', who, v, at }), em = (kind, who, at = 'start', o = {}) => ({ act: 'emote', kind, who, at, ...o }), arm = (who, side, pose, at = 'start') => ({ act: 'arm', who, side, pose, at });
const lamp = (i, to, at, o = {}) => ({ act: 'lamp', i, to, at, ...o }), sfx = (kind, at, gain = 1) => ({ act: 'sfx', kind, at, gain }), look = (who, target, at = 'start', o = {}) => ({ act: 'lookat', who, at: target, at_t: at, pitch: -0.45, ...o });
const S = (subjects, size, at, purpose, o = {}) => ({ subjects: [].concat(subjects), size, angle: 'eye', at, purpose, ...o });
// a hero shot: the subject alone, on its word (insert, no neighbours diluting the frame)
const HEROUP = (subject, size, at, purpose, o = {}) => HERO(subject, size, at, purpose, { pitchUp: 55, ...o });
const HERO = (subject, size, at, purpose, o = {}) => S(subject, size, at, purpose, { insert: !['boy', 'me', 'juno'].includes(subject), anchor: false, ...o });
const ME = [-2.4, -12.5], JU = [-1.2, -12.5];
const beats = [], B = (beat, o) => beats.push({ beat, world: 'town', mood: 'nocturne', ...o });
const ALL_LAMPS = i => ({ act: 'lamp', i, to: 1, at: 'start', dur: 0.01, sfx: false });

B(0, { place: { me: { at: ME, rotY: Math.PI }, juno: { at: JU, rotY: Math.PI }, boy: { at: [0.5, -19.4], rotY: 0 } },
  ir: { loc: 'the town square at night', purpose: 'hook: the town clock, said to strike only twelve, is about to strike thirteen', chars: 'two kids look up at the clock tower; I am the narrator, Juno holds my sleeve' },
  do: [sfx('stinger', 'start', 0.8), { act: 'flash', at: 'start', color: [1, 1, 1], alpha: 0.5, dur: 0.2 }, face('boy', 'grin', 'start'), face('boy', 'neutral', 't:0.5'), sfx('thud', 't:1.0', 0.9), { act: 'shake', at: 'w:strike', amp: 0.01, dur: 0.3 }, face('me', 'worried', 'start'), face('juno', 'scared', 'start'), look('me', 'clock', 'start'), look('juno', 'clock', 'start'), lamp(4, 0.4, 't:0.15', { dur: 0.08, sfx: false }), lamp(4, 1, 't:0.4', { dur: 0.08, sfx: false }),
    { act: 'tint', mat: 'clock_glow', color: [1, 0.95, 0.7], intensity: 3.2, at: 'w:thirteen', dur: 0.25 }, sfx('stinger', 'w:thirteen', 0.7), { act: 'flash', at: 'w:thirteen', color: [1, 0.95, 0.8], alpha: 0.35, dur: 0.18 }],
  shots: [HERO('boy', 'face', 'start', 'cold open: the black-eyed boy stares straight at us for one second', { angle: 'eye', tag: 'hook', newPlace: true, crop: true, lens: 85 }),
    S(['me', 'juno'], 'medium', 't:1.0', 'seen from behind, the two of us small under the clock tower looming over the square', { angle: 'low', back: true, crop: true, tag: 'reveal', lens: 28, move: { kind: 'push', amount: 0.05 } }),
    HEROUP('clock', 'landmark', 'w:clock', 'the town clock, a glowing face at ten o clock', { angle: 'low', tag: 'insert', lens: 35, move: { kind: 'snap', amount: 0.22, dur: 0.35 } }),
    S('me', 'face', 'w:twelve', 'twelve: my worried face looking up at the clock', { crop: true, tag: 'reaction', lens: 50 }),
    HEROUP('clock', 'wide', 'w:thirteen', 'thirteen: the clock face bursts bright with a flash', { angle: 'ground', tag: 'insert', lens: 50, move: { kind: 'push', amount: 0.08 } })] });
B(1, { place: {}, ir: { loc: 'the square', purpose: 'rule: last night it struck thirteen', chars: 'the bell shakes the square; I stare up at the clock' },
  do: [face('me', 'worried', 'start'), face('juno', 'scared', 'start'), look('me', 'clock', 'start'), look('juno', 'clock', 'start'), { act: 'shake', at: 'w:struck', amp: 0.016, dur: 0.4 }, lamp(5, 0.3, 'w:struck', { dur: 0.1, sfx: false }), lamp(5, 1, 'w:thirteen', { dur: 0.12, sfx: false }), { act: 'tint', mat: 'clock_glow', color: [1, 0.79, 0.34], intensity: 0.7, at: 'start', dur: 0.5 }],
  shots: [HEROUP('chapel', 'wide', 'start', 'the whole chapel and tower under a cloudy night sky', { angle: 'low', tag: 'establish', lens: 35, move: { kind: 'push', amount: 0.05 } }),
    S(['me', 'juno'], 'medium', 'w:struck', 'it struck thirteen: the two of us flinch as the square shakes', { angle: 'low', tag: 'reaction', crop: true, lens: 35, move: { kind: 'push', amount: 0.06 } })] });
B(2, { place: {}, ir: { loc: 'the square', purpose: 'want: get Juno home; every lamp dies', chars: 'lamp 4 flickers and the square goes dark; I pull Juno close and look for the way home' },
  do: [lamp(4, 0.5, 'w:Every', { dur: 0.1, sfx: false }), lamp(4, 1, 'w:lamp', { dur: 0.1, sfx: false }), lamp(4, 0, 'w:dark', { dur: 0.25 }), lamp('all', 0.12, 'w:dark', { dur: 0.5, sfx: false }), sfx('stinger', 'w:dark', 0.6), face('juno', 'scared', 'start'), face('me', 'worried', 'start'), arm('me', 'R', 'forward', 'w:had'), arm('me', 'R', 'down', 'w:home'), em('gulp', 'me', 'w:get')],
  shots: [HEROUP('lamp4', 'landmark', 'start', 'every lamp flickers and goes dark', { angle: 'low', tag: 'dread', lens: 50 }),
    S('juno', 'face', 'w:Juno', 'Juno, scared, clings to my sleeve', { crop: true, tag: 'reaction', lens: 50 })] });
B(3, { place: {}, ir: { loc: 'the chapel', purpose: 'the chapel door that never opens, opens', chars: 'the chapel door swings open on its own; warm light in the doorway' },
  do: [{ act: 'door', door: 'chapel_door', at: 'w:creaked', to: 1.25, dur: 1.3 }, { act: 'flash', at: 'w:creaked', color: [1, 0.85, 0.55], alpha: 0.3, dur: 0.25 }, face('me', 'scared', 'w:Nobody'), face('juno', 'scared', 'w:opened'), face('juno', 'shock', 'w:that'), em('gulp', 'juno', 'w:opened'), sfx('stinger', 'w:creaked', 0.5)],
  shots: [HEROUP('chapel', 'wide', 'start', 'the chapel under the dead lamps', { angle: 'low', tag: 'establish', newPlace: true, lens: 35 }),
    HERO('chapel_door', 'medium', 'w:door', 'the chapel door creaks open, warm light spilling out', { angle: 'low', tag: 'reveal', lens: 35, crop: true, move: { kind: 'push', amount: 0.07 } }),
    S('me', 'face', 'w:Nobody', 'nobody ever opened that door: my scared face', { crop: true, tag: 'reaction', lens: 50 }),
    S('juno', 'face', 'w:opened', 'opened that door: Juno hides behind me, eyes wide', { crop: true, tag: 'reaction', lens: 50 })] });
B(4, { place: {}, ir: { loc: 'the chapel steps', purpose: 'a boy stands in the doorway wearing my hoodie', chars: 'a boy in a yellow hoodie stands in the lit doorway, and I stare at him' },
  do: [face('boy', 'smile', 'start'), arm('boy', 'R', 'down', 'start'), { act: 'tint', mat: 'chapel_glow', color: [1, 0.62, 0.2], intensity: 1.6, at: 'w:boy', dur: 0.3 }, face('boy', 'neutral', 'w:eyes'), { act: 'shake', at: 'w:eyes', amp: 0.012, dur: 0.3 }, look('boy', 'me', 'w:doorway', { pitch: 0 }), face('boy', 'grin', 'w:wearing'), em('nod', 'boy', 'w:wearing'), arm('boy', 'R', 'hand_on_chest', 'w:eyes'), face('me', 'scared', 'start'), em('gulp', 'me', 'w:doorway'),  sfx('stinger', 'w:boy', 0.6), sfx('thud', 'w:doorway', 0.7)],
  shots: [HERO('boy', 'full', 'start', 'a boy stands in the lit chapel doorway', { angle: 'low', tag: 'reveal', crop: false, lens: 35, move: { kind: 'push', amount: 0.05 } }),
    S(['me', 'boy'], 'wide', 'w:doorway', 'two-shot: over my shoulder, the boy small and still in the glowing doorway', { angle: 'ots', back: true, tag: 'dread', lens: 35, move: { kind: 'snap', amount: 0.2, dur: 0.35 } }),
    HERO('boy', 'medium', 'w:hoodie', 'he wore my yellow hoodie, my beanie too', { angle: 'eye', tag: 'dread', crop: true, lens: 50 }),
    HERO('boy', 'face', 'w:eyes', 'his eyes were black: the pale face stares straight at us', { angle: 'eye', tag: 'dread', crop: true, lens: 85, move: { kind: 'push', amount: 0.1 } })] });
B(5, { place: {}, ir: { loc: 'the chapel steps', purpose: 'he has my face, he smiles and points at the clock', chars: 'the boy grins with my face and points up at the clock' },
  do: [face('boy', 'grin', 'start'), face('me', 'scared', 'start'), { act: 'reach', who: 'boy', side: 'R', target: 'clock', at: 'w:pointed' }, em('shake_head', 'me', 'w:smiled'), { act: 'tint', mat: 'clock_glow', color: [1, 0.5, 0.18], intensity: 1.4, at: 'w:pointed', dur: 0.5 }, { act: 'shake', at: 'w:pointed', amp: 0.01, dur: 0.3 }],
  shots: [S('me', 'face', 'start', 'he had my face: my own face, frozen, as I see it on him', { crop: true, tag: 'reaction', lens: 50 }),
    S(['me', 'boy'], 'wide', 'w:smiled', 'he smiled at me and pointed up at the clock, seen over my shoulder', { angle: 'ots', back: true, tag: 'dread', lens: 35, move: { kind: 'push', amount: 0.05 } }),
    HEROUP('clock', 'landmark', 'w:clock', 'the clock he points at', { angle: 'low', tag: 'insert', lens: 50 })] });
B(6, { place: {}, ir: { loc: 'the square', purpose: 'cliffhanger: the clock turns red, the boy steps toward us; Juno whispers do not look up', chars: 'the clock glows red; the boy walks toward us; Juno whispers' },
  do: [{ act: 'tint', mat: 'clock_glow', color: [1, 0.08, 0.06], intensity: 3, at: 'w:turned', dur: 0.4 }, { act: 'tint', mat: 'chapel_glow', color: [1, 0.1, 0.06], intensity: 2.5, at: 'w:turned', dur: 0.5 }, { act: 'wash', at: 'w:red', color: [0.9, 0.12, 0.1], alpha: 0.22, dur: 2.2 }, sfx('stinger', 'w:red', 0.8),
    { act: 'walk', who: 'boy', to: [0.5, -15.6], speed: 1.15, at: 'w:step' }, face('juno', 'worried', 'start'), face('me', 'scared', 'start'), face('boy', 'grin', 'start')],
  shots: [HEROUP('clock', 'wide', 'start', 'the clock turns red', { angle: 'ground', tag: 'dread', lens: 50, move: { kind: 'push', amount: 0.06 } }),
    HERO('boy', 'full', 'w:boy', 'the boy steps toward us, grinning in the red light', { angle: 'low', tag: 'dread', lens: 35, move: { kind: 'push', amount: 0.06 } }),
    S('juno', 'face', "w:Don't", 'Juno whispers, eyes huge', { crop: true, tag: 'reaction', lens: 50, symmetric: true }),
    HERO('boy', 'medium', 'w:whispered', 'the boy keeps walking toward us, grinning in the red light', { angle: 'low', tag: 'dread', crop: true, hold: true, lens: 50 })] });
beats[0].peak = true; beats[3].peak = true; beats[6].peak = true;
const scene = { music: { mood: 'dark' }, worlds: { town: { set: 'town_square_night', mood: 'nocturne', origin: [0, 0, 0], rim: 0.7 } }, beats };
const LOOK = {
  me: { body: 'boy', top: { kind: 'hoodie', color: '#e8a91e' }, pants: { color: '#2b3550' }, hair: { style: 'messy', color: '#2a1d16' }, wear: [['beanie', '#e8a91e']] },
  juno: { body: 'girl', top: { kind: 'jacket', color: '#e8607a' }, pants: { color: '#3a3f5c' }, hair: { style: 'pigtails', color: '#5a3b22' } },
  boy: { body: 'boy', skin: '#d8d0c4', skinKeep: true, eyeColor: '#050505', voidEyes: true, top: { kind: 'hoodie', color: '#e8a91e' }, pants: { color: '#2b3550' }, hair: { style: 'messy', color: '#2a1d16' }, wear: [['beanie', '#e8a91e']] },
};
// the word plan: what the viewer sees when each word is said (nth = film-wide occurrence of the word)
const hero = [
  { word: 'clock', nth: 1, subject: 'clock' }, { word: 'thirteen', nth: 1, subject: 'clock' },
   { word: 'lamp', subject: 'lamp4' }, { word: 'dark', subject: 'lamp4' },
  { word: 'juno', nth: 1, subject: 'juno', part: 'full', min_h: 0.2 }, { word: 'chapel', subject: 'chapel', part: 'full', min_h: 0.35 }, { word: 'door', nth: 1, subject: 'chapel_door', part: 'full', min_h: 0.3 },
  { word: 'boy', subject: 'boy' }, { word: 'hoodie', subject: 'boy', part: 'upper' }, { word: 'face', subject: 'me', part: 'head' },
  { word: 'clock', nth: 2, subject: 'clock' }, { word: 'clock', nth: 3, subject: 'clock' }, { word: 'red', subject: 'clock' }, { word: 'juno', nth: 2, subject: 'juno', part: 'head' }, { word: 'juno', nth: 3, subject: 'juno', part: 'head' },
];
const bible = { title: 'Thirteen (Part 1)', profile: 'horror', pace: 'reel_short', look: 'teal_night', part: { n: 1 }, voice: { name: 'en-US-AvaNeural', rate: '+22', pitch: '-4Hz' },
  keys: ['clock', 'thirteen', 'lamp', 'dark', 'door', 'boy', 'face', 'red', 'whispered'], captionColors: ['#ffd21f', '#ff8a1f'], rule: 'when the clock strikes thirteen, do not look up', hero,
  cast: { me: { height_m: 1.5, look: LOOK.me, name: 'Me', role: 'the narrator, yellow hoodie and beanie' }, juno: { height_m: 1.1, look: LOOK.juno, name: 'Juno', role: 'little sister, coral jacket, pigtails' }, boy: { height_m: 1.5, look: LOOK.boy, name: 'The boy', role: 'pale, black eyes, my yellow hoodie and beanie, my face' } },
  props: {}, facts: [] };
const lines = [['hook', 'Every night, Juno and I watched our clock strike twelve. Never thirteen.', 0.3], ['rule', 'Last night, it struck thirteen.', 0.25], ['want', 'Every lamp went dark, and I had to get Juno home.', 0.2],
  ['crisis', 'Then the chapel door creaked open. Nobody ever opened that door.', 0.25], ['reveal', 'A boy stood in the doorway, wearing my yellow hoodie. His eyes were black.', 0.2], ['twist', 'He had my face. He smiled at me, and pointed up at the clock.', 0.2], ['button', "The clock turned red. The boy took a step, then another. Don't look up, Juno whispered.", 0.9]];
wr('scene.json', scene); wr('bible.json', bible); wr('beats.json', lines.map(([job, line, pad], i) => ({ id: 'b' + i, job, line, pad, ...(i === 0 ? { lead: 1.0 } : {}), ...(i === 6 ? { withheld: true } : {}) })));
console.log('story written');
