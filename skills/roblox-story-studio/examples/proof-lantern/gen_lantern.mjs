// "The Last Lantern": Phase 7 proof story (mystery_night profile). Day street, then a night room. Writes scene.json, bible.json, beats.json.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const D = path.dirname(fileURLToPath(import.meta.url)) + '/';
const face = (who, v, at = 'start') => ({ act: 'face', who, v, at }), em = (kind, who, at = 'start', o = {}) => ({ act: 'emote', kind, who, at, ...o }), arm = (who, side, pose, at = 'start') => ({ act: 'arm', who, side, pose, at });
const sfx = (kind, at, gain = 1) => ({ act: 'sfx', kind, at, gain }), flash = (at, o = {}) => ({ act: 'flash', at, ...o }), vig = (at, o = {}) => ({ act: 'vignette', at, ...o });
const stance = (who, pose, at = 'start', o = {}) => ({ act: 'stance', who, pose, at, ...o }), walk = (who, to, at = 'start', o = {}) => ({ act: 'walk', who, to, at, ...o });
const look = (who, at, t, o = {}) => ({ act: 'lookat', who, at, at_t: t, ...o }), body = (who, pose, at = 'start', o = {}) => ({ act: 'body', who, pose, at, ...o });
const hearts = (who, at_t, o = {}) => ({ act: 'fx', kind: 'hearts', at: { char: who, y: 1.2 }, at_t, dur: 1.6, ...o }), prop = (id, at, o) => ({ act: 'prop', id, at, ...o });
const S = (subjects, size, at, purpose, o = {}) => ({ subjects: [].concat(subjects), size, angle: 'eye', at, purpose, ...o });
const snap = { kind: 'snap', amount: 0.2, dur: 0.3 }, push = { kind: 'push', amount: 0.05 };
const beats = [], B = (beat, world, o) => beats.push({ beat, world, ...o }), ST = 'street', RM = 'room', R = 3000;
const OFF = [40, 20], HAND = { char: 'tess', socket: 'handR' }, TABLE = [R + 2.9, 1.14, -0.85], SEAT = [-2.4, 1.0], CTR = [3.55, -0.75];   // CTR: just past the counter's right end (counter x -3..3, z -1.75..-0.65, top 1.13 m), facing +z, 3.75 m from the front camera lane (shots on her there use a longer lens); TABLE is on the counter top within her right hand's reach   // SEAT: on the set's low crate (centre -2.4, 0.72, 0.45 m) toward the window

// ---- day street (low sun, dusk mood: golden blew the hook out). Shots look across the road so the blocky homes, not the sky, sit behind her: the lantern is carried home
B(0, ST, { newWorld: true, mood: 'dusk_town', place: { tess: { at: [-9.2, -6.6], rotY: 0 }, keeper: { at: [-11, -7.4], rotY: 1.2 }, ottie: { at: OFF, rotY: 0 } },
  ir: { loc: 'the long street, late afternoon', purpose: 'hook: a girl carries a lit lantern down a sunny street', chars: 'Tess walks east holding the lantern' },
  do: [sfx('pop', 'start', 0.7), face('tess', 'smile'), em('proud', 'tess', 'w:this', { dur: 1.2 }), arm('tess', 'R', 'hold_out', 'w:lantern'), arm('tess', 'R', 'relaxed', 'w:family'), em('nod', 'tess', 'w:lit', { dur: 0.6 }), walk('tess', [-7.6, -6.6], 'w:home', { speed: 1.5 }), { act: 'fx', kind: 'sparkle', at: { char: 'tess', y: 0.9 }, at_t: 'w:lantern', dur: 0.9 }, em('wave', 'keeper', 'w:home', { dur: 1.0 }), { act: 'fx', kind: 'wind', at_t: 'start', dur: 22, strength: 0.6, dir: [1, 0] }],
  shots: [S('tess', 'full', 'start', 'frame 1: a girl holds a lit lantern in broad daylight (the odd thing)', { crop: true, solo: false, foreground: ['lantern'], newPlace: true, move: snap, why: 'snap onto the odd detail: a lantern burning in daylight' }),
    S('tess', 'medium', 'w:lantern', 'detail insert: she lifts the small glass lantern up by her face', { foreground: ['lantern'], insert: true, crop: true, solo: false, lens: 50 }),
    S('tess', 'medium', 'w:family', 'she glances at the sky: the whole family must be home', { crop: true, foreground: ['lantern'], lens: 50 }),
    S(['keeper', 'tess'], 'wide', 'w:home', 'behind her the lamp keeper waves her on', { foreground: ['lantern'] })] });
