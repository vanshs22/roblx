// "The new librarian" - an "In this town..." story. Set: bakery_in stands in for a library (counter = checkout desk, shelves = book shelves).
import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { Story, face, em, arm, body, stance, walk, turn, look, speak, fx, sfx, flash, shake, vig, fade, prop, S, shot, extras, crowdAt } from '../../engine/tools/dsl.mjs';
const dir = path.dirname(fileURLToPath(import.meta.url));
const X = extras('kid', 5, { seed: 3 });
['#7a4fb8', '#5fae6a', '#d96b9a', '#e8e0d0', '#8a8f99'].forEach((c, i) => { X.cast['kid' + (i + 1)].look.top.color = c; });   // extras' random tops collide (C5 wardrobe); set distinct ones

const st = new Story(dir, {
  title: 'The New Librarian', profile: 'warm',
  voice: { name: 'en-US-AvaNeural', rate: '+8', pitch: '+0Hz' },
  cast: {
    hero: { name: 'Juno', role: 'new kid who cannot keep a secret and wants to tell Ms. Wren hers', height_m: 1.3, look: { body: 'girl', top: { kind: 'hoodie', color: '#e8451e' }, pants: { kind: 'jeans', color: '#2b2f3c' }, hair: { style: 'ponytail', color: '#3a2412' }, wear: ['backpack'] } },
    wren: { name: 'Wren', role: 'new librarian who remembers every word she hears and is tired of it', height_m: 1.72, look: { body: 'woman', top: { kind: 'sweater', color: '#3b3f6e' }, pants: { kind: 'skirt', color: '#25252f' }, hair: { style: 'bun', color: '#2a1a2a' }, wear: ['glasses', 'badge'] } },
    ortiz: { name: 'Ortiz', role: 'old town regular who knows why the rule exists', height_m: 1.62, look: { body: 'old', top: { kind: 'vest', color: '#c9a227' }, pants: { kind: 'plain', color: '#4b4b3a' }, hair: { style: 'none', color: '#bbbbbb' }, wear: ['fedora', 'moustache'] } },
    dev: { name: 'Dev', role: 'boy who whispers into books and stops Juno', height_m: 1.35, look: { body: 'boy', top: { kind: 'tee', color: '#2aa3a0' }, pants: { kind: 'shorts', color: '#3c4a63' }, hair: { style: 'spiky', color: '#1b1b1b' }, wear: ['beanie'] } },
    ...X.cast,
  },
  props: {
    bookA: { kind: 'book', size_m: 0.28, start: { char: 'dev', socket: 'handR' } },
    bookB: { kind: 'book', size_m: 0.28, start: { char: 'ortiz', socket: 'handR' } },
    bookJ: { kind: 'book', size_m: 0.28, start: { char: 'hero', socket: 'handR' } },
  },
});
const lib = st.world('lib', 'bakery_in', 'interior');

// 0 hook: first frame = a boy whispers into a book, the librarian raises a hand, "never" lands on her
st.beat({ job: 'hook', line: 'In this town, you may whisper in the library, but never to the new librarian.', world: lib, pad: 0.5,
  place: { wren: { at: 'counter_back', rotY: 0 }, dev: { at: [-1.6, 1.9], rotY: 0.05 }, hero: { at: [0.9, 3.4], rotY: 0.05 }, ortiz: { at: [3.1, 1.5], face: 'toward:wren' } },
  ir: { loc: 'the library, a boy whispering into a book', purpose: 'hook: the rule on a person', chars: ['dev', 'wren'], not_literal: ['town'] },
  do: [arm('dev', 'R', 'on_mouth', 'start'), face('dev', 'sly', 'start'), face('wren', 'worried', 'start'), arm('wren', 'R', 'stop', 'start'), body('wren', 'lean_back', 'w:never'), em('gulp', 'wren', 'w:librarian'), body('dev', 'tilt', 'w:whisper'), face('dev', 'smile', 'w:library'), face('dev', 'sly', 'w:you'), sfx('pop', 'start', 0.5)],
  shots: [S(['wren'], 'full', 'start', 'frame 1: the new librarian holds up a hand, stop', { newPlace: true, cover: true }),
    shot.medium('dev', 'the allowed whisper, into a book', 'w:whisper'),
    shot.punch('wren', 'the new librarian', 'w:librarian')] });

