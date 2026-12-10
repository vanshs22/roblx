// The Whisper Rule. Script and card: storycard.md. Run: node story.mjs  (writes bible/beats/scene next to it)
import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { Story, face, em, arm, body, stance, walk, turn, look, speak, fx, sfx, flash, shake, vig, badge, prop, ev, S, shot } from '/projects/sandbox/roblx/engine/tools/dsl.mjs';
const dir = path.dirname(fileURLToPath(import.meta.url));

const st = new Story(dir, {
  title: 'The Whisper Rule', profile: 'warm',
  voice: { name: 'en-US-AvaNeural', rate: '+8', pitch: '+0Hz' },
  cast: {
    nina: { name: 'Nina', role: 'hero: pokes every rule, wants to whisper to Ms. Pell', height_m: 1.25, look: { body: 'girl', top: { kind: 'hoodie', color: '#14b8a6' }, pants: { kind: 'jeans', color: '#2b2f3c' }, hair: { style: 'pigtails', color: '#1a1a1a' } } },
    tom: { name: 'Tom', role: 'friend who knows the rule and is scared of it', height_m: 1.4, look: { body: 'boy', top: { kind: 'tee', color: '#e8c13a' }, pants: { kind: 'shorts', color: '#3a4a6a' }, hair: { style: 'messy', color: '#6a3b1e' }, wear: ['beanie'] } },
    pell: { name: 'Ms. Pell', role: 'the new librarian: hears every whisper and gives away whatever it wishes for', height_m: 1.72, look: { body: 'woman', top: { kind: 'blouse', color: '#efe6d2' }, pants: { kind: 'skirt', color: '#5a2d4a' }, hair: { style: 'bun', color: '#7a5a3a' }, wear: ['glasses', 'badge'] } },
  },
  props: {
    pbook: { kind: 'book', size_m: 0.25 },
    lunch: { kind: 'lunchbox', size_m: 0.3 },
    book: { kind: 'book', size_m: 0.25 },
  },
});
const lib = st.world('lib', 'library', 'interior');

// 0 hook: kids whisper at the tables (allowed); Ms. Pell at her desk (forbidden to whisper to).
st.beat({ job: 'hook', line: 'In this town, you may whisper in the library, but you must never whisper to the new librarian.', world: lib,
  place: { nina: { at: [-0.8, 3.8], rotY: 0.25 }, tom: { at: [0.2, 3.8], rotY: -0.3 }, pell: { at: [2.4, -1.6], rotY: 0 } },
  ir: { loc: 'library, kids at a table, librarian at her desk', purpose: 'hook: whispering is fine, but not to her', not_literal: ['town'] },
  do: [face('nina', 'sly'), arm('nina', 'R', 'on_mouth'), body('nina', 'lean_fwd', 'start'), face('tom', 'worried'), body('pell', 'look_down'), face('pell', 'neutral'), prop('pbook', { char: 'pell', socket: 'handR' }, 'start'), arm('pell', 'L', 'relaxed', 'w:library'), sfx('pop', 'start', 0.5),
    em('nod', 'nina', 'w:whisper'), em('gulp', 'tom', 'w:but'), face('nina', 'smug', 'w:never'), arm('nina', 'L', 'hand_on_hip', 'w:never'), face('pell', 'smile', 'w:new'), look('pell', 'nina', 'w:librarian')],
  shots: [S(['nina', 'tom'], 'wide', 'start', 'first frame: two kids whisper at a table; the librarian is far behind them', { newPlace: true }),
    shot.medium(['nina'], 'the whisper that is allowed', 'w:whisper'),
    S(['pell'], 'medium', 'w:library', 'Ms. Pell turns a page at her desk', {}),
    shot.reaction('tom', 'Tom is scared of the rule', 'w:but'),
    shot.punch('nina', 'Nina smugly decides to break it', 'w:never'),
    shot.reaction('pell', 'the new librarian: who is she?', 'w:new')] });

