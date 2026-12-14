// r5-hamster: the class hamster is president every year; a girl runs against it. Twist engine: THE LOOP (see storycard.md).
import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { Story, extras, rowAt, face, em, arm, body, stance, walk, turn, look, speak, fx, sfx, flash, shake, vig, prop, S, shot } from '/projects/sandbox/roblx/engine/tools/dsl.mjs';
const dir = path.dirname(fileURLToPath(import.meta.url));

const K = extras('kid', 4, { seed: 5, avoid: ['#e8531f', '#e0b074', '#6b3f1d', '#3a4256'] });
const st = new Story(dir, {
  title: 'The Top Box', profile: 'warm',
  voice: { name: 'en-US-AvaNeural', rate: '+8', pitch: '+0Hz' },
  cast: {
    zuri: { name: 'Zuri', role: 'last-year pupil who wants the crown and never reads anything to the end', height_m: 1.3, look: { body: 'girl', top: { kind: 'hoodie', color: '#e8531f' }, pants: { kind: 'jeans', color: '#2b2f3c' }, hair: { style: 'pigtails', color: '#1b1b1b' }, wear: [['headband', '#f2c230']] } },
    zd: { name: 'Disguise', role: 'Zuri in hamster ears and a brown hoodie (try 3)', height_m: 1.3, look: { body: 'girl', top: { kind: 'hoodie', color: '#6b3f1d' }, pants: { kind: 'jeans', color: '#2b2f3c' }, hair: { style: 'pigtails', color: '#1b1b1b' }, wear: [['ears', '#6b3f1d']] } },
    acorn: { name: 'Acorn', role: 'the class hamster, president every year, wears the crown', height_m: 1.05, skin: '#c98f4f', skinKeep: true, look: { body: 'baby', top: { kind: 'sweater', color: '#f1dcb0' }, pants: { kind: 'plain', color: '#b98a4e' }, hair: { style: 'none', color: '#c98f4f' }, skin: '#c98f4f', skinKeep: true, wear: [['ears', '#8a5a2b']] } },
    pike: { name: 'Pike', role: 'Mr. Pike, the teacher who prints the slips', height_m: 1.78, look: { body: 'man', top: { kind: 'sweater', color: '#3a4256' }, pants: { kind: 'plain', color: '#2b2b2b' }, hair: { style: 'slick', color: '#b9b9b9' }, wear: ['glasses', ['bowtie', '#9a2b2b']] } },
    ...K.cast,
  },
  props: {
    crown: { kind: 'crown', size_m: 0.22, start: { char: 'acorn', socket: 'head' } },
    slips: { kind: 'papers', size_m: 0.3, color: '#f4f1e6' },
    flyers: { kind: 'papers', size_m: 0.4, color: '#ffd23f' },
  },
});

// five worlds = the same room, five board texts (the board text is the visual proof of each story turn)
const a = st.world('a', 'classroom', 'interior_day', { board: { text: 'ACORN', y: 1.55 } });
const b = st.world('b', 'classroom', 'interior_day', { board: { text: 'ZURI', y: 1.55 } });
const c = st.world('c', 'classroom', 'interior_day', { board: { text: 'A TO Z', y: 1.55 } });
const d = st.world('d', 'classroom', 'interior_day', { board: { text: 'Z TO A', y: 1.55 } });
const e = st.world('e', 'classroom', 'interior_day', { board: { text: 'ZZZIP', y: 1.55 } });

const [k1, k2, k3, k4] = K.ids;
// kids face the middle but angled to the lens, so their faces read from a camera on the +z side
const crowd = (_bx) => ({ ...rowAt([k1, k2], [-2.6, -3.3], [-1.7, -3.65], { toward: [0.4, 0.6] }), ...rowAt([k3, k4], [1.7, -3.65], [2.6, -3.3], { toward: [-0.4, 0.6] }) });
const cheerAll = (at) => K.ids.flatMap(k => [face(k, 'happy', at), arm(k, 'both', 'cheer', at)]);