// 1 rule
st.beat({ job: 'rule', line: "Kids whisper into books and shelve them. Behind the counter, Ms. Wren's lips move along.", world: lib,
  ir: { loc: 'the library', purpose: 'rule: whisper into books; planted clue 1: her lips move with the whisper', chars: ['dev', 'wren'], not_literal: ['shelve'] },
  do: [walk('dev', [2.4, 3.0], 'w:shelve'), face('dev', 'smile', 'start'), arm('wren', 'R', 'down', 'start'), body('wren', 'stand', 'start'), face('wren', 'neutral', 'start'), body('wren', 'tilt', 'w:Behind'), face('wren', 'sad', 'w:counter'), speak('wren', 'w:lips', 'w:along'), em('nod', 'wren', 'w:along')],
  shots: [shot.medium('dev', 'kids whisper into books', 'start'),
    S(['dev'], 'full', 'w:shelve', 'the kid carries her whisper off to the tables', { profile: true }),
    S(['wren'], 'full', 'w:Behind', 'behind the checkout counter, where a whisper stops', { cover: true }),
    shot.closeup('wren', 'clue: her lips move with a whisper nobody said to her', 'w:lips')] });

// 2 want
st.beat({ job: 'want', line: 'I was new too, and I could not keep a secret. I walked up to her counter with mine.', world: lib,
  ir: { loc: 'the library', purpose: 'want and flaw: Juno cannot keep a secret', chars: ['hero', 'wren'] },
  do: [turn('hero', 0.05, 'start'), face('hero', 'worried', 'start'), arm('hero', 'L', 'on_mouth', 'w:secret'), walk('hero', 'counter_front', 'w:walked', { speed: 1.9 })],
  shots: [shot.medium('hero', 'Juno, bursting with a secret', 'start', { profile: true }),
    shot.profile('hero', 'she crosses the room toward the counter', 'w:walked'),
    S(['hero'], 'full', 'w:counter', 'she arrives at the counter, the librarian beyond', { back: true })] });

// 3 crisis
st.beat({ job: 'crisis', line: 'By Friday my secret was swelling in my cheeks. I had to tell someone or pop.', world: lib,
  ir: { loc: 'the counter', purpose: 'crisis: the secret is about to burst', chars: ['hero'], not_literal: ['swelling', 'pop'] },
  do: [turn('hero', 0.05, 'start'), face('hero', 'embarrassed', 'start'), arm('hero', 'R', 'on_cheek', 'w:cheeks'), em('gulp', 'hero', 'w:swelling'), face('hero', 'scared', 'w:pop'), em('tremble', 'hero', 'w:pop', { dur: 0.8 })],
  shots: [S(['hero'], 'full', 'start', 'she turns from the counter, the secret about to burst', { profile: true }),
    shot.closeup('hero', 'cheeks full of secret', 'w:swelling'),
    shot.medium('hero', 'she has to tell someone', 'w:tell'),
    shot.punch('hero', 'the cheeks give: she cannot hold it any longer', 'w:pop')] });

