// "The Stuck Locker": teen drama in one school hallway (school_hall set, interior daylight mood). Writes scene.json, bible.json, beats.json.
// Engine gaps worked around (see report): no locker kind (lockers are red envkit wall slabs, no hinged locker door: open/close is reach + creak/thud sfx),
// no book prop mesh (fxrender.js draws props by id: lantern/hat/loaf, anything else as a crown).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const D = path.dirname(fileURLToPath(import.meta.url)) + '/';
const face = (who, v, at = 'start') => ({ act: 'face', who, v, at }), em = (kind, who, at = 'start', o = {}) => ({ act: 'emote', kind, who, at, ...o }), arm = (who, side, pose, at = 'start') => ({ act: 'arm', who, side, pose, at });
const sfx = (kind, at, gain = 1) => ({ act: 'sfx', kind, at, gain }), flash = (at, o = {}) => ({ act: 'flash', at, ...o }), vig = (at, o = {}) => ({ act: 'vignette', at, ...o });
const stance = (who, pose, at = 'start', o = {}) => ({ act: 'stance', who, pose, at, ...o }), walk = (who, to, at = 'start', o = {}) => ({ act: 'walk', who, to, at, ...o });
const look = (who, at, t, o = {}) => ({ act: 'lookat', who, at, at_t: t, ...o }), badge = (label, value, at, o = {}) => ({ act: 'badge', label, value, at, x: 0.5, y: 0.058, ...o });
const hearts = (who, at_t, o = {}) => ({ act: 'fx', kind: 'hearts', at: { char: who, y: 1.2 }, at_t, dur: 1.6, ...o }), prop = (id, at, o) => ({ act: 'prop', id, at, ...o });
const reach = (who, side, target, at, o = {}) => ({ act: 'reach', who, side, target, at, release: 0.6, ...o }), turn = (who, to, at, o = {}) => ({ act: 'turn', who, to, at, dur: 0.35, ...o });
const body = (who, pose, at = 'start', o = {}) => ({ act: 'body', who, pose, at, ...o });
const S = (subjects, size, at, purpose, o = {}) => ({ subjects: [].concat(subjects), size, angle: 'eye', at, purpose, ...o });
const snap = { kind: 'snap', amount: 0.2, dur: 0.3 }, push = { kind: 'push', amount: 0.05 };
const beats = [], B = (beat, o) => beats.push({ beat, world: 'hall', ...o });
// Kai's locker is the red slab at x -1.0 (front face z -2.5, handle 1.0 m up). Bench centre (2.2, -2.6), faces +z. Zoe comes up the hall from behind the camera (4.0, 3.6).
// Screen direction: the camera stays on the front lane (z +1.8..2.8), so Kai is always screen-left of Zoe and their eye-lines meet across the cut.
const KAI = [-1.0, -2.0], HANDLE = [-0.85, 1.0, -2.48], LOW = [-0.95, 0.45, -2.48], FLOOR = [-0.6, 0.06, -1.75], BENCH = [2.2, -2.25], ZOE_GO = [-2.6, -1.2], ZOE_BOOK = [-0.3, -1.6];

B(0, { newWorld: true, mood: 'interior', place: { kai: { at: KAI, rotY: 3.14 }, zoe: { at: [4.0, 3.6], rotY: 3.14 } },
  ir: { loc: 'a school hallway, first period', purpose: 'hook: the new kid yanks a locker that will not open', chars: 'Kai pulls his locker handle, book under his arm' },
  do: [sfx('rattle', 'start', 0.8), face('kai', 'angry'), reach('kai', 'R', HANDLE, 'start'), sfx('thud', 'w:locker', 0.7), { act: 'shake', at: 'w:locker', dur: 0.3, amp: 0.006 }, em('shake_head', 'kai', 'w:open', { dur: 0.8 })],
  shots: [S('kai', 'medium', 'start', 'frame 1: a boy in a striped sweater yanks a red locker that will not budge', { profile: true, crop: true, move: snap, why: 'snap onto the fight with the locker' }),
    S('kai', 'wide', 'w:locker', 'new place: a bright school hallway, a wall of red lockers', { back: true, newPlace: true, lens: 30, cover: true, why: 'wide: the long row of red lockers and one new kid' })] });