B(1, ST, { place: {}, ir: { loc: 'the long street', purpose: 'rule: one lantern per house, filled before dark', chars: 'the lamp keeper nods and points at the sun' },
  do: [face('keeper', 'smile'), em('nod', 'keeper', 'w:fills'), em('point', 'keeper', 'w:family', { side: 'R', dur: 1.2 }), em('gulp', 'tess', 'w:dark'), { act: 'turn', who: 'tess', to: -1.69, at: 'w:fills', dur: 0.4 }, { act: 'turn', who: 'tess', to: 1.57, at: 'w:family', dur: 0.4 }, look('tess', 'keeper', 'start'), { act: 'fx', kind: 'sparkle', at: { prop: 'lantern' }, at_t: 'w:fills', dur: 0.8, count: 8, size: 0.1 }],
  shots: [S('keeper', 'wide', 'start', 'the lamp keeper, an old man with a tin can, nods down at her', { angle: 'low', solo: false, foreground: ['tess', 'lantern'], side: -1, why: 'low angle: he is the one who sets the rule' }),
    S('keeper', 'medium', 'w:family', 'he holds up one finger: one per family', { crop: true, side: -1, solo: false, foreground: ['tess', 'lantern'] }),
    S('tess', 'medium', 'w:dark', 'Tess looks where he points: the sun is low', { crop: true, solo: false, foreground: ['lantern'], side: -1 })] });
B(2, ST, { place: {}, ir: { loc: 'the long street', purpose: 'want: her house is the far one', chars: 'Tess walks on, the street is long' },
  do: [walk('tess', [-4.0, -6.6], 'w:last', { speed: 1.9 }), face('tess', 'worried', 'w:far')],
  shots: [S('tess', 'wide', 'start', 'scale: one small girl and a long row of tall houses', { scale: true, angle: 'high', lens: 50, cover: true, solo: false, why: 'high and far: the street is long and she is small' }),
    S('home_c', 'landmark', 'w:house', 'her house, the last one at the far end', { insert: true, anchor: false }),
    S('tess', 'face', 'w:far', 'she bites her lip: that is a long way', { crop: true, move: push, why: 'slow push: the distance sinks in' })] });
B(3, ST, { place: {}, ir: { loc: 'the long street', purpose: 'crisis: the sun is going down', chars: 'Tess sees the low sun, the keeper squints' },
  do: [face('tess', 'shock', 'w:going'), em('freeze', 'tess', 'w:going', { dur: 0.6, face: 'shock' }), body('keeper', 'look_up', 'start'), { act: 'fx', kind: 'sparkle', at: { prop: 'lantern' }, at_t: 'w:down', dur: 0.7, count: 6, size: 0.08 }],
  shots: [S('keeper', 'medium', 'start', 'the keeper squints at the setting sun', { crop: true }),
    S('tess', 'face', 'w:down', 'her eyes go wide: the light is going', { crop: true, move: snap, why: 'snap: the moment she decides to run' })] });
B(4, ST, { peak: true, place: {}, ir: { loc: 'the long street', purpose: 'try: she runs the whole street with the lantern', chars: 'Tess runs, lantern held tight' },
  do: [{ act: 'speedlines', at: 'w:ran', dur: 0.9 }, { act: 'fx', kind: 'poof', at: { char: 'tess', y: 0.1 }, at_t: 'w:ran', dur: 0.6, count: 8, size: 0.12, color: 0xc8b89a }, { act: 'fx', kind: 'poof', at: { char: 'tess', y: 0.1 }, at_t: 'w:stop', dur: 0.6, count: 8, size: 0.12, color: 0xc8b89a }, sfx('whoosh', 'w:ran', 0.6), walk('tess', [1.5, -6.6], 'start', { run: true, speed: 3.0 }), face('tess', 'angry', 'w:stop')],
  shots: [S('tess', 'wide', 'start', 'she runs the whole street with the lantern: a small girl, a long street', { scale: true, solo: false, move: { kind: 'follow' }, why: 'the camera runs with her' }),
    S('tess', 'full', 'w:stop', 'she does not stop, lantern up', { crop: true, foreground: ['lantern'], move: { kind: 'follow' }, why: 'tracking beside her as she runs' })] });
