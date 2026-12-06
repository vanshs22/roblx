// Night Lamps v3: the story as EVENTS on a real town (houses with doors, bakery with an alley, a park). Writes scene.json + bible patch + beat pads.
import fs from 'node:fs';
const D = '/projects/sandbox/roblx/skills/roblox-story-studio/examples/night-lamps-v3/';
const face = (who, v, at = 'start') => ({ act: 'face', who, v, at });
const em = (kind, who, at = 'start', o = {}) => ({ act: 'emote', kind, who, at, ...o });
const arm = (who, side, pose, at = 'start') => ({ act: 'arm', who, side, pose, at });
const body = (who, pose, at = 'start', dur) => ({ act: 'body', who, pose, at, ...(dur ? { dur } : {}) });
const badge = (label, value, at, x = 0.5, y = 0.058) => ({ act: 'badge', label, value, at, x, y });
const lamp = (i, to, at, o = {}) => ({ act: 'lamp', i, to, at, ...o });
const sfx = (kind, at, gain = 1) => ({ act: 'sfx', kind, at, gain });
const flash = (at, o = {}) => ({ act: 'flash', at, ...o }), shake = (at, o = {}) => ({ act: 'shake', at, ...o }), vig = (at, o = {}) => ({ act: 'vignette', at, ...o });
const door = (id, to, at, o = {}) => ({ act: 'door', door: id, to, at, ...o });
const stance = (who, pose, at = 'start', o = {}) => ({ act: 'stance', who, pose, at, ...o });
const ev = (e, o) => ({ act: 'event', ev: e, at: 'start', ...o });
const look = (who, at, t, o = {}) => ({ act: 'lookat', who, at, ...(typeof t === 'string' ? { at_t: t } : {}), ...o });
const S = (subjects, size, at, purpose, o = {}) => ({ subjects: [].concat(subjects), size, angle: 'eye', at, purpose, ...o });
const beats = [], B = (beat, world, o) => beats.push({ beat, world, ...o });
const ME = [-8, -6.6], JU = [-6.6, -6.6];   // the kids on the north pavement, west end of the street
const X = 'town', P = 'park';

B(0, X, { place: { me: { at: ME, rotY: 0 }, juno: { at: JU, rotY: 0 }, lamplighter: { at: [26, -7.4], rotY: -1.57 } }, ir: { loc: 'the town street at dusk', purpose: 'hook: the tall man under a flickering lamp', chars: 'lamplighter: still; kids: small and far away' },
  do: [face('lamplighter', 'sleepy'), arm('lamplighter', 'R', 'hold_out', 'start'), lamp(4, 0.6, 't:0.5', { dur: 0.12, sfx: false }), lamp(4, 1, 't:0.9', { dur: 0.15, sfx: false }), sfx('drip', 't:0.5', 0.8), face('juno', 'worried'), em('gulp', 'juno', 'w:inside'), em('freeze', 'me', 'w:before', { dur: 0.8, face: 'scared' }), vig('w:yours', { dur: 1.2, alpha: 0.6 })],
  shots: [S(['lamp4', 'lamplighter'], 'wide', 'start', 'frame 1: a tall dark figure under the far lamp, which flickers', { angle: 'low', move: { kind: 'snap', amount: 0.2, dur: 0.4 }, newPlace: true }),
    S('lamp2', 'landmark', 'w:streetlights', 'the row of streetlights', { angle: 'low' }), S('juno', 'full', 'w:and', 'a child looks up at the lamp, afraid')] });
B(1, X, { place: {}, ir: { loc: 'the street', purpose: 'the rule: lamps die one after another', chars: 'kids watch' },
  do: [badge('Time', '9:00 PM', 'start'), em('think', 'me', 'start', { side: 'R', dur: 1.2 }), lamp(0, 0, 'w:dark'), lamp(1, 0, 'w:next'), lamp(2, 0, 'w:next#2')],
  shots: [S(['me', 'juno'], 'wide', 'start', 'nine o\'clock: two small kids on an empty street', { shows: ['F1'] }), S('lamp0', 'landmark', 'w:lamp', 'the first lamp goes dark', { angle: 'low' }), S('lamp1', 'landmark', 'w:Then', 'then the next', { angle: 'low' }), S('lamp2', 'landmark', 'w:next#2', 'then the next', { angle: 'low' })] });