B(1, { place: {}, ir: { loc: 'the hallway', purpose: 'rule: every locker sticks and nobody tells the new kid', chars: 'Kai looks down the row of red lockers' },
  do: [look('kai', [-4.5, -2.0], 'start'), face('kai', 'worried', 'start'), em('shake_head', 'kai', 'w:sticks', { dur: 0.7 }), look('kai', [-1.0, -2.6], 'w:new'), em('gulp', 'kai', 'w:hit')],
  shots: [S('kai', 'wide', 'start', 'the long row of red lockers, every one the same', { back: true, lens: 30, cover: true, move: push, why: 'slow push: the wall of lockers he does not know' }),
    S('kai', 'face', 'w:sticks', 'he shakes his head', { profile: true, crop: true }),
    S('kai', 'medium', 'w:hit', 'he swallows: where do you hit it?', { profile: true, crop: true, foreground: ['book'] })] });
B(2, { place: {}, ir: { loc: 'the hallway', purpose: 'want: get the book in before the bell', chars: 'Kai lifts his book, the clock badge reads two minutes' },
  do: [badge('Bell', '2 MIN', 'start'), arm('kai', 'L', 'hold_out', 'start'), face('kai', 'determined', 'w:book'), em('nod', 'kai', 'w:inside', { dur: 0.6 }), em('proud', 'kai', 'w:bell', { dur: 0.6 }), sfx('tick', 'start', 0.6)],
  shots: [S('kai', 'medium', 'start', 'detail insert: his math book, held up', { profile: true, crop: true, insert: true, foreground: ['book'], lens: 60 }),
    S('kai', 'face', 'w:inside', 'he sets his jaw', { profile: true, crop: true, move: push }),
    S('kai', 'full', 'w:bell', 'two minutes to the bell', { profile: true, cover: true })] });
B(3, { place: {}, ir: { loc: 'the hallway', purpose: 'try: he pulls with both hands', chars: 'Kai pulls again with both hands' },
  do: [face('kai', 'determined'), reach('kai', 'R', HANDLE, 'start', { release: 1.5 }), sfx('rattle', 'w:pulled', 0.8), em('tremble', 'kai', 'w:hands', { dur: 0.8 })],
  shots: [S('kai', 'full', 'start', 'he grips the handle and pulls', { profile: true, cover: true, foreground: ['book'] }),
    S('kai', 'face', 'w:hands', 'he strains: nothing', { profile: true, crop: true, move: push })] });
B(4, { peak: true, place: {}, ir: { loc: 'the hallway', purpose: 'crisis: his book hits the floor in front of the girl walking past', chars: 'the book drops; Zoe walks in from the door' },
  do: [prop('book', 'w:book', { world: FLOOR, dur: 0.35 }), sfx('thud', 'w:floor', 0.9), { act: 'shake', at: 'w:floor', dur: 0.3, amp: 0.008 }, em('shock', 'kai', 'w:floor'), walk('zoe', [1.2, -1.4], 'start', { speed: 2.2 }), face('zoe', 'neutral'), look('kai', 'zoe', 'w:her')],
  shots: [S('kai', 'medium', 'start', 'the book slips out of his arm', { profile: true, crop: true, foreground: ['book'] }),
    S('kai', 'face', 'w:floor', 'it slaps the floor: his eyes go wide', { profile: true, crop: true, move: snap, why: 'snap: the drop' }),
    S(['kai', 'zoe'], 'wide', 'w:right', 'right as a girl in black walks up', { profile: true, allowOverlap: true, cover: true }),
    S('zoe', 'medium', 'w:her', 'she stops and looks down at the book', { profile: true, crop: true })] });
B(5, { place: {}, ir: { loc: 'the hallway', purpose: 'try: he says hi; she hesitates, then walks on', chars: 'Kai waves; Zoe glances back, then keeps walking' },
  do: [look('zoe', 'kai', 'w:stopped'), face('zoe', 'worried', 'w:stopped'), walk('zoe', ZOE_GO, 'w:Then', { speed: 2.6 }), em('wave', 'kai', 'start', { dur: 0.8 }), face('kai', 'sad', 'w:walking'), look('kai', 'zoe', 'w:walking')],
  shots: [S('kai', 'medium', 'start', 'he waves: hi', { crop: true }),
    S('zoe', 'face', 'w:stopped', 'she hesitates', { crop: true }),
    S('kai', 'medium', 'w:walking', 'he watches her walk away', { profile: true, crop: true })] });
