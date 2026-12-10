// The Yellow Roof. "In this town, every umbrella is returned before the rain starts."
import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { Story, extras, face, em, arm, body, stance, walk, turn, look, fx, sfx, flash, shake, vig, prop, S, shot } from '/projects/sandbox/roblx/engine/tools/dsl.mjs';
const dir = path.dirname(fileURLToPath(import.meta.url));

const N = extras('n', 3, { seed: 4, adults: true });
const RACK = (i, ox = 0) => [ox - 15.6 + 0.3 * i, 0.45, -9.2];            // where closed umbrellas stand in the rack, left of the bench (ox = world origin x)
const props = {};
['umbrella', 'r2', 'r3', 'r4', 'r5', 'r6'].forEach((id, i) => { props[id] = { kind: 'umbrella', size_m: 0.9, color: '#f2c230', start: { world: RACK(i) } }; });
['nell', 'tobi', 'dara', 'n1', 'n2', 'n3'].forEach(id => { props[id === 'nell' ? 'umbrella_open' : 'o_' + id] = { kind: 'umbrella_open', size_m: 0.9, color: '#f2c230' }; props['c_' + id] = { kind: 'cup', size_m: 0.12 }; });

const st = new Story(dir, {
  title: 'The Yellow Roof', profile: 'warm', props,
  voice: { name: 'en-US-AvaNeural', rate: '+8', pitch: '+0Hz' },
  cast: {
    nell: { name: 'Nell', role: 'new girl, narrator, wants to catch someone keeping an umbrella', height_m: 1.3, look: { body: 'girl', top: { kind: 'jacket', color: '#1f9d8a' }, pants: { kind: 'jeans', color: '#2b2f3c' }, hair: { style: 'pigtails', color: '#2a1a12' }, wear: ['glasses'] } },
    ames: { name: 'Mr. Ames', role: 'lends umbrellas, bad knee', height_m: 1.6, look: { body: 'old', top: { kind: 'sweater', color: '#8a5a3a' }, pants: { kind: 'plain', color: '#3b3b44' }, hair: { style: 'swept', color: '#cfcfcf' }, wear: [['fedora', '#4a3b30'], ['scarf', '#b5651d'], 'moustache'] } },
    tobi: { name: 'Tobi', role: 'small boy who returns his at a run', height_m: 1.1, look: { body: 'boy', top: { kind: 'hoodie', color: '#6a4fc9' }, pants: { kind: 'shorts', color: '#3c4a63' }, hair: { style: 'buzz', color: '#1b1b1b' } } },
    dara: { name: 'Mrs. Dara', role: 'baker', height_m: 1.7, look: { body: 'woman', top: { kind: 'chef', color: '#f4f4f4' }, pants: { kind: 'plain', color: '#4b3b3b' }, hair: { style: 'bun', color: '#5a3a1c' }, wear: ['chefhat'] } },
    ...N.cast,
  },
});
const A = st.world('a', 'street', 'day'), B = st.world('b', 'street', 'dusk'), C = st.world('c', 'street', 'golden');
const mv = (kind, amount = 0.06) => ({ move: { kind, amount } });
const AMES = [-12, -9.9], NELL = [-9.0, -5.6];
const ames = (o = {}) => ({ at: AMES, rotY: 0, ...o });
const ids6 = ['nell', 'tobi', 'dara', 'n1', 'n2', 'n3'];
const open = id => id === 'nell' ? 'umbrella_open' : 'o_' + id;
const rackB = () => ['r2', 'r3', 'r4', 'r5', 'r6'].map((id, i) => prop(id, RACK(i + 1, 500), 'start'));

