// The Quiet Bell. Story card: storycard.md. Run: node story.mjs   then: node engine/tools/build_story.mjs stories/r3-bell
import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { Story, face, em, arm, body, stance, walk, turn, look, sfx, fx, flash, shake, vig, prop, S, shot, extras, crowdAt } from '../../engine/tools/dsl.mjs';
const dir = path.dirname(fileURLToPath(import.meta.url));

const K = extras('kid', 7, { seed: 15 });

const st = new Story(dir, {
  title: 'The Quiet Bell', profile: 'warm',
  voice: { name: 'en-US-AvaNeural', rate: '+8', pitch: '+0Hz' },
  cast: {
    pia: { name: 'Pia', role: 'new girl who loves bells and cannot wait', height_m: 1.3, look: { body: 'girl', top: { kind: 'hoodie', color: '#e8452c' }, pants: { kind: 'jeans', color: '#2b2f3c' }, hair: { style: 'pigtails', color: '#1a1a1a' }, wear: ['backpack'] } },
    theo: { name: 'Theo', role: 'her friend, who knows the secret and keeps it', height_m: 1.25, look: { body: 'boy', top: { kind: 'sweater', color: '#8fb8e8' }, pants: { kind: 'plain', color: '#5a4a3a' }, hair: { style: 'messy', color: '#6b4423' }, wear: [['bucket', '#f2c230']] } },
    reyes: { name: 'Ms. Reyes', role: 'teacher who keeps Fridays quiet', height_m: 1.7, look: { body: 'woman', top: { kind: 'sweater', color: '#2f3b52' }, pants: { kind: 'plain', color: '#1c1c24' }, hair: { style: 'bun', color: '#3a2a22' }, wear: ['glasses'] } },
    dunn: { name: 'Mr. Dunn', role: 'baker, up at three every morning', height_m: 1.8, look: { body: 'man', top: { kind: 'chef', color: '#f4f0e8' }, pants: { kind: 'plain', color: '#3a3a3a' }, hair: { style: 'none', color: '#222222' }, wear: ['chefhat', 'moustache'] } },
    ...K.cast,
  },
  props: { bell: { kind: 'bell', start: { char: 'pia', socket: 'handR' } } },
});
const yard = st.world('yard', 'schoolyard', 'day');
const shop = st.world('shop', 'bakery_in', 'interior_day');
const street = st.world('street', 'street', 'day');

const toCam = [8, 30];
const crowdYard = crowdAt(K.ids, [9, 1.6], { r: 2.2, toward: toCam });
const [K1, K2, K3] = K.ids;
const M = (who, why, at, o = {}) => shot.medium(who, why, at, { move: { kind: 'push', amount: 0.04 }, ...o });

// 0 hook: first frame = the whole school waiting, Pia with her bell up, and nothing rings
st.beat({ job: 'hook', line: 'In this town, the school bell never rings on Fridays.', world: yard,
  place: { pia: { at: [8.6, 5.4], rotY: 0 }, theo: { at: [6.8, 4.6], rotY: 0 }, ...crowdYard },
  ir: { loc: 'school yard on a Friday', purpose: 'hook: everyone waits for a bell that stays silent', chars: ['pia'] },
  do: [face('pia', 'confused', 'start'), arm('pia', 'R', 'wave_up', 'start'), em('shake_head', 'pia', 'w:never'), arm('pia', 'R', 'down', 'w:Fridays'), face('theo', 'bored', 'start'), em('nod', 'theo', 'w:rings'), sfx('whoosh', 'start', 0.7)],
  shots: [S(['pia', 'theo'], 'full', 'start', 'the odd thing first: Pia holds her bell up and the whole yard waits behind her', { foreground: K.ids, newPlace: true }),
    shot.closeup('pia', 'Pia shakes the bell and nothing happens: the face asks why', 'w:school'),
    M('pia', 'she lowers the silent bell as the line says never', 'w:never'),
    shot.punch('theo', 'Theo, the only one who is not surprised: a clue played as colour', 'w:rings')] });

