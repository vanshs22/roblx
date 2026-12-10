// The Lamps Wait. Story card: storycard.md. Build: node stories/r4-night-street/story.mjs && node engine/tools/build_story.mjs stories/r4-night-street
import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { Story, face, em, arm, body, stance, walk, turn, look, speak, fx, sfx, bed, flash, shake, vig, fade, lamp, S, shot } from '/projects/sandbox/roblx/engine/tools/dsl.mjs';
const dir = path.dirname(fileURLToPath(import.meta.url));

const st = new Story(dir, {
  title: 'The Lamps Wait', profile: 'horror',
  voice: { name: 'en-US-AvaNeural', rate: '+8', pitch: '+0Hz' },
  cast: {
    nora: { name: 'Nora', role: 'nine, stubborn; wants to get home without waving at a pole', height_m: 1.3, look: { body: 'girl', top: { kind: 'hoodie', color: '#f2c230' }, pants: { kind: 'jeans', color: '#2b2f3c' }, hair: { style: 'pigtails', color: '#1b1b1b' } } },
    pip: { name: 'Pip', role: 'small boy who shows the rule', height_m: 1.0, look: { body: 'boy', top: { kind: 'jacket', color: '#2b7fd1' }, pants: { kind: 'plain', color: '#3c4a63' }, hair: { style: 'messy', color: '#5a3a1c' }, wear: [['beanie', '#e8531f']] } },
    oto: { name: 'Mr. Oto', role: 'tall neighbour who keeps the first lamp switch', height_m: 1.9, look: { body: 'man', top: { kind: 'jacket', color: '#2f3b33' }, pants: { kind: 'plain', color: '#1b1b1b' }, hair: { style: 'slick', color: '#1b1b1b' }, wear: [['cap', '#2a2a2a']] } },
    pell: { name: 'Mrs. Pell', role: 'neighbour who keeps the third lamp switch', height_m: 1.7, look: { body: 'woman', top: { kind: 'sweater', color: '#b79ad6' }, pants: { kind: 'skirt', color: '#4b3b3b' }, hair: { style: 'bun', color: '#d8c9a0' }, wear: [['scarf', '#e8e0d0']] } },
    gran: { name: 'Gran', role: 'Nora grandmother, keeper of the last lamp switch', height_m: 1.5, look: { body: 'old', top: { kind: 'sweater', color: '#b5532e' }, pants: { kind: 'plain', color: '#4b3b3b' }, hair: { style: 'bun', color: '#f0f0f0' }, wear: ['glasses'] } },
  },
});
const street = st.world('street', 'street_night', 'horror');

const PU = { move: { kind: 'push', amount: 0.04 } };
const NORA0 = { at: [-3, -6.8], rotY: 0.5 };
const keeper = (x) => ({ at: [x + 0.9, -8.5], rotY: 0 });          // a neighbour stands beside the pole, facing the road

// 0 hook: the lamp pops on over a boy who waves; the girl is left in the dark; a tall shape stands by the pole (clue 1)
st.beat({ job: 'hook', line: 'In this town, the streetlamps only turn on for people who wave at them.', world: street, lead: 1.2, pad: 0.5,
  place: { pip: { at: [-8.4, -6.6], rotY: 0 }, oto: keeper(-8), nora: NORA0, pell: keeper(14), gran: keeper(24) },
  ir: { loc: 'dark street at night, lamp one', purpose: 'hook: a boy waves, the lamp lights; the girl stays in the dark', chars: ['pip', 'nora', 'oto'], not_literal: ['turn'] },
  do: [lamp('all', 0, 'start', { dur: 0, sfx: false }), face('pip', 'happy', 'start'), em('wave', 'pip', 't:0.3'), em('shake_head', 'nora', 'w:wave'), sfx('lock', 't:0.7', 0.7), lamp(1, 1, 't:0.9'),
    face('nora', 'annoyed', 'start'), arm('nora', 'both', 'hand_on_hip', 'start'), look('nora', 'pip', 'start'), vig('t:0.9', { dur: 0.5, alpha: 0.2 })],
  shots: [shot.establish('lamp1', 'a dead street, then one lamp pops on over a boy', 'start'),
    S(['pip', 'lamp1'], 'full', 't:1.4', 'proof: the boy waves and the lamp over him is lit', PU),
    shot.reaction('nora', 'the one left standing in the dark', 'w:wave', PU)] });