// 1 rule: Tom talks loudly at her desk, then hurries away.
st.beat({ job: 'rule', line: 'Kids whisper at the tables. At her desk, they speak up loudly, then hurry away.', world: lib,
  ir: { loc: 'library', purpose: 'rule shown: loud at her desk', not_literal: ['speak'] },
  do: [em('nod', 'nina', 'start'), walk('tom', [0.8, 0.3], 'w:At', { speed: 3.0 }), turn('tom', 'toward:pell', 'w:desk'), arm('tom', 'both', 'out', 'w:speak'), face('tom', 'surprise', 'w:speak'), face('tom', 'determined', 'w:desk'), arm('tom', 'both', 'down', 'w:loudly'), walk('tom', [0.3, 3.7], 'w:loudly', { run: true, speed: 3.6 }), face('tom', 'scared', 'w:hurry'), face('pell', 'smile', 'w:desk'), em('nod', 'pell', 'w:desk')],
  shots: [shot.medium('nina', 'kids whisper at the tables', 'start'),
    shot.medium('tom', 'Tom marches to her desk', 'w:At', { back: true }),
    S(['pell'], 'medium', 'w:desk', 'Ms. Pell at her desk, smiling at the loud kid', { foreground: ['tom'] }),
    S(['tom', 'pell'], 'full', 'w:speak', 'Tom speaks up loudly at her desk', { back: true }),
    shot.medium('tom', 'Tom hurries away', 'w:loudly', { move: { kind: 'follow' } })] });

// 2 want
st.beat({ job: 'want', line: 'Nina pokes every rule she meets, and she means to whisper to Ms. Pell.', world: lib,
  ir: { loc: 'library, table', purpose: 'Nina pokes every rule', not_literal: ['pokes'] },
  do: [face('nina', 'determined', 'start'), arm('nina', 'R', 'point', 'w:pokes'), look('nina', 'pell', 'w:means'), face('nina', 'sly', 'w:means'), arm('nina', 'R', 'on_mouth', 'w:whisper'), face('pell', 'neutral', 'w:means'), em('nod', 'pell', 'w:whisper')],
  shots: [shot.medium('nina', 'the rule-poker', 'start'),
    shot.closeup('nina', 'the sly plan', 'w:means'),
    S(['pell'], 'medium', 'w:whisper', 'the target: Ms. Pell at her desk', {})] });

// 3 crisis: Tom warns her; clue 1 (a coat).
st.beat({ job: 'crisis', line: 'Tom grabs her sleeve. Last kid who whispered to her, he says, went home with a coat.', world: lib,
  ir: { loc: 'library, table', purpose: 'Tom warns her; clue: a coat', not_literal: ['coat', 'home'] },
  do: [turn('nina', 0.3, 'start'), turn('tom', 'toward:nina', 'start'), look('nina', 'tom', 't:0.9'), face('tom', 'scared', 'start'), arm('tom', 'R', 'forward', 'w:grabs'), body('nina', 'stagger', 'w:sleeve'), face('nina', 'surprise', 'w:sleeve'), em('shake_head', 'tom', 'w:Last'), em('recoil', 'tom', 'w:went'), face('nina', 'confused', 'w:coat'), em('think', 'nina', 'w:coat')],
  shots: [shot.medium('tom', 'Tom reaches out', 'start'),
    S(['nina', 'tom'], 'full', 't:0.9', 'Tom grabs her sleeve'),
    shot.reaction('nina', 'Nina is startled', 'w:sleeve'),
    shot.medium('tom', 'Tom whispers the warning', 'w:Last'),
    shot.punch('tom', 'a coat? a spooky warning', 'w:went'),
    shot.reaction('nina', 'a coat? confusing', 'w:coat')] });

// 4 try 1
st.beat({ job: 'try', line: 'First, she tiptoes toward the desk, and Tom hauls her back by the hood.', world: lib,
  ir: { loc: 'library aisle', purpose: 'try 1: Tom stops her', not_literal: ['hauls'] },
  do: [walk('nina', [-0.5, 2.4], 'start', { speed: 0.8 }), face('nina', 'determined', 'start'), face('pell', 'smile', 'w:desk'), em('nod', 'pell', 'w:desk'), walk('tom', [0.4, 2.9], 'w:Tom', { speed: 2.0 }), arm('tom', 'R', 'forward', 'w:hauls'), body('nina', 'lean_back', 'w:hauls'), face('nina', 'annoyed', 'w:hood'), face('tom', 'worried', 'w:hauls')],
  shots: [S(['nina', 'desk'], 'wide', 'start', 'she tiptoes toward the desk', { back: true }),
    S(['pell'], 'medium', 'w:desk', 'the goal: Ms. Pell, calm', {}),
    shot.medium('tom', 'Tom rushes to stop her', 'w:Tom'),
    S(['nina', 'tom'], 'full', 'w:hauls', 'Tom pulls her hood', { back: true, move: false }),
    shot.reaction('nina', 'caught by the hood', 'w:hood', { back: true })] });

