// "The Warm Loaf": a different topic (warm, daylight, gentle) written with the story-first pipeline. Writes scene.json, bible.json, beats.json.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const D = path.dirname(fileURLToPath(import.meta.url)) + '/';
const face = (who, v, at = 'start') => ({ act: 'face', who, v, at }), em = (kind, who, at = 'start', o = {}) => ({ act: 'emote', kind, who, at, ...o }), arm = (who, side, pose, at = 'start') => ({ act: 'arm', who, side, pose, at });
const badge = (label, value, at, o = {}) => ({ act: 'badge', label, value, at, x: 0.5, y: 0.058, ...o }), sfx = (kind, at, gain = 1) => ({ act: 'sfx', kind, at, gain });
const flash = (at, o = {}) => ({ act: 'flash', at, ...o }), vig = (at, o = {}) => ({ act: 'vignette', at, ...o }), stance = (who, pose, at = 'start', o = {}) => ({ act: 'stance', who, pose, at, ...o });
const ev = (e, o) => ({ act: 'event', ev: e, at: 'start', ...o }), look = (who, at, t, o = {}) => ({ act: 'lookat', who, at, at_t: t, ...o }), walk = (who, to, at = 'start', o = {}) => ({ act: 'walk', who, to, at, ...o });
const hearts = (who, at_t, o = {}) => ({ act: 'fx', kind: 'hearts', at: { char: who, y: 1.35 }, at_t, dur: 1.6, ...o }), prop = (id, at, o) => ({ act: 'prop', id, at, ...o });
const S = (subjects, size, at, purpose, o = {}) => ({ subjects: [].concat(subjects), size, angle: 'eye', at, purpose, ...o });
const beats = [], B = (beat, world, o) => beats.push({ beat, world, ...o }), P = 'park', T = 'town', O = 2000, W = { park: 2000, park2: 6000, park3: 8000, park4: 10000 };
const BENCH = [-1.0, 0.5, 2.4], SIT = [-1.6, 2.55], FRONT = [-2.6, 4.4];   // the bench seat (local), where he sits, where she stops in front of it

B(0, P, { newWorld: true, mood: 'golden', place: { baker: { at: [-5.4, 3.9], rotY: 1.57 }, me: { at: [-40, 20], rotY: 0 }, juno: { at: [-41, 20], rotY: 0 } },
  ir: { loc: 'the park at sunrise', purpose: 'hook: the baker leaves one warm loaf on a bench', chars: 'baker carries a loaf, sets it down, walks off' },
  do: [sfx('pop', 'start', 0.6), face('baker', 'happy'), walk('baker', [-2.6, 3.4], 'start', { speed: 1.5 }), { act: 'turn', who: 'baker', to: 3.14, at: 'w:loaf', dur: 0.5 }, arm('baker', 'R', 'hold_out', 'w:loaf'), prop('loaf', 'w:bench', { world: [O + BENCH[0], BENCH[1], BENCH[2]] }), arm('baker', 'R', 'down', 'w:whoever'), walk('baker', [1.5, 3.6], 'w:whoever', { speed: 1.5 }), { act: 'fx', kind: 'sparkle', at: [BENCH[0], 0.9, BENCH[2]], at_t: 'w:bench', dur: 1.0 }],
  shots: [S('baker', 'wide', 'start', 'frame 1: a baker carries a warm loaf through a sunny park', { profile: true, newPlace: true }), S('baker', 'full', 'w:loaf', 'he sets the loaf down on the bench', { back: true }), S('baker', 'face', 'w:belongs', 'he smiles: it belongs to whoever sits first', { crop: true, profile: true })] });
B(1, 'park2', { newWorld: true, mood: 'golden', place: { me: { at: [-20, 8.6], rotY: 1.2 }, juno: { at: [-18.8, 9.4], rotY: 1.2 }, baker: { at: [40, 20], rotY: 0 } },
  ir: { loc: 'the park gate', purpose: 'the rule: the bell rings at six', chars: 'two kids wait, tense' },
  do: [prop('loaf', 'start', { world: [W.park2 + BENCH[0], BENCH[1], BENCH[2]] }), badge('Bell', '5:59 AM', 'start'), face('juno', 'worried'), face('me', 'smile'), em('gulp', 'juno', 'w:rings'), sfx('ding', 'w:six', 1.0), look('juno', 'bench_a', 'start'), look('me', 'bench_a', 'start')],
  shots: [S(['me', 'juno'], 'wide', 'start', 'two kids wait at the park gate for the bell', { crowd: true, newPlace: true, back: true }), S('juno', 'face', 'w:rings', 'Juno stares at the bench, tense', { crop: true, profile: true }), S(['me', 'juno'], 'wide', 'w:second', 'not one second before', { back: true })] });
