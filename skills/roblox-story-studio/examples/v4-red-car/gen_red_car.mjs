// "The Red Car": daytime street suspense-comedy (comedy profile, day mood). Rae runs to catch Dad's red car before the light turns green; neighbour Pru slows her down.
// Writes scene.json, bible.json, beats.json and patches engine/sets/street_day.json (car turned so its driver door faces the road-side camera lanes,
// a lamp beside the traffic light so the light can be framed as landmark 'lamp5', and the light's states timed to the voice). Re-run after the voice exists.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const D = path.dirname(fileURLToPath(import.meta.url)) + '/', SETF = D + '../../../../engine/sets/street_day.json';
const face = (who, v, at = 'start') => ({ act: 'face', who, v, at }), em = (kind, who, at = 'start', o = {}) => ({ act: 'emote', kind, who, at, ...o }), arm = (who, side, pose, at = 'start') => ({ act: 'arm', who, side, pose, at });
const sfx = (kind, at, gain = 1) => ({ act: 'sfx', kind, at, gain }), flash = (at, o = {}) => ({ act: 'flash', at, ...o });
const walk = (who, to, at = 'start', o = {}) => ({ act: 'walk', who, to, at, ...o }), run = (who, to, at = 'start', o = {}) => walk(who, to, at, { run: true, speed: 3.0, ...o });
const look = (who, at, t, o = {}) => ({ act: 'lookat', who, at, at_t: t, ...o }), turn = (who, to, at = 'start', o = {}) => ({ act: 'turn', who, to, at, dur: 0.3, ...o });
const S = (subjects, size, purpose, o = {}) => ({ subjects: [].concat(subjects), size, angle: 'eye', purpose, ...o });
const snap = { kind: 'snap', amount: 0.2, dur: 0.3 }, push = { kind: 'push', amount: 0.05 }, follow = { kind: 'follow' };
const dust = (who, at_t) => ({ act: 'fx', kind: 'poof', at: { char: who, y: 0.1 }, at_t, dur: 0.6, count: 8, size: 0.12, color: 0xc8b89a });

// Voice timing (if built): beat durations for even shot cuts, word times for the traffic light states.
const TF = D + 'voice/timing.json', TM = fs.existsSync(TF) ? JSON.parse(fs.readFileSync(TF)) : null;
const LINES = [
  ['hook', 'hook', "Dad's red car was about to leave. With my lunchbox in it.", 0.4],
  ['rule', 'rule', 'Dad has one rule. When that light turns green, he drives.', 0.4],
  ['want', 'want', 'So I ran for it, as fast as I could.', 0.3],
  ['try1', 'try', 'Then Pru from next door stepped out to say hello.', 0.3],
  ['try2', 'try', 'I tried to get past her. She stepped right in front of me.', 0.3],
  ['crisis', 'crisis', 'The light turned amber.', 0.3],
  ['try3', 'try', 'I yelled, Dad! He shut his door.', 0.3],
  ['turn', 'turn', "So I ducked under Pru's arm and ran for the car.", 0.4],
  ['payoff', 'payoff', 'Dad opened the door and held out my lunchbox.', 0.6],
  ['button', 'button', 'Got it, just as the light turned green. My lunchbox made it.', 1.0]];
const word = (li, w) => TM?.lines[li]?.words.find(x => x.word.replace(/\W/g, '').toLowerCase() === w)?.start;
const beatDur = i => TM ? (TM.lines[i + 1]?.start ?? TM.duration) - TM.lines[i].start : 3.9;

// Set patch: car rotY pi at (6,-2.9): its driver door faces the road (+z), door point car_door at (5.75,-1.98), stand (5.75,-1.38) facing -z.
const set = JSON.parse(fs.readFileSync(SETF)), green = TM ? +word(9, 'green').toFixed(2) : 34, amber = TM ? +word(5, 'amber').toFixed(2) : 18;
set.pieces = set.pieces.filter(p => !(p.kind === 'lamp' && p.at[0] === 10.8)).map(p => p.kind === 'car' ? { ...p, rotY: 3.14159 } : p.kind === 'traffic_light' ? { ...p, states: [{ t: 0, state: 'red' }, { t: amber, state: 'amber' }, { t: green, state: 'green' }] } : p);
set.pieces.splice(set.pieces.findIndex(p => p.kind === 'lamp' && p.at[0] === 24) + 1, 0, { kind: 'lamp', at: [10.8, -4.7], h: 4.2 });   // lamp5: frames the traffic light as a landmark
set.marks.car_door = [5.75, -1.38, 3.14];
fs.writeFileSync(SETF, JSON.stringify(set, null, 1));

