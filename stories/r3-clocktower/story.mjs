// Five Minutes Fast. Read storycard.md first. Run:  node story.mjs   (writes bible/beats/scene next to it)
import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { Story, extras, crowdAt, face, em, arm, body, walk, turn, look, sfx, flash, shake, vig, S, shot } from '../../engine/tools/dsl.mjs';
const dir = path.dirname(fileURLToPath(import.meta.url));
const K = extras('kid', 6, { seed: 7 });
// keep extras off the hero's pink and Mrs. Hale's mustard: only cool, quiet tops
const COOL = ['#4f8fd9', '#3fb6b0', '#8a8f99', '#9a6bc9', '#5fae6a', '#6c7fb5'];
K.ids.forEach((k, i) => { K.cast[k].look.top.color = COOL[i % COOL.length]; });

// a shallow row facing the camera (an arc ring makes the front kids block the back ones)
const row = (cx, cz, w = 2.4, sg = 0.3) => Object.fromEntries(K.ids.map((k, i) => [k, { at: [+(cx - w + (2 * w * i) / (K.ids.length - 1)).toFixed(2), +(cz + (K.ids.length - 1 - i) * sg).toFixed(2)], rotY: 0 }]));
const st = new Story(dir, {
  title: 'Five Minutes Fast', profile: 'warm',
  voice: { name: 'en-US-AvaNeural', rate: '+8', pitch: '+0Hz' },
  cast: {
    pia: { name: 'Pia', role: 'new girl, never wrong about the time, wants the clock fixed', height_m: 1.3, look: { body: 'girl', top: { kind: 'hoodie', color: '#d6336c' }, pants: { kind: 'jeans', color: '#2b2f3c' }, hair: { style: 'ponytail', color: '#2a1a12' }, wear: ['glasses', 'backpack'] } },
    ortiz: { name: 'Mr. Ortiz', role: 'caretaker who keeps the key and the secret', height_m: 1.75, look: { body: 'man', top: { kind: 'sweater', color: '#6b5b3e' }, pants: { kind: 'plain', color: '#3a3a3a' }, hair: { style: 'buzz', color: '#6b6b6b' }, wear: [['cap', '#2f4a5a'], 'badge'] } },
    hale: { name: 'Mrs. Hale', role: 'oldest teacher, walks slowly, has never been late, does not know why', height_m: 1.55, look: { body: 'old', top: { kind: 'sweater', color: '#e0a526' }, pants: { kind: 'skirt', color: '#5b3b5b' }, hair: { style: 'bun', color: '#e8e8e8' }, wear: ['glasses', 'bag'] } },
    ...K.cast,
  },
});
const yard = st.world('yard', 'schoolyard', 'day');
const yb = st.world('yard_b', 'schoolyard', 'day');
const tw = st.world('tower', 'schoolyard', 'day');
const yc = st.world('yard_c', 'schoolyard', 'day');
const gold = st.world('yard2', 'schoolyard', 'golden');

// 0 hook: the odd clock on a person in frame 1, a pop at 0.0 s
st.beat({ job: 'hook', line: 'In this town, the clock tower is always five minutes fast, and nobody is allowed to fix it.', world: yard, pad: 0.5,
  place: { pia: { at: [-27, -4], face: 'toward:pia' }, ortiz: { at: [-20, -6], rotY: 0.3 } },
  ir: { loc: 'school yard under the clock tower', purpose: 'hook: the odd clock, Pia checking her own watch against it', not_literal: ['fast'] },
  do: [sfx('pop', 'start', 0.7), face('pia', 'confused'), arm('pia', 'L', 'hold_out', 'start'), look('pia', 'clocktower', 'w:clock'), em('think', 'pia', 'w:five'), face('pia', 'determined', 'w:nobody'), arm('pia', 'both', 'fist_up', 'w:allowed'), body('pia', 'lean_fwd', 'w:fix')],
  shots: [S(['pia'], 'full', 'start', 'the strange thing on a person in frame 1: Pia checks her watch under the tower', { newPlace: true, angle: 'low' }),
    shot.insert('clocktower', 'proof: the tower itself', 'w:clock', { move: { kind: 'push', amount: 0.05 } }),
    shot.closeup('pia', 'she is sure the tower is wrong', 'w:five'),
    shot.medium('pia', 'the rule she hates: nobody may fix it', 'w:and', { move: { kind: 'push', amount: 0.05 } }),
    shot.punch('pia', 'allowed? she cannot believe it', 'w:allowed')] });