// 0 hook: first frame = a girl walks off with a yellow umbrella while the lender watches and rubs his knee.
st.beat({ job: 'hook', line: 'In this town, a man lends umbrellas for free, and every one comes back before the rain starts.', world: A,
  place: { ames: ames(), nell: { at: [-14.6, -8.4], rotY: 0.4 } },
  ir: { loc: 'the bench by the umbrella rack', purpose: 'hook: a girl takes a yellow umbrella, the lender lets her', not_literal: ['starts', 'comes'] },
  do: [face('ames', 'smile'), face('nell', 'smug'), prop('umbrella', { char: 'nell', socket: 'handR' }, 'start'), walk('nell', NELL, 'start'), sfx('pop', 'start', 0.5), body('ames', 'lean_fwd', 'w:every'), body('ames', 'look_up', 'w:rain'), arm('ames', 'L', 'wave_up', 'start')],
  shots: [shot.master(['nell', 'ames'], 'the odd thing on a person: a girl takes a yellow umbrella and nobody stops her', 'start', mv('arc')), shot.medium('nell', 'she carries it off', 'w:umbrellas', { move: { kind: 'follow' } }), shot.closeup('ames', 'he only smiles; he rubs his knee', 'w:every'), shot.hero('ames', 'he glances at the sky: the rain is coming', 'w:rain', mv('push', 0.04))] });

// 1 rule
st.beat({ job: 'rule', line: 'You take a yellow one. Nobody signs. He just rubs his knee and looks up.', world: A,
  place: { ames: ames(), nell: { at: NELL, rotY: 0 } },
  ir: { loc: 'the bench', purpose: 'rule: free umbrella, no names; clue: the knee and the sky', not_literal: ['signs'] },
  do: [face('nell', 'confused'), arm('ames', 'R', 'hold_out', 'start'), arm('nell', 'L', 'shrug', 'w:Nobody'), body('ames', 'lean_fwd', 'w:rubs'), body('ames', 'look_up', 'w:looks'), face('ames', 'worried', 'w:looks')],
  shots: [shot.master(['ames'], 'the bench and the rack of yellow umbrellas', 'start', mv('push', 0.08)), shot.medium('nell', 'she holds hers; nobody signs', 'w:Nobody', mv('push', 0.04)), shot.medium('ames', 'he rubs his knee', 'w:rubs', mv('push')), shot.closeup('ames', 'he looks up at the sky: the clue', 'w:looks', { angle: 'low', ...mv('rise') })] });

// 2 want
st.beat({ job: 'want', line: 'I was new. I was suspicious. I wanted to catch one person keeping theirs.', world: A,
  place: { ames: ames(), nell: { at: NELL, rotY: 0 } },
  ir: { loc: 'the street', purpose: 'want and flaw', not_literal: ['catch', 'keeping'] },
  do: [face('nell', 'thinking', 'start'), em('think', 'nell', 'w:suspicious'), face('nell', 'sly', 'w:wanted'), arm('nell', 'L', 'on_chin', 'w:catch'), face('ames', 'smile')],
  shots: [shot.medium('nell', 'the new girl is suspicious of a free thing', 'start', mv('pull')), shot.punch('nell', 'she decides to catch someone', 'w:wanted')] });

// 3 crisis: dusk. The gap in the rack is hers.
st.beat({ job: 'crisis', line: 'Clouds rolled in at dusk. Mister Ames sat down to wait. One gap in his rack was mine.', world: B, newWorld: true, mood: 'dusk',
  place: { ames: ames(), nell: { at: NELL, rotY: 0 } },
  ir: { loc: 'the bench at dusk', purpose: 'crisis: the clouds come and her umbrella is the missing one', not_literal: ['rolled', 'wait'] },
  do: [...rackB(), prop('umbrella', { char: 'nell', socket: 'handR' }, 'start'), body('nell', 'look_up', 'start'), stance('ames', 'sit', 'w:sat'), face('ames', 'worried', 'w:sat'), face('nell', 'worried', 'w:gap'), em('gulp', 'nell', 'w:mine'), sfx('thunder', 'start', 0.5)],
  shots: [shot.master(['nell', 'ames'], 'the sky has turned and the street is dusk', 'start', mv('pull')), shot.small('ames', 'he sits down on his bench to wait', 'w:sat', mv('push')), shot.medium('nell', 'she holds the umbrella the rack is missing', 'w:gap', mv('arc')), shot.punch('nell', 'the gap is hers', 'w:mine')] });