// 0 hook
const PU = { move: { kind: 'push', amount: 0.05 } }, SN = { move: { kind: 'snap', amount: 0.2, dur: 0.3 } };
st.beat({ job: 'hook', line: 'In this town, the class hamster is elected president every year.', world: a, pad: 0.5,
  place: { acorn: { at: [0, -3.5], rotY: 0 }, pike: { at: [-3.2, -3.9], face: 'toward:acorn' }, ...crowd() },
  ir: { loc: 'classroom', purpose: 'hook: a crowned hamster is cheered by the class', chars: ['acorn'], not_literal: ['town'] },
  do: [face('acorn', 'proud', 'start'), em('proud', 'acorn', 'w:class'), face('pike', 'neutral', 'start'), arm('pike', 'both', 'behind_back', 'start'), ...cheerAll('w:class'), face('acorn', 'smug', 'w:year'), body('acorn', 'tilt', 'w:year'), sfx('pop', 'start', 0.6), sfx('ding', 'w:elected', 0.6)],
  shots: [S(['acorn'], 'full', 'start', 'frame 1: the strange thing on a person, a crowned hamster with the class around it', { foreground: [k1, k4], ...PU }),
    S(['acorn', k1, k2, k3, k4], 'wide', 'w:hamster', 'the whole class cheers a hamster; the room says where we are', { crowd: true, cover: true, foreground: K.ids, ...PU }),
    S(['acorn', k2, k3], 'wide', 'w:president', 'the board names the winner: ACORN, above the crowned hamster and two pupils', { crowd: true, cover: true, foreground: [k2, k3], ...SN }),
    shot.closeup('acorn', 'it sits unbothered: it does this every year', 'w:year')] });

// 1 rule
st.beat({ job: 'rule', line: 'All week, Mr. Pike hands out slips with every name on them. Acorn gets every tick.', world: a, pad: 0.4,
  place: { acorn: { at: [0, -3.5], rotY: 0 }, pike: { at: [-3.2, -3.9], face: 'toward:' + k1 }, ...crowd() },
  ir: { loc: 'classroom', purpose: 'rule: slips are handed out, everyone ticks, the hamster gets every tick', chars: ['pike', 'acorn'], not_literal: ['hands'] },
  do: [prop('slips', { char: 'pike', socket: 'handR' }, 'start'), arm('pike', 'R', 'hold_out', 'w:hands'), face('pike', 'neutral', 'start'), body('pike', 'tilt', 'start'), body('pike', 'lean_fwd', 'w:slips'), face('pike', 'smile', 'w:name'), arm('pike', 'L', 'hold_out', 'w:every'),
    arm(k2, 'R', 'forward', 'w:slips'), body(k2, 'tilt', 'w:name'), face(k2, 'smile', 'w:name'), arm(k1, 'R', 'forward', 'w:tick'), arm(k3, 'R', 'forward', 'w:tick'), arm(k4, 'R', 'forward', 'w:tick'),
    face('acorn', 'smug', 'w:Acorn'), body('acorn', 'proud', 'w:gets'), em('nod', 'acorn', 'w:every#2')],
  shots: [shot.medium(['pike'], 'Mr. Pike holds out the slips: the rule starts with a hand', 'start', PU),
    S(['pike', k2], 'medium', 'w:slips', 'a pupil takes a slip: the ticking is real, kids are doing it', SN),
    S(['acorn'], 'full', 'w:Acorn', 'the hamster sits crowned while the pupils tick: it gets every tick', { move: false }),
    shot.reaction('acorn', 'every tick: the hamster nods', 'w:every#2')] });

// 2 want
st.beat({ job: 'want', line: 'Zuri wants that crown. She never reads past the first line.', world: a, pad: 0.5,
  place: { zuri: { at: [-2.6, -3.0], face: 'toward:acorn' }, acorn: { at: [0, -3.5], rotY: 0 } },
  ir: { loc: 'classroom', purpose: 'want and flaw: she stares at the crown; she skims a slip and shrugs', chars: ['zuri'] },
  do: [prop('slips', { char: 'zuri', socket: 'handR' }, 'start'), face('zuri', 'determined', 'start'), arm('zuri', 'L', 'reach_up', 'w:wants'), body('zuri', 'lean_fwd', 'w:wants'), face('acorn', 'smug', 'w:crown'), em('proud', 'acorn', 'w:crown'), body('acorn', 'proud', 'w:She'), face('zuri', 'bored', 'w:never'), body('zuri', 'look_down', 'w:never'), em('shake_head', 'zuri', 'w:first')],
  shots: [shot.medium(['zuri'], 'Zuri reaches for the crown across the room', 'start', PU),
    S(['acorn'], 'full', 'w:crown', 'the crown on the hamster: what she wants'),
    S(['zuri'], 'face', 'w:reads', 'she skims the slip and shakes her head: she never reads past the first line', { crop: true, ...PU })] });

