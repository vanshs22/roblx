// "The Sandwich Case": mystery-comedy in a park at golden hour (park_golden: park_day plus the picnic clues and the dog). Writes scene.json, bible.json, beats.json and engine/sets/park_golden.json.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const D = path.dirname(fileURLToPath(import.meta.url)) + '/', SETS = D + '../../../../engine/sets/';
const face = (who, v, at = 'start') => ({ act: 'face', who, v, at }), em = (kind, who, at = 'start', o = {}) => ({ act: 'emote', kind, who, at, ...o }), arm = (who, side, pose, at = 'start') => ({ act: 'arm', who, side, pose, at });
const sfx = (kind, at, gain = 1) => ({ act: 'sfx', kind, at, gain }), flash = (at, o = {}) => ({ act: 'flash', at, ...o }), vig = (at, o = {}) => ({ act: 'vignette', at, ...o });
const stance = (who, pose, at = 'start', o = {}) => ({ act: 'stance', who, pose, at, ...o }), walk = (who, to, at = 'start', o = {}) => ({ act: 'walk', who, to, at, ...o });
const look = (who, at, t, o = {}) => ({ act: 'lookat', who, at, at_t: t, ...o }), body = (who, pose, at = 'start', o = {}) => ({ act: 'body', who, pose, at, ...o });
const hearts = (who, at_t, o = {}) => ({ act: 'fx', kind: 'hearts', at: { char: who, y: 1.2 }, at_t, dur: 1.6, ...o });
const crumbs = (at, at_t) => ({ act: 'fx', kind: 'poof', at, at_t, dur: 0.8, count: 8, size: 0.06, color: 0xc89a5a });
const S = (subjects, size, at, purpose, o = {}) => ({ subjects: [].concat(subjects), size, angle: 'eye', at, purpose, ...o });
const snap = { kind: 'snap', amount: 0.2, dur: 0.3 }, push = { kind: 'push', amount: 0.05 };
const beats = [], B = (beat, o) => beats.push({ beat, world: 'park', ...o });

// The set: park_day with the first bench (the one Gus sits on: sit-on finds the first 'bench' collider) at (-1, 2.4), facing +z;
// the picnic table moved up to (-4.5, 7) with a cup and a white wrapper on its top (0.83 m); Lia's dog is a brown box (id 'dog') by Lia;
// lamp1 moved from (1, 5) to (4.2, 3.0), by the dog and clear of the pond, so it stays out of the camera lanes on Gus's bench.
const park = JSON.parse(fs.readFileSync(SETS + 'park_day.json')), GUSBENCH = [-1, 2.4], PICNIC = [-4.5, 7], DOG = [3.1, 3.9], LAMP1 = [4.2, 3.0];
const pieces = park.pieces.filter(p => !(p.kind === 'bench' && p.at[0] === -1)).map(p => p.kind === 'picnic' ? { ...p, at: PICNIC } : p.kind === 'lamp' && p.at[0] === 1 && p.at[1] === 5 ? { ...p, at: LAMP1 } : p);
pieces.splice(pieces.findIndex(p => p.kind === 'bench'), 0, { kind: 'bench', at: GUSBENCH, rotY: 0 });
pieces.push({ kind: 'cup', at: [-4.1, 6.8], y: 0.83, s: 1.8 }, { kind: 'crate', id: 'wrapper', at: [-4.9, 7.1], y: 0.83, s: 0.16, color: 0xf2f2ec }, { kind: 'crate', id: 'dog', at: DOG, s: 0.45, color: 0x9a6534 });
fs.writeFileSync(SETS + 'park_golden.json', JSON.stringify({ ...park, mood: 'golden', pieces }, null, 1));