const STAND = [5.75, -1.38], HAND = [5.2, 0.95, -1.12], RAE0 = [-14, -6.2], PRU0 = [-1.5, -8.6], LIGHT = 'lamp5';
const beats = [], B = (beat, o) => { const n = o.shots.length, d = beatDur(beat); o.shots.forEach((s, k) => { s.at ||= k ? `t:${(d * k / n).toFixed(2)}` : 'start'; }); beats.push({ beat, world: 'street', ...o }); };
B(0, { newWorld: true, mood: 'day', place: { rae: { at: RAE0, rotY: 1.57 }, sam: { at: STAND, rotY: -1.57 }, pru: { at: PRU0, rotY: 0 } },
  ir: { loc: 'a sunny street, morning', purpose: 'hook: a kid sees her dad about to drive off with her lunchbox', chars: 'Rae gasps and starts walking fast; Dad at his red car' },
  do: [sfx('pop', 'start', 0.7), em('shock', 'rae', 'start', { dur: 0.6 }), { act: 'shake', at: 'w:leave', dur: 0.3, amp: 0.008 }, face('rae', 'worried', 'w:lunchbox'), walk('rae', [-12.4, -6.2], 'w:about', { speed: 1.6 }), em('nod', 'sam', 'w:car'), em('wave', 'sam', 'w:leave', { dur: 1.4 }), face('sam', 'smile'), em('point', 'rae', 'w:about', { side: 'R', dur: 0.9 })],
  shots: [S('rae', 'face', 'frame 1: a kid gasps on a sunny street', { crop: true, move: snap, why: 'snap onto her gasp: the problem in the first second' }),
    S('rae', 'medium', 'she points down the street at Dad', { crop: true, move: follow }),
    S('sam', 'medium', 'Dad waves by his red car, her lunchbox in his hand', { at: 'w:my', crop: true, foreground: ['lunchbox'], solo: false })] });
B(1, { place: {}, ir: { loc: 'the street', purpose: 'rule: green light means Dad drives', chars: 'Dad opens his car door; the traffic light is red' },
  do: [{ act: 'opendoor', who: 'sam', door: 'car_door', at: 'start', side: 'R' }, face('sam', 'smile', 'w:rule'), em('nod', 'sam', 'w:drives'), walk('rae', [-11.2, -6.2], 'start', { speed: 1.5 }), face('rae', 'worried', 'w:green')],
  shots: [S('sam', 'medium', 'Dad opens the red car door', { crop: true, why: 'the door opening: he is leaving' }),
    S(LIGHT, 'landmark', 'insert: the traffic light, red for now', { insert: true, anchor: false, cover: true }),
    S('rae', 'medium', 'Rae walks faster, eyes on the light', { crop: true, move: follow })] });
B(2, { peak: true, place: {}, ir: { loc: 'the sidewalk', purpose: 'want: she runs for the car', chars: 'Rae breaks into a run' },
  do: [run('rae', [-3.4, -6.2], 'start', { speed: 3.2 }), { act: 'speedlines', at: 'w:ran', dur: 0.8 }, dust('rae', 'w:ran'), sfx('whoosh', 'w:ran', 0.6), face('rae', 'determined', 'start')],
  shots: [S('rae', 'wide', 'she runs down the sunny sidewalk', { cover: true }),
    S('rae', 'full', 'arms pumping, as fast as she can', { crop: true, move: follow })] });
B(3, { place: {}, ir: { loc: 'the sidewalk by the bakery', purpose: 'try 1: the neighbour steps out', chars: 'Pru steps into her path and waves; Rae skids to a stop' },
  do: [walk('pru', [-2.0, -6.4], 'start', { speed: 1.6 }), em('wave', 'pru', 'w:hello', { dur: 1.0 }), face('pru', 'happy'), em('shock', 'rae', 'w:Pru', { dur: 0.5 }), dust('rae', 'w:Pru'), em('gulp', 'rae', 'w:hello')],
  shots: [S('pru', 'full', 'Pru steps out of the bakery, all smiles', { crop: true }),
    S('rae', 'face', 'Rae skids: not now', { crop: true, move: snap, why: 'snap: the obstacle' }),
    S(['pru', 'rae'], 'wide', 'Pru waves hello, right in her way', { cover: true })] });
