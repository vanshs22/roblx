// The Umbrella Mender. Card: storycard.md. Run: node story.mjs
import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { Story, face, em, arm, body, stance, walk, turn, look, speak, fx, sfx, flash, shake, vig, badge, prop, ev, S, shot } from '/projects/sandbox/roblx/engine/tools/dsl.mjs';
const dir = path.dirname(fileURLToPath(import.meta.url));

// ponytail: the engine has no umbrella prop. A flashlight (a stick with a head) stands in for a closed umbrella. See report: Engine gaps.
const U = (x, z) => ({ kind: 'flashlight', size_m: 0.85, start: { world: [x, 2.3, z] } });
const st = new Story(dir, {
  title: 'THE UMBRELLA MENDER', profile: 'warm',
  voice: { name: 'en-US-AvaNeural', rate: '+8', pitch: '+0Hz' },
  cast: {
    wren: { name: 'Wren', role: 'new girl with one bent umbrella she is ashamed of', height_m: 1.25, look: { body: 'girl', top: { kind: 'hoodie', color: '#1f9d8a' }, pants: { kind: 'jeans', color: '#2b3350' }, hair: { style: 'pigtails', color: '#4a2f1d' }, wear: [['bow','#f2c230']] } },
    ortiz: { name: 'Mr. Ortiz', role: 'the baker who mends umbrellas at night', height_m: 1.9, look: { body: 'man', top: { kind: 'jacket', color: '#22242e' }, pants: { kind: 'plain', color: '#15161c' }, hair: { style: 'slick', color: '#9a9a9a' }, wear: ['fedora', 'moustache'] } },
    pip: { name: 'Pip', role: 'small neighbour, hangs his umbrella without worry', height_m: 1.1, look: { body: 'boy', top: { kind: 'sweater', color: '#e9a05a' }, pants: { kind: 'shorts', color: '#5a6b8a' }, hair: { style: 'messy', color: '#8a6a3a' }, wear: [] } },
  },
  props: { uw: { kind: 'flashlight', size_m: 0.85, start: { char: 'wren', socket: 'handR' } }, up: U(4.7, -8.7), u0: U(-18, -8.7), u3: U(14, -8.7) },
});
const g1 = st.world('g1', 'street', 'golden');
const d1 = st.world('d1', 'street', 'dusk');
const d2 = st.world('d2', 'street', 'dusk');
const d3 = st.world('d3', 'street', 'dusk');
const d4 = st.world('d4', 'street', 'dusk');
const b1 = st.world('b1', 'bakery_in', 'interior_day');
const g2 = st.world('g2', 'street', 'golden');

// 0 hook: Wren hangs her bent umbrella on lamp2 (x 4); Pip's hangs on lamp1 (x -8). Every lamp has one.
st.beat({ job: 'hook', line: 'In this town, every umbrella is returned before the rain starts.', world: g1,
  place: { wren: { at: [3, -6.6], face: 'toward:wren' }, pip: { at: [5.6, -6.6] } },
  ir: { loc: 'street, lamp posts', purpose: 'hook: an umbrella hangs on every lamp, a girl hangs hers', not_literal: ['returned', 'rain', 'starts'] },
  do: [face('wren', 'worried'), face('pip', 'happy'), arm('wren', 'R', 'reach_up', 'w:every'), prop('uw', [3.3, 2.3, -8.7], 'w:every'), sfx('pop', 'start', 0.5), fx('sparkle', 'w:returned'), em('gulp', 'wren', 'w:rain'), em('wave', 'pip', 'w:before')],
  shots: [shot.medium('wren', 'Wren hangs her bent umbrella on the lamp: the odd custom, on a person', 'start'),
          shot.master(['wren', 'pip'], 'the whole street hangs umbrellas on its lamps', 'w:umbrella', { move: { kind: 'push', amount: 0.05 } }),
          shot.closeup('wren', 'she looks at the sky: the rain is coming', 'w:rain')] });

