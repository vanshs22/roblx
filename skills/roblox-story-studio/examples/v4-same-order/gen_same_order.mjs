// "The Same Order": warm comedy in one cafe (cafe_in, night mood lit as an interior, rain light at the window). Writes scene.json, bible.json, beats.json.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const D = path.dirname(fileURLToPath(import.meta.url)) + '/';
const face = (who, v, at = 'start') => ({ act: 'face', who, v, at }), em = (kind, who, at = 'start', o = {}) => ({ act: 'emote', kind, who, at, ...o }), arm = (who, side, pose, at = 'start') => ({ act: 'arm', who, side, pose, at });
const sfx = (kind, at, gain = 1) => ({ act: 'sfx', kind, at, gain }), flash = (at, o = {}) => ({ act: 'flash', at, ...o }), vig = (at, o = {}) => ({ act: 'vignette', at, ...o });
const stance = (who, pose, at = 'start', o = {}) => ({ act: 'stance', who, pose, at, ...o }), walk = (who, to, at = 'start', o = {}) => ({ act: 'walk', who, to, at, ...o });
const look = (who, at, t, o = {}) => ({ act: 'lookat', who, at, at_t: t, ...o }), badge = (label, value, at, o = {}) => ({ act: 'badge', label, value, at, x: 0.5, y: 0.058, ...o });
const hearts = (who, at_t, o = {}) => ({ act: 'fx', kind: 'hearts', at: { char: who, y: 1.2 }, at_t, dur: 1.6, ...o }), prop = (id, at, o) => ({ act: 'prop', id, at, ...o });
const S = (subjects, size, at, purpose, o = {}) => ({ subjects: [].concat(subjects), size, angle: 'eye', at, purpose, ...o });
const snap = { kind: 'snap', amount: 0.2, dur: 0.3 }, push = { kind: 'push', amount: 0.05 };
const beats = [], B = (beat, o) => beats.push({ beat, world: 'cafe', ...o });
// Mina works the front of the counter (counter x -3..2, z -3.85..-3.15, top 1.1 m); the cup waits on the counter top within her reach.
// Dev comes in at the door mark (4.3, 2.6) and stops across from her; later he sits on the set's first chair (table1, -3.4/-0.85, faces +z, by the window).
const MINA = [0.8, -2.6], CUP = [0.9, 1.1, -3.25], DEV = [1.7, -1.6], BYCHAIR = [-3.4, -1.45], BESIDE = [-2.6, -0.95], INSIDE = [3.4, -1.5];   // INSIDE: first stop past the door, clear of table3 (a straight line from the door to the counter cuts through it)

B(0, { newWorld: true, mood: 'night', place: { mina: { at: MINA, rotY: 0 }, dev: { at: [4.3, 2.6], rotY: -1.57 } },
  ir: { loc: 'the cafe at four, rain on the window', purpose: 'hook: the regular walks in, the barista is already ready', chars: 'Dev comes in with the door chime; Mina waves, ready' },
  do: [sfx('ding', 'start', 0.9), face('mina', 'smile'), em('wave', 'mina', 'start', { dur: 1.0 }), face('dev', 'smile'), walk('dev', INSIDE, 'w:Dev', { speed: 1.7 }), look('mina', 'dev', 'w:Dev'), em('proud', 'mina', 'w:orders', { dur: 0.9 }), face('mina', 'shock', 'w:Except'), em('freeze', 'mina', 'w:Except', { dur: 0.6, face: 'shock' })],
  shots: [S('mina', 'medium', 'start', 'frame 1: the door chimes and the barista waves before he is even in', { crop: true, move: snap, why: 'snap onto her ready smile' }),
    S('dev', 'wide', 'w:Dev', 'new place: a warm cafe, rain light on the window, Dev walks in', { newPlace: true, lens: 30, cover: true, move: { kind: 'push', amount: 0.04 }, why: 'high wide: the whole cafe and its window' }),
    S('mina', 'medium', 'w:orders', 'she puffs up: she knows what he orders', { crop: true }),
    S('mina', 'face', 'w:Except', 'her smile stops: except today', { crop: true, move: snap, why: 'snap: the hook question' })] });