// 3 crisis
st.beat({ job: 'crisis', line: 'This is her last year in Room Four. The final vote is Friday.', world: a, pad: 0.6,
  place: { zuri: { at: [-2.6, -3.0], face: 'toward:acorn' }, acorn: { at: [0, -3.5], rotY: 0 } },
  ir: { loc: 'classroom', purpose: 'crisis: last chance, deadline Friday', chars: ['zuri'] },
  do: [turn('zuri', 0, 'start'), face('zuri', 'worried', 'start'), arm('zuri', 'both', 'hold_belly', 'start'), em('gulp', 'zuri', 'w:is'), body('zuri', 'slouch', 'w:Room'), body('zuri', 'look_down', 'w:vote'), face('zuri', 'scared', 'w:Friday'), body('zuri', 'stagger', 'w:Friday')],
  shots: [shot.medium(['zuri'], 'she is small and her time is running out', 'start', PU),
    S(['zuri'], 'wide', 'w:Room', 'wide: Zuri small and alone in the front of the room, time is short', { ...SN }),
    shot.punch('zuri', 'Friday lands on her face', 'w:Friday')] });

// 4 try 1: physical
st.beat({ job: 'try', line: 'Monday morning, Zuri chalks her name on the board and does star jumps. They clap, then tick.', world: b, pad: 0.4,
  place: { zuri: { at: [-0.5, -3.5], rotY: 0 }, acorn: { at: [0.95, -3.2], rotY: 0 }, pike: { at: [-1.2, -4.0], face: 'toward:zuri' }, ...crowd([0, -2.9]) },
  ir: { loc: 'classroom, board with her name', purpose: 'try 1 (physical): star jumps, applause, but the ticks go to Acorn', chars: ['zuri'], not_literal: ['chalks'] },
  do: [prop('crown', { char: 'acorn', socket: 'head' }, 'start'), face('zuri', 'grin', 'start'), arm('zuri', 'R', 'reach_up', 'w:morning'), body('zuri', 'proud', 'w:Zuri'), em('cheer', 'zuri', 'w:star'), ...K.ids.flatMap(k => [face(k, 'happy', 'w:clap'), arm(k, 'both', 'cheer', 'w:clap')]), arm(k2, 'R', 'forward', 'w:tick'), arm(k3, 'R', 'forward', 'w:tick'), face('acorn', 'smug', 'w:tick'), face('zuri', 'confused', 'w:tick'), em('shake_head', 'zuri', 'w:tick')],
  shots: [S(['zuri', 'acorn', k1, k2, k3, k4], 'wide', 'start', 'new place: the same room, her name on the board, she is in front of everyone', { crowd: true, cover: true, foreground: K.ids, newPlace: true, ...PU }),
    shot.medium(['zuri'], 'she chalks her name, then jumps in front of it', 'w:chalks', SN),
    S(['zuri', k1, k2, k3, k4], 'wide', 'w:clap', 'they clap: the whole class around her', { crowd: true, cover: true, foreground: K.ids, ...PU }),
    shot.reaction('zuri', 'they clap, then tick: her face falls', 'w:tick', SN)] });

// 5 try 2: social
st.beat({ job: 'try', line: 'Tuesday, she hands out flyers with her face on them. They tick before they read.', world: b, pad: 0.4,
  place: { zuri: { at: [-0.5, -3.5], face: 'toward:' + k4 }, acorn: { at: [0.95, -3.2], rotY: 0 }, ...crowd([0, -2.4]) },
  ir: { loc: 'classroom', purpose: 'try 2 (social): flyers, kids tick before reading (clue 2)', chars: ['zuri'], not_literal: ['hands'] },
  do: [prop('crown', { char: 'acorn', socket: 'head' }, 'start'), prop('flyers', { char: 'zuri', socket: 'handR' }, 'start'), face('zuri', 'smile', 'start'), arm('zuri', 'R', 'hold_out', 'w:hands'), body('zuri', 'lean_fwd', 'w:hands'), prop('flyers', { char: k4, socket: 'handR' }, 'w:face'), em('nod', 'zuri', 'w:with'), face(k4, 'neutral', 'w:flyers'), arm(k3, 'R', 'forward', 'w:tick'), arm(k4, 'R', 'forward', 'w:tick'), body(k3, 'look_down', 'w:tick'), body(k4, 'look_down', 'w:tick'), face('zuri', 'confused', 'w:before'), em('think', 'zuri', 'w:before')],
  shots: [S(['zuri'], 'full', 'start', 'she holds out a flyer', { ...PU }),
    shot.ots('zuri', [k4], 'her flyer in a pupil\'s hand, her face on the paper', 'w:flyers', SN),
    S([k3, k4], 'medium', 'w:tick', 'two pupils tick without looking up', { ...PU }),
    shot.reaction('zuri', 'before they read: she sees it', 'w:before')] });

