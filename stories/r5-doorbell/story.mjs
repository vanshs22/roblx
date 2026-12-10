// r5-doorbell: counting-trick twist. Everyone waits for ring three; the visitor rings twice; ring three is the HOUSE's brass bell.
import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { Story, face, em, arm, body, stance, walk, turn, look, speak, fx, sfx, flash, shake, vig, fade, badge, prop, ev, S, shot } from '/projects/sandbox/roblx/engine/tools/dsl.mjs';
const dir = path.dirname(fileURLToPath(import.meta.url));

const st = new Story(dir, {
  title: 'THE THIRD RING', profile: 'warm',
  voice: { name: 'en-US-AvaNeural', rate: '+8', pitch: '+0Hz' },
  cast: {
    tess: { name: 'Tess', role: 'new kid who ordered a kite and cannot stand still', height_m: 1.3, look: { body: 'girl', top: { kind: 'hoodie', color: '#1f9d8a' }, pants: { kind: 'jeans', color: '#2b2f3c' }, hair: { style: 'pigtails', color: '#5a3a1c' } } },
    dad: { name: 'Mr. Voss', role: 'tall careful father who keeps every rule exactly', height_m: 1.82, look: { body: 'man', top: { kind: 'sweater', color: '#4a4f5c' }, pants: { kind: 'plain', color: '#8a7a5a' }, hair: { style: 'swept', color: '#2a1a12' }, wear: ['glasses', 'moustache'] } },
    pia: { name: 'Pia', role: 'delivery girl who rings twice and waits for the house', height_m: 1.55, look: { body: 'girl', top: { kind: 'jacket', color: '#e8531f' }, pants: { kind: 'plain', color: '#2b2f3c' }, hair: { style: 'ponytail', color: '#1b1b1b' }, wear: [['cap', '#1f3a8a'], 'backpack'] } },
  },
  props: {
    bell: { kind: 'bell', size_m: 0.24, start: { world: [0.1, 0.9, 0.6] } },
    parcel: { kind: 'box', size_m: 0.5, start: { char: 'pia', socket: 'handR' } },
    phone: { kind: 'phone', size_m: 0.2 },
    cup: { kind: 'cup', size_m: 0.24 },
    key: { kind: 'key', size_m: 0.2 },
    mbox1: { kind: 'box', size_m: 0.8, start: { world: [-3.6, 0.4, -1.2] } },
    mbox2: { kind: 'box', size_m: 0.7, start: { world: [1.9, 0.35, -1.7] } },
    mbox3: { kind: 'box', size_m: 0.6, start: { world: [-1.4, 0.3, -2.3] } },
  },
});
const home = st.world('home', 'home_in', 'interior', { clock: { time: [5, 58] } });
const ARR = { tess: { at: [-0.7, 1.2], rotY: 0 }, dad: { at: [-2.0, 1.3], rotY: 0 }, pia: { at: [4.5, 7.7], rotY: 0 } };

// 0 HOOK: ring one is heard on frame 1; the family stands at attention; the girl is shown from behind pressing, then patient.
st.beat({ job: 'hook', line: 'In this town, nobody answers the doorbell before the third ring, and the delivery girl rings only twice.', world: home, place: ARR,
  ir: { loc: 'living room, front door at the far wall', purpose: 'hook: a family at attention while the bell rings and nobody moves', chars: ['tess', 'dad', 'pia'], not_literal: ['rings'] },
  do: [face('dad', 'worried'), body('dad', 'proud'), face('tess', 'worried'), arm('tess', 'both', 'clutch', 'start'), sfx('ding', 't:0.3', 0.8), body('tess', 'flinch', 't:0.3'), em('gulp', 'dad', 'w:answers'), face('tess', 'scared', 'w:third'), body('tess', 'listen', 'w:third'),
       arm('pia', 'R', 'forward', 'w:delivery'), sfx('ding', 'w:rings', 0.8), arm('pia', 'both', 'behind_back', 'w:twice'), arm('tess', 'R', 'up', 'w:twice'), face('pia', 'neutral')],
  shots: [S(['tess', 'dad'], 'full', 'start', 'first frame: two people at attention, the bell dings, Tess flinches, nobody moves', { newPlace: true }),
          shot.medium(['dad'], 'Dad swallows and stays put: the rule', 'w:answers'),
          shot.closeup('tess', 'Tess watches the door: the third ring', 'w:third'),
          S(['pia'], 'full', 'w:delivery', 'the delivery girl at the door, seen from behind, pressing the button', { back: true, move: { kind: 'push', amount: 0.05 } }),
          shot.closeup('tess', 'Tess counts the rings on her fingers: two', 'w:twice', { move: { kind: 'snap', amount: 0.2, dur: 0.3 } })] });