// 1 rule: the example, then the light dies behind him as he leaves
st.beat({ job: 'rule', line: 'Pip waves. The lamp glows, quick as a light switch.', world: street, pad: 0.5,
  ir: { loc: 'under lamp one', purpose: 'rule: wave, glow; light leaves with the boy', chars: ['pip'], not_literal: ['quick'] },
  do: [face('pip', 'smile', 'start'), em('wave', 'pip', 'w:waves'), walk('pip', [-12.8, -6.6], 'w:glows', { speed: 1.9 }), lamp(1, 0, 'end', { dur: 0.8, sfx: false })],
  shots: [shot.medium('pip', 'the example: a wave under the lamp', 'start', PU),
    shot.insert('lamp1', 'proof: the lamp head glows', 'w:glows', PU),
    S(['pip'], 'full', 'w:switch', 'he leaves and the light goes with him', { profile: true, move: { kind: 'follow' } })] });

// 2 want
st.beat({ job: 'want', line: 'Nora is nine. She will not wave at a pole.', world: street, pad: 0.5,
  ir: { loc: 'dark sidewalk under lamp one', purpose: 'want and flaw: the stubborn girl', chars: ['nora'], not_literal: ['wave'] },
  do: [face('nora', 'determined', 'start'), em('shake_head', 'nora', 'w:not'), body('nora', 'proud', 'w:nine')],
  shots: [shot.medium('nora', 'a small stubborn girl in the only bright colour', 'start', PU),
    shot.reaction('nora', 'no: her chin goes up', 'w:not', PU),
    shot.insert('lamp2', 'the pole she refuses to wave at', 'w:pole', PU)] });

// 3 crisis
st.beat({ job: 'crisis', line: 'Tonight the lamps stay dark, and her house is far away.', world: street, pad: 0.3,
  ir: { loc: 'dark street', purpose: 'crisis: the dark and the distance', chars: ['nora'], not_literal: ['stay'] },
  do: [turn('nora', 1.571, 'start'), face('nora', 'worried', 'w:dark'), look('nora', 'lamp4', 'w:house'), em('gulp', 'nora', 'w:far')],
  shots: [S(['nora'], 'wide', 'start', 'the dark street she must cross, home at the far end', { back: true, move: { kind: 'push', amount: 0.05 } }),
    shot.medium('nora', 'worry on a small face', 'w:house', PU),
    shot.insert('lamp4', 'the last lamp, tiny and dark, near home', 'w:far', PU)] });

// 4 try 1: she marches; a tall still shape behind her (clue 2)
st.beat({ job: 'try', line: 'She marches on. Behind her, something tall stands still.', world: street, pad: 0.6,
  ir: { loc: 'dark sidewalk', purpose: 'try 1: march past, no wave; a shape watches', chars: ['nora', 'oto'], not_literal: ['stands'] },
  do: [walk('nora', [3, -6.8], 'start', { speed: 2.0 }), face('nora', 'determined', 'start'), body('nora', 'proud', 'start'), arm('nora', 'R', 'fist_up', 'w:stands'), em('nod', 'nora', 'w:still'), body('oto', 'listen', 'w:Behind'), body('oto', 'tilt', 'w:tall'), face('oto', 'sly', 'w:tall')],
  shots: [S(['nora'], 'full', 'start', 'she marches east with her chin up', { profile: true, move: { kind: 'follow' } }),
    shot.hero('oto', 'a tall dark shape stands by the first lamp', 'w:Behind', PU),
    shot.closeup('nora', 'chin up: she does not look back, we do', 'w:still')] });

// 5 try 2: she glares at a lamp; the shape beside it turns its head
st.beat({ job: 'try', line: 'Next, she glares up at a lamp. The shape beside it turns its head.', world: street, pad: 0.6,
  ir: { loc: 'under lamp three', purpose: 'try 2: stare at the lamp; the shape turns', chars: ['nora', 'pell'], not_literal: ['up'] },
  do: [walk('nora', [10, -6.8], 'start', { speed: 2.0 }), look('nora', 'lamp3', 'w:glares'), face('nora', 'angry', 'w:glares'), look('pell', 'nora', 'w:turns')],
  shots: [S(['nora'], 'full', 'start', 'she stomps to the next lamp', { profile: true, move: { kind: 'follow' } }),
    shot.hero('pell', 'a still shape beside lamp three, seen from behind, facing the road', 'w:shape', { back: true }),
    shot.punch('pell', 'its head turns toward her', 'w:turns')] });

// 6 try 3: she runs; at the last lamp a small shape lifts a hand
st.beat({ job: 'try', line: 'Then she runs. At the last lamp, a small shape lifts one hand.', world: street, pad: 0.6,
  ir: { loc: 'dark street end', purpose: 'try 3: run; the last shape lifts a hand', chars: ['nora', 'gran'], not_literal: ['last', 'lifts'] },
  do: [walk('nora', [17, -6.8], 'start', { run: true }), face('nora', 'scared', 'start'), em('freeze', 'nora', 'w:lifts'), arm('gran', 'R', 'wave_up', 'w:lifts')],
  shots: [S(['nora'], 'full', 'start', 'she runs east in the dark', { profile: true, move: { kind: 'follow' } }),
    shot.hero('gran', 'a small shape stands at the last lamp, seen from behind', 'w:small', { back: true }),
    shot.punch('nora', 'she freezes: it is looking at her', 'w:lifts')] });