// 5 try 2: crouches by the shelves, whispers hello across the room; Ms. Pell looks up (clue 2).
st.beat({ job: 'try', line: 'Next, she crouches by the shelves and whispers hello, but Ms. Pell lifts her head, smiling, from across the room.', world: lib, lead: 2.2,
  ir: { loc: 'library, left shelves', purpose: 'try 2: far whisper; she hears it anyway', not_literal: ['across'] },
  do: [walk('nina', [-1.0, 0.8], 'start', { speed: 2.6 }), walk('nina', [-4.3, 0.0], 't:0.7', { speed: 2.6 }), turn('nina', 0.6, 't:2.45'), stance('nina', 'crouch', 't:2.6'), arm('nina', 'L', 'scratch_head', 'w:Next'), face('nina', 'worried', 'w:Next'), arm('nina', 'R', 'on_mouth', 'w:whispers'), face('nina', 'sly', 'w:whispers'), arm('nina', 'L', 'wave_up', 'w:hello'), look('pell', 'nina', 'w:lifts'), face('pell', 'smile', 'w:lifts'), em('freeze', 'nina', 'w:smiling'), face('nina', 'scared', 'w:smiling'), em('nod', 'pell', 'w:across'), stance('nina', 'stand', 't:6.9')],
  shots: [S(['nina'], 'wide', 'start', 'she runs to the far shelves', { back: true }),
    shot.medium('nina', 'crouched by the shelves', 'w:by'),
    shot.closeup('nina', 'she whispers hello', 'w:whispers'),
    S(['pell'], 'medium', 'w:but', 'Ms. Pell at her desk, far away', {}),
    shot.punch('pell', 'Ms. Pell hears it anyway', 'w:lifts'),
    shot.reaction('nina', 'Nina freezes', 'w:smiling'),
    shot.reaction('pell', 'smiling from across the room', 'w:across')] });

// 6 try 3: book over her mouth; Ms. Pell walks over.
st.beat({ job: 'try', line: 'Third, she hides her mouth behind a book and whispers, I wish I had a snack.', world: lib,
  ir: { loc: 'library, left shelves', purpose: 'try 3: whisper a wish behind a book; Ms. Pell walks over', not_literal: ['hides'] },
  do: [prop('pbook', [0.9, 0.95, -1.8], 'start'), face('nina', 'worried', 'start'), prop('book', { char: 'nina', socket: 'handR' }, 'w:hides'), arm('nina', 'R', 'on_mouth', 'w:hides'), face('nina', 'sly', 'w:hides'), face('nina', 'happy', 'w:wish'), em('hop', 'nina', 'w:snack'),
    walk('pell', [1.0, 0.0], 'start', { speed: 1.9 }), walk('pell', [-2.9, -0.9], 't:1.2', { speed: 1.9 }), turn('pell', -0.15, 't:3.5'), face('pell', 'smile', 'w:and')],
  shots: [shot.closeup('nina', 'a whisper behind a book', 'start'),
    shot.profile('pell', 'Ms. Pell strolls over from her desk', 'w:and', { move: false }),
    shot.reaction('nina', 'I wish I had a snack', 'w:wish'),
    S(['nina', 'pell'], 'full', 'w:snack', 'Ms. Pell arrives beside her', {})] });