// 1 rule: the clue (tiptoe) hides in plain sight
st.beat({ job: 'rule', line: 'Every Friday, the kids line up in the yard. They tiptoe inside, as if the bell had rung.', world: yard,
  ir: { loc: 'school yard', purpose: 'rule: they tiptoe in, silently, as if the bell had rung', chars: ['pia', 'theo'], not_literal: ['line', 'rung'] },
  do: [
    ...K.ids.flatMap((id, i) => [turn(id, Math.PI, 'start'), walk(id, [crowdYard[id].at[0], crowdYard[id].at[1] - 2.2], 'w:line', { speed: 0.7 }), face(id, 'worried', 'w:tiptoe')]),
    turn('theo', Math.PI, 'start'), walk('theo', [6.8, 2.4], 'w:line', { speed: 0.7 }), face('theo', 'worried', 'w:tiptoe'),
    face('pia', 'confused', 'start'), arm('pia', 'L', 'hand_on_head', 'w:tiptoe'), em('shake_head', 'pia', 'w:bell'),
  ],
  shots: [S([K1, K2, K3], 'wide', 'start', 'the whole school lines up to go in, nobody speaking', { crowd: true, back: true, foreground: K.ids }),
    shot.profile('theo', 'Theo tiptoes: the first clue, played as colour', 'w:They', { }),
    S([K1, K2, K3], 'wide', 'w:inside', 'they pour inside on tiptoe', { crowd: true, back: true, foreground: K.ids }),
    shot.closeup('pia', 'Pia watches them go: she does not get it', 'w:bell')] });

// 2 want
st.beat({ job: 'want', line: "I'm Pia, the new girl. I love bells, and I am terrible at waiting.", world: yard,
  ir: { loc: 'school yard', purpose: 'want and flaw: Pia loves bells and cannot wait', chars: ['pia'], not_literal: ['waiting'] },
  do: [face('pia', 'smile', 'start'), arm('pia', 'L', 'hand_on_chest', 'w:Pia'), face('pia', 'love', 'w:love'), em('hop', 'pia', 'w:terrible'), face('pia', 'embarrassed', 'w:terrible')],
  shots: [M('pia', 'we meet the narrator and her bell', 'start'),
    shot.closeup('pia', 'love for bells on her face', 'w:love'),
    shot.punch('pia', 'she bounces: she is terrible at waiting', 'w:terrible')] });

// 3 crisis (street): the bakery has no line: second clue
st.beat({ job: 'crisis', line: 'By my third Friday, I was itching to ring something. Even the bakery across the street had no line.', world: street,
  place: { pia: { at: [-3.2, -5.0], rotY: 0 } },
  ir: { loc: 'the street across from school', purpose: 'crisis: Pia itches to ring something; the bakery stays shut: second clue', chars: ['pia'], not_literal: ['itching'] },
  do: [face('pia', 'worried', 'start'), arm('pia', 'L', 'scratch_head', 'w:itching'), look('pia', 'bakery', 'w:bakery'), face('pia', 'confused', 'w:line'), walk('pia', [-2.4, -5.0], 'start', { speed: 0.5 }), arm('pia', 'R', 'shrug', 'w:Even'), em('shake_head', 'pia', 'w:had')],
  shots: [S(['pia', 'bakery'], 'wide', 'start', 'the street: Pia and the bakery across it', { newPlace: true, back: true }),
    shot.punch('pia', 'itching to ring, worried', 'w:itching'),
    M('pia', 'she looks across at the bakery', 'w:Even'),
    S(['pia', 'bakery'], 'wide', 'w:line', 'proof: over Pia\'s shoulder, the bakery with nobody in line', { back: true })] });