const BEN0 = [-3.0, 5.2], GUS = [-1, 3.7], LIA = [2.4, 3.6], NEAR = [1.4, 4.4], CRUST = [2.85, 0.05, 4.3];
// Comedy pace: about 1.25-1.6 s per shot, cut on beat-relative times ('t:') so no shot runs under 1.2 s.
B(0, { newWorld: true, mood: 'golden', place: { ben: { at: BEN0, rotY: -1.57 }, gus: { at: [-1, 3.5], rotY: 0 }, lia: { at: LIA, rotY: -1.57 } },
  ir: { loc: 'the park picnic table at sunset', purpose: 'hook: a kid detective finds his sandwich gone', chars: 'Ben gasps at the empty picnic table; Gus sits on the bench' },
  do: [stance('gus', 'sit', 'start', { dur: 0.5, on: 'bench' }), sfx('pop', 'start', 0.7), em('shock', 'ben', 'start', { dur: 0.6 }), { act: 'shake', at: 'w:sandwich', dur: 0.3, amp: 0.008 }, em('point', 'ben', 'w:sun', { side: 'L', dur: 1.0 }), face('ben', 'angry', 'w:going'), em('nod', 'gus', 'w:sun'), em('wave', 'lia', 'w:going', { dur: 0.9 }), crumbs([-4.4, 0.85, 6.9], 'w:sandwich')],
  shots: [S('ben', 'face', 'start', 'frame 1: a kid in a big yellow raincoat gasps at an empty picnic table', { crop: true, move: snap, why: 'snap onto his gasp: the case opens in the first second' }),
    S('ben', 'medium', 't:1.4', 'only crumbs where the sandwich was; he points at the low sun', { crop: true }),
    S(['ben', 'gus'], 'wide', 't:2.8', 'new place: the park at sunset, a grandpa on the bench, the sun low', { newPlace: true, angle: 'high', lens: 30, cover: true, why: 'high wide: the whole park and the low sun' })] });
B(1, { place: {}, ir: { loc: 'the picnic table', purpose: 'rule: every case is solved before the lamps come on', chars: 'Ben stands proud, nods and points at the park lamp' },
  do: [em('proud', 'ben', 'start', { dur: 1.0 }), face('ben', 'smile'), em('nod', 'ben', 'w:I#2'), em('point', 'ben', 'w:before', { side: 'R', dur: 1.0 })],
  shots: [S('ben', 'full', 'start', 'Ben, park detective, chest out in his raincoat', { angle: 'low', why: 'low: he takes himself very seriously' }),
    S('ben', 'face', 't:1.3', 'he nods: detective', { crop: true }),
    S('ben', 'medium', 't:2.6', 'he points at the park lamp: the deadline', { crop: true }),
    S('lamp1', 'landmark', 't:3.9', 'the park lamp, still dark', { insert: true, anchor: false })] });
B(2, { place: {}, ir: { loc: 'the path', purpose: 'want: he follows the crumbs to the bench', chars: 'Ben walks the crumb trail toward the bench and points' },
  do: [walk('ben', GUS, 'start', { speed: 1.6 }), crumbs([-2.2, 0.05, 4.4], 'w:crumbs'), crumbs([-1.4, 0.05, 3.9], 'w:bench'), body('ben', 'look_down', 'start'), face('ben', 'thinking'), em('point', 'ben', 'w:bench', { side: 'R', dur: 1.0 })],
  shots: [S('ben', 'wide', 'start', 'he walks the crumb trail, nose down', { move: { kind: 'follow' }, why: 'the camera walks with him' }),
    S('ben', 'full', 't:1.8', 'the crumbs lead to the bench', { cover: true })] });
B(3, { place: {}, ir: { loc: 'the bench', purpose: 'try: suspect one, grandpa Gus', chars: 'Ben points at Gus; Gus nods and holds up his tea' },
  do: [{ act: 'turn', who: 'ben', to: 3.14, at: 'start', dur: 0.3 }, em('point', 'ben', 'w:Gus', { side: 'R', dur: 1.1 }), em('nod', 'gus', 'w:sitting'), face('gus', 'smile', 'w:tea'), arm('gus', 'R', 'hold_out', 'w:tea')],
  shots: [S('ben', 'medium', 'start', 'Ben turns on his first suspect', { crop: true }),
    S('gus', 'medium', 't:1.4', 'Grandpa Gus on the bench, the low sun behind him', { crop: true, angle: 'high', cover: true, why: 'high: Ben looks down at the seated grandpa' }),
    S('gus', 'face', 't:2.9', 'he holds up his tea', { crop: true, angle: 'high', cover: true, move: snap, why: 'snap: the suspect' })] });
B(4, { place: {}, ir: { loc: 'the bench', purpose: 'push: Gus only eats soup', chars: 'Gus shakes his head; Ben thinks' },
  do: [em('shake_head', 'gus', 'start', { dur: 0.9 }), face('gus', 'happy', 'w:soup'), em('think', 'ben', 'w:soup', { dur: 1.2 })],
  shots: [S('gus', 'face', 'start', 'he shakes his head, smiling', { crop: true, angle: 'high', cover: true }),
    S('ben', 'face', 't:1.6', 'Ben strokes his chin: soup. Hm.', { crop: true, move: push })] });