// 6 try 3: clever
st.beat({ job: 'try', line: 'Wednesday, she wears hamster ears and squeaks her speech. They tick anyway.', world: b, pad: 0.5,
  place: { zd: { at: [-0.5, -3.5], rotY: 0 }, acorn: { at: [0.95, -3.2], rotY: 0 }, ...crowd([0, -2.9]) },
  ir: { loc: 'classroom', purpose: 'try 3 (clever): disguise as the hamster; the ticks still go to the hamster', chars: ['zd'], not_literal: ['squeaks', 'wears'] },
  do: [prop('crown', { char: 'acorn', socket: 'head' }, 'start'), face('zd', 'determined', 'start'), body('zd', 'proud', 'start'), arm('zd', 'R', 'fist_up', 'start'), em('hop', 'zd', 'w:squeaks'), sfx('pop', 'w:squeaks', 0.5), ...K.ids.map(k => face(k, 'neutral', 'w:tick')), arm(k1, 'R', 'forward', 'w:tick'), arm(k4, 'R', 'forward', 'w:anyway'), face('zd', 'sad', 'w:anyway'), body('zd', 'slouch', 'w:anyway')],
  shots: [shot.medium(['zd'], 'she in hamster ears, standing proud like the hamster', 'start', PU),
    shot.closeup('zd', 'ears on her head, a serious face: the clever plan', 'w:ears'),
    S(['zd', 'acorn', k3, k4], 'wide', 'w:speech', 'the real hamster beside the fake one', { crowd: true, cover: true, foreground: [k3, k4], ...SN }),
    shot.reaction('zd', 'they tick anyway: her ears droop', 'w:anyway')] });

// 7 turn
st.beat({ job: 'turn', line: 'Friday, she finally reads a slip to the bottom. Names run A to Z. Everyone ticks the top box.', world: c, pad: 0.8, peak: true,
  place: { zuri: { at: [-0.5, -3.5], rotY: 0 }, acorn: { at: [0.95, -3.2], rotY: 0 }, ...crowd([0, -2.4]) },
  ir: { loc: 'classroom, board reads A TO Z', purpose: 'turn: the slip lists names A to Z, everyone ticks the first box', chars: ['zuri'], not_literal: ['running', 'run', 'ticks'] },
  do: [prop('crown', { char: 'acorn', socket: 'head' }, 'start'), prop('slips', { char: 'zuri', socket: 'handR' }, 'start'), face('zuri', 'confused', 'start'), body('zuri', 'look_down', 'start'), arm('zuri', 'R', 'forward', 'start'), body('zuri', 'tilt', 'w:reads'), face('zuri', 'worried', 'w:slip'), face('zuri', 'shock', 'w:Z'), em('shock', 'zuri', 'w:Z'), arm('zuri', 'R', 'point', 'w:box'), arm(k2, 'R', 'forward', 'w:Everyone'), arm(k3, 'R', 'forward', 'w:Everyone'), arm(k4, 'R', 'forward', 'w:Everyone'), flash('w:Z', { dur: 0.25, alpha: 0.5 }), shake('w:Z', { dur: 0.4, amp: 0.3 }), sfx('stinger', 'w:Z', 0.7)],
  shots: [S(['zuri', 'acorn'], 'wide', 'start', 'new place: the board now reads A TO Z behind Zuri; people small in front of it', { newPlace: true, ...PU }),
    shot.medium(['zuri'], 'she holds the slip close and reads', 'w:she', PU),
    S(['zuri'], 'face', 'w:reads', 'her eyes go down the slip', { crop: true, ...PU }),
    S(['zuri'], 'wide', 'w:Names', 'proof: the board says A TO Z, big, with Zuri beside it', { ...SN }),
    shot.punch('zuri', 'the realisation lands: her own name is last', 'w:Z'),
    S(['zuri'], 'full', 'w:Everyone', 'she points at the top box while the class keeps ticking', { ...PU })] });