B(2, X, { place: {}, ir: { loc: 'a front door on the street', purpose: 'the cost: doors lock at 8:55', chars: 'a door shuts and locks', not_literal: ['walking'] },
  do: [lamp('all', 1, 'start', { dur: 0.05, sfx: false }), badge('Doors lock', '8:55 PM', 'start'), door('home_a_door', 0.55, 'start', { dur: 0.3 }), door('home_a_door', 0, 'w:locks', { dur: 0.35 }), sfx('lock', 'w:locks', 0.6), face('juno', 'worried', 'w:Nobody'), em('gulp', 'juno', 'w:Nobody'), em('shock', 'juno', 'w:walks', { dur: 0.7 })],
  shots: [S('home_a_door', 'landmark', 'start', 'a door shuts and its lock turns: every door in town', { angle: 'eye' }), S(['juno'], 'full', 'w:Nobody', 'she looks along the empty street, afraid', {}), S('lamp1', 'landmark', 'w:walks', 'what walks in the dark: a lamp flickers', { angle: 'low' })] });
B(3, X, { place: {}, ir: { loc: 'the pavement', purpose: 'love: Juno counts everything out loud', chars: 'juno counts on her fingers' },
  do: [face('juno', 'happy'), em('nod', 'juno', 'start'), arm('juno', 'R', 'point', 'w:counts'), face('me', 'smile')],
  shots: [S('juno', 'full', 'start', 'Juno, seven years old, bright and small'), S('juno', 'face', 'w:counts', 'she counts out loud, pointing at the lamps', { crop: true }), S('lamp1', 'landmark', 'w:out', 'the lamps she counts', { angle: 'low' })] });
B(4, P, { newWorld: true, mood: 'dusk', place: { me: { at: [-6.2, 3.8], rotY: 3.14 }, juno: { at: [-4.6, 3.2], rotY: -1.57 } }, ir: { loc: 'the park at dusk, a bench beside the pond', purpose: 'want and flaw: five more minutes', chars: 'me: lazy on the bench; juno: tugging his sleeve' },
  do: [stance('me', 'sit', 'start', { dur: 0.01 }), face('me', 'smile'), arm('me', 'L', 'shrug', 'start'), arm('me', 'R', 'shrug', 'start'), face('juno', 'annoyed', 'w:minutes'), em('shake_head', 'me', 'w:five'), em('point', 'juno', 'w:Tonight', { side: 'R', face: 'worried', dur: 1.6 }), face('me', 'sad', 'w:That')],
  shots: [S(['me', 'juno'], 'wide', 'start', 'the park at dusk: he sits on the bench by the pond, she tugs him to go', { profile: true }), S('me', 'full', 'w:five', 'five more minutes, he shrugs', { cover: true }), S('me', 'face', 'w:That', 'that was my mistake: the guilt', { crop: true, hold: true })] });
B(5, X, { newWorld: true, mood: 'horror', place: { me: { at: ME, rotY: 0 }, juno: { at: JU, rotY: 0 } }, ir: { loc: 'the street, far from home', purpose: 'crisis: the first lamp dies', chars: 'me: frozen' },
  do: [stance('me', 'stand', 'start', { dur: 0.01 }), lamp(0, 0, 'w:out'), sfx('stinger', 'w:out', 0.5), shake('w:out', { dur: 0.35, amp: 0.01 }), em('freeze', 'me', 'w:We', { dur: 1.0, face: 'scared' })],
  shots: [S('lamp0', 'landmark', 'start', 'the first lamp goes out: tonight it is real', { angle: 'low', move: { kind: 'snap', amount: 0.18, dur: 0.3 } }), S('me', 'full', 'w:We', 'four streets from home: he stands frozen on the long street', { hold: true, back: true })] });
B(6, X, { place: {}, ir: { loc: 'the street, then the first front door', purpose: 'they run for the nearest door', chars: 'me and juno run, afraid' },
  do: [face('me', 'scared'), face('juno', 'scared'), lamp(1, 0, 'w:died'), { act: 'speedlines', at: 'start', dur: 0.8 },
    ev('run_to', { who: ['me', 'juno'], to: 'home_a_door', via: [[-2.2, -9.0]], laterals: [-0.45, 0.5], view: 'profile', run: true })],
  shots: [S('lamp1', 'landmark', 'w:Another', 'another lamp dies ahead of us', { angle: 'low', insert: true })] });