// 4 try 1
st.beat({ job: 'try', line: 'Back in the yard, I asked Ms. Reyes. She said, not on Fridays, and handed me a pencil.', world: yard,
  place: { pia: { at: [8.6, 5.4], rotY: -0.45 }, reyes: { at: [6.9, 5.4], rotY: 0.45 } },
  ir: { loc: 'school yard', purpose: 'try 1: the teacher says not on Fridays', chars: ['pia', 'reyes'], not_literal: ['asked'] },
  do: [face('pia', 'worried', 'start'), arm('pia', 'L', 'hold_out', 'start'), em('nod', 'pia', 'w:Back'), em('hop', 'pia', 'w:Reyes'), face('reyes', 'neutral', 'start'), arm('reyes', 'R', 'stop', 'w:not'), em('shake_head', 'reyes', 'w:Fridays'), arm('reyes', 'L', 'hold_out', 'w:handed'), face('pia', 'sad', 'w:pencil'), arm('pia', 'both', 'shrug', 'w:pencil')],
  shots: [S(['pia', 'reyes'], 'wide', 'start', 'back in the yard: Pia and Ms. Reyes', { newPlace: true }),
    shot.ots('pia', 'reyes', 'Pia asks the teacher', 'w:asked'),
    M('reyes', 'Ms. Reyes, calm and dark, says no', 'w:said'),
    shot.reaction('pia', 'she gets a pencil instead of a bell: fail 1', 'w:pencil')] });

// 5 try 2
st.beat({ job: 'try', line: 'Second, I begged Theo to ring his bike bell. He shook his head. He would not say why.', world: yard,
  place: { pia: { at: [8.6, 5.4], rotY: -0.45 }, theo: { at: [6.8, 2.4], rotY: 0.45 } },
  ir: { loc: 'school yard', purpose: 'try 2: Theo refuses and will not say why', chars: ['pia', 'theo'], not_literal: ['begged'] },
  do: [face('pia', 'worried', 'start'), arm('pia', 'L', 'hold_out', 'w:begged'), face('theo', 'worried', 'start'), em('shake_head', 'theo', 'w:shook'), face('pia', 'confused', 'w:why'), em('hop', 'pia', 'w:ring'), arm('pia', 'both', 'shrug', 'w:why')],
  shots: [S(['pia', 'theo'], 'full', 'start', 'Pia begs Theo', { move: { kind: 'push', amount: 0.04 } }),
    shot.punch('pia', 'she begs him to ring', 'w:ring'),
    M('theo', 'Theo shakes his head: the second clue, unexplained', 'w:shook'),
    shot.reaction('pia', 'fail 2: she is baffled', 'w:why')] });

// 6 try 3
st.beat({ job: 'try', line: 'Third, I hid behind the bench and rang my own brass bell. Every kid spun round and hissed, shh!', world: yard, lead: 1.5,
  place: { pia: { at: [8.6, 5.4], rotY: 0 } },
  ir: { loc: 'school yard, by the bench', purpose: 'try 3: Pia rings her own bell and the whole school hushes her', chars: ['pia'], not_literal: ['rang', 'brass'] },
  do: [walk('pia', [6.5, 9.4], 'start', { speed: 1.8 }), stance('pia', 'crouch', 'w:behind'), face('pia', 'sly', 'w:hid'), arm('pia', 'R', 'wave_up', 'w:rang'), sfx('sparkle', 'w:rang', 0.9),
    ...K.ids.map(id => turn(id, 0, 'w:Every')), em('recoil', 'pia', 'w:spun'), face('pia', 'scared', 'w:spun'),
    ...K.ids.map(id => arm(id, 'R', 'on_mouth', 'w:hissed')), sfx('hiss', 'w:hissed', 0.9), face('pia', 'embarrassed', 'w:shh')],
  shots: [S(['pia'], 'wide', 'start', 'Pia sneaks to the bench with her own bell', { cover: true }),
    M('pia', 'she crouches behind the bench', 'w:behind', { cover: true }),
    M('pia', 'she rings it, sly, the bell up', 'w:rang'),
    S([K1, K2, K3], 'wide', 'w:spun', 'the whole yard spins round and hushes her', { crowd: true, foreground: K.ids }),
    shot.punch('pia', 'she freezes: fail 3', 'w:shh')] });