// 7 turn: new light. Ms. Pell hears every whisper.
st.beat({ job: 'turn', line: 'The rule is not about noise. Ms. Pell hears every whisper, and she gives away whatever it wishes for.', world: lib, peak: true, newWorld: true, mood: 'interior_day',
  place: { nina: { at: [-4.3, 0.0], rotY: 0.6 }, pell: { at: [-2.9, -0.9], rotY: -0.15 } },
  ir: { loc: 'library, left shelves', purpose: 'turn: the rule protects her', not_literal: ['noise', 'gives'] },
  do: [prop('book', [-4.6, 0.05, 0.6], 'w:rule'), flash('start', { dur: 0.3, alpha: 0.5 }), sfx('stinger', 'start', 0.5), face('pell', 'smile', 'start'), em('shock', 'nina', 'w:rule'), face('nina', 'shock', 'w:rule'), em('nod', 'pell', 'w:Ms'), body('pell', 'listen', 'w:hears'), shake('w:hears', { dur: 0.4, amp: 0.4 }), em('gulp', 'nina', 'w:whisper'), arm('pell', 'both', 'hold_out', 'w:gives'), arm('pell', 'both', 'hand_on_chest', 'w:whatever')],
  shots: [S(['nina', 'pell'], 'wide', 'start', 'the new light: both of them, the truth is coming', { newPlace: true }),
    shot.reaction('nina', 'Nina is stunned', 'w:rule'),
    shot.medium('pell', 'the gentle librarian, seen right for the first time', 'w:Ms'),
    shot.punch('pell', 'she hears every whisper', 'w:hears'),
    shot.reaction('nina', 'Nina gulps', 'w:whisper'),
    S(['pell', 'nina'], 'full', 'w:gives', 'she gives away whatever it wishes for', {}),
    shot.closeup('pell', 'the kind face', 'w:whatever')] });

// 8 payoff: the lunch.
st.beat({ job: 'payoff', line: 'Ms. Pell smiles, hands over her whole lunch, and her own stomach growls loudly.', world: lib, peak: true,
  ir: { loc: 'library, left shelves', purpose: 'payoff: she gives her lunch and goes hungry', not_literal: ['loudly'] },
  do: [prop('lunch', { char: 'pell', socket: 'handR' }, 'start'), face('pell', 'smile', 'start'), em('nod', 'pell', 'w:smiles'), arm('pell', 'R', 'hold_out', 'w:hands'), prop('lunch', { char: 'nina', socket: 'handR' }, 'w:over'), arm('nina', 'R', 'hold_belly', 'w:over'), face('nina', 'shock', 'w:whole'), arm('pell', 'both', 'hold_belly', 'w:stomach'), sfx('thud', 'w:growls', 0.8), shake('w:growls', { dur: 0.4, amp: 0.3 }), face('pell', 'embarrassed', 'w:growls'), body('nina', 'lean_back', 'w:loudly')],
  shots: [shot.closeup('pell', 'she smiles', 'start'),
    shot.medium(['pell', 'nina'], 'she hands the lunch over', 'w:hands'),
    shot.reaction('nina', 'Nina holds her whole lunch', 'w:whole'),
    S(['desk'], 'landmark', 'w:and', 'her desk is bare', { insert: true }),
    shot.medium('pell', 'her own stomach', 'w:stomach'),
    shot.punch('pell', 'it growls, still smiling', 'w:growls'),
    shot.reveal(['nina'], 'Nina holds the lunch, horrified', 'w:loudly')] });

// 9 button
st.beat({ job: 'button', line: 'Now Nina whispers to her once a day: thank you. Ms. Pell keeps that one.', world: lib,
  ir: { loc: 'library', purpose: 'button: thanks is the whisper she keeps' },
  do: [prop('lunch', { char: 'pell', socket: 'handR' }, 'start'), face('nina', 'smile', 'start'), body('nina', 'lean_fwd', 'w:whispers'), arm('nina', 'R', 'on_mouth', 'w:whispers'), arm('nina', 'L', 'hand_on_chest', 'w:once'), face('nina', 'happy', 'w:thank'), em('nod', 'pell', 'w:thank'), face('pell', 'love', 'w:Ms'), arm('pell', 'L', 'hand_on_chest', 'w:keeps'), fx('hearts', 'w:keeps', { who: 'pell' })],
  shots: [shot.medium('nina', 'Nina is back, with a smile', 'start'),
    shot.medium(['nina', 'pell'], 'Nina whispers to her', 'w:whispers'),
    shot.closeup('nina', 'thank you', 'w:thank'),
    shot.closeup('pell', 'she keeps the thank you', 'w:Ms', { hold: true })] });

st.write(); console.log('wrote', dir, '-> next: node engine/tools/build_story.mjs', dir);