// 4 try 1: Tobi runs his umbrella back
st.beat({ job: 'try', line: 'I followed a small boy. He ran his umbrella straight back to the rack.', world: B,
  place: { ames: ames(), nell: { at: NELL, rotY: 0 }, tobi: { at: [-3, -8.0], rotY: -1.57 } },
  ir: { loc: 'the sidewalk', purpose: 'try 1: the boy returns his at a run', not_literal: ['followed'] },
  do: [stance('ames', 'sit'), prop('r2', { char: 'tobi', socket: 'handR' }, 'start'), walk('tobi', [-14.2, -8.6], 'start', { run: true }), face('tobi', 'determined'), walk('nell', [-10.6, -6.0], 'w:followed', { speed: 1.6 }), face('nell', 'annoyed', 'w:straight'), prop('r2', RACK(1, 500), 'w:rack')],
  shots: [shot.track('tobi', 'the boy runs straight to the rack', 'start'), shot.medium('nell', 'she trails him', 'w:followed', { move: { kind: 'follow' } }), shot.reaction('nell', 'she is annoyed: no catch yet', 'w:straight', mv('push'))] });

// 5 try 2: Dara marches hers back
st.beat({ job: 'try', line: 'I watched the baker. She shut her oven early and marched hers back.', world: B,
  place: { ames: ames(), nell: { at: [-10.6, -6.0], rotY: 0 }, dara: { at: [-1, -9.2], rotY: -1.57 } },
  ir: { loc: 'the sidewalk in front of the bakery', purpose: 'try 2: the baker leaves her oven and marches her umbrella back', not_literal: ['shut', 'oven'] },
  do: [stance('ames', 'sit'), prop('r3', { char: 'dara', socket: 'handR' }, 'start'), look('nell', 'dara', 'start'), face('nell', 'thinking', 'w:watched'), em('shake_head', 'nell', 'w:early'), face('dara', 'determined', 'start'), walk('dara', [-6.2, -8.6], 'w:baker', { speed: 2.0 }), arm('dara', 'L', 'fist_up', 'w:baker')],
  shots: [shot.medium('nell', 'Nell watches the baker leave her shop', 'start', mv('push')), shot.medium('dara', 'the baker marches with her umbrella', 'w:baker', { profile: true, move: { kind: 'follow' } }), shot.reaction('nell', 'Nell watches, no catch', 'w:oven', mv('push'))] });

// 6 try 3: Nell hides hers; every neighbour carries one the same way
st.beat({ job: 'try', line: 'I hid mine in my jacket. Every neighbor walked past me, carrying one.', world: B,
  place: { ames: ames(), nell: { at: [-10.6, -6.0], rotY: 0 }, ...Object.fromEntries(N.ids.map((id, i) => [id, { at: [-3 - i * 1.3, -8.2 - (i % 2) * 0.8], rotY: -1.57 }])) },
  ir: { loc: 'the sidewalk', purpose: 'try 3: nobody keeps one; the whole street walks one way', not_literal: ['hid'] },
  do: [stance('ames', 'sit'), prop('umbrella', { char: 'nell', socket: 'handR' }, 'start'), body('nell', 'look_down', 'w:hid'), arm('nell', 'both', 'behind_back', 'w:hid'), face('nell', 'embarrassed', 'w:hid'), face('nell', 'confused', 'w:neighbor'), em('shock', 'nell', 'w:neighbor'), em('facepalm', 'nell', 'w:carrying'),
    ...N.ids.flatMap((id, i) => [prop('r' + (4 + i), { char: id, socket: 'handR' }, 'start'), walk(id, [-12.8 - i * 1.2, -8.2 - (i % 2) * 0.8], 'start', { speed: 2.4 })])],
  shots: [shot.medium('nell', 'she hides her umbrella in her jacket', 'start', mv('push')), shot.master([...N.ids], 'the neighbours stream past', 'w:neighbor', { crowd: true, profile: true, foreground: N.ids, ...mv('slide') }), shot.punch('nell', 'she has caught nobody', 'w:carrying')] });

// 7 turn: golden, all around Ames, open umbrellas held over his bench
const ring = { ames: { at: AMES, rotY: 0 }, nell: { at: [-10.7, -9.5], rotY: 0 }, tobi: { at: [-13.3, -7.7], rotY: 0 }, dara: { at: [-14.8, -8.6], rotY: 0 },
  n1: { at: [-9.3, -8.6], rotY: 0 }, n2: { at: [-16.0, -7.7], rotY: 0 }, n3: { at: [-8.0, -7.7], rotY: 0 } };