B(7, X, { place: {}, ir: { loc: 'two front doors', purpose: 'try the doors: all locked', chars: 'me knocks and rattles; juno tries the next door' },
  do: [ev('knock_door', { who: 'me', door: 'home_a_door', then: 'locked', lateral: -0.45, n: 3 }),
    ev('knock_door', { who: 'juno', door: 'home_b_door', via: [[-1.6, -9.0], [4.0, -9.0]], then: 'locked', shots: false, run: true, n: 3 }), lamp(2, 0, 't:8.1')],
  shots: [S('home_b_door', 'landmark', 'w:Every#2', 'every door stayed locked: the door does not give, the handle jiggles', { angle: 'eye' }), S(['me', 'home_a_door'], 'full', 'w:locked', 'locked: he slumps at the door that will not open', { hold: true, back: true }), S('lamp2', 'landmark', 't:8.0', 'and the lamp behind us goes out', { angle: 'low', insert: true })] });
B(8, X, { place: {}, ir: { loc: 'the alley beside the bakery', purpose: 'hide from the footsteps', chars: 'me and juno crouch behind the crates and peek' },
  do: [ev('hide_behind', { who: ['me', 'juno'], cover: 'alley_crates', from: [9.4, -8.8], facing: 0, coverLandmark: 'alley', viaBy: { me: [[4.0, -9.0], [7.9, -9.0], [7.9, -15.3]], juno: [[4.0, -9.0], [7.9, -9.0], [7.9, -15.3]] }, peek: { who: 'me', side: 'R', after: 0.3 } }),
    { act: 'bed', kind: 'heartbeat', at: 't:4.0', dur: 12.5, gain: 1 }, { act: 'walk', who: 'lamplighter', to: [16, -7.4], at: 't:4.0', speed: 1.7 }, sfx('thud', 'w:footsteps', 0.3), sfx('thud', 'w:Slow', 0.5), lamp(4, 0, 'w:Slow')],
  shots: [S('bakery', 'landmark', 't:3.2', 'the bakery and the dark alley beside it: where they are heading', { angle: 'eye', insert: true }), S(['lamp4', 'lamplighter'], 'wide', 'w:Slow', 'slow ones: the far lamp dies and a tall shape walks toward us under it', { angle: 'low' })] });
B(9, X, { place: {}, ir: { loc: 'behind the alley crates', purpose: 'hold on and stay quiet', chars: 'juno: brave whisper; me: understanding', not_literal: ['running'] },
  do: [arm('juno', 'R', 'hold_out', 'w:squeezed'), arm('me', 'L', 'hold_out', 'w:squeezed'), face('juno', 'scared', 'w:Don\'t'), em('shake_head', 'juno', 'w:Don\'t'), face('me', 'worried', 'w:Count'), em('nod', 'me', 'w:Count')],
  shots: [S(['juno', 'me'], 'wide', 'start', 'she squeezes his hand: both crouched behind the crates', { cover: true }), S('juno', 'face', 'w:Don\'t', 'don\'t run, she whispered: her face', { crop: true, hold: true, cover: true, move: { kind: 'push', amount: 0.05 } }), S('me', 'face', 'w:Count', 'count the lamps: he understands', { crop: true, cover: true })] });
B(10, X, { peak: true, place: {}, ir: { loc: 'behind the alley crates, looking out at the street', purpose: 'turn: count the lamps, one lit', chars: 'me and juno look along the street' },
  do: [{ act: 'walk', who: 'lamplighter', to: [8.0, -7.4], at: 'start', speed: 1.7 }, badge('Lamps', '4 out, 1 lit', 'w:Four'), lamp(3, 0.55, 'w:One', { dur: 0.1, sfx: false }), lamp(3, 1, 'w:One', { dur: 0.12, after: 0.2, sfx: false }), look('me', 'lamp0', 'start', { dur: 0.3 }), look('me', 'lamp3', 'w:One', { dur: 0.35 }), look('juno', 'lamp3', 'w:Right', { dur: 0.35, face: 'scared' })],
  shots: [S('me', 'full', 'start', 'so I counted: he counts the dark lamps', { cover: true }), S('lamp2', 'landmark', 'w:Four', 'four lamps out: the dark ones', { angle: 'low', insert: true }), S('lamp3', 'landmark', 'w:One', 'one still glowing: snap onto the only light', { angle: 'low', insert: true, move: { kind: 'snap', amount: 0.22, dur: 0.35 } }), S('juno', 'face', 'w:Right', 'right above us: Juno looks up', { crop: true, cover: true, hold: true })] });