// 4 try 1
st.beat({ job: 'try', line: 'I leaned over the counter and opened my mouth. A boy tapped my arm and shook his head.', world: lib,
  ir: { loc: 'the counter', purpose: 'try 1: stopped by a person', chars: ['hero', 'dev', 'wren'], not_literal: ['opened'] },
  do: [turn('hero', 'toward:wren', 'start'), body('hero', 'lean_fwd', 'w:leaned'), face('hero', 'determined', 'start'), face('hero', 'worried', 'w:counter'), face('hero', 'surprise', 'w:opened'), walk('dev', [1.0, 1.4], 'start'), turn('dev', 'toward:hero', 'w:tapped'), arm('dev', 'R', 'forward', 'w:tapped'), em('shake_head', 'dev', 'w:shook'), face('dev', 'worried', 'w:boy'), face('wren', 'worried', 'start'), em('gulp', 'wren', 'w:leaned'), face('wren', 'surprise', 'w:opened')],
  shots: [S(['wren'], 'full', 'start', 'the librarian watches a girl lean toward her', { cover: true }),
    S(['hero'], 'full', 'w:counter', 'Juno leans over the counter, mouth open, toward the librarian', { move: { kind: 'push', amount: 0.05 } }),
    shot.profile('dev', 'Dev walks up and taps her arm', 'w:boy'),
    shot.reaction('dev', 'no, shakes his head', 'w:shook')] });

// 5 try 2
st.beat({ job: 'try', line: "Next I whispered her name. She answered with someone else's secret, word for word, eyes shut.", world: lib,
  ir: { loc: 'the counter', purpose: 'try 2: she recites another person\'s whisper (clue 2)', chars: ['hero', 'wren'] },
  do: [turn('hero', 'toward:wren', 'start'), body('hero', 'lean_fwd', 'start'), speak('hero', 'w:whispered', 'w:name'), arm('hero', 'R', 'on_mouth', 'w:whispered'), face('hero', 'worried', 'w:name'), face('wren', 'neutral', 'start'), arm('wren', 'L', 'hand_on_chest', 'w:answered'), face('wren', 'sleepy', 'w:She'), speak('wren', 'w:answered', 'w:shut'), face('hero', 'scared', 'w:eyes'), turn('hero', 0.05, 'w:someone')],
  shots: [S(['hero'], 'full', 'start', 'Juno whispers her name over the counter', { move: { kind: 'pull', amount: 0.05 } }),
    shot.closeup('wren', 'eyes shut, reciting', 'w:answered', { cover: true }),
    shot.reaction('hero', 'Juno is creeped out', 'w:eyes')] });

// 6 try 3
st.beat({ job: 'try', line: 'Last, I whispered across the room as loudly as a whisper goes. Every head turned, and Mr. Ortiz held out a book.', world: lib,
  place: { ...crowdAt(X.ids, [1.0, 2.6], { r: 1.8, toward: [0, -1] }) },
  ir: { loc: 'across the room', purpose: 'try 3: everyone turns; Mr. Ortiz hands her the answer, a book', chars: ['hero', 'ortiz'] },
  do: [walk('hero', [-1.5, 3.2], 'start', { speed: 1.8 }), arm('hero', 'R', 'on_mouth', 'w:whispered'), speak('hero', 'w:whispered', 'w:goes'), face('hero', 'determined', 'w:loudly'), em('hop', 'hero', 'w:loudly'), face('hero', 'embarrassed', 'w:Every'), body('hero', 'flinch', 'w:Every'), em('gulp', 'hero', 'w:turned'), face('hero', 'determined', 'start'),
    ...X.ids.map(id => look(id, 'hero', 'w:Every')), turn('ortiz', 'toward:hero', 'w:Every'), arm('ortiz', 'R', 'hold_out', 'w:held'), face('ortiz', 'smile', 'w:held')],
  shots: [S(['hero'], 'full', 'start', 'she walks to the far side to try again', { move: { kind: 'follow' } }),
    shot.closeup('hero', 'cupped hand, a loud whisper', 'w:loudly'),
    S(['hero'], 'wide', 'w:Every', 'every head turns toward her', { crowd: true, foreground: X.ids }),
    shot.medium('ortiz', 'Mr. Ortiz holds out a book: whisper to this', 'w:held')] });