// ---- night room: the lantern is lit for the one who waited. The room is dark (night mood in an interior set, lamps at 0.08, the carried lantern at 0.4 so it lights her face) until 'lit up': lamps and lantern ramp to 1
B(5, RM, { newWorld: true, mood: 'night', place: { tess: { at: [3.4, -0.3], rotY: -1.57 }, ottie: { at: SEAT, rotY: 0 }, keeper: { at: OFF, rotY: 0 } },
  ir: { loc: 'home, a dark room at night', purpose: 'try: she gets home, her brother sits by the window in the dark', chars: 'Ottie sits on a crate by the window; Tess comes in' },
  do: [stance('ottie', 'sit', 'start', { dur: 0.01, on: 'crate' }), { act: 'lamp', i: 'all', to: 0.08, at: 'start', dur: 0.01, sfx: false }, prop('lantern', 'start', { lit: 0.15, dur: 0.01 }), sfx('creak', 'start', 0.6), face('ottie', 'sad'), face('tess', 'worried'), em('nod', 'ottie', 'w:got', { dur: 0.8 }), { act: 'fx', kind: 'poof', at: [2.0, 0.2, 3.6], at_t: 'start', dur: 0.8, count: 6, size: 0.12, color: 0x8a8070 }, body('ottie', 'look_down', 'w:window'), walk('tess', [-0.5, 1.0], 'start', { speed: 3.0 }), { act: 'turn', who: 'tess', to: 0, at: 'start', after: 1.8, dur: 0.25 }],
  shots: [S('ottie', 'wide', 'start', 'new place: a dark room, one small boy on a crate by the window', { newPlace: true, angle: 'high', lens: 50, cover: true, move: { kind: 'push', amount: 0.04 }, why: 'high and slow: the small boy alone in the dark room, we look down on him' }),
    S('ottie', 'medium', 'w:Ottie', 'Ottie, small and still in the dark', { crop: true, angle: 'high', lens: 60, cover: true, why: 'high: Tess looks down at her seated little brother' }),
    S(['tess', 'ottie'], 'full', 'w:window', 'Tess comes in, out of breath, the lantern lighting her face, Ottie on his crate', { angle: 'eye', lens: 30, foreground: ['lantern'] })] });
B(6, RM, { place: {}, ir: { loc: 'the dark room', purpose: 'push: she thinks he is scared', chars: 'Tess walks to him, worried' },
  do: [walk('tess', CTR, 'start', { speed: 2.3 }), { act: 'turn', who: 'tess', to: 0, at: 'start', after: 2.4, dur: 0.3 }, face('tess', 'worried'), em('gulp', 'ottie', 'w:scared'), body('ottie', 'look_up', 'start')],
  shots: [S('ottie', 'wide', 'start', 'he looks up as she crosses past him to the counter', { solo: false, allowOverlap: true, angle: 'high', lens: 50, cover: true, why: 'high and wide: the dark room around the small boy' }),
    S('ottie', 'face', 'w:scared', 'he swallows, eyes on the window', { crop: true, angle: 'high', lens: 50, cover: true, move: push, why: 'high slow push: what she believes about him, seen from her height' })] });