// 1 rule
st.beat({ job: 'rule', line: "At dusk, Pip's umbrella vanishes from its lamp post. By dawn, it is back. The bakery light never goes out.", world: g1,
  place: { wren: { at: [3, -6.6], face: 'toward:pip' }, pip: { at: [5.6, -6.6] } },
  ir: { loc: 'street at the lamps', purpose: 'rule: the umbrella vanishes at dusk and returns by dawn; clue 1: the bakery light', not_literal: ['vanishes', 'goes', 'out'] },
  do: [face('pip', 'smile'), em('wave', 'pip', 'start'), prop('up', [4.7, -20, -8.7], 'w:vanishes'), prop('up', [4.7, 2.3, -8.7], 'w:back'), sfx('pop', 'w:vanishes', 0.6), sfx('pop', 'w:back', 0.6), look('wren', 'pip', 'start'), em('hop', 'pip', 'w:bakery')],
  shots: [shot.medium('pip', 'Pip waves at the lamp as his umbrella is about to vanish: normal here', 'start'),
          shot.insert('lamp2', 'the lamp with no umbrella: the proof of the rule', 'w:from'),
          shot.insert('lamp2', 'dawn: it is back on the hook', 'w:dawn'),
          shot.master(['pip'], 'clue 1: wide on Pip with the bakery behind him, its light on', 'w:bakery', { move: { kind: 'push', amount: 0.05 } })] });

// 2 want
st.beat({ job: 'want', line: 'Wren, the new girl, owned one bent, torn umbrella. She wanted nobody to know.', world: g1,
  place: { wren: { at: [3, -6.6], face: 'toward:wren' }, pip: { at: [5.6, -6.6] } },
  ir: { loc: 'street at lamp2', purpose: 'want and flaw: she is ashamed of her umbrella', not_literal: ['know'] },
  do: [face('wren', 'embarrassed', 'start'), em('gulp', 'wren', 'start'), arm('wren', 'both', 'behind_back', 'w:wanted'), body('wren', 'look_down', 'w:wanted'), walk('wren', [1, -6.6], 'w:She', { speed: 1.3 })],
  shots: [shot.medium('wren', 'Wren, the new girl, alone', 'start'),
          shot.insert('lamp2', 'her bent umbrella on its hook, small and crooked', 'w:bent'),
          shot.closeup('wren', 'she is ashamed: face down', 'w:She')] });

// 3 crisis (dusk)
st.beat({ job: 'crisis', line: 'One dusk, a tall man in a dark coat lifted it off her lamp post. He carried it in both hands, like something asleep.', world: d1,
  place: { wren: { at: [9, -6.6], face: 'toward:ortiz' }, ortiz: { at: [7.4, -7.4], face: 'toward:wren' } },
  ir: { loc: 'street at dusk', purpose: 'crisis: the stranger takes her umbrella; clue 2: he carries it like something asleep', not_literal: ['asleep', 'like'] },
  do: [prop('uw', [3.3, 2.3, -8.7], 'start'), em('gulp', 'wren', 'start'), walk('ortiz', [4.8, -7.4], 'start', { speed: 1.4 }), face('wren', 'shock', 'w:lifted'), em('shock', 'wren', 'w:lifted'), face('ortiz', 'neutral'), arm('ortiz', 'R', 'reach_up', 'w:lifted'), prop('uw', { char: 'ortiz', socket: 'handR' }, 'w:off'), arm('ortiz', 'both', 'hold_out', 'w:He'), walk('ortiz', [2.2, -7.4], 'w:He', { speed: 1.3 }), shake('w:lifted', { dur: 0.3, amp: 0.4 }), sfx('stinger', 'start', 0.5)],
  shots: [shot.master(['wren', 'ortiz'], 'establish dusk: the girl, and a tall stranger in the street', 'start', { newPlace: true }),
          shot.hero('ortiz', 'low angle: a tall dark stranger, framed as the threat', 'w:man'),
          shot.punch('wren', 'her umbrella is taken', 'w:lifted'),
          shot.profile('ortiz', 'he walks off with it in both hands, gently', 'w:He', { move: { kind: 'follow' } }),
          shot.insert('lamp2', 'the empty hook', 'w:asleep')] });