B(2, 'park2', { place: {}, ir: { loc: 'the park gate', purpose: 'the cost: the baker takes the loaf back from cheaters', chars: 'kids wait honestly' },
  do: [em('nod', 'me', 'w:waits'), em('shake_head', 'juno', 'w:cheats', { dur: 0.9 }), face('me', 'worried', 'w:cheats'), look('me', 'bench_a', 'start')],
  shots: [S('me', 'full', 'start', 'everyone waits at the gate, honestly', { back: true }), S('juno', 'face', 'w:cheats', 'she shakes her head: no cheating', { crop: true, profile: true })] });
B(3, 'park2', { place: {}, ir: { loc: 'the park gate', purpose: 'love: Juno, who has never been first', chars: 'Juno small, hopeful and a little sad' },
  do: [face('juno', 'happy', 'start'), em('hop', 'juno', 'w:seven'), face('juno', 'sad', 'w:never'), arm('me', 'R', 'shrug', 'w:never'), arm('me', 'L', 'shrug', 'w:never')],
  shots: [S(['me', 'juno'], 'wide', 'start', 'Juno is seven and small next to her brother', { shows: ['F1'], crowd: false }), S('juno', 'face', 'w:never', 'she has never once been first', { crop: true, profile: true })] });
B(4, 'park2', { place: {}, ir: { loc: 'the park gate', purpose: 'want: Grandma\'s birthday loaf', chars: 'Juno determined, points at the bench' },
  do: [face('juno', 'happy', 'start'), em('point', 'juno', 'w:wanted', { side: 'R', face: 'happy', dur: 1.4 }), em('proud', 'me', 'w:anything', { dur: 0.9 })],
  shots: [S('juno', 'full', 'start', 'Juno stands tall for Grandma\'s birthday', { back: true }), S('juno', 'face', 'w:wanted', 'she wants that loaf more than anything', { crop: true, profile: true, move: { kind: 'snap', amount: 0.2, dur: 0.3 } })] });
B(5, 'park3', { newWorld: true, mood: 'golden', place: { me: { at: [-9, 4.6], rotY: 1.4 }, juno: { at: [-40, 20], rotY: 0 }, baker: { at: [40, 20], rotY: 0 } },
  ir: { loc: 'the park, early', purpose: 'crisis: he goes alone to the bench', chars: 'me walks to the bench, takes the loaf, sits' },
  do: [prop('loaf', 'start', { world: [W.park3 + BENCH[0], BENCH[1], BENCH[2]] }), badge('Time', '5:00 AM', 'start'), face('me', 'smile'), walk('me', [-2.0, 3.4], 'start', { speed: 1.5 }), ev('pickup', { who: 'me', prop: 'loaf', side: 'R', at: 't:5.2', shots: false })],
  shots: [S('me', 'wide', 'start', 'five in the morning: a boy walks across the empty park', { profile: true, newPlace: true }), S('me', 'full', 'w:walked', 'he reaches the bench and takes the loaf', { back: true }), S('me', 'face', 'w:alone', 'he sits alone with the warm loaf, calm', { crop: true, profile: true, hold: true })] });
B(6, 'park4', { newWorld: true, mood: 'golden', place: { me: { at: SIT, rotY: 0 }, juno: { at: [-14.5, 9.2], rotY: 1.0 }, baker: { at: [40, 20], rotY: 0 } },
  ir: { loc: 'the park, six o\'clock', purpose: 'try: the bell rings and Juno runs', chars: 'me sits holding the loaf; Juno sprints' },
  do: [stance('me', 'sit', 'start', { dur: 0.01 }), { act: 'prop', id: 'loaf', at: 'start', parent: { char: 'me', socket: 'handR' } }, badge('Time', '6:00 AM', 'start'), sfx('ding', 'w:bell', 1.0), face('juno', 'happy'), { act: 'speedlines', at: 'w:ran', dur: 0.9 }, ev('run_to', { who: 'juno', to: [-5.0, 5.6], run: true, speed: 3.6, view: 'profile' })],
  shots: [S('me', 'full', 'start', 'six o\'clock: he sits on the bench with the loaf on his knees', { cover: true, hold: true })] });