// 1 RULE: the rule with its example, and the number on screen (the counter the viewer will track).
st.beat({ job: 'rule', line: 'Ring one, nobody moved. Then ring two, nobody moved. The new family kept the rule exactly.', world: home,
  ir: { loc: 'living room', purpose: 'rule: ring one, ring two, nobody moves; the counter shows 1 then 2', chars: ['dad', 'tess'], not_literal: ['moved'] },
  do: [em('gulp', 'dad', 'start'), badge('TIME', '5:58', 'start'), em('gulp', 'tess', 'w:two'), body('dad', 'listen', 'w:new'), face('dad', 'worried', 'w:new'), sfx('ding', 'w:one', 0.8), badge('RINGS', '1', 'w:one'), sfx('ding', 'w:two', 0.8), badge('RINGS', '2', 'w:two'), arm('tess', 'R', 'down', 'w:one'), face('dad', 'smug', 'w:exactly'), body('dad', 'tilt', 'w:exactly')],
  shots: [shot.medium(['dad'], 'ring one: Dad stands stiff, not a muscle moves', 'start'),
          shot.medium(['tess'], 'ring two: Tess holds still too, eyes on the door', 'w:two', { angle: 'low' }),
          shot.master(['dad', 'tess'], 'new in town: moving boxes behind them, both at attention', 'w:new'),
          shot.closeup('dad', 'Dad keeps the rule exactly', 'w:exactly')] });

// 2 WANT: the want and the flaw the plot will use.
st.beat({ job: 'want', line: 'Tess had ordered a kite and wanted it now, but she could never stand still.', world: home,
  ir: { loc: 'living room', purpose: 'want: the kite now; flaw: she cannot stand still', chars: ['tess', 'dad'], not_literal: ['ordered', 'stand'] },
  do: [face('tess', 'determined', 'start'), arm('tess', 'both', 'clutch', 't:0.3'), arm('tess', 'R', 'scratch_head', 'w:now'), body('tess', 'tilt', 'w:now'), face('tess', 'worried', 'w:never'), em('hop', 'tess', 'w:never'), arm('dad', 'R', 'stop', 'w:stand'), face('dad', 'annoyed', 'w:stand')],
  shots: [shot.closeup('tess', 'Tess wants the kite: eyes on the door', 'start'),
          shot.medium(['tess'], 'she fidgets: head tilt, hand on head, a hop', 'w:now'),
          shot.medium(['dad'], 'Dad holds a hand up: stand still', 'w:stand')] });

// 3 CRISIS: the clock and the cost.
st.beat({ job: 'crisis', line: 'The clock said two minutes to six. At six, the girl would carry the kite away.', world: home,
  ir: { loc: 'living room', purpose: 'crisis: two minutes left, then the kite goes back', chars: ['tess', 'pia'], not_literal: ['said'] },
  do: [face('tess', 'worried', 'w:girl'), em('gulp', 'tess', 'w:away'), face('tess', 'scared', 'w:away'), body('pia', 'tilt', 'w:At'), em('gulp', 'dad', 'start'), badge('TIME', '5:58', 'start'), arm('pia', 'both', 'shrug', 'w:girl')],
  shots: [S(['dad'], 'wide', 'start', 'proof: the wall clock above Dad reads 5:58', {}),
          S(['pia'], 'full', 'w:six', 'the girl waits at the door with the parcel', { back: true }),
          shot.punch('tess', 'Tess realises the kite will be taken', 'w:kite')] });