B(7, RM, { peak: true, place: {}, ir: { loc: 'the dark room', purpose: 'turn: she lights the lantern and sets it on the counter', chars: 'Tess sets the lantern down; warm light fills the room' },
  do: [{ act: 'reach', who: 'tess', side: 'R', target: TABLE, at: 'w:set', release: 0.7 }, prop('lantern', 'w:set', { world: TABLE, after: 0.45, dur: 0.4 }), { act: 'lamp', i: 'all', to: 1, at: 'w:lit', dur: 0.4 }, prop('lantern', 'w:lit', { lit: 1, dur: 0.4 }), flash('w:lit', { dur: 0.3, alpha: 0.45, color: '#ffd9a0' }), { act: 'fx', kind: 'sparkle', at: { prop: 'lantern' }, at_t: 'w:lit', dur: 1.0, count: 10, size: 0.1 }, { act: 'fx', kind: 'poof', at: [4.2, 1.3, -3.9], at_t: 'w:lit', dur: 1.2, count: 6, size: 0.15, color: 0xdddddd, up: 0.8 }, em('nod', 'tess', 'start'), em('point', 'tess', 'w:counter', { side: 'L', dur: 0.9 }), face('tess', 'smile', 'w:lit'), em('shock', 'ottie', 'w:lit')],
  shots: [S('tess', 'medium', 'start', 'she lifts the lantern toward the counter', { crop: true, lens: 85, cover: true, foreground: ['lantern'], solo: false }),
    S('tess', 'medium', 'w:counter', 'detail insert: the lantern set down on the counter', { crop: true, lens: 70, cover: true, foreground: ['lantern'], insert: true, solo: false }),
    S('ottie', 'face', 'w:lit', 'the room fills with warm light on his face', { crop: true, angle: 'high', lens: 50, cover: true, move: snap, why: 'high snap: the light comes on over his upturned face' })] });
B(8, RM, { peak: true, place: {}, ir: { loc: 'the warm room', purpose: 'payoff: he was scared for her, not of the dark', chars: 'Ottie speaks; Tess understands' },
  do: [face('ottie', 'sad', 'start'), em('shake_head', 'ottie', 'w:never', { dur: 0.8 }), em('think', 'tess', 'w:dark'), face('tess', 'shock', 'w:you'), vig('w:scared', { dur: 1.6, alpha: 0.5 }), { act: 'fx', kind: 'sparkle', at: { prop: 'lantern' }, at_t: 'start', dur: 0.9, count: 6, size: 0.08 }],
  shots: [S('ottie', 'medium', 'start', 'he shakes his head: not the dark', { crop: true, angle: 'high', lens: 50, cover: true, why: 'high: her view of him on the bench' }),
    S('tess', 'medium', 'w:dark', 'she waits for the rest, the lantern beside her', { crop: true, lens: 55, foreground: ['lantern'] }),
    S('tess', 'face', 'w:you', 'she freezes: he was scared for her', { crop: true, lens: 100, move: snap, why: 'snap: the reframe lands on her' }),
    S('ottie', 'face', 'w:home', 'he looks up at her', { crop: true, hold: true, angle: 'high', lens: 60, cover: true, move: push, why: 'high slow push: he looks up at her, the true line held' })] });
B(9, RM, { place: {}, ir: { loc: 'the warm room', purpose: 'answer: the lantern burns; their window glows', chars: 'Tess smiles at him across the warm room; hearts' },
  do: [face('tess', 'happy'), face('ottie', 'happy', 'w:glow'), em('nod', 'ottie', 'start'), hearts('ottie', 'w:glow'), em('laugh', 'ottie', 'w:glow', { dur: 1.0 }), em('proud', 'tess', 'w:last', { dur: 0.9 }), { act: 'fx', kind: 'poof', at: [4.2, 1.3, -3.9], at_t: 'start', dur: 1.2, count: 6, size: 0.15, color: 0xdddddd, up: 0.8 }],
  shots: [S('ottie', 'wide', 'start', 'Ottie by the lit window, the room warm now', { angle: 'high', lens: 50, cover: true, why: 'high and wide: the same room as the dark opening, now warm' }),
    S('tess', 'medium', 'w:last', 'she smiles by the lantern: last again, and that is fine', { crop: true, lens: 55, foreground: ['lantern'] }),
    S('ottie', 'medium', 'w:glow', 'Ottie laughs in the lantern light', { crop: true, angle: 'high', lens: 50, cover: true, why: 'high: from her height, his face in the lantern light' })] });