B(5, { place: {}, ir: { loc: 'by the lamp', purpose: 'try: suspect two, Lia with a wrapper', chars: 'Ben walks to Lia and points; Lia waves, then gulps' },
  do: [walk('ben', NEAR, 'start', { speed: 2.0 }), look('lia', 'ben', 'start'), em('wave', 'lia', 'w:Lia', { dur: 0.9 }), em('point', 'ben', 'w:wrapper', { side: 'R', dur: 1.0 }), em('tremble', 'lia', 'w:pocket', { dur: 1.2 }), face('lia', 'worried', 'w:pocket')],
  shots: [S('ben', 'wide', 'start', 'he marches over to the girl with the dog', { move: { kind: 'follow' } }),
    S('lia', 'medium', 't:1.22', 'Lia waves, all innocent', { crop: true }),
    S('ben', 'medium', 't:2.44', 'he points: a sandwich wrapper', { crop: true }),
    S('lia', 'face', 't:3.66', 'Lia gulps: it is in her pocket', { crop: true, move: snap, why: 'snap: suspect two looks guilty' })] });
B(6, { place: {}, ir: { loc: 'by the lamp', purpose: 'crisis: the sun is almost gone, the lamps come on', chars: 'Ben looks up and trembles as the park lamps light' },
  do: [body('ben', 'look_up', 'start'), { act: 'turn', who: 'lia', to: 1.9, at: 'start', dur: 0.3 }, face('ben', 'worried'), em('tremble', 'ben', 'w:gone', { dur: 1.0 }), { act: 'lamp', i: 'all', to: 1, at: 'w:lamps', dur: 0.4 }, sfx('heartbeat', 'start', 0.5), vig('start', { dur: 1.6, alpha: 0.45 })],
  shots: [S('ben', 'face', 'start', 'the sun is almost gone: his eyes on the sky', { crop: true, move: push, why: 'slow push: time is running out' }),
    S('ben', 'medium', 't:1.25', 'he trembles', { crop: true }),
    S(['ben', 'lia'], 'wide', 't:2.5', 'the park lamps come on over them', { cover: true })] });
B(7, { peak: true, place: {}, ir: { loc: 'by the dog', purpose: 'turn: the clue, a crust with tiny tooth marks', chars: 'Ben crouches at the crust and gasps' },
  do: [{ act: 'turn', who: 'ben', to: 1.2, at: 'start', dur: 0.3 }, stance('ben', 'crouch', 'start', { dur: 0.4 }), em('shock', 'ben', 'w:tooth', { dur: 0.8 }), flash('w:tooth', { dur: 0.25, alpha: 0.35, color: '#fff2c0' }), { act: 'fx', kind: 'sparkle', at: { prop: 'loaf' }, at_t: 'w:crust', dur: 0.9, count: 8, size: 0.06 }],
  shots: [S('ben', 'medium', 'start', 'he crouches: he sees something in the grass', { crop: true }),
    S('ben', 'medium', 't:1.4', 'push-in on the clue: one crust with tiny tooth marks', { insert: true, crop: true, foreground: ['loaf'], move: { kind: 'push', amount: 0.08 }, why: 'push in: the clue that cracks the case' }),
    S('ben', 'face', 't:2.9', 'tooth marks: his eyes go wide', { crop: true })] });
B(8, { peak: true, place: {}, ir: { loc: 'by the dog', purpose: 'payoff: the dog ate it', chars: 'Ben stands and points at the dog; Lia gulps then laughs; Gus laughs from the bench' },
  do: [stance('ben', 'stand', 'start', { dur: 0.4 }), em('shake_head', 'lia', 'w:licking', { dur: 1.2 }), em('point', 'ben', 'w:thief', { side: 'R', dur: 1.2 }), face('ben', 'shock', 'w:thief'), flash('w:thief', { dur: 0.25, alpha: 0.4, color: '#fff2c0' }), em('laugh', 'lia', 'w:dog', { dur: 1.0 }), em('laugh', 'gus', 'w:dog', { dur: 1.0 }), sfx('whoosh', 'w:thief', 0.5), crumbs([DOG[0], 0.5, DOG[1]], 'w:licking')],
  shots: [S('ben', 'medium', 'start', 'he gets up, eyes narrowed', { crop: true }),
    S('lia', 'full', 't:1.25', 'the dog at her feet, crumbs on his nose', { angle: 'low', why: 'low: the dog sits in plain sight' }),
    S('ben', 'face', 't:2.5', 'the real thief!', { crop: true, move: snap, why: 'snap: the reveal' }),
    S('gus', 'medium', 't:3.75', 'Gus laughs on the bench', { crop: true, angle: 'high', cover: true })] });