// 4 TRY 1 (physical): Dad stamps on the floor.
st.beat({ job: 'try', line: 'Dad stamped on the floor, loud as a ring. A stamp is not a ring.', world: home,
  ir: { loc: 'living room', purpose: 'try 1, physical: a stamp for a ring; fails because a stamp is not a ring', chars: ['dad', 'tess', 'pia'], not_literal: ['loud'] },
  do: [em('hop', 'dad', 'w:stamped'), sfx('thud', 'w:stamped', 0.9), face('dad', 'angry', 'w:stamped'), face('tess', 'confused', 'w:loud'), body('tess', 'tilt', 'w:loud'), face('dad', 'embarrassed', 'w:stamp'), arm('pia', 'L', 'hold_belly', 'w:stamp')],
  shots: [shot.medium(['dad'], 'physical try: Dad stamps on the floor', 'start', { angle: 'low' }),
          shot.reaction('tess', 'Tess watches the stamp go nowhere', 'w:loud'),
          S(['pia'], 'full', 'w:stamp', 'the girl at the door has not moved, hands behind her back', { back: true, side: -1 })] });

// 5 TRY 2 (social): phone the depot.
st.beat({ job: 'try', line: 'Tess phoned the depot and begged. The depot said the girl had done everything right.', world: home,
  ir: { loc: 'living room', purpose: 'try 2, social: ask the depot; fails because the girl did it right', chars: ['tess', 'pia'], not_literal: ['phoned', 'begged'] },
  do: [prop('phone', { char: 'tess', socket: 'handR' }, 'start'), arm('tess', 'R', 'on_cheek', 'start'), face('tess', 'worried', 'start'), face('tess', 'cry', 'w:begged'), em('gulp', 'tess', 'w:begged'), face('tess', 'confused', 'w:right'), body('tess', 'slouch', 'w:right'), body('pia', 'listen', 'w:girl'), prop('phone', [0.4, 0.82, 0.5], 'end')],
  shots: [shot.medium(['tess'], 'social try: Tess on the phone to the depot', 'start'),
          shot.closeup('tess', 'she begs', 'w:begged'),
          S(['pia'], 'full', 'w:girl', 'the girl waits patiently, doing everything right', { profile: true }),
          shot.reaction('tess', 'the depot says she did it right: Tess is stuck', 'w:right', { angle: 'high' })] });

// 6 TRY 3 (clever): fake third ring with a key on a cup.
st.beat({ job: 'try', line: 'Dad tapped a cup with a key for a fake third ring. Clink. The door stayed shut.', world: home,
  ir: { loc: 'living room', purpose: 'try 3, clever: a fake ring; fails because it is not the house bell', chars: ['dad', 'pia'], not_literal: ['tapped', 'stayed'] },
  do: [prop('cup', { char: 'dad', socket: 'handL' }, 'start'), prop('key', { char: 'dad', socket: 'handR' }, 'start'), arm('dad', 'both', 'forward', 'start'), face('dad', 'sly', 'start'), body('dad', 'lean_fwd', 'w:tapped'), arm('pia', 'L', 'on_cheek', 'w:door'), em('knock', 'dad', 'w:Clink'), sfx('ding', 'w:Clink', 0.5), face('dad', 'sad', 'w:door'), prop('cup', [0.2, 0.82, 0.5], 'end'), prop('key', [-0.2, 0.82, 0.6], 'end')],
  shots: [shot.medium(['dad'], 'clever try: Dad rigs a fake ring with a cup and a key', 'start'),
          shot.closeup('dad', 'Clink: Dad waits, sure it worked', 'w:Clink'),
          S(['pia'], 'full', 'w:door', 'the door stays shut and the girl does not move', { back: true, side: 1 })] });

// 7a TURN: Tess's flaw (she cannot stand still) sets off the bell that has been on the table all along.
st.beat({ job: 'turn', line: 'Tess fidgeted with the brass bell on the table. Clang.', world: home, peak: true, pad: 0.8,
  ir: { loc: 'living room, by the table', purpose: 'turn: fidgeting, Tess rings the brass bell', chars: ['tess'], not_literal: ['fidgeted'] },
  do: [face('tess', 'worried', 'start'), ev('pickup', { who: 'tess', prop: 'bell', at: 'w:fidgeted', shots: false }), sfx('bell', 'w:Clang', 1.0), flash('w:Clang', { dur: 0.25, alpha: 0.6 }), shake('w:Clang', { dur: 0.4, amp: 0.012 }), badge('RINGS', '3', 'w:Clang'), face('tess', 'surprise', 'w:Clang')],
  shots: [shot.medium(['tess'], 'Tess fidgets by the table; the brass bell is at her side', 'start', { profile: true }),
          shot.punch('tess', 'Clang: the bell in her hand rings', 'w:Clang')] });

