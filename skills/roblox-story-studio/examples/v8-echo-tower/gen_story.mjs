// "The Echo Tower" (Part 1, about 28 s): in our town the chapel shouts your name back. Tonight it answered with a girl in my hoodie.
// A NEW topic written to the fixed skill (references/variety-and-payoff.md, word-plan.md): cold open on the threat, every spoken noun on screen on its word (bible.hero),
// an event in the world every few seconds, the threat back on screen at least every 7 s (bible.threat), a different colour change (blue, not red).
// Set town_square_night, look teal_night, comic faces, Sculta landmarks: chapel, clock, spire, chapel_door, lamp0..lamp7.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const D = path.dirname(fileURLToPath(import.meta.url)) + '/', wr = (f, o) => fs.writeFileSync(D + f, JSON.stringify(o, null, 1));
const face = (who, v, at = 'start') => ({ act: 'face', who, v, at }), em = (kind, who, at = 'start', o = {}) => ({ act: 'emote', kind, who, at, ...o }), arm = (who, side, pose, at = 'start') => ({ act: 'arm', who, side, pose, at });
const lamp = (i, to, at, o = {}) => ({ act: 'lamp', i, to, at, ...o }), sfx = (kind, at, gain = 1) => ({ act: 'sfx', kind, at, gain }), look = (who, target, at = 'start', o = {}) => ({ act: 'lookat', who, at: target, at_t: at, pitch: -0.45, ...o });
const tint = (mat, color, intensity, at, dur = 0.4) => ({ act: 'tint', mat, color, intensity, at, dur }), shake = (at, amp = 0.012, dur = 0.35) => ({ act: 'shake', at, amp, dur });
const S = (subjects, size, at, purpose, o = {}) => ({ subjects: [].concat(subjects), size, angle: 'eye', at, purpose, ...o });
const HEROUP = (subject, size, at, purpose, o = {}) => HERO(subject, size, at, purpose, { pitchUp: 55, ...o });
const HERO = (subject, size, at, purpose, o = {}) => S(subject, size, at, purpose, { insert: !['ari', 'ben', 'shade'].includes(subject), anchor: false, ...o });
const ARI = [-2.4, -12.5], BEN = [-1.2, -12.5];
const beats = [], B = (beat, o) => beats.push({ beat, world: 'town', mood: 'nocturne', ...o });

B(0, { place: { ari: { at: ARI, rotY: Math.PI }, ben: { at: BEN, rotY: Math.PI }, shade: { at: [0.5, -19.4], rotY: 0 } },
  ir: { loc: 'the town square at night', purpose: 'hook: in our town the chapel shouts your name back', chars: 'a pale black-eyed girl stares out; two kids stand before the chapel and shout' },
  do: [sfx('stinger', 'start', 0.8), { act: 'flash', at: 'start', color: [1, 1, 1], alpha: 0.5, dur: 0.2 }, face('shade', 'smile', 'start'), face('shade', 'neutral', 't:0.5'), face('shade', 'surprise', 'w:back'), face('ari', 'worried', 'start'), face('ben', 'grin', 'start'),
    look('ari', 'chapel', 'start'), look('ben', 'chapel', 'start'), tint('chapel_glow', [1, 0.8, 0.45], 2.4, 'w:back', 0.25), shake('w:back', 0.014, 0.4), sfx('thud', 'w:back', 0.9)],
  shots: [HERO('shade', 'face', 'start', 'cold open: the pale girl with black eyes stares straight at us', { angle: 'eye', tag: 'hook', newPlace: true, crop: true, lens: 85 }),
    S(['ari', 'ben'], 'medium', 't:1.0', 'seen from behind, two kids small under the chapel tower', { angle: 'low', back: true, crop: true, tag: 'reveal', lens: 28, move: { kind: 'push', amount: 0.05 } }),
    HEROUP('chapel', 'wide', 'w:chapel', 'the chapel and its clock tower under a cloudy night sky', { angle: 'low', tag: 'establish', lens: 35, move: { kind: 'push', amount: 0.05 } }),
    S(['ari', 'ben'], 'medium', 'w:shouts', 'the two of us flinch as the chapel shouts', { angle: 'low', back: true, crop: true, tag: 'reaction', lens: 35 }),
    HERO('shade', 'medium', 'w:back', 'it shouts back: the pale girl on the steps, mouth wide open', { angle: 'low', tag: 'dread', crop: true, lens: 50 })] });