// 7 turn (shop): the baker is asleep
st.beat({ job: 'turn', line: 'Mr. Dunn runs the bakery. He bakes our bread from three every morning, and Friday is his one day to sleep.', world: shop, peak: true, pad: 0.8,
  place: { dunn: { at: [-1.4, 2.6], rotY: 0.2 } },
  ir: { loc: 'inside the bakery', purpose: 'turn: the baker who bakes from three sleeps on Friday', chars: ['dunn'], not_literal: ['runs', 'bakes', 'sleeps'] },
  do: [face('dunn', 'sleepy', 'start'), body('dunn', 'slouch', 'start'), body('dunn', 'look_down', 'w:Friday'), arm('dunn', 'L', 'on_cheek', 'w:Friday'), em('nod', 'dunn', 'w:morning'), em('nod', 'dunn', 'w:sleep'), flash('w:sleep', { dur: 0.3, alpha: 0.35 }), shake('w:sleep', { dur: 0.3, amp: 0.4 })],
  shots: [S(['dunn'], 'wide', 'start', 'we cross the street: Mr. Dunn, who bakes the bread', { newPlace: true }),
    M('dunn', 'the baker is exhausted', 'w:bakes'),
    shot.closeup('dunn', 'his eyes are heavy', 'w:three'),
    shot.punch('dunn', 'Friday is the one day he sleeps: the reveal', 'w:sleep')] });

// 8 payoff (street): the school tiptoes past
const walkers = K.ids.slice(0, 3);
const rowPos = id => { const i = walkers.indexOf(id); return [-5.0 + i * 0.8, -8.2 + (i % 2) * 0.5]; };
st.beat({ job: 'payoff', line: 'So every Friday, all of us tiptoe past the bakery window, holding our breath.', world: street, peak: true,
  place: { pia: { at: [-1.6, -6.4], rotY: 0.6 }, theo: { at: [-2.6, -6.9], rotY: 0.6 }, ...Object.fromEntries(walkers.map(id => [id, { at: rowPos(id), rotY: 0.6 }])) },
  ir: { loc: 'the street, in front of the bakery', purpose: 'payoff: the whole school hushes past the baker\'s window', chars: ['pia', 'theo'], not_literal: ['holding'] },
  do: [...walkers.map(id => walk(id, [rowPos(id)[0] + 1.2, rowPos(id)[1] + 1.7], 'start', { speed: 0.6 })), walk('pia', [-0.4, -4.9], 'start', { speed: 0.6 }), walk('theo', [-1.4, -5.4], 'start', { speed: 0.6 }),
    face('pia', 'worried', 'start'), arm('pia', 'L', 'on_mouth', 'w:breath'), face('theo', 'worried', 'start'), flash('w:holding', { dur: 0.25, alpha: 0.25 })],
  shots: [S(['pia', 'theo', ...walkers], 'wide', 'start', 'the whole school tiptoes along the street past the bakery', { crowd: true, foreground: walkers, newPlace: true }),
    S(['bakery'], 'wide', 'w:window', 'the bakery window, nobody in line', {}),
    shot.closeup('pia', 'Pia holds her breath, a finger on her lips', 'w:holding')] });

// 9 button
st.beat({ job: 'button', line: 'On Mondays, the bell rings twice, and the second ring is for him.', world: street, pad: 0.8,
  place: { dunn: { at: 'bakery_door', rotY: 0 } },
  ir: { loc: 'the street, outside the bakery', purpose: 'button: Monday thanks, a second ring for the baker', chars: ['pia', 'dunn'], not_literal: ['rings'] },
  do: [turn('pia', 0, 'start'), face('pia', 'grin', 'start'), arm('pia', 'R', 'wave_up', 'w:rings'), sfx('sparkle', 'w:rings', 0.9), sfx('sparkle', 'w:second', 0.9), em('wave', 'dunn', 'start'), face('dunn', 'smile', 'start'), face('dunn', 'love', 'w:second'), arm('dunn', 'L', 'hand_on_chest', 'w:second'), em('wave', 'dunn', 'w:him')],
  shots: [S(['dunn', 'pia', K1], 'wide', 'start', 'Monday: the school outside the bakery, bell in hand', { crowd: true, foreground: K.ids }),
    M('pia', 'she rings the second ring', 'w:second'),
    shot.closeup('dunn', 'the baker is moved: the second ring is for him', 'w:him', { hold: true })] });

st.write(); console.log('wrote', dir);