// 4 try 1
st.beat({ job: 'try', line: 'She chased him down Pine Street. He slipped into the bakery. Gone.', world: d2,
  place: { wren: { at: [12, -6.6], face: 'toward:ortiz' }, ortiz: { at: [2.5, -7.6], face: 'toward:wren' } },
  ir: { loc: 'street, the chase', purpose: 'try 1: she chases, he vanishes into the bakery', not_literal: ['slipped', 'Gone'] },
  do: [prop('uw', { char: 'ortiz', socket: 'handR' }, 'start'), face('wren', 'determined'), walk('wren', [5, -6.6], 'start', { run: true }), walk('ortiz', [-1.2, -8.2], 'start', { speed: 1.3 }), face('wren', 'sad', 'w:Gone'), em('shake_head', 'wren', 'w:Gone')],
  shots: [shot.master(['wren', 'ortiz'], 'establish: the long street, he is far ahead', 'start', { newPlace: true }),
          shot.track('wren', 'she runs after him down the street', 'w:down', { move: { kind: 'follow' } }),
          shot.master(['ortiz', 'wren'], 'he slips toward the bakery door', 'w:slipped', { profile: true }),
          shot.closeup('wren', 'Gone: her face falls', 'w:Gone')] });

// 5 try 2
st.beat({ job: 'try', line: 'She hid behind the mailbox by the bakery. He tipped his hat. "Evening, Wren."', world: d3,
  place: { wren: { at: [-1.2, -8.2], rotY: 0 }, ortiz: { at: [2.4, -7.8], rotY: 0 } },
  ir: { loc: 'street by the mailbox', purpose: 'try 2: she hides, he knows she is there', not_literal: ['Evening'] },
  do: [stance('wren', 'crouch', 'w:hid'), face('wren', 'scared', 'w:hid'), em('tremble', 'wren', 'w:mailbox'), face('ortiz', 'smile', 'w:tipped'), look('ortiz', 'wren', 'start'), look('wren', 'ortiz', 'start'), arm('ortiz', 'R', 'salute', 'w:tipped'), face('wren', 'embarrassed', 'w:Evening'), em('shock', 'wren', 'w:Evening')],
  shots: [shot.master(['wren', 'ortiz'], 'establish: the mailbox beside the bakery', 'start', { newPlace: true }),
          shot.medium('wren', 'she crouches at the mailbox, small and secret', 'w:mailbox', { cover: true }),
          shot.hero('ortiz', 'he tips his hat: he saw her all along', 'w:tipped'),
          shot.punch('wren', 'caught: embarrassed', 'w:Evening')] });

// 6 try 3
st.beat({ job: 'try', line: 'She knocked on the bakery door until dark. Nobody answered.', world: d4,
  place: { wren: { at: [-1, -8.4], rotY: 3.14159 } },
  ir: { loc: 'bakery door at dusk', purpose: 'try 3: the door stays shut', not_literal: ['answered'] },
  do: [face('wren', 'worried'), em('knock', 'wren', 'w:knocked'), turn('wren', 0, 'w:dark'), face('wren', 'sad', 'w:Nobody'), em('sob', 'wren', 'w:answered')],
  shots: [shot.master(['wren'], 'the bakery, shut, its window lit, and Wren at its door', 'start', { newPlace: true, back: true }),
          S(['wren'], 'full', 'w:bakery', 'she knocks on the bakery door, seen from behind', { back: true }),
          shot.closeup('wren', 'nobody answers: she is shut out', 'w:Nobody')] });