B(4, { place: {}, ir: { loc: 'the sidewalk', purpose: 'try 2: she sidesteps, Pru steps with her', chars: 'Rae steps toward the curb; Pru steps the same way, talking' },
  do: [walk('rae', [-3.0, -5.0], 'start', { speed: 1.6 }), walk('pru', [-1.9, -5.2], 'w:stepped', { speed: 1.6 }), em('laugh', 'pru', 'w:front', { dur: 0.9 }), face('rae', 'angry', 'w:front'), em('shake_head', 'rae', 'w:front', { dur: 0.9 }), em('point', 'rae', 'w:past', { side: 'R', dur: 0.8 })],
  shots: [S('rae', 'medium', 'Rae ducks left to get past', { crop: true, move: follow }),
    S('pru', 'medium', 'Pru steps left too, chatting away', { crop: true }),
    S(['rae', 'pru'], 'full', 'blocked again', { allowOverlap: true })] });
B(5, { place: {}, ir: { loc: 'the corner', purpose: 'crisis: the light turns amber', chars: 'the light turns amber; Rae freezes, Dad looks at the light' },
  do: [em('freeze', 'rae', 'start', { dur: 0.5, face: 'shock' }), sfx('heartbeat', 'start', 0.5), em('tremble', 'rae', 'w:amber', { dur: 1.0 }), look('sam', [10, -4.7], 'w:amber'), face('sam', 'thinking', 'w:amber')],
  shots: [S(LIGHT, 'landmark', 'insert: the traffic light flips to amber', { insert: true, anchor: false, cover: true, move: push, why: 'push on the light: the clock is running' }),
    S('rae', 'face', 'her eyes go wide', { crop: true })] });
B(6, { place: {}, ir: { loc: 'the street', purpose: 'try 3: she yells, he shuts his door', chars: 'Rae yells and waves both arms; Dad does not hear and shuts his door' },
  do: [em('wave', 'rae', 'start', { dur: 1.2 }), face('rae', 'shock', 'w:Dad'), { act: 'closedoor', who: 'sam', door: 'car_door', at: 'w:shut' }, em('nod', 'sam', 'w:He'), em('laugh', 'pru', 'w:yelled', { dur: 0.8 }), em('wave', 'pru', 'w:He', { dur: 0.8 })],
  shots: [S('rae', 'medium', 'she yells and waves', { crop: true }),
    S('sam', 'medium', 'Dad shuts the car door: he did not hear', { crop: true, why: 'the door closes on her' }),
    S('pru', 'medium', 'Pru keeps chatting', { crop: true })] });
B(7, { peak: true, place: {}, ir: { loc: 'the street', purpose: 'turn: she ducks under Pru and sprints for the car', chars: 'Rae ducks and runs around the car' },
  do: [{ act: 'stance', who: 'rae', pose: 'crouch', at: 'start', dur: 0.25 }, { act: 'stance', who: 'rae', pose: 'stand', at: 'w:under', dur: 0.2 }, run('rae', [3.0, -2.2], 'w:under', { speed: 3.6 }), { act: 'speedlines', at: 'w:ran', dur: 0.9 }, dust('rae', 'start'), sfx('whoosh', 'w:ducked', 0.7), em('shock', 'pru', 'w:ducked', { dur: 0.6 }), turn('pru', 1.57, 'w:arm'), walk('pru', [-1.2, -4.9], 'w:ran', { speed: 1.4 }), { act: 'shake', at: 'w:ran', dur: 0.3, amp: 0.01 }],
  shots: [S('rae', 'full', 'she ducks under Pru\'s arm', { crop: true, move: follow }),
    S('pru', 'medium', 'Pru spins round: where did she go?', { crop: true }),
    S('rae', 'wide', 'Rae sprints for the red car', { move: follow, why: 'the camera races with her' })] });