// 1 rule: Ortiz keeps the key, everyone sets watches to the tower (crowd of kids)
st.beat({ job: 'rule', line: 'Mr. Ortiz keeps the key. Every morning he sets his watch to match the tower, and so does everyone else.', world: yard,
  place: { ...row(-12, 1), pia: { at: [-27, -4], face: 'toward:ortiz' }, ortiz: { at: [-20, -6], face: 'toward:pia' } },
  ir: { loc: 'by the tower', purpose: 'rule: the caretaker and everyone follow the tower', not_literal: ['match'] },
  do: [face('ortiz', 'smile', 'start'), arm('ortiz', 'R', 'hand_on_chest', 'start'), em('nod', 'ortiz', 'w:keeps'), arm('ortiz', 'L', 'hold_out', 'w:sets'), look('ortiz', 'clocktower', 'w:tower'), arm('ortiz', 'R', 'down', 'w:so'), face('pia', 'confused', 'start'), look('pia', 'ortiz', 'start'), body('pia', 'tilt', 'w:Every'), em('recoil', 'pia', 'w:else')]
    .concat(K.ids.map(k => arm(k, 'L', 'hold_out', 'w:so'))).concat(K.ids.map(k => em('nod', k, 'w:everyone'))),
  shots: [shot.medium('ortiz', 'Mr. Ortiz, the keeper of the key', 'start'),
    shot.closeup('ortiz', 'the key on his lanyard, the face that keeps a secret', 'w:keeps'),
    shot.medium('ortiz', 'he sets his watch', 'w:sets'),
    shot.insert('clocktower', 'what he sets it to', 'w:tower', { move: { kind: 'push', amount: 0.05 } }),
    S(['kid2', 'kid3', 'kid4'], 'wide', 'w:so', 'the whole school sets its watch to the tower', { crowd: true, foreground: K.ids }),
    shot.reaction('pia', 'Pia sees everyone obey', 'w:else', { move: { kind: 'snap', amount: 0.2, dur: 0.3 } })] });

// 2 want: Pia, never wrong, wants it fixed
st.beat({ job: 'want', line: 'Pia, the new girl, is never wrong about the time. She wants it fixed, and she cannot let a mistake go.', world: yard,
  place: {},
  ir: { loc: 'school yard', purpose: 'want and flaw: Pia must be right', not_literal: ['wrong', 'mistake', 'go'] },
  do: [face('pia', 'proud', 'start'), body('pia', 'proud', 'start'), arm('pia', 'R', 'hand_on_hip', 'w:never'), em('nod', 'pia', 'w:time'), face('pia', 'determined', 'w:wants'), arm('pia', 'R', 'fist_up', 'w:fixed'), body('pia', 'lean_fwd', 'w:cannot'), face('pia', 'annoyed', 'w:mistake'), arm('pia', 'L', 'hand_on_head', 'w:mistake')],
  shots: [S(['pia'], 'full', 'start', 'Pia, new and sure of herself', { angle: 'low' }),
    shot.closeup('pia', 'never wrong: pride', 'w:never'),
    shot.medium('pia', 'she wants it fixed', 'w:She', { move: { kind: 'push', amount: 0.05 } }),
    shot.closeup('pia', 'her want shows on her face', 'w:fixed'),
    shot.medium('pia', 'she grips the mistake', 'w:cannot', { move: { kind: 'push', amount: 0.05 } }),
    shot.punch('pia', 'a mistake she cannot let go', 'w:mistake')] });

// 3 crisis: on time, bell already rung (new world: the gate side, morning)
st.beat({ job: 'crisis', line: 'Every morning she arrives exactly on time, and every morning the bell has already rung.', world: yb, pad: 0.8,
  place: { pia: { at: [-5, 4], rotY: 1.2 }, ortiz: { at: [-11, 0], face: 'toward:pia' } },
  ir: { loc: 'school yard, morning', purpose: 'crisis: being right costs her', not_literal: ['rung', 'bell'] },
  do: [walk('pia', [-14, 3], 'start', { speed: 1.7 }), face('pia', 'proud', 'w:exactly'), face('pia', 'worried', 'w:bell'), sfx('stinger', 'w:bell', 0.5), arm('pia', 'R', 'hand_on_head', 'w:already'), em('shock', 'pia', 'w:rung')],
  shots: [S(['pia'], 'wide', 'start', 'morning at the school: Pia comes in', { profile: true, newPlace: true }),
    S(['pia'], 'full', 'w:arrives', 'she arrives exactly on time', { profile: true, move: { kind: 'follow' } }),
    shot.reaction('pia', 'proud: she is on time', 'w:time'),
    shot.insert('school', 'the school already inside', 'w:every#2'),
    shot.reaction('pia', 'the bell has already rung', 'w:bell', { move: { kind: 'snap', amount: 0.2, dur: 0.3 } }),
    shot.medium('pia', 'she is late for being right', 'w:rung')] });