B(11, X, { peak: true, place: {}, ir: { loc: 'the pavement under the one lit lamp', purpose: 'payoff reveal: the tall man with a lantern', chars: 'lamplighter: looming' },
  do: [face('lamplighter', 'sleepy'), { act: 'turn', who: 'lamplighter', to: 0, at: 'start', dur: 0.4 }, arm('lamplighter', 'R', 'hold_out', 'w:tall'), body('lamplighter', 'lean_fwd', 'w:tall', 0.5), sfx('thunder', 'w:tall', 0.9), sfx('stinger', 'w:tall', 0.7), flash('w:tall', { dur: 0.25, alpha: 0.85 }), shake('w:tall', { dur: 0.4, amp: 0.014 }), arm('lamplighter', 'R', 'up', 'w:lantern')],
  shots: [S('lamplighter', 'full', 'start', 'a tall man looms under the lamp: the reveal (thunder, flash, stinger)', { shows: ['F2'], angle: 'low', move: { kind: 'snap', amount: 0.2, dur: 0.3 } }), S('lamplighter', 'face', 'w:Hat', 'hat low: the hidden face', { crop: true, move: { kind: 'snap', amount: 0.2, dur: 0.25 } }), S('lamplighter', 'full', 'w:lantern', 'a lantern in his hand: the thing that glows', { angle: 'low' })] });
B(12, X, { place: {}, ir: { loc: 'under the lamp', purpose: 'answer: he carries the lamps; the kids stand up', chars: 'kids relieved, he nods', not_literal: ['walking'] },
  do: [stance('me', 'stand', 'start', { dur: 0.6, face: 'worried' }), stance('juno', 'stand', 'start', { dur: 0.6, face: 'scared' }), em('shock', 'juno', "w:weren't", { dur: 0.8 }), arm('lamplighter', 'L', 'hold_out', 'w:lamps'), face('lamplighter', 'smile', 'w:carrying'), em('nod', 'lamplighter', 'w:carrying'), em('proud', 'me', 'w:so', { side: 'R', dur: 1.0 })],
  shots: [S('juno', 'full', 'start', 'the lamps were not going out: Juno stands up from behind the crates', { cover: true, profile: true }), S('lamplighter', 'face', 'w:carrying', 'he was carrying them: a small, kind smile', { crop: true }), S(['lamp3', 'lamplighter'], 'wide', 'w:so', 'so nobody walks home in the dark: the lantern beside the one lit lamp', { hold: true })] });
B(13, X, { place: {}, ir: { loc: 'out of the alley and along the street toward home', purpose: 'he walks them home: the three leave the alley together', chars: 'kids relieved; the tall man beside them' },
  do: [ev('run_to', { who: 'lamplighter', to: [4.6, -8.3], run: false, speed: 2.1, shots: false }), ev('run_to', { who: 'me', to: 'home_b_door', via: [[7.9, -15.3], [7.9, -9.0], [4.0, -8.8]], run: false, speed: 2.1, laterals: [-0.45], shots: false }), ev('run_to', { who: 'juno', to: 'home_b_door', via: [[7.9, -15.3], [7.9, -9.0], [4.0, -8.8]], run: false, speed: 2.1, laterals: [0.5], shots: false })],
  shots: [S('lamplighter', 'wide', 'start', 'he steps out of the alley, the tall man leads', { profile: true, cover: true }), S('me', 'wide', 't:6.0', 'the boy reaches his own front door', { back: true, cover: true })] });