B(6, { place: {}, ir: { loc: 'the bench by the door', purpose: 'try: he bangs on it high, then gives up and sits, one minute to the bell', chars: 'Kai bangs the locker high, then sits on the bench' },
  do: [reach('kai', 'R', HANDLE, 'start'), sfx('thud', 'w:banged', 0.9), walk('kai', BENCH, 'w:Then', { speed: 2.6 }), stance('kai', 'sit', 'w:bell', { on: 'bench', rotY: 0, dur: 0.01 }), badge('Bell', '8:59', 'w:minute'), face('kai', 'sad', 'w:sat'), sfx('tick', 'w:minute', 0.6)],
  shots: [S('kai', 'full', 'start', 'he bangs the locker high with his fist: nothing', { profile: true, cover: true }),
    S('kai', 'wide', 'w:Then', 'he walks to the bench under the clock', { profile: true, cover: true }),
    S('kai', 'medium', 'w:bell', 'he sits, head down: one minute left', { profile: true, cover: true, crop: true, move: push })] });
B(7, { peak: true, place: {}, ir: { loc: 'the hallway', purpose: 'turn: she comes back, picks up his book and hits the locker low', chars: 'Zoe walks back, lifts the book, knocks the locker low' },
  do: [walk('zoe', ZOE_BOOK, 'start', { speed: 2.6 }), { act: 'event', ev: 'pickup', who: 'zoe', prop: 'book', side: 'L', at: 'w:book', shots: false }, reach('zoe', 'R', LOW, 'w:hit'), sfx('thud', 'w:hit', 1.0), { act: 'shake', at: 'w:hit', dur: 0.25, amp: 0.008 }, face('zoe', 'determined'), look('kai', 'zoe', 'start')],
  shots: [S('zoe', 'full', 'start', 'she walks back and picks the book up', { back: true, cover: true, foreground: ['book'] }),
    S('zoe', 'medium', 'w:hit', 'she hits the locker once, low', { crop: true, move: snap, why: 'snap: the hit' })] });
B(8, { peak: true, place: {}, ir: { loc: 'the hallway', purpose: 'payoff: it opens; they all stick', chars: 'the locker creaks open; Kai looks up from the bench, amazed' },
  do: [sfx('creak', 'start', 0.9), flash('start', { dur: 0.25, alpha: 0.35, color: '#fff2c0' }), { act: 'fx', kind: 'sparkle', at: [-1.0, 1.2, -2.4], at_t: 'start', dur: 0.9, count: 8, size: 0.08 }, em('shock', 'kai', 'start'), em('nod', 'zoe', 'w:Zoe', { dur: 0.6 }), face('zoe', 'smile', 'w:stick'), em('point', 'zoe', 'w:stick', { side: 'R', dur: 1.0 }), face('kai', 'happy', 'w:where'), em('laugh', 'kai', 'w:where', { dur: 0.8 })],
  shots: [S('kai', 'medium', 'start', 'he looks up: the locker is open', { cover: true, crop: true }),
    S('zoe', 'face', 'w:Zoe', 'she says it plainly', { crop: true }),
    S('zoe', 'medium', 'w:stick', 'she smiles: they all stick', { crop: true }),
    S('kai', 'face', 'w:where', 'he grins: now he knows where', { cover: true, crop: true, move: push })] });
B(9, { place: {}, ir: { loc: 'the hallway', purpose: 'answer: the bell rings and she hands him the book', chars: 'bell; Zoe walks to the bench and hands Kai the book' },
  do: [sfx('ding', 'w:bell', 1.0), badge('Bell', '9:00', 'w:bell'), walk('zoe', [1.0, -1.9], 'start', { speed: 2.4 }), arm('zoe', 'L', 'hold_out', 'w:handed'), prop('book', 'w:handed', { parent: { char: 'kai', socket: 'handR' } }), face('kai', 'happy', 'w:handed'), look('kai', 'zoe', 'start'), em('nod', 'kai', 'w:rang', { dur: 0.6 }), arm('kai', 'R', 'hold_out', 'w:handed')],
  shots: [S('kai', 'full', 'start', 'she brings the book to him on the bench as the bell rings', { allowOverlap: true, cover: true }),
    S('zoe', 'medium', 'w:bell', 'the bell rings: she holds the book out', { crop: true, foreground: ['book'] }),
    S('kai', 'medium', 'w:handed', 'he takes his book back', { cover: true, crop: true, foreground: ['book'] })] });