B(1, { place: {}, ir: { loc: 'the square', purpose: 'rule: Ben shouted and the chapel answered in his voice', chars: 'Ben cups his hands and shouts; the chapel glows and answers' },
  do: [face('ben', 'happy', 'start'), arm('ben', 'R', 'on_mouth', 'start'), arm('ben', 'R', 'down', 'w:chapel'), face('ari', 'worried', 'start'), tint('chapel_glow', [1, 0.8, 0.45], 2.4, 'w:answered', 0.25), shake('w:answered', 0.014, 0.4), sfx('stinger', 'w:answered', 0.7), face('shade', 'smile', 'w:exact'), face('ari', 'scared', 'w:exact')],
  shots: [S('ben', 'face', 'start', 'Ben shouts his name at the chapel, grinning', { crop: true, tag: 'reaction', lens: 50 }),
    HEROUP('chapel', 'wide', 'w:chapel', 'the chapel glows and answers', { angle: 'ground', tag: 'dread', lens: 35, move: { kind: 'push', amount: 0.06 } }),
    HERO('shade', 'medium', 'w:exact', 'in his exact voice: a pale shape in the chapel doorway mouths the words', { angle: 'low', tag: 'dread', crop: true, lens: 50 })] });
B(2, { place: {}, ir: { loc: 'the square', purpose: 'want: I shouted next, it waited, every lamp went dark', chars: 'I cup my hands and shout; nothing answers; the lamps die one by one' },
  do: [face('ari', 'determined', 'start'), lamp(3, 0.3, 'start', { dur: 0.1, sfx: false }), lamp(3, 1, 'w:next', { dur: 0.1, sfx: false }), shake('w:shouted', 0.012, 0.3), arm('ari', 'R', 'on_mouth', 'start'), arm('ari', 'R', 'down', 'w:waited'), face('ari', 'scared', 'w:waited'), lamp(5, 0.3, 'w:waited', { dur: 0.1, sfx: false }), lamp(5, 1, 'w:Then', { dur: 0.1, sfx: false }), lamp(4, 0.5, 'w:every', { dur: 0.1, sfx: false }), lamp(4, 1, 'w:lamp', { dur: 0.1, sfx: false }), lamp(4, 0, 'w:dark', { dur: 0.25 }), lamp('all', 0.12, 'w:dark', { dur: 0.5, sfx: false }), sfx('stinger', 'w:dark', 0.6)],
  shots: [S('ari', 'face', 'start', 'I shout my name at the chapel', { crop: true, tag: 'reaction', lens: 50 }),
    HERO('shade', 'full', 'w:waited', 'it waited: a pale shape stands very still on the chapel steps', { angle: 'low', tag: 'dread', lens: 50 }),
    HEROUP('lamp4', 'landmark', 'w:lamp', 'every lamp flickers and goes dark', { angle: 'low', tag: 'dread', lens: 50 })] });
B(3, { place: {}, ir: { loc: 'the chapel', purpose: 'crisis: the chapel door opens and Ben walks toward it', chars: 'the door swings open on its own; Ben goes slack and walks toward the light' },
  do: [{ act: 'door', door: 'chapel_door', at: 'w:opened', to: 1.25, dur: 1.3 }, { act: 'flash', at: 'w:opened', color: [1, 0.85, 0.55], alpha: 0.3, dur: 0.25 }, face('ben', 'neutral', 'w:Ben'), face('ari', 'scared', 'start'),
    { act: 'walk', who: 'ben', to: [-1.2, -14.9], speed: 1.35, at: 'w:Ben' }, sfx('stinger', 'w:opened', 0.5), em('gulp', 'ari', 'w:toward')],
  shots: [HERO('chapel_door', 'medium', 'start', 'the chapel door opens by itself, warm light spilling out', { angle: 'low', tag: 'reveal', newPlace: true, lens: 35, crop: true, move: { kind: 'push', amount: 0.07 } }),
    S('ben', 'full', 'w:Ben', 'Ben walks slowly toward the door', { angle: 'low', tag: 'dread', lens: 35, move: { kind: 'push', amount: 0.05 } }),
    S('ari', 'face', 'w:toward', 'I watch him go, frozen', { crop: true, tag: 'reaction', lens: 50 })] });