B(8, { peak: true, place: {}, ir: { loc: 'the car door', purpose: 'payoff: Dad opens the door and hands over the lunchbox', chars: 'Rae reaches the car; Dad opens the door and hands her the lunchbox' },
  do: [walk('rae', [4.65, -1.0], 'start', { speed: 2.0 }), { act: 'opendoor', who: 'sam', door: 'car_door', at: 'w:opened', side: 'R' }, flash('w:lunchbox', { dur: 0.25, alpha: 0.4, color: '#fff2c0' }),
    turn('sam', -1.24, 'w:and'), { act: 'reach', who: 'sam', side: 'L', target: HAND, at: 'w:held', release: 1.6 }, { act: 'reach', who: 'rae', side: 'R', target: HAND, at: 'w:held', release: 1.4 },
    { act: 'prop', id: 'lunchbox', at: 'w:lunchbox', parent: { char: 'rae', socket: 'handR' } }, face('rae', 'happy', 'w:lunchbox'), face('sam', 'smile', 'w:held'), walk('rae', [4.2, -0.4], 't:2.75', { speed: 1.2 })],
  shots: [S('sam', 'medium', 'Dad opens the door again', { crop: true, back: true, why: 'over his shoulder as he opens the door, then he turns to her' }),
    S(['rae', 'sam'], 'full', 'insert: the lunchbox passes from his hand to hers', { at: 'w:out', insert: true, cover: true, profile: true, foreground: ['lunchbox'], solo: false, move: snap, why: 'snap on the hand-over: the prize' }),
    S('rae', 'face', 'she has it', { at: 't:2.7', crop: true })] });
B(9, { place: {}, ir: { loc: 'the car door', purpose: 'button: the light turns green, she made it', chars: 'Rae holds up the lunchbox; Dad laughs; closing two-shot' },
  do: [turn('rae', 0.6, 'start'), turn('sam', -0.6, 'start'), em('proud', 'rae', 'w:Got', { dur: 1.0 }), em('laugh', 'sam', 'w:green', { dur: 1.0 }), em('laugh', 'rae', 'w:green', { dur: 1.4 }), { act: 'fx', kind: 'sparkle', at: { char: 'rae', y: 1.0 }, at_t: 'w:made', dur: 0.9 }, { act: 'fade', at: 'end', after: -0.8, dur: 0.7 }],
  shots: [S('rae', 'medium', 'she holds up the lunchbox', { crop: true, foreground: ['lunchbox'], solo: false }),
    S(LIGHT, 'landmark', 'insert: the light flips to green', { at: 'w:the', insert: true, anchor: false, cover: true }),
    S(['rae', 'sam'], 'wide', 'closing two-shot: Rae and Dad by the red car, lunchbox safe', { at: 'w:My', hold: true, allowOverlap: true, foreground: ['lunchbox'], solo: false })] });

const scene = { music: { mood: 'comedy' }, worlds: { street: { set: 'street_day', mood: 'day', origin: [0, 0, 0] } }, beats };
fs.writeFileSync(D + 'scene.json', JSON.stringify(scene, null, 1));
const bible = { title: 'The Red Car', profile: 'comedy', voice: { name: 'en-US-AvaNeural', rate: '+8', pitch: '+0Hz' }, unit_note: 'all heights in metres',
  rule: 'When the traffic light turns green, Dad drives. No waiting.',
  keys: ['lunchbox', 'car', 'light', 'green', 'amber', 'ran', 'door', 'Pru'], captionColors: ['#ffd21f', '#ff8a5f', '#7fd0ff', '#b8ff8a'],
  cast: { rae: { height_m: 1.2, look: { outfit: 'qd84s3gh36' }, name: 'Rae (narrator)', role: 'kid who forgot her lunchbox' },
    sam: { height_m: 1.8, look: { outfit: 'bk6hbfjth5' }, name: 'Sam (Dad)', role: 'about to drive off with the lunchbox' },
    pru: { height_m: 1.6, look: { outfit: '3xnp5p8svd' }, name: 'Pru', role: 'chatty neighbour from next door' } },
  props: { lunchbox: { kind: 'lunchbox', size_m: 0.28, height_m: 0.2, start: { char: 'sam', socket: 'handL' } } },
  nouns: [{ noun: 'lunchbox', id: 'lunchbox' }, { noun: 'Pru', id: 'pru' }, { noun: 'light', id: LIGHT }],
  palette: { red: 'the car and the stop light: Dad is leaving', yellow: 'sunny morning', green: 'the light: time is up' },
  facts: [] };
fs.writeFileSync(D + 'bible.json', JSON.stringify(bible, null, 1));
fs.writeFileSync(D + 'beats.json', JSON.stringify(LINES.map(([id, job, line, pad]) => ({ id, job, line, pad })), null, 1));
console.log('beats', beats.length, TM ? `timed: amber ${amber} green ${green}` : 'untimed (no voice yet)');