B(7, 'park4', { place: {}, ir: { loc: 'beside the bench', purpose: 'try: she arrives and sees him sitting there', chars: 'Juno stops, shocked' },
  do: [walk('juno', FRONT, 'start', { speed: 1.8 }), face('juno', 'shock', 'w:saw'), em('freeze', 'juno', 'w:saw', { dur: 1.0, face: 'shock' })],
  shots: [S('juno', 'full', 'start', 'she comes around the hedge, panting', { profile: true }), S('juno', 'face', 'w:saw', 'she sees him on the bench', { crop: true, profile: true, hold: true }), S(['me', 'juno'], 'wide', 'w:sitting', 'he sits on the bench, she stands in front of him', { back: true, allowOverlap: true })] });
B(8, 'park4', { place: {}, ir: { loc: 'in front of the bench', purpose: 'push: her whole face falls', chars: 'Juno heartbroken, me worried' },
  do: [face('juno', 'sad', 'start'), arm('juno', 'L', 'down', 'start'), arm('juno', 'R', 'down', 'start'), vig('start', { dur: 1.6, alpha: 0.55 }), face('me', 'worried', 'start'), sfx('stinger', 'start', 0.35)],
  shots: [S('juno', 'face', 'start', 'her whole face falls', { crop: true, profile: true, hold: true, move: { kind: 'push', amount: 0.05 } }), S('me', 'face', 'w:fell', 'he looks at her, worried', { crop: true, profile: true, hold: true })] });
B(9, 'park4', { peak: true, place: {}, ir: { loc: 'in front of the bench', purpose: 'turn: he stands and holds out the loaf', chars: 'me stands, extends the loaf' },
  do: [stance('me', 'stand', 'w:stood', { dur: 0.7, face: 'smile' }), arm('me', 'R', 'hold_out', 'w:held'), arm('me', 'L', 'hold_out', 'w:held'), face('juno', 'shock', 'w:held'), flash('w:held', { dur: 0.3, alpha: 0.5, color: '#fff2c0' }), { act: 'shake', at: 'w:held', dur: 0.3, amp: 0.008 }],
  shots: [S('me', 'full', 'start', 'he stands up from the bench', { angle: 'low', cover: true, move: { kind: 'rise', amount: 0.2 } }), S(['me', 'juno'], 'wide', 'w:held', 'he holds the loaf out to her', { back: true, allowOverlap: true }), S('juno', 'face', 'w:out', 'her eyes go wide', { crop: true, profile: true, move: { kind: 'snap', amount: 0.2, dur: 0.3 } })] });
B(10, 'park4', { peak: true, place: {}, ir: { loc: 'in front of the bench', purpose: 'payoff: he sat first only to keep it warm for her', chars: 'Juno takes the loaf, hearts' },
  do: [face('me', 'happy', 'start'), { act: 'prop', id: 'loaf', at: 'w:keep', parent: { char: 'juno', socket: 'handR' } }, arm('juno', 'R', 'hold_out', 'w:keep'), arm('juno', 'L', 'hold_out', 'w:keep'), face('juno', 'happy', 'w:keep'), hearts('juno', 'w:warm'), { act: 'fx', kind: 'sparkle', at: { char: 'juno', y: 1.0 }, at_t: 'w:warm', dur: 1.0 }, flash('w:warm', { dur: 0.3, alpha: 0.4, color: '#ffe9a8' })],
  shots: [S('me', 'face', 'start', 'he explains softly: the seat was for her', { crop: true, profile: true }), S(['me', 'juno'], 'wide', 'w:keep', 'she takes the warm loaf', { back: true, allowOverlap: true }), S('juno', 'face', 'w:warm', 'her face lights up', { crop: true, profile: true, hold: true, move: { kind: 'snap', amount: 0.2, dur: 0.3 } })] });
B(11, T, { newWorld: true, mood: 'golden', place: { me: { at: [-4.9, -8.6], rotY: 1.57 }, juno: { at: [-4.2, -8.9], rotY: 1.57 }, baker: { at: [40, 20], rotY: 0 } },
  ir: { loc: 'Grandma\'s front door', purpose: 'answer: Juno knocks three times', chars: 'Juno with the loaf knocks; the door opens' },
  do: [{ act: 'prop', id: 'loaf', at: 'start', parent: { char: 'juno', socket: 'handR' } }, face('juno', 'happy'), face('me', 'smile'), ev('knock_door', { who: 'juno', door: 'home_a_door', then: 'open', n: 3, side: 'L', lateral: -0.35, shots: false }), walk('me', [-3.4, -8.8], 'w:three', { speed: 1.5 })],
  shots: [S('home_a', 'landmark', 'start', 'Grandma\'s house on a sunny morning', { newPlace: true, anchor: false, insert: true }), S('juno', 'wide', 'w:Juno', 'Juno walks up to the door with the loaf', { back: true, cover: true }), S(['juno', 'home_a_door'], 'medium', 'w:three', 'she knocks three times', { back: true, cover: true }), S('home_a', 'landmark', 'w:times', 'the door swings open on a warm lit hall', { hold: true })] });