B(10, RM, { place: {}, ir: { loc: 'the warm room', purpose: 'button: the lantern is for the walk home', chars: 'Tess proud, Ottie happy', not_literal: ['walk'] },
  do: [em('nod', 'tess', 'w:lantern', { dur: 0.8 }), face('ottie', 'happy'), em('nod', 'ottie', 'w:dark'), { act: 'fade', at: 'end', after: -0.8, dur: 0.7 }, { act: 'fx', kind: 'sparkle', at: { prop: 'lantern' }, at_t: 'start', dur: 0.9, count: 6, size: 0.08 }],
  shots: [S('tess', 'wide', 'start', 'she smiles, the lit lantern glowing on the counter beside her', { lens: 50, cover: true, foreground: ['lantern'] }),
    S('ottie', 'medium', 'w:dark', 'Ottie nods: not for the dark', { crop: true, angle: 'high', lens: 50, cover: true, move: push, why: 'high push: the new rule, said quietly to the small boy' }),
    S('ottie', 'wide', 'w:walk', 'the lit window: everyone is home', { hold: true, angle: 'high', lens: 50, cover: true, why: 'high closing two-shot: the lit room holds them both' })] });

const scene = { music: { mood: 'mystery' }, worlds: { street: { set: 'town_dusk', mood: 'dusk_town', origin: [0, 0, 0] }, room: { set: 'bakery_in', mood: 'night', origin: [R, 0, 0] } }, beats };
fs.writeFileSync(D + 'scene.json', JSON.stringify(scene, null, 1));
const bible = { title: 'The Last Lantern', profile: 'mystery_night', voice: { name: 'en-US-AvaNeural', rate: '+8', pitch: '+0Hz' }, unit_note: 'all heights in metres',
  rule: 'Every window keeps a lantern lit until the whole family is home. The lamp keeper fills one lantern per house, only before dark.',
  keys: ['lantern', 'window', 'home', 'dark', 'ran', 'scared', 'lit', 'house'], captionColors: ['#ffd21f', '#ff8a5f', '#7fd0ff', '#b8ff8a'],
  cast: { tess: { height_m: 1.4, look: { outfit: '3xnp5p8svd' }, name: 'Tess (narrator)', role: 'big sister, carries the lantern home' },
    ottie: { height_m: 1.1, look: { outfit: 'qd84s3gh36' }, name: 'Ottie', role: 'her little brother, waits by the window' },
    keeper: { height_m: 1.8, look: { outfit: 'bk6hbfjth5' }, name: 'the lamp keeper', role: 'fills one lantern per house before dark' } },
  props: { lantern: { kind: 'lantern', size_m: 0.35, height_m: 0.35, start: HAND, lit: true }, crate: { kind: 'crate', seat: 0.45, height_m: 0.45, note: 'the bakery_in set crate Ottie sits on: drawn by the set, never placed as a prop' } },
  nouns: [{ noun: 'lantern', id: 'lantern' }, { noun: 'lamp keeper', id: 'keeper' }, { noun: 'house', id: 'home_c' }, { noun: 'Ottie', id: 'ottie' }],
  palette: { orange: 'late sun and lantern flame: warmth, someone is coming home', yellow: 'lantern glow: home is safe', blue: 'night: the wait in the dark', azure: 'night sky outside the window' },
  facts: [] };
fs.writeFileSync(D + 'bible.json', JSON.stringify(bible, null, 1));
const line = (id, job, text, pad = 0.5, o = {}) => ({ id, job, line: text, pad, ...o });
fs.writeFileSync(D + 'beats.json', JSON.stringify([
  line('hook', 'hook', 'In this town, every window keeps a lantern lit until the whole family is home.', 0.6),
  line('rule', 'rule', 'The lamp keeper fills one lantern for each family, and only before dark.', 0.5),
  line('want', 'want', 'Ours was the last one, and our house is at the far end of the street.', 0.4),
  line('crisis', 'crisis', 'The sun was going down.', 0.3),
  line('try1', 'try', 'So I ran, and I did not stop once.', 0.6),
  line('try2', 'try', 'When I got home, Ottie was sitting by the window in the dark.', 0.6),
  line('try3', 'try', 'I thought my little brother was scared.', 0.6),
  line('turn', 'turn', 'I set the lantern on the counter, and the room lit up.', 0.6),
  line('payoff', 'payoff', 'He said, I was never scared of the dark. I was scared you would not come home.', 1.2),
  line('answer', 'answer', 'That night, our window was the last one to glow.', 0.6),
  line('button', 'button', 'In this town, a lantern is not for the dark. It is for the walk home.', 1.0)], null, 1));
console.log('beats', beats.length);