B(1, { place: {}, ir: { loc: 'the counter', purpose: 'rule: she knows his order by heart', chars: 'Mina picks the cup up off the counter; Dev arrives and nods' },
  do: [face('mina', 'happy'), walk('dev', DEV, 'start', { speed: 1.6 }), { act: 'event', ev: 'pickup', who: 'mina', prop: 'cup', side: 'R', at: 'start', shots: false }, { act: 'turn', who: 'mina', to: 0, at: 't:1.8', dur: 0.3 }, arm('mina', 'R', 'hold_out', 'w:ready'), em('hop', 'mina', 'w:door', { apex_m: 0.08, dur: 0.4 }), { act: 'fx', kind: 'sparkle', at: { prop: 'cup' }, at_t: 'w:ready', dur: 0.9, count: 8, size: 0.08 },
    em('nod', 'dev', 'w:marshmallows'), face('dev', 'happy', 'w:marshmallows'), em('nod', 'mina', 'w:closes'), face('mina', 'smile', 'w:closes')],
  shots: [S('mina', 'full', 'start', 'she turns and lifts his cup off the counter', { cover: true, back: true, lens: 62, foreground: ['cup'], profile: true, why: 'her back to us: the counter is behind her' }),
    S('dev', 'full', 'w:marshmallows', 'Dev reaches the counter and nods: the usual', { cover: true }),
    S('mina', 'medium', 'w:ready', 'detail insert: the cocoa cup in her hand', { crop: true, insert: true, foreground: ['cup'], lens: 55, move: push }),
    S('mina', 'face', 'w:closes', 'she nods back, cup ready', { crop: true, foreground: ['cup'], move: snap, why: 'snap: her nod lands' })] });
B(2, { place: {}, ir: { loc: 'the counter', purpose: 'want: she is proud of her speed, even with a cold', chars: 'Mina sniffs, holds the cup out proud; a timer badge' },
  do: [em('gulp', 'mina', 't:0.3'), face('mina', 'worried', 't:0.3'), em('proud', 'mina', 'w:proud', { side: 'L', dur: 1.0 }), face('mina', 'smile', 'w:proud'), badge('Ready in', '5 SEC', 'w:Five'), sfx('pop', 'w:Five', 0.6), em('nod', 'dev', 'w:Five'), face('dev', 'happy', 'w:Five')],
  shots: [S('mina', 'face', 'start', 'she sniffs: she has a cold (clue)', { crop: true, move: snap, why: 'snap: the sniff' }),
    S('mina', 'medium', 'w:but', 'proud: she holds the cup out', { crop: true, lens: 65, foreground: ['cup'], move: push }),
    S('dev', 'full', 'w:Five', 'five seconds: Dev nods, impressed', { cover: true })] });
B(3, { peak: true, place: {}, ir: { loc: 'the counter', purpose: 'crisis: he orders something new', chars: 'Dev points at the menu board; Mina freezes' },
  do: [em('point', 'dev', 'start', { side: 'R', face: 'smile', dur: 1.2 }), em('shock', 'mina', 'w:lemon'), flash('w:lemon', { dur: 0.25, alpha: 0.4, color: '#fff2c0' }), { act: 'shake', at: 'w:lemon', dur: 0.3, amp: 0.008 }],
  shots: [S('dev', 'medium', 'start', 'he points up at the menu', { crop: true, angle: 'low' }),
    S('mina', 'face', 'w:lemon', 'lemon tea? her eyes go wide', { crop: true, move: snap, why: 'snap: the order changed' })] });
B(4, { place: {}, ir: { loc: 'the counter', purpose: 'try 1: she does not know where anything is', chars: 'Mina thinks, spins to the counter and back' },
  do: [em('think', 'mina', 'start', { dur: 1.0 }), { act: 'turn', who: 'mina', to: 3.14, at: 'w:We', dur: 0.3 }, { act: 'turn', who: 'mina', to: 0, at: 't:1.65', dur: 0.3 }, face('mina', 'worried', 'w:Do'), em('shake_head', 'mina', 'w:lemons', { dur: 0.8 })],
  shots: [S('mina', 'medium', 'start', 'try 1: she thinks hard, cup still in hand', { crop: true, lens: 65, foreground: ['cup'] }),
    S('mina', 'full', 'w:We', 'she spins to the counter: tea, yes', { cover: true, back: true, lens: 62, move: push, profile: true, why: 'her back to us: she searches the counter' }),
    S('mina', 'medium', 'w:Do', 'back to him: lemons?', { crop: true, lens: 65 })] });