// 7b TURN: the number on screen becomes the real count; the rule re-explained.
st.beat({ job: 'turn', line: 'That was ring three. The third ring belongs to the house.', world: home, peak: true, pad: 1.0,
  ir: { loc: 'living room', purpose: 'turn: ring three was the house, not the visitor', chars: ['dad', 'tess', 'pia'], not_literal: ['belongs'] },
  do: [turn('tess', 0, 'start'), arm('tess', 'R', 'up', 'start'), face('dad', 'shock', 'start'), em('shock', 'dad', 'w:ring'), vig('w:third', { dur: 0.8, alpha: 0.4 }), face('tess', 'proud', 'w:third'), body('tess', 'proud', 'w:belongs'), arm('pia', 'R', 'forward', 'w:house')],
  shots: [shot.punch('dad', 'Dad understands: the third ring is the house', 'start'),
          shot.hero(['tess'], 'Tess holds up the bell: it was always hers to ring', 'w:third'),
          S(['pia'], 'full', 'w:house', 'the girl at the door reaches for the handle: she was waiting for the bell', { back: true, move: { kind: 'snap', amount: 0.2, dur: 0.3 } })] });

// 8 PAYOFF: the girl steps in, tips her cap, hands over the kite.
st.beat({ job: 'payoff', line: 'In stepped the girl, who tipped her cap and handed over the kite. She had waited for that bell.', world: home, peak: true, pad: 1.2,
  ir: { loc: 'living room', purpose: 'payoff: Pia crosses the room and hands the parcel to Tess', chars: ['pia', 'tess', 'dad'], not_literal: ['waited'] },
  do: [prop('bell', [0.1, 0.9, 0.6], 'start'), em('hop', 'tess', 'start'), face('tess', 'surprise', 'start'), walk('pia', [0.8, 1.6], 'start', { speed: 2.8 }), turn('pia', 'toward:tess', 'w:had'), arm('pia', 'R', 'salute', 'w:tipped'), face('pia', 'smile', 'w:tipped'), prop('parcel', { char: 'tess', socket: 'handR' }, 'w:kite'),
       face('tess', 'happy', 'w:kite'), arm('tess', 'both', 'hold_out', 'w:kite'), face('dad', 'smile', 'w:kite'), flash('w:kite', { dur: 0.2, alpha: 0.4 }), face('pia', 'proud', 'w:waited'), body('pia', 'proud', 'w:waited')],
  shots: [shot.track('pia', 'the girl crosses the room toward the family', 'start', { move: { kind: 'follow' } }),
          shot.closeup('pia', 'the girl tips her cap', 'w:tipped', { angle: 'low' }),
          S(['tess', 'pia'], 'full', 'w:kite', 'the hand-over: Tess takes the kite from the girl', { hold: true, move: { kind: 'push', amount: 0.06 } }),
          shot.closeup('pia', 'Pia, who waited for the bell all along', 'w:waited')] });

// 9 BUTTON: first frame again, with one detail changed: Tess already holds the bell.
st.beat({ job: 'button', line: 'Tess answers the doorbell on the third ring, so fast the house seems to ring itself.', world: home, pad: 1.0,
  ir: { loc: 'living room', purpose: 'button: the hook framing again, Tess ready with the bell', chars: ['tess', 'dad'], not_literal: ['seems', 'ring'] },
  do: [prop('parcel', [0.7, 1.05, 0.5], 'start'), prop('bell', { char: 'tess', socket: 'handR' }, 'start'), arm('tess', 'R', 'up', 'start'), face('tess', 'grin', 'start'), face('dad', 'proud', 'start'), sfx('ding', 't:0.3', 0.8), em('hop', 'tess', 't:0.4'), sfx('ding', 't:0.9', 0.8), sfx('bell', 't:1.5', 0.9), em('cheer', 'tess', 'w:fast'), fade('end', { dur: 1.0 })],
  shots: [S(['tess', 'dad'], 'full', 'start', 'the hook framing again, but Tess is ready with the bell', {}),
          shot.closeup('tess', 'Tess grins: she is first to the bell', 'w:fast'),
          shot.master(['tess', 'dad'], 'end on the room, still', 'w:house', { hold: true })] });

st.write(); console.log('wrote', dir, '-> next: node engine/tools/build_story.mjs', dir);