B(10, { place: {}, ir: { loc: 'the hallway', purpose: 'button: one locker, one person', chars: 'closing two-shot at the open locker', not_literal: ['school'] },
  do: [em('nod', 'zoe', 'start'), face('kai', 'smile'), em('proud', 'kai', 'w:locker', { dur: 0.9 }), hearts('kai', 'w:person')],
  shots: [S('zoe', 'medium', 'start', 'she nods and turns to go', { crop: true }),
    S('kai', 'face', 'w:locker', 'he grins: one locker', { cover: true, crop: true }),
    S(['kai', 'zoe'], 'wide', 'w:person', 'closing two-shot: Kai on the bench, Zoe beside him, the red lockers behind', { hold: true, allowOverlap: true, cover: true })] });

const scene = { music: { mood: 'warm' }, worlds: { hall: { set: 'school_hall', mood: 'interior', origin: [0, 0, 0] } }, beats };
fs.writeFileSync(D + 'scene.json', JSON.stringify(scene, null, 1));
const bible = { title: 'The Stuck Locker', profile: 'drama', voice: { name: 'en-US-AndrewNeural', rate: '+8', pitch: '+0Hz' }, unit_note: 'all heights in metres',
  rule: 'Every locker in this school sticks; you open it with one hit, low, in the right place.',
  keys: ['locker', 'book', 'bell', 'open', 'stick', 'minute'], captionColors: ['#5fd35f', '#ffd21f', '#ff8a5f', '#7fd0ff'],
  cast: { kai: { height_m: 1.6, look: { outfit: 'qd84s3gh36', template: {}, top: { kind: 'stripes', color: '#2f9a3c', inner: '#141414' }, pants: { color: '#2b2f3a' }, hair: { style: 'messy', color: '#3fbf3a' } }, name: 'Kai (narrator)', role: 'the new kid: spiky green hair, green and black striped sweater' },
    zoe: { height_m: 1.55, look: { outfit: '3xnp5p8svd', template: {}, top: { kind: 'tee', color: '#161616', crop: true }, pants: { color: '#3a4a6a' }, hair: { style: 'long', color: '#1f1c20' } }, name: 'Zoe', role: 'black hair, black crop top; knows the lockers' } },
  props: { book: { kind: 'book', size_m: 0.25, height_m: 0.04, start: { char: 'kai', socket: 'handL' } }, bench: { kind: 'bench', seat: 0.48, height_m: 0.8, note: 'the school_hall set bench: drawn by the set, never placed as a prop' } },
  nouns: [{ noun: 'book', id: 'book' }, { noun: 'Zoe', id: 'zoe' }],
  palette: { green: 'Kai: the new kid (sweater and caption key word)', red: 'the lockers: the obstacle', yellow: 'hallway daylight' },
  facts: [] };
fs.writeFileSync(D + 'bible.json', JSON.stringify(bible, null, 1));
const line = (id, job, text, pad = 0.5, o = {}) => ({ id, job, line: text, pad, ...o });
fs.writeFileSync(D + 'beats.json', JSON.stringify([
  line('hook', 'hook', 'First day at a new school, and my locker would not open.', 0.5),
  line('rule', 'rule', 'Here, every locker sticks, and nobody tells the new kid where to hit it.', 0.4),
  line('want', 'want', 'I just needed my book inside before the bell.', 0.4),
  line('try1', 'try', 'I pulled with both hands.', 0.4),
  line('crisis', 'crisis', 'Then my book hit the floor, right in front of her.', 0.4),
  line('try2', 'try', 'I said hi. She stopped. Then she kept walking.', 0.5),
  line('try3', 'try', 'I banged on it. Then I sat down, one minute to the bell.', 0.5),
  line('turn', 'turn', 'She came back, picked up my book, and hit the locker once, low.', 0.5),
  line('payoff', 'payoff', 'It opened. Zoe said, they all stick. You just have to know where.', 1.0),
  line('answer', 'answer', 'The bell rang, and she handed me my book.', 0.5),
  line('button', 'button', 'New school. I knew one locker, and one person.', 1.4)], null, 1));
console.log('beats', beats.length);