// 7 turn (peak)
st.beat({ job: 'turn', line: 'At dawn, it opened. Mr. Ortiz, the baker, mends every umbrella in town overnight, so none breaks in the rain.', world: b1, pad: 0.8, peak: true, newWorld: true,
  place: { wren: { at: [-1.2, 2.6], rotY: 0.7 }, ortiz: { at: [0.6, 0.9], rotY: -0.5 } },
  ir: { loc: 'inside the bakery at dawn', purpose: 'turn: the stranger is the baker who mends every umbrella overnight', not_literal: ['breaks', 'rain', 'overnight', 'town'] },
  do: [face('wren', 'surprise', 'w:opened'), em('shock', 'wren', 'w:opened'), face('ortiz', 'smile', 'w:Ortiz'), arm('ortiz', 'R', 'hand_on_chest', 'w:Ortiz'), arm('ortiz', 'both', 'hold_out', 'w:mends'), em('nod', 'wren', 'w:overnight'), flash('w:Ortiz', { dur: 0.3, alpha: 0.5 }), sfx('sparkle', 'w:Ortiz', 0.6), shake('w:Ortiz', { dur: 0.25, amp: 0.3 }), em('nod', 'wren', 'w:rain')],
  shots: [shot.master(['ortiz', 'wren'], 'establish: inside the bakery at dawn, the door open', 'start'),
          shot.punch('wren', 'the door opens: she is stunned', 'w:opened'),
          shot.reveal('ortiz', 'the truth: a gentle baker, in warm light', 'w:Ortiz', { hold: false }),
          shot.master(['ortiz', 'wren'], 'the bakery workshop at dawn: shelves, oven', 'w:mends'),
          shot.reaction('wren', 'she understands', 'w:rain')] });

// 8 payoff (peak)
st.beat({ job: 'payoff', line: 'Her bent rib was straight. The torn edge wore a yellow patch.', world: b1, peak: true,
  place: { wren: { at: [-1.2, 2.6], rotY: 0.7 }, ortiz: { at: [0.6, 0.9], rotY: -0.5 } },
  ir: { loc: 'bakery counter', purpose: 'payoff: her umbrella, mended with a yellow patch', not_literal: ['torn', 'wore'] },
  do: [prop('uw', { char: 'ortiz', socket: 'handR' }, 'start'), arm('ortiz', 'R', 'hold_out', 'start'), prop('uw', { char: 'wren', socket: 'handR' }, 'w:straight'), face('wren', 'love', 'w:straight'), arm('wren', 'R', 'hold_out', 'w:straight'), fx('hearts', 'w:patch'), vig('w:patch', { dur: 1.2, alpha: 0.3 })],
  shots: [shot.medium('wren', 'Wren receives her mended umbrella', 'start'),
          shot.medium('wren', 'the payoff: her happy face and the mended umbrella, held', 'w:torn', { hold: true, move: { kind: 'push', amount: 0.05 } })] });

// 9 button
st.beat({ job: 'button', line: 'Now every umbrella in town is returned with a yellow patch, so hers is never alone.', world: g2,
  place: { wren: { at: [3.4, -6.6], rotY: 0 }, pip: { at: [0.8, -6.6] }, ortiz: { at: [6.2, -7.0], rotY: -0.6 } },
  ir: { loc: 'street at the lamps', purpose: 'button: the first frame again, one detail changed: every umbrella is patched', not_literal: ['returned', 'alone'] },
  do: [face('wren', 'happy'), em('nod', 'wren', 'start'), face('pip', 'happy'), face('ortiz', 'smile'), prop('uw', [3.3, 2.3, -8.7], 'start'), em('wave', 'wren', 'w:yellow'), em('cheer', 'pip', 'w:yellow'), em('wave', 'wren', 'w:alone'), sfx('sparkle', 'w:hers', 0.5)],
  shots: [shot.master(['wren', 'pip'], 'the first frame again: Wren and Pip at the lamp, umbrellas hung', 'start', { newPlace: true }),
          shot.master(['wren', 'pip', 'ortiz'], 'the whole street, together', 'w:yellow', { crowd: true }),
          shot.medium('wren', 'Wren happy under her lamp: held end frame', 'w:hers', { hold: true })] });
st.write(); console.log('wrote', dir);