// 4 try 1: asks for the key. Clue 1: he looks at the gate
st.beat({ job: 'try', line: 'First, she asked Mr. Ortiz for the key. He smiled, and looked at the gate.', world: yb,
  place: {},
  ir: { loc: 'by the yard', purpose: 'try 1: Pia asks, the keeper looks at the gate (clue 1)', not_literal: ['asked'] },
  do: [face('pia', 'determined', 'start'), body('pia', 'lean_fwd', 'start'), arm('pia', 'R', 'hold_out', 'w:key'), em('nod', 'ortiz', 'w:key'), face('ortiz', 'smile', 'w:smiled'), em('shake_head', 'ortiz', 'w:He'), look('ortiz', [18, 4], 'w:looked'), body('ortiz', 'look_back', 'w:gate'), em('shake_head', 'pia', 'w:gate')],
  shots: [shot.ots('pia', 'ortiz', 'Pia asks for the key', 'start'),
    shot.closeup('pia', 'she holds out her hand', 'w:key'),
    shot.closeup('ortiz', 'he smiles: clue 1', 'w:smiled'),
    shot.medium('ortiz', 'he looks at the gate and not at her', 'w:looked'),
    shot.reaction('pia', 'she does not understand', 'w:gate')] });

// 5 try 2: marches to the tower, he is there first and shakes his head
st.beat({ job: 'try', line: 'Next, she marched to the tower with a screwdriver. Mr. Ortiz was already there, and he shook his head.', world: tw,
  place: { pia: { at: [-16, 0], face: 'toward:ortiz' }, ortiz: { at: [-27, -6], face: 'toward:pia' } },
  ir: { loc: 'tower foot', purpose: 'try 2: she goes herself, he is there first', not_literal: ['screwdriver'] },
  do: [face('pia', 'determined', 'start'), walk('pia', [-22, -3], 'start', { speed: 1.9 }), arm('pia', 'both', 'fist_up', 'w:marched'), face('ortiz', 'neutral', 'start'), em('nod', 'ortiz', 'w:screwdriver'), body('ortiz', 'lean_back', 'w:already'), em('shake_head', 'ortiz', 'w:shook'), face('pia', 'annoyed', 'w:shook'), em('recoil', 'pia', 'w:head')],
  shots: [S(['clocktower', 'pia'], 'wide', 'start', 'the tower and the girl with a plan', { newPlace: true }),
    S(['pia'], 'full', 'w:marched', 'she marches to the tower', { profile: true, move: { kind: 'follow' } }),
    shot.closeup('ortiz', 'already there', 'w:screwdriver'),
    S(['clocktower', 'ortiz'], 'wide', 'w:already', 'he is already at the tower foot', { angle: 'low', move: false }),
    shot.medium('ortiz', 'he shakes his head', 'w:shook'),
    ] });

// 6 try 3: tells the whole school; nobody argues; all look at the gate (clue 2)
st.beat({ job: 'try', line: 'Last, she told the whole school the clock was wrong. Nobody argued. They only kept looking at the gate.', world: yc,
  place: { ...row(-12, 1), pia: { at: [-19, 0], face: 'toward:kid1' } },
  ir: { loc: 'school yard', purpose: 'try 3: the school will not side with her, they watch the gate (clue 2)', not_literal: ['wrong', 'argued'] },
  do: [em('point', 'pia', 'w:told'), face('pia', 'angry', 'w:whole'), arm('pia', 'L', 'fist_up', 'w:clock'), face('pia', 'confused', 'w:Nobody'), arm('pia', 'both', 'down', 'w:Nobody'), em('shake_head', 'pia', 'w:argued')]
    .concat(K.ids.map(k => look(k, [18, 4], 'w:only'))).concat(K.ids.map(k => em('nod', k, 'w:Nobody'))).concat(K.ids.map(k => em('gulp', k, 'w:looking'))),
  shots: [S(['pia', 'kid1', 'kid2', 'kid3'], 'wide', 'start', 'Pia tells the school', { crowd: true, foreground: K.ids, newPlace: true }),
    shot.medium('pia', 'she points at the clock', 'w:told'),
    shot.closeup('pia', 'she says it is wrong', 'w:clock'),
    shot.reaction('pia', 'nobody argues, so she is alone', 'w:Nobody'),
    shot.closeup('kid2', 'they only look at the gate: clue 2', 'w:only'),
    S(['kid2', 'kid3', 'kid5'], 'wide', 'w:looking', 'the whole school looks the same way', { crowd: true, foreground: K.ids })] });