st.beat({ job: 'turn', line: 'His knee hurts in the rain. So the town returns every umbrella open, and holds it over his bench.', world: C, newWorld: true, mood: 'golden', peak: true, lead: 0.8,
  place: { ...ring, tobi: { at: [-10.2, -6.4], rotY: 0 } }, ir: { loc: 'the bench', purpose: 'turn: the town holds its umbrellas open over Mister Ames', not_literal: ['returns', 'hurts'] },
  do: [walk('tobi', [-13.3, -7.7], 'start', { speed: 2.0 }), stance('ames', 'sit'), face('ames', 'surprise'), face('ames', 'smile', 'w:town'), body('ames', 'tilt', 'w:His', 0.8), arm('ames', 'R', 'hand_on_chest', 'w:knee'), arm('ames', 'L', 'hold_out', 'w:holds'), ...ids6.flatMap(id => [prop(open(id), { char: id, socket: 'handR' }, 'w:town'), arm(id, 'R', 'up', 'w:town'), face(id, 'proud', 'w:holds')]), body('nell', 'proud', 'w:holds'), flash('w:open', { dur: 0.3, alpha: 0.4 }), shake('w:open', { dur: 0.3, amp: 0.2 }), vig('w:holds', { dur: 1, alpha: 0.3 }), sfx('hit', 'w:open', 0.5)],
  shots: [shot.master(['tobi', 'ames'], 'the town gathers at his bench in the golden light', 'start', { crowd: true, foreground: ['dara', 'n1', 'n2', 'n3'], ...mv('push') }), shot.punch('ames', 'his knee, held in the rain', 'w:knee'), shot.master(['nell', 'ames'], 'her umbrella opens above the bench', 'w:town', { crowd: true, foreground: ['dara', 'n1', 'n2', 'n3'], ...mv('push', 0.04) }), shot.master(['nell', 'ames', 'tobi'], 'the whole town is the roof', 'w:holds', { crowd: true, foreground: ['dara', 'n1', 'n2', 'n3'], ...mv('pull') })] });

// 8 payoff
st.beat({ job: 'payoff', line: 'Rain drummed on a yellow roof. The whole town stood dry around him, sharing soup.', world: C, peak: true,
  place: ring, ir: { loc: 'the bench', purpose: 'payoff: the roof and the supper', not_literal: ['drummed', 'sharing'] },
  do: [stance('ames', 'sit'), sfx('drip', 'start', 0.6), flash('start', { dur: 0.3, alpha: 0.25 }), body('nell', 'proud', 'start'), body('nell', 'tilt', 'w:whole'), arm('nell', 'L', 'hand_on_hip', 'w:town'), fx('sparkle', 'w:soup'), ...ids6.map(id => prop('c_' + id, { char: id, socket: 'handL' }, 'w:soup')), face('ames', 'smile'), em('nod', 'ames', 'w:dry'), face('nell', 'smile', 'w:dry'), arm('nell', 'L', 'hold_out', 'w:soup'), arm('tobi', 'L', 'hold_out', 'w:soup'), face('tobi', 'grin', 'w:soup')],
  shots: [shot.master(['nell', 'ames', 'tobi'], 'the yellow roof over the whole town', 'start', { crowd: true, foreground: ['dara', 'n1', 'n2', 'n3'], ...mv('rise') }), shot.closeup('ames', 'Mister Ames, dry, with soup', 'w:dry'), shot.medium('tobi', 'cups of soup under the roof', 'w:soup', mv('slide'))] });

// 9 button
st.beat({ job: 'button', line: 'Now I carry the first of the umbrellas back before the rain starts. The seat beside him is mine.', world: C, pad: 1.0,
  place: ring, ir: { loc: 'the bench', purpose: 'button: Nell has her own seat beside him', not_literal: ['carry', 'back', 'starts'] },
  do: [stance('ames', 'sit'), face('nell', 'love'), em('nod', 'nell', 'w:seat'), arm('nell', 'L', 'hand_on_chest', 'w:mine')],
  shots: [shot.medium(['nell', 'ames'], 'she stands beside his bench', 'start', { hold: true, ...mv('push') }), shot.closeup('nell', 'the seat is hers', 'w:seat', mv('push', 0.05)), shot.medium(['nell', 'ames'], 'final held frame: the roof, the bench, the girl', 'w:mine', { hold: true, ...mv('push', 0.04) })] });

st.write(); console.log('wrote', dir);