B(4, { place: {}, ir: { loc: 'the chapel steps', purpose: 'reveal: a girl in my teal hoodie stands in the doorway with black eyes', chars: 'a pale girl in a teal hoodie stands in the lit doorway; I stare at her' },
  do: [face('shade', 'smile', 'start'), arm('shade', 'R', 'down', 'start'), tint('chapel_glow', [1, 0.62, 0.2], 1.8, 'w:girl', 0.3), face('shade', 'neutral', 'w:eyes'), shake('w:eyes', 0.012, 0.3), arm('shade', 'R', 'hand_on_chest', 'w:hoodie'), face('ari', 'scared', 'start'), em('gulp', 'ari', 'w:doorway'), sfx('stinger', 'w:girl', 0.6)],
  shots: [HERO('shade', 'full', 'start', 'a girl stands in the lit chapel doorway', { angle: 'low', tag: 'reveal', crop: false, lens: 35, move: { kind: 'push', amount: 0.05 } }),
    S(['ari', 'shade'], 'full', 'w:doorway', 'two-shot: over my shoulder, the girl small and still in the glowing doorway', { angle: 'ots', back: true, tag: 'dread', lens: 35 }),
    HERO('shade', 'medium', 'w:hoodie', 'she wears my teal hoodie', { angle: 'eye', tag: 'dread', crop: true, lens: 50 }),
    HERO('shade', 'face', 'w:eyes', 'her eyes were black: the pale face stares straight at us', { angle: 'eye', tag: 'dread', crop: true, lens: 85, move: { kind: 'push', amount: 0.1 } })] });
B(5, { place: {}, ir: { loc: 'the chapel steps', purpose: 'twist: she says my name in my own voice', chars: 'the girl smiles and says my name; Ben sways like he is dreaming' },
  do: [face('shade', 'grin', 'w:smiled'), face('ari', 'scared', 'start'), em('shake_head', 'ari', 'w:said'), face('ben', 'smile', 'w:own'), shake('w:said', 0.01, 0.3), tint('clock_glow', [1, 0.79, 0.34], 1.6, 'w:said', 0.4), sfx('stinger', 'w:said', 0.6)],
  shots: [S('ari', 'face', 'start', 'she smiled at me: my frozen face', { crop: true, tag: 'reaction', lens: 50 }),
    HERO('shade', 'face', 'w:said', 'she says my name, grinning', { angle: 'eye', tag: 'reveal', crop: true, lens: 85 }),
    S('ben', 'medium', 'w:own', 'Ben smiles dreamily, walking toward her', { angle: 'low', tag: 'dread', crop: true, lens: 50 })] });
B(6, { place: {}, ir: { loc: 'the square', purpose: 'cliffhanger: the clock turns blue, Ben takes her hand, I whisper do not answer', chars: 'the clock glows blue; Ben takes the girl by the hand; I whisper' },
  do: [tint('clock_glow', [0.2, 0.5, 1], 3, 'w:turned', 0.4), tint('chapel_glow', [0.3, 0.55, 1], 2.4, 'w:turned', 0.5), { act: 'wash', at: 'w:turned', color: [0.15, 0.35, 0.9], alpha: 0.2, dur: 2.2 }, sfx('stinger', 'w:turned', 0.8), shake('w:took', 0.012, 0.35), { act: 'flash', at: 'w:whispered', color: [0.4, 0.6, 1], alpha: 0.25, dur: 0.3 },
    { act: 'reach', who: 'ben', side: 'R', target: 'chapel_door', at: 'w:took' }, face('ben', 'smile', 'start'), face('shade', 'grin', 'start'), face('ari', 'worried', "w:Don't"), arm('ben', 'R', 'down', 'w:Don\'t')],
  shots: [HEROUP('clock', 'wide', 'start', 'the town clock, still', { angle: 'ground', tag: 'dread', lens: 35 }),
    HEROUP('clock', 'landmark', 'w:turned', 'the clock turns blue', { angle: 'low', tag: 'dread', lens: 50, move: { kind: 'push', amount: 0.06 } }),
    S(['ben', 'shade'], 'medium', 'w:Ben', 'over Ben\'s shoulder: he takes the girl by the hand, grinning in the blue light', { angle: 'low', back: true, tag: 'dread', crop: true, lens: 35 }),
    S('ari', 'face', "w:Don't", 'I whisper do not answer, eyes huge', { crop: true, tag: 'reaction', lens: 50, symmetric: true }),
    HERO('shade', 'medium', 'w:whispered', 'the girl turns her black eyes to me', { angle: 'low', tag: 'dread', crop: true, hold: true, lens: 50 })] });