B(5, { place: {}, ir: { loc: 'the counter', purpose: 'try 2: the clock; she dives under the counter, nothing', chars: 'Mina trembles, crouches behind the counter, pops up empty-handed' },
  do: [badge('Tea', '0:03', 'start'), em('tremble', 'mina', 'start', { dur: 0.8 }), vig('start', { dur: 1.2, alpha: 0.45 }), sfx('heartbeat', 'start', 0.5),
    { act: 'turn', who: 'mina', to: 3.14, at: 'w:checked', dur: 0.25 }, stance('mina', 'crouch', 't:1.8', { dur: 0.3 }), sfx('rustle', 'w:counter', 0.6),
    stance('mina', 'stand', 't:2.3', { dur: 0.25 }), { act: 'turn', who: 'mina', to: 0, at: 't:2.56', dur: 0.25 }, face('mina', 'worried', 'w:No'), sfx('pop', 'w:No', 0.5), em('shake_head', 'mina', 'w:lemons', { dur: 0.8 })],
  shots: [S('mina', 'medium', 'start', 'try 2: three seconds, her hands shake', { crop: true, lens: 65, move: push }),
    S('mina', 'full', 'w:checked', 'she ducks under the counter', { cover: true, back: true, lens: 62, profile: true, why: 'her back to us: she dives behind the counter' }),
    S('mina', 'medium', 'w:No', 'she pops up: no lemons', { crop: true, lens: 65, move: snap, why: 'snap: empty hands' })] });
B(6, { peak: true, place: {}, ir: { loc: 'the counter', purpose: 'try 3: she tries to apologise and sneezes on him', chars: 'Dev waits; Mina opens her mouth and sneezes; Dev leans back' },
  do: [badge('Tea', '0:02', 'start'), em('think', 'dev', 'start', { dur: 1.0 }), face('dev', 'smile', 'start'), em('gulp', 'mina', 'w:tried'), face('mina', 'worried', 'w:tried'), em('nod', 'mina', 'w:sorry'),
    em('cower', 'mina', 'w:sneezed', { dur: 0.7 }), em('recoil', 'dev', 'w:sneezed', { dur: 0.7 }), sfx('poof', 'w:sneezed', 0.8), flash('w:sneezed', { dur: 0.2, alpha: 0.35 }), { act: 'shake', at: 'w:sneezed', dur: 0.3, amp: 0.01 }],
  shots: [S('dev', 'full', 'start', 'two seconds: he waits, patient', { cover: true }),
    S('mina', 'face', 'w:tried', 'try 3: she tries to say sorry', { crop: true, move: push }),
    S(['mina', 'dev'], 'wide', 'w:sneezed', 'she sneezes right at him; he leans back', { allowOverlap: true, lens: 40 })] });
B(7, { peak: true, place: {}, ir: { loc: 'the counter', purpose: 'turn: she panics and hands him the cocoa', chars: 'Mina shoves the cup over; Dev takes it' },
  do: [face('mina', 'scared'), em('shock', 'mina', 'start', { dur: 0.5 }), arm('mina', 'R', 'hold_out', 'w:and'), { act: 'speedlines', at: 'w:and', dur: 0.6 }, arm('dev', 'R', 'hold_out', 'w:handed'), prop('cup', 'w:handed', { parent: { char: 'dev', socket: 'handR' } }), em('facepalm', 'mina', 'w:anyway', { dur: 1.0 })],
  shots: [S('mina', 'face', 'start', 'she panics', { crop: true }),
    S(['mina', 'dev'], 'wide', 'w:and', 'she pushes the cocoa across to him', { allowOverlap: true, lens: 40, foreground: ['cup'], move: snap, why: 'snap: the wrong drink, handed over' }),
    S('mina', 'medium', 'w:anyway', 'she covers her face: the cocoa, anyway', { crop: true, lens: 65 })] });
B(8, { peak: true, place: {}, ir: { loc: 'the counter', purpose: 'payoff: the tea was for her cold', chars: 'Dev laughs, points at her; Mina understands' },
  do: [em('laugh', 'dev', 'start', { dur: 1.0 }), face('mina', 'shock', 'start'), em('point', 'dev', 'w:tea', { side: 'L', face: 'happy', dur: 1.0 }), face('mina', 'happy', 'w:cold'), em('nod', 'mina', 'w:sound'), em('proud', 'mina', 't:3.8', { dur: 0.8 }), hearts('mina', 'w:cold'), walk('dev', BYCHAIR, 'w:cold', { speed: 2.5, spill: 1.0 })],
  shots: [S(['dev', 'mina'], 'full', 'start', 'two-shot: he laughs, cup in hand, she stares', { allowOverlap: true, cover: true, foreground: ['cup'] }),
    S('dev', 'face', 'w:tea', 'the tea was for you', { crop: true, move: snap, why: 'snap: the reframe' }),
    S('mina', 'face', 'w:sound', 'she gets it: he heard her cold', { crop: true, move: push }),
    S('mina', 'medium', 't:3.8', 'she melts, hand on her heart', { crop: true, lens: 65 })] });