// 7 turn (peak): it is a wave; the neighbours are the switches
st.beat({ job: 'turn', line: 'The shape is waving. Neighbours stand at every lamp, waiting to know someone got home safe.', world: street, pad: 0.8, peak: true,
  ir: { loc: 'dark street end', purpose: 'turn: they are neighbours waiting for a wave', chars: ['gran', 'pell', 'oto', 'nora'], not_literal: ['stand', 'home', 'know', 'waiting'] },
  do: [flash('start', { dur: 0.25, alpha: 0.5 }), shake('start', { dur: 0.3, amp: 0.4 }),
    face('gran', 'smile', 'start'), arm('gran', 'R', 'wave_up', 'start'), arm('gran', 'L', 'out', 'start'),
    face('pell', 'smile', 'w:Neighbours'), arm('pell', 'L', 'wave_up', 'w:Neighbours'), arm('pell', 'R', 'out', 'w:Neighbours'),
    face('oto', 'smile', 'w:every'), arm('oto', 'L', 'wave_up', 'w:every'), arm('oto', 'R', 'out', 'w:every'),
    face('nora', 'shock', 'start'), face('nora', 'surprise', 'w:waiting'), em('gulp', 'nora', 'w:waiting'), face('nora', 'smile', 'w:safe'), arm('nora', 'R', 'hand_on_chest', 'w:safe')],
  shots: [shot.punch('gran', 'the shape is waving', 'start'),
    S(['pell'], 'wide', 'w:Neighbours', 'another shape by the next lamp, waving too', { move: { kind: 'push', amount: 0.05 } }),
    shot.hero('oto', 'the tall one by the first lamp waves too', 'w:every'),
    shot.closeup('nora', 'the fear turns into understanding', 'w:waiting')] });

// 8 payoff (peak): she waves; the lamps flare on one by one, lighting every neighbour
st.beat({ job: 'payoff', line: 'Nora waves, and the lamps flare on, one by one, down the street.', world: street, pad: 0.8, lead: 0.7, peak: true, newWorld: true, mood: 'night',
  place: {},
  ir: { loc: 'street end, then the whole street', purpose: 'payoff: the wave lights every lamp and every neighbour smiles', chars: ['nora', 'gran'], not_literal: ['flare'] },
  do: [turn('nora', 'toward:gran', 'start'), arm('nora', 'R', 'wave_up', 't:0.2'), face('nora', 'happy', 'w:waves'),
    sfx('lock', 'w:and', 0.7), lamp(4, 1, 'w:flare'), lamp(3, 1, 'w:one'), lamp(2, 1, 'w:one#2'), lamp(1, 1, 'w:down'), lamp(0, 1, 'w:street'),
    flash('w:flare', { dur: 0.3, alpha: 0.5 }), face('gran', 'happy', 'w:flare'), face('pell', 'happy', 'w:one'), face('oto', 'happy', 'w:down')],
  shots: [shot.establish(['nora', 'gran'], 'the same street, lamps coming on one by one toward the two of them', 'start', { hold: true, move: { kind: 'rise', amount: 0.04 } }),
    shot.closeup('gran', 'Gran lit under the last lamp, smiling: it was her', 'w:down', { hold: true })] });

// 9 button: callback to "pole"
st.beat({ job: 'button', line: 'Gran waits there every night. Nora still will not wave at a pole.', world: street, pad: 1.0,
  ir: { loc: 'under the last lamp', purpose: 'button: Gran keeps the switch every night; Nora keeps her pride', chars: ['gran', 'nora'], not_literal: ['wave', 'waits'] },
  do: [walk('nora', [23.9, -7.7], 'start', { speed: 2.2 }), arm('nora', 'both', 'hand_on_hip', 'w:Nora'), face('nora', 'smug', 'w:still'), face('gran', 'smile', 'start'), body('gran', 'tilt', 'w:every'), fade('end', { dur: 1.0 })],
  shots: [shot.medium('gran', 'Gran under the lit lamp: she waits here every night', 'start', PU),
    shot.closeup('nora', 'she keeps her pride', 'w:Nora'),
    S(['gran', 'nora'], 'medium', 'w:pole', 'the two of them under the lamp, the pole still unwaved', { crop: true, hold: true, move: false })] });
st.write(); console.log('wrote', dir);