B(9, { place: {}, ir: { loc: 'by the dog', purpose: 'button: next time, two sandwiches', chars: 'Ben nods proud; Lia laughs; closing two-shot', not_literal: ['bringing'] },
  do: [em('proud', 'ben', 'start', { dur: 1.0 }), face('ben', 'happy'), face('lia', 'happy'), em('laugh', 'lia', 'w:Next', { dur: 1.0 }), em('nod', 'ben', 'w:two'), hearts('lia', 'w:two'), { act: 'fade', at: 'end', after: -0.8, dur: 0.7 }],
  shots: [S('ben', 'medium', 'start', 'case closed', { crop: true }),
    S('lia', 'medium', 't:1.5', 'Lia laughs', { crop: true }),
    S(['ben', 'lia'], 'wide', 't:3.0', 'closing two-shot: the detective, the girl and the guilty dog under the lamps', { hold: true, allowOverlap: true })] });
const scene = { music: { mood: 'mystery' }, worlds: { park: { set: 'park_golden', mood: 'golden', origin: [0, 0, 0] } }, beats };
fs.writeFileSync(D + 'scene.json', JSON.stringify(scene, null, 1));
const bible = { title: 'The Sandwich Case', profile: 'comedy', voice: { name: 'en-US-AvaNeural', rate: '+8', pitch: '+0Hz' }, unit_note: 'all heights in metres',
  rule: 'Ben, park detective, solves every case before the park lamps come on.',
  keys: ['sandwich', 'crumbs', 'wrapper', 'crust', 'dog', 'sun', 'lamps', 'thief'], captionColors: ['#ffd21f', '#ff8a5f', '#7fd0ff', '#b8ff8a'],
  cast: { ben: { height_m: 1.2, look: { outfit: 'qd84s3gh36', template: {}, top: { kind: 'puffer', color: '#ffd21f' }, pants: { color: '#2b3a5a' } }, name: 'Ben (narrator)', role: 'kid detective in a big yellow raincoat' },
    lia: { height_m: 1.4, look: { outfit: '3xnp5p8svd' }, name: 'Lia', role: 'walks her dog in the park' },
    gus: { height_m: 1.75, look: { outfit: 'bk6hbfjth5' }, name: 'Grandpa Gus', role: 'sits on the bench with his tea' } },
  props: { loaf: { kind: 'loaf', size_m: 0.16, height_m: 0.08, start: { world: CRUST } }, bench: { kind: 'bench', height_m: 0.52, why: 'the engine park bench (world.js) is built with its seat plank top at 0.52 m; Gus sits on that real top', note: 'the park_golden bench Gus sits on: drawn by the set, never placed as a prop' } },
  nouns: [{ noun: 'crust', id: 'loaf' }, { noun: 'Gus', id: 'gus' }, { noun: 'Lia', id: 'lia' }],
  palette: { orange: 'the setting sun: time running out', yellow: 'the raincoat and the lamps: the detective', blue: 'dusk coming' },
  facts: [] };
fs.writeFileSync(D + 'bible.json', JSON.stringify(bible, null, 1));
const line = (id, job, text, pad = 0.5, o = {}) => ({ id, job, line: text, pad, ...o });
fs.writeFileSync(D + 'beats.json', JSON.stringify([
  line('hook', 'hook', 'Somebody ate my sandwich. And the sun was going down.', 0.5),
  line('rule', 'rule', 'I am Ben, park detective. I solve every case before the lamps come on.', 0.4),
  line('want', 'want', 'Clue one: crumbs, leading right to the bench.', 0.4),
  line('try2', 'try', 'Suspect one: Grandpa Gus, sitting there with his tea.', 0.4),
  line('try2b', 'try', 'He shook his head. He only eats soup.', 0.4),
  line('try3', 'try', 'Suspect two: Lia, with a sandwich wrapper in her pocket.', 0.4),
  line('crisis', 'crisis', 'The sun was almost gone. The lamps came on.', 0.4),
  line('turn', 'turn', 'Then I saw it. One crust, with tiny tooth marks.', 0.5),
  line('payoff', 'payoff', 'And there, licking his nose, was the real thief. Her dog.', 0.8),
  line('button', 'button', 'Case closed. Next time, I am bringing two sandwiches.', 1.0)], null, 1));
console.log('beats', beats.length);