B(12, T, { place: {}, ir: { loc: 'Grandma\'s front door', purpose: 'button: whoever sits first saves the seat', chars: 'the kids at the open door, happy' },
  do: [em('proud', 'me', 'w:town', { dur: 1.0 }), hearts('juno', 'w:seat'), face('juno', 'happy'), face('me', 'happy'), { act: 'fade', at: 'end', after: -0.8, dur: 0.7 }],
  shots: [S(['me', 'juno'], 'wide', 'start', 'the kids at Grandma\'s open door, glowing', { back: true, allowOverlap: true, hold: true }), S('me', 'face', 'w:saves', 'he smiles: saving the seat', { crop: true, profile: true, hold: true })] });

const worldDef = mood => ({ set: undefined, mood, origin: undefined });
const scene = { music: { mood: 'warm' }, worlds: { park: { set: 'park_day', mood: 'golden', origin: [W.park, 0, 0] }, park2: { set: 'park_day', mood: 'golden', origin: [W.park2, 0, 0] }, park3: { set: 'park_day', mood: 'golden', origin: [W.park3, 0, 0] }, park4: { set: 'park_day', mood: 'golden', origin: [W.park4, 0, 0] }, town: { set: 'town_night', mood: 'golden', origin: [0, 0, 0] } }, beats };
fs.writeFileSync(D + 'scene.json', JSON.stringify(scene, null, 1));
const bible = { title: 'The Warm Loaf', profile: 'warm', voice: { name: 'en-US-AvaNeural', rate: '+6', pitch: '+0Hz' }, unit_note: 'all heights in metres', rule: 'The baker leaves one warm loaf on the park bench. It belongs to whoever sits down first. The bell rings at six.',
  keys: ['loaf', 'bench', 'bell', 'first', 'warm', 'sits', 'grandma', 'knocked', 'six'], captionColors: ['#ffd21f', '#ff8a5f', '#7fd0ff', '#b8ff8a'],
  cast: { me: { height_m: 1.45, look: { outfit: '3xnp5p8svd', hairModel: '11268431947' }, name: 'me (narrator)', role: 'big brother, quietly kind' }, juno: { height_m: 1.15, look: { outfit: 'qd84s3gh36' }, name: 'Juno', role: 'his little sister, seven, never first' }, baker: { height_m: 1.8, look: { outfit: 'bk6hbfjth5' }, name: 'the baker', role: 'leaves one warm loaf on the bench' } },
  props: { loaf: { size_m: 0.5, start: { char: 'baker', socket: 'handR' } } },
  facts: [{ id: 'F1', claim: 'Juno is seven and smaller than her big brother (1.15 m vs 1.45 m)', check: 'taller', args: { a: 'me', b: 'juno', beats: [3, 4], margin: 0.15 }, show: { subjects: ['me', 'juno'], min_frames: 15 } }] };
fs.writeFileSync(D + 'bible.json', JSON.stringify(bible, null, 1));
const line = (id, job, text, pad = 0.8, o = {}) => ({ id, job, line: text, pad, ...o });
fs.writeFileSync(D + 'beats.json', JSON.stringify([
  line('hook', 'hook', 'In this town, the baker leaves one warm loaf on a park bench. It belongs to whoever sits down first.', 1.4),
  line('rule', 'rule', 'The bell rings at six. Not one second before.', 1.2),
  line('cost', 'cost', 'Everyone waits at the gate, because the baker takes the loaf back from anyone who cheats.', 0.8),
  line('love', 'love', 'My little sister Juno is seven. In a whole year, she has never once been first.', 0.8),
  line('want', 'want', "Today is Grandma's birthday, and Juno wanted that loaf more than anything.", 0.8),
  line('crisis', 'crisis', "But Juno sleeps in. So at five o'clock, I walked to the park alone.", 2.8),
  line('try1', 'try', 'At six, the bell rang. Juno ran as fast as her legs could go.', 1.2),
  line('try2', 'try', 'She came around the hedge, and she saw me sitting on the bench.', 1.2),
  line('push', 'push', 'Her whole face fell.', 2.0),
  line('turn', 'turn', 'I stood up and held out the loaf.', 1.0),
  line('payoff', 'payoff', 'I did not sit down first for me. I sat down first to keep it warm for you.', 1.4),
  line('answer', 'answer', "We walked to Grandma's house, and Juno knocked three times.", 4.4),
  line('button', 'button', 'In this town, whoever sits down first saves the seat for someone else.', 1.2)], null, 1));
console.log('beats', beats.length);