// 7 turn (peak): Mrs. Hale comes through the gate. Light turns golden.
st.beat({ job: 'turn', line: 'Then old Mrs. Hale came through the gate, leaning on a cane. The tower is not wrong. It is fast for her.', world: gold, pad: 0.9, peak: true, newWorld: true, mood: 'golden',
  place: { ...row(26, -2, 2.4, 0.15), pia: { at: [22.5, 4], face: 'toward:hale' }, hale: { at: [33, -2.5], face: 'toward:pia' } },
  ir: { loc: 'school yard at the gate side', purpose: 'turn: the tower is fast for her', not_literal: ['leaning', 'wrong', 'fast'] },
  do: [walk('hale', [29, -1.5], 'start', { speed: 0.7 }), face('hale', 'happy', 'start'), face('pia', 'confused', 'start'), face('pia', 'shock', 'w:not'), em('shock', 'pia', 'w:not'), flash('w:tower', { dur: 0.3, alpha: 0.4 }), sfx('stinger', 'w:tower', 0.5), face('pia', 'surprise', 'w:fast'), em('nod', 'pia', 'w:her')],
  shots: [S(['hale'], 'wide', 'start', 'Mrs. Hale comes through the gate: the slowest walker in town', { newPlace: true }),
    S(['hale'], 'full', 'w:through', 'her slow walk', { profile: true, move: { kind: 'follow' } }),
    shot.closeup('hale', 'a kind old face leaning on a cane', 'w:cane'),
    shot.insert('clocktower', 'the tower, now golden', 'w:The#2', { move: { kind: 'push', amount: 0.05 } }),
    shot.punch('pia', 'Pia understands: not wrong', 'w:not'),
    shot.reaction('pia', 'it is fast for her', 'w:fast', { hold: false })] });

// 8 payoff (peak): she reaches the steps, the school cheers
st.beat({ job: 'payoff', line: 'She reached the steps as the bell rang, and the whole school cheered. She was on time.', world: gold, pad: 0.6, peak: true,
  place: {},
  ir: { loc: 'school steps', purpose: 'payoff: the crowd cheers her in, seen from the other side', not_literal: ['rang', 'bell', 'steps'] },
  do: [walk('hale', [26.5, 0.8], 'start', { speed: 0.9 }), face('hale', 'proud', 'w:cheered'), arm('hale', 'R', 'wave_up', 'w:cheered')].concat(K.ids.map(k => em('cheer', k, 'w:whole'))).concat([face('pia', 'happy', 'w:cheered'), em('cheer', 'pia', 'w:cheered'), shake('w:cheered', { dur: 0.4, amp: 0.4 }), sfx('stinger', 'w:rang', 0.6)]),
  shots: [S(['hale', 'kid2', 'kid5'], 'wide', 'start', 'the school waits for her', { crowd: true, foreground: K.ids }),
    shot.insert('school', 'the school, the bell', 'w:bell'),
    S(['kid3', 'kid4', 'kid5'], 'wide', 'w:whole', 'the whole school cheers, seen from the other side', { crowd: true, foreground: K.ids, move: { kind: 'snap', amount: 0.2, dur: 0.3 } }),
    shot.reveal('hale', 'she is on time', 'w:She#2', { foreground: K.ids })] });

// 9 button: she thinks the tower is fast; Pia joins
st.beat({ job: 'button', line: 'Mrs. Hale still says the tower is fast. Pia sets her watch five minutes ahead and says nothing.', world: gold, pad: 0.8,
  place: {},
  ir: { loc: 'school yard', purpose: 'button: she never knows; Pia keeps the secret', not_literal: ['fast', 'ahead'] },
  do: [face('hale', 'smug', 'start'), arm('hale', 'R', 'hand_on_hip', 'w:still'), em('shake_head', 'hale', 'w:tower'), face('pia', 'smile', 'w:Pia'), arm('pia', 'L', 'hold_out', 'w:sets'), em('nod', 'pia', 'w:five'), arm('pia', 'R', 'hand_on_chest', 'w:says')],
  shots: [shot.medium('hale', 'she still thinks the tower is wrong', 'start'),
    shot.closeup('hale', 'smug: she is sure of herself', 'w:says'),
    shot.medium('pia', 'Pia sets her watch ahead', 'w:Pia'),
    shot.closeup('pia', 'five minutes ahead, in on the secret', 'w:five'),
    shot.insert('clocktower', 'the tower, five minutes fast, and fine', 'w:nothing', { hold: true })] });

st.write(); console.log('wrote', dir);