beats[0].peak = true; beats[3].peak = true; beats[6].peak = true;
const scene = { music: { mood: 'dark' }, worlds: { town: { set: 'town_square_night', mood: 'nocturne', origin: [0, 0, 0], rim: 0.7 } }, beats };
const LOOK = {
  ari: { body: 'girl', top: { kind: 'hoodie', color: '#2fb8a6' }, pants: { color: '#2a2f45' }, hair: { style: 'messy', color: '#4a2f1e' }, wear: [['beanie', '#2fb8a6']] },
  ben: { body: 'boy', top: { kind: 'jacket', color: '#c9532f' }, pants: { color: '#2b2f3a' }, hair: { style: 'buzz', color: '#262626' } },
  shade: { body: 'girl', skin: '#d8d0c4', skinKeep: true, eyeColor: '#050505', voidEyes: true, top: { kind: 'hoodie', color: '#2fb8a6' }, pants: { color: '#2a2f45' }, hair: { style: 'messy', color: '#4a2f1e' }, wear: [['beanie', '#2fb8a6']] },
};
// the word plan: what the viewer sees when each word is said (nth = film-wide occurrence of the word)
const hero = [
  { word: 'chapel', nth: 1, subject: 'chapel', part: 'full', min_h: 0.35 }, { word: 'chapel', nth: 2, subject: 'chapel', part: 'full', min_h: 0.35 },
  { word: 'lamp', subject: 'lamp4' }, { word: 'dark', subject: 'lamp4' }, { word: 'door', nth: 1, subject: 'chapel_door', part: 'full', min_h: 0.3 },
  { word: 'girl', subject: 'shade' }, { word: 'hoodie', subject: 'shade', part: 'upper' }, { word: 'eyes', subject: 'shade', part: 'head' },
  { word: 'clock', nth: 1, subject: 'clock' }, { word: 'blue', subject: 'clock' },
];
const bible = { title: 'The Echo Tower (Part 1)', profile: 'horror', pace: 'reel_short', look: 'teal_night', part: { n: 1 }, voice: { name: 'en-US-JennyNeural', rate: '+22', pitch: '-2Hz' }, threat: 'shade',
  keys: ['shout', 'chapel', 'answered', 'dark', 'door', 'girl', 'eyes', 'name', 'blue', 'answer'], captionColors: ['#ffd21f', '#ff8a1f'], rule: 'never answer when the chapel shouts your name', hero,
  cast: { ari: { height_m: 1.5, look: LOOK.ari, name: 'Ari', role: 'the narrator, teal hoodie and beanie' }, ben: { height_m: 1.7, look: LOOK.ben, name: 'Ben', role: 'her friend, rust jacket, who answers the chapel' }, shade: { height_m: 1.5, look: LOOK.shade, name: 'The girl', role: 'pale, black eyes, wears Ari\'s teal hoodie, has her face and voice' } },
  props: {}, facts: [] };
const lines = [['hook', 'In our town, you shout your name at the chapel, and it shouts back.', 0.3], ['rule', 'Ben shouted first. The chapel answered, in his exact voice.', 0.25], ['want', 'I shouted next. It waited. Then every lamp went dark.', 0.05],
  ['crisis', 'The door opened, and Ben started walking toward it.', 0.25], ['reveal', 'A girl stood in the doorway, wearing my teal hoodie. Her eyes were black.', 0.2], ['twist', 'She smiled, and said my name, in my own voice.', 0.2], ['button', "The clock turned blue. Ben took her hand. Don't answer, I whispered.", 0.9]];
wr('scene.json', scene); wr('bible.json', bible); wr('beats.json', lines.map(([job, line, pad], i) => ({ id: 'b' + i, job, line, pad, ...(i === 0 ? { lead: 1.0 } : {}), ...(i === 6 ? { withheld: true } : {}) })));
console.log('story written');