// 7 turn (peak)
st.beat({ job: 'turn', line: 'Mr. Ortiz said it softly. Ms. Wren forgets nothing she hears, and in her old town everyone told her everything.', world: lib, peak: true, newWorld: true, mood: 'interior_day', pad: 0.8,
  ir: { loc: 'the library', purpose: 'turn: she cannot forget any whisper; the rule protects her', chars: ['ortiz', 'wren'], not_literal: ['town'] },
  do: [face('ortiz', 'neutral', 'start'), em('nod', 'ortiz', 'w:softly'), arm('ortiz', 'L', 'hand_on_chest', 'w:said'), flash('w:forgets', { dur: 0.3, alpha: 0.5 }), shake('w:forgets', { dur: 0.35, amp: 0.4 }), body('wren', 'listen', 'w:hears'), face('wren', 'sad', 'w:old'), body('wren', 'look_down', 'w:old'), arm('wren', 'L', 'hand_on_chest', 'w:told'), face('wren', 'worried', 'w:everything'), em('gulp', 'wren', 'w:everything'), sfx('stinger', 'w:forgets', 0.6)],
  shots: [S(['ortiz'], 'full', 'start', 'the same room, new light: Mr. Ortiz tells it softly', { newPlace: true }),
    shot.punch('wren', 'the fact: she forgets nothing', 'w:forgets', { peak: true, cover: true }),
    shot.medium('wren', 'her old town told her everything: tired', 'w:old', { cover: true }),
    shot.closeup('wren', 'tired and sad', 'w:everything', { cover: true })] });

// 8 payoff (peak)
st.beat({ job: 'payoff', line: 'Ms. Wren closed her eyes. All around her, the whispers went into books, and none were hers to keep.', world: lib, peak: true, pad: 0.8,
  ir: { loc: 'the library', purpose: 'payoff: the room whispers to books, she rests', chars: ['wren', 'dev', 'ortiz'], not_literal: ['went'] },
  do: [turn('dev', 0.05, 'start'), turn('ortiz', 0.05, 'start'), ...X.ids.map(id => turn(id, 0.05, 'start')), face('wren', 'sleepy', 'w:closed'), body('wren', 'look_up', 'w:closed'), body('wren', 'proud', 'w:All'), face('wren', 'smile', 'w:All'), flash('start', { dur: 0.4, alpha: 0.3 }), shake('w:All', { dur: 0.3, amp: 0.2 }), sfx('sparkle', 'w:All', 0.5),
    arm('dev', 'R', 'on_mouth', 'w:whispers'), arm('ortiz', 'R', 'on_mouth', 'w:whispers'), ...X.ids.map(id => arm(id, 'R', 'on_mouth', 'w:whispers'))],
  shots: [shot.closeup('wren', 'eyes closed, finally quiet', 'start', { cover: true }),
    S(['dev'], 'wide', 'w:All', 'the whole room whispers into books, none to her', { crowd: true, foreground: [...X.ids, 'ortiz'], move: { kind: 'rise', amount: 0.05 } }),
    S(['wren'], 'face', 'w:none', 'hold the quiet: she rests, nobody whispers to her', { crop: true, hold: true, cover: true, peak: true, move: { kind: 'push', amount: 0.05 } })] });

// 9 button
st.beat({ job: 'button', line: 'The library keeps my whisper on shelf nine now. Ms. Wren stamps it and never asks.', world: lib, pad: 1.0,
  ir: { loc: 'the library', purpose: 'button: Juno whispers into a book too; Wren stamps it without hearing it', chars: ['hero', 'wren'], not_literal: ['keeps'] },
  do: [walk('hero', 'counter_front', 'start'), arm('hero', 'R', 'on_mouth', 'w:whisper'), face('hero', 'smile', 'w:whisper'), arm('wren', 'R', 'forward', 'w:stamps'), face('wren', 'smile', 'start'), em('nod', 'wren', 'w:never'), fade('end', { dur: 0.8 })],
  shots: [S(['hero'], 'full', 'start', 'Juno brings her own whisper in a book to the counter', { back: true }),
    shot.closeup('wren', 'she stamps it, smiling: the hook frame, her hand now down', 'w:stamps', { hold: true })] });

st.write(); console.log('wrote', dir);