B(14, X, { peak: true, place: {}, ir: { loc: 'our front door', purpose: 'he tips his hat; the door opens on a lit hall; the lamp above us goes out', chars: 'lamplighter salutes; kids at their door' },
  do: [{ act: 'turn', who: 'lamplighter', to: 3.14, at: 'start', dur: 0.5 }, arm('lamplighter', 'R', 'salute', 'start'), face('lamplighter', 'smile'), body('lamplighter', 'bow', 'w:hat', 0.5), em('gulp', 'me', 'w:hat'), shake('w:out', { dur: 0.3, amp: 0.012 }), door('home_b_door', 1.0, 'w:hat', { dur: 0.9, after: 0.3 }), lamp(3, 0, 'w:out'), sfx('thud', 'w:out', 0.6)],
  shots: [S(['lamplighter', 'me', 'juno'], 'wide', 'start', 'he tips his hat to the two kids at their door', { crowd: true, profile: true, back: true, cover: true, allowOverlap: true }), S(['me', 'home_b_door'], 'full', 'w:hat', 'we stand at our closed door, then it opens on the lit hall', { back: true }), S('lamp3', 'landmark', 'w:out', 'and the lamp above us went out: the rule reaches the last light', { angle: 'low', hold: true })] });
B(15, 'town2', { newWorld: true, mood: 'horror', place: { me: { at: [4.0, -10.95], rotY: 0 } }, ir: { loc: 'our front door, one night later', purpose: 'button: my turn tonight', chars: 'me: older, afraid, holding the lantern' },
  do: [door('home_b_door', 0, 'start', { dur: 0.01 }), lamp('all', 1, 'start', { dur: 0.05, sfx: false }), face('me', 'worried'), look('me', 'lamp0', 'start', { dur: 0.4 }), em('gulp', 'me', 'w:lantern'), face('me', 'scared', 'w:first'), lamp(0, 0, 'w:went'), sfx('stinger', 'w:went', 0.4), { act: 'fade', at: 'end', after: -0.8, dur: 0.7 }],
  shots: [S('me', 'full', 'start', 'tonight: he stands at his own door looking down the street', { newPlace: true }), S('me', 'face', 'w:first', 'the first lamp: he knows', { crop: true, profile: true }), S('lamp0', 'landmark', 'w:went', 'the first lamp just went out: the loop closes on a dark lamp', { angle: 'low', hold: true, insert: true })] });

const scene = { music: { mood: 'dark' }, worlds: { town: { set: 'town_night', mood: 'horror', origin: [0, 0, 0] }, park: { set: 'park_day', mood: 'dusk', origin: [2000, 0, 0] }, town2: { set: 'town_night', mood: 'horror', origin: [4000, 0, 0] } }, beats };
for (const b of beats) if (b.world === 'town') b.mood = b.mood || ('horror');
fs.writeFileSync(D + 'scene.json', JSON.stringify(scene, null, 1));
const bible = JSON.parse(fs.readFileSync(D + 'bible.json')); bible.props = { lantern: { size_m: 0.45, start: { char: 'lamplighter', socket: 'handR' } }, hat: { size_m: 0.5, start: { char: 'lamplighter', socket: 'head' } } };
const F = id => bible.facts.find(f => f.id === id);
F('F3').args = { beat: 10, off: [0, 1, 2, 4], on: [3], order: [0, 1, 2, 4] }; F('F4').args = { beat: 14, off: [0, 1, 2, 3, 4], on: [] };
bible.voice = { name: 'en-US-AvaNeural', rate: '+8', pitch: '-6Hz' }; bible.title = 'Night Lamps v3';
fs.writeFileSync(D + 'bible.json', JSON.stringify(bible, null, 1));
let bl = JSON.parse(fs.readFileSync(D + 'beats.json')); if (bl.length === 15) { const d = bl[13]; bl.splice(13, 1, { ...d, id: 'door1', line: 'He walked us to our door.' }, { ...d, id: 'door2', line: 'He tipped his hat. And the lamp above us went out.' }); }
const pads = [0.6, 0.5, 1.2, 0.8, 3.0, 0.8, 3.0, 5.4, 1.0, 0.6, 1.4, 0.8, 1.6, 6.6, 1.2, 0.5], leads = { 8: 6.4 };
bl.forEach((b, i) => { b.pad = pads[i]; if (leads[i]) b.lead = leads[i]; }); fs.writeFileSync(D + 'beats.json', JSON.stringify(bl, null, 1));
console.log('beats', beats.length);