// 8 payoff
st.beat({ job: 'payoff', line: 'Then Mr. Pike flips the list, Z to A. The room ticks the top box, and the crown moves.', world: d, pad: 0.8, peak: true,
  place: { zuri: { at: [-0.5, -3.5], rotY: 0 }, acorn: { at: [0.95, -3.2], rotY: 0 }, pike: { at: [-1.2, -4.0], face: 'toward:zuri' }, ...crowd([0, -2.9]) },
  ir: { loc: 'classroom, board reads Z TO A', purpose: 'payoff: reversed list, class ticks top box, crown moves to Zuri', chars: ['zuri', 'pike'], not_literal: ['flips', 'ticks', 'moves'] },
  do: [prop('crown', { char: 'acorn', socket: 'head' }, 'start'), prop('slips', { char: 'pike', socket: 'handR' }, 'start'), face('pike', 'neutral', 'start'), arm('pike', 'R', 'hold_out', 'start'), body('pike', 'tilt', 'start'), body('pike', 'lean_fwd', 'w:flips'), face('pike', 'thinking', 'w:flips'), arm('pike', 'L', 'hold_out', 'w:list'), arm(k2, 'R', 'forward', 'w:Z'), face(k2, 'smile', 'w:top'), body(k3, 'tilt', 'w:top'), arm(k2, 'L', 'forward', 'w:top'), body(k2, 'tilt', 'w:room'), arm(k3, 'R', 'forward', 'w:Z'), arm(k4, 'R', 'forward', 'w:Z'), face('zuri', 'worried', 'start'), face('zuri', 'surprise', 'w:room'), body('zuri', 'look_up', 'w:room'), arm('zuri', 'R', 'fist_up', 'w:ticks'), prop('crown', { char: 'zuri', socket: 'head' }, 'w:crown'), face('zuri', 'grin', 'w:crown'), em('cheer', 'zuri', 'w:crown'), ...K.ids.flatMap(k => [face(k, 'happy', 'w:crown'), arm(k, 'both', 'cheer', 'w:crown')]), face('acorn', 'neutral', 'w:crown'), flash('w:crown', { dur: 0.3, alpha: 0.45 }), shake('w:crown', { dur: 0.3, amp: 0.2 }), sfx('ding', 'w:crown', 0.8)],
  shots: [S(['pike', 'zuri'], 'wide', 'start', 'new place: the board now reads Z TO A behind Pike and Zuri', { newPlace: true, ...PU }),
    shot.medium(['pike'], 'Mr. Pike turns the list over', 'w:Mr', PU),
    S([k3], 'full', 'w:room', 'a pupil ticks the top box: the room does the same', { ...SN }),
    S(['zuri', 'acorn', k1, k2, k3, k4], 'wide', 'w:and', 'the many: the whole class cheers, the crown is on Zuri', { crowd: true, cover: true, foreground: K.ids, hold: true, move: { kind: 'push', amount: 0.05 } })] });

// 9 button: the loop. Same frame as the hook, board text changed
st.beat({ job: 'button', line: 'Next October, the class hamster is president again. Its new name is Zzzip.', world: e, pad: 0.8, peak: true,
  place: { acorn: { at: [0, -3.5], rotY: 0 }, pike: { at: [-3.2, -3.9], face: 'toward:acorn' }, ...crowd() },
  ir: { loc: 'classroom, board reads ZZZIP', purpose: 'loop: the hook frame again, board changed to ZZZIP', chars: ['acorn'], not_literal: ['name'] },
  do: [prop('crown', { char: 'acorn', socket: 'head' }, 'start'), face('acorn', 'proud', 'start'), em('proud', 'acorn', 'w:class'), face('pike', 'annoyed', 'w:Its'), body('pike', 'tilt', 'w:president'), arm('pike', 'R', 'on_chin', 'w:president'), arm('pike', 'both', 'shrug', 'w:Its'), ...cheerAll('w:class'), sfx('pop', 'start', 0.6), sfx('ding', 'w:president', 0.6), flash('w:Zzzip', { dur: 0.25, alpha: 0.4 })],
  shots: [S(['acorn'], 'full', 'start', 'the hook frame again: the crowned hamster, class around it', { foreground: [k1, k4], ...PU }),
    S(['pike', 'acorn'], 'wide', 'w:president', 'one detail changed: the board says ZZZIP', { ...SN }),
    S(['pike'], 'medium', 'w:Its', 'Mr. Pike shrugs: he has seen it before', PU),
    S(['acorn', k1, k2, k3, k4], 'wide', 'w:Zzzip', 'last image: the class cheers the hamster again', { crowd: true, cover: true, foreground: K.ids, hold: true, move: { kind: 'push', amount: 0.05 } })] });

st.write(); console.log('wrote', dir);