B(9, { place: {}, ir: { loc: 'table by the window', purpose: 'answer: they share both at the window', chars: 'Dev sits at the window table; Mina comes to stand beside him' },
  do: [stance('dev', 'sit', 'w:window', { on: 'chair', rotY: 0, dur: 0.5 }), walk('mina', BESIDE, 'start', { speed: 2.2 }), face('dev', 'happy', 'w:window'), face('mina', 'happy', 'w:both'), { act: 'turn', who: 'mina', to: 0, at: 't:2.3', dur: 0.3 }, em('nod', 'dev', 'w:both')],
  shots: [S('dev', 'full', 'start', 'he reaches the table by the rainy window and sits', { cover: true, back: true, lens: 45, profile: true, why: 'from behind: we follow him to the window seat' }),
    S(['dev', 'mina'], 'full', 'w:we', 'he sits by the window, she stands beside him', { allowOverlap: true, cover: true, move: push })] });
B(10, { place: {}, ir: { loc: 'table by the window', purpose: 'button: tomorrow she will have both of his orders ready', chars: 'Mina proud, Dev nods; closing two-shot', not_literal: ['have'] },
  do: [em('proud', 'mina', 'start', { dur: 1.0 }), em('nod', 'dev', 'w:orders'), face('dev', 'happy', 'w:orders'), hearts('dev', 'w:closes'), { act: 'fade', at: 'end', after: -0.8, dur: 0.7 }],
  shots: [S('mina', 'medium', 'start', 'tomorrow, both ready', { crop: true, lens: 60, hold: 'she lets the promise land' }),
    S('dev', 'medium', 'w:orders', 'he nods: both his orders', { crop: true, foreground: ['cup'], move: push, hold: 'his nod settles' }),
    S(['dev', 'mina'], 'wide', 'w:door', 'closing two-shot: the two of them by the rainy window, before the door closes', { hold: true, allowOverlap: true, cover: true })] });

const scene = { music: { mood: 'warm' }, worlds: { cafe: { set: 'cafe_in', mood: 'night', origin: [0, 0, 0] } }, beats };
fs.writeFileSync(D + 'scene.json', JSON.stringify(scene, null, 1));
const bible = { title: 'The Same Order', profile: 'comedy', voice: { name: 'en-US-AvaNeural', rate: '+8', pitch: '+0Hz' }, unit_note: 'all heights in metres',
  rule: 'Dev orders the same thing every day at four, and Mina has it ready before the door closes.',
  keys: ['cocoa', 'tea', 'lemon', 'five', 'seconds', 'cold', 'sneezed', 'door', 'window'], captionColors: ['#ffd21f', '#ff8a5f', '#7fd0ff', '#b8ff8a'],
  cast: { mina: { height_m: 1.5, look: { outfit: '3xnp5p8svd' }, name: 'Mina (narrator)', role: 'shy teen barista' },
    dev: { height_m: 1.6, look: { outfit: 'bk6hbfjth5' }, name: 'Dev', role: 'the regular, always the same order' } },
  props: { cup: { kind: 'cup', size_m: 0.12, height_m: 0.12, start: { world: CUP } }, chair: { kind: 'chair', seat: 0.47, height_m: 0.92, note: 'the cafe_in set chair at table1: drawn by the set, never placed as a prop' } },
  nouns: [{ noun: 'cocoa', id: 'cup' }, { noun: 'Dev', id: 'dev' }],
  palette: { orange: 'pendant lamps: the warm cafe', yellow: 'cocoa and lemon: the two orders', blue: 'rain light at the window' },
  facts: [] };
fs.writeFileSync(D + 'bible.json', JSON.stringify(bible, null, 1));
const line = (id, job, text, pad = 0.5, o = {}) => ({ id, job, line: text, pad, ...o });
fs.writeFileSync(D + 'beats.json', JSON.stringify([
  line('hook', 'hook', 'Every day at four, Dev walks in and orders the same thing. Except today.', 0.5),
  line('rule', 'rule', 'One hot cocoa, extra marshmallows, ready before the door even closes.', 0.4),
  line('want', 'want', 'I had a cold, but I was so proud. Five seconds, ready.', 0.4),
  line('crisis', 'crisis', 'Then he said, can I get a lemon tea?', 0.4),
  line('try1', 'try', 'Lemon tea. We have tea. Do we have lemons?', 0.3),
  line('try2', 'try', 'Three seconds. I checked under the counter. No lemons.', 0.3),
  line('try3', 'try', 'Two seconds. I tried to say sorry, and sneezed.', 0.3),
  line('turn', 'turn', 'So I panicked and handed him the cocoa anyway.', 0.4),
  line('payoff', 'payoff', 'He laughed and said, the tea was for you. You sound like you have a cold.', 0.8),
  line('answer', 'answer', 'He sat down by the window, and we had both.', 0.4),
  line('button', 'button', 'Tomorrow, I will have both his orders ready before the door closes.', 1.0)], null, 1));
console.log('beats', beats.length);
