// r4-sofa: nobody sits on the left cushion. Twist: it hides Grandma's birthday present, and Grandma has known all along.
import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { Story, face, em, arm, body, stance, walk, turn, look, speak, fx, sfx, flash, shake, vig, badge, prop, ev, S, shot } from '/projects/sandbox/roblx/engine/tools/dsl.mjs';
const dir = path.dirname(fileURLToPath(import.meta.url));

const st = new Story(dir, {
  title: 'The Left Cushion', profile: 'warm',
  voice: { name: 'en-US-AvaNeural', rate: '+8', pitch: '+0Hz' },
  cast: {
    gran: { name: 'Grandma', role: 'the birthday woman who already knows, and guards the surprise anyway', height_m: 1.5, look: { body: 'old', top: { kind: 'sweater', color: '#9a86c9' }, pants: { kind: 'skirt', color: '#4a3b52' }, hair: { style: 'bun', color: '#d9d9d9' }, wear: ['glasses'] } },
    mum: { name: 'Mum', role: 'keeps the cushion rule with a straight face', height_m: 1.7, look: { body: 'woman', top: { kind: 'blouse', color: '#2f4b8f' }, pants: { kind: 'plain', color: '#2b2f3c' }, hair: { style: 'long', color: '#2a1a12' } } },
    dad: { name: 'Dad', role: 'reads on the right cushion, worst liar in the house', height_m: 1.82, look: { body: 'man', top: { kind: 'polo', color: '#7a3b8f' }, pants: { kind: 'plain', color: '#555a66' }, hair: { style: 'messy', color: '#5a3a1c' }, wear: ['beard'] } },
    juno: { name: 'Juno', role: 'the kid who blocks the way', height_m: 1.2, look: { body: 'girl', top: { kind: 'hoodie', color: '#f2b705' }, pants: { kind: 'jeans', color: '#2b3a5c' }, hair: { style: 'pigtails', color: '#3a2418' } } },
    teo: { name: 'Teo', role: 'cousin who only wants a seat and cannot hear anyone', height_m: 1.65, look: { body: 'boy', top: { kind: 'jacket', color: '#1f9d8a' }, pants: { kind: 'jeans', color: '#222733' }, hair: { style: 'spiky', color: '#1b1b1b' }, wear: ['headphones', 'backpack'] } },
  },
  props: {
    present: { kind: 'box', size_m: 0.38, color: '#d94f4f', start: { world: [-2.4, 0.5, -3.6] } },   // hidden inside the left cushion until the turn
    cookie: { kind: 'cookie', size_m: 0.14 },
  },
});
const home = st.world('home', 'home_in', 'interior');
const L = -2.4, R = -0.8;   // x of the left and right sofa cushion; the sofa faces +z

// 0 hook: Grandma starts to sit, stops, and goes away. Dad sits on the right cushion.
st.beat({ job: 'hook', line: 'In this house, nobody sits on the left cushion. Not even Grandma.', world: home,
  place: { gran: { at: [L, -3.0], rotY: 0 }, dad: { at: [R, -3.2], rotY: 0 }, mum: { at: [-3.0, -0.6], rotY: 0.6 } },
  ir: { loc: 'living room at the sofa', purpose: 'hook: Grandma almost sits on the left cushion and stops', chars: ['gran', 'dad'], not_literal: ['sits'] },
  do: [stance('dad', 'sit', 'start'), face('dad', 'smile', 'start'), stance('gran', 'crouch', 'start'), sfx('pop', 'start', 0.5),
    em('freeze', 'gran', 'w:nobody'), face('gran', 'surprise', 'w:nobody'), stance('gran', 'stand', 'w:left'), face('gran', 'sly', 'w:Not'),
    walk('gran', [-4.3, -2.2], 'w:cushion', { speed: 1.5 })],
  shots: [S(['gran'], 'full', 'start', 'the strange thing on a person: Grandma hovers over the left cushion', { newPlace: true, move: { kind: 'push', amount: 0.05 } }),
    shot.closeup('gran', 'she stops herself, and her face is not scared: it is sly (clue 1)', 'w:nobody'),
    shot.medium('gran', 'Grandma steps away from the sofa', 'w:Not')] });

// 1 rule
st.beat({ job: 'rule', line: 'Mum says it is broken. It looks fine. Everyone keeps an arm away from it.', world: home,
  place: { juno: { at: [-4.6, -1.0], rotY: 1.2 } },
  ir: { loc: 'living room', purpose: 'rule: Mum calls the cushion broken, everyone keeps clear', chars: ['mum', 'juno', 'dad'], not_literal: ['looks'] },
  do: [face('mum', 'neutral', 'start'), em('point', 'mum', 'w:broken', { dur: 0.9 }), face('mum', 'smug', 'w:fine'), arm('mum', 'L', 'hold_out', 'w:Everyone'),
    face('dad', 'worried', 'w:Everyone'), body('dad', 'lean_back', 'w:arm'),
    walk('juno', [-3.5, -1.7], 'w:Everyone', { speed: 0.9 }), arm('juno', 'both', 'behind_back', 'w:arm')],
  shots: [shot.medium('mum', 'Mum states the rule with a straight face', 'start'),
    S(['sofa', 'dad'], 'wide', 'w:fine', 'the cushion looks perfectly fine, Dad sits on the other side', { move: { kind: 'push', amount: 0.04 } }),
    shot.reaction('juno', 'Juno tucks her hands away: everyone keeps clear', 'w:Everyone')] });

// 2 want: Teo arrives with headphones
st.beat({ job: 'want', line: 'Then cousin Teo arrives after a very long trip. He wants one soft seat, and he wears headphones.', world: home,
  place: { teo: { at: 'door', rotY: 3.14 } },
  ir: { loc: 'living room door', purpose: 'want: Teo wants a seat, flaw: headphones', chars: ['teo'], not_literal: ['trip'] },
  do: [face('teo', 'sleepy', 'start'), walk('teo', [-1.0, 1.5], 'start', { speed: 1.4 }), body('teo', 'slouch', 'start', 1.5), em('nod', 'teo', 'w:headphones', { dur: 0.8 })],
  shots: [S(['teo'], 'full', 'start', 'Teo comes through the door, tired, backpack on', { newPlace: false, profile: true, move: { kind: 'follow' } }),
    shot.master(['teo'], 'Teo crosses the whole room, small and tired', 'w:after'),
    shot.closeup('teo', 'his face says he wants a seat', 'w:soft')] });

// 3 crisis
st.beat({ job: 'crisis', line: 'He walks straight toward the left cushion, and the whole family sees it.', world: home,
  do: [walk('teo', [L, 0.0], 'start', { speed: 1.4 }), face('mum', 'scared', 'w:straight'), face('dad', 'scared', 'w:whole'), face('juno', 'shock', 'w:family'), face('gran', 'sly', 'w:family'), em('gulp', 'dad', 'w:sees', { dur: 0.9 })],
  peak: false,
  ir: { loc: 'living room', purpose: 'crisis: Teo heads for the left cushion, the family sees it', chars: ['teo', 'mum', 'dad', 'juno'], not_literal: ['sees'] },
  shots: [S(['teo', 'sofa'], 'full', 'start', 'Teo heads for the left cushion (seen from behind, the sofa ahead)', { back: true, move: { kind: 'push', amount: 0.05 } }),
    shot.punch('mum', 'Mum sees it', 'w:whole'),
    shot.medium('dad', 'Dad sees it and gulps (full body: a face crop on a seated person cuts the head off)', 'w:sees')] });

// 4 try 1: Dad shouts, headphones win
st.beat({ job: 'try', line: 'Dad shouts his name. The headphones win.', world: home,
  ir: { loc: 'living room', purpose: 'try 1: Dad shouts, Teo cannot hear', chars: ['dad', 'teo'] },
  do: [arm('dad', 'R', 'stop', 'w:shouts'), body('dad', 'lean_fwd', 'w:shouts'), face('dad', 'angry', 'w:shouts'), walk('teo', [L, -1.1], 'start', { speed: 1.2 }), em('nod', 'teo', 'w:headphones', { dur: 0.8 })],
  shots: [shot.medium('dad', 'Dad shouts from the sofa', 'start'), shot.reaction('teo', 'Teo nods to his music and does not hear', 'w:headphones')] });

// 5 try 2: Juno runs ahead
st.beat({ job: 'try', line: 'Juno runs ahead and spreads her arms. Teo steps around her.', world: home,
  ir: { loc: 'living room', purpose: 'try 2: Juno blocks, Teo steps around', chars: ['juno', 'teo'] },
  do: [walk('juno', [L, -1.7], 'start', { run: true }), turn('juno', 0, 'w:ahead'), arm('juno', 'both', 'out', 'w:spreads'), face('juno', 'determined', 'w:spreads'),
    walk('teo', [-1.7, -2.4], 'w:spreads'), em('facepalm', 'juno', 'w:around', { dur: 0.9 })],
  shots: [shot.profile('juno', 'Juno runs to the cushion', 'start'), shot.medium('juno', 'Juno spreads her arms in front of the cushion', 'w:spreads'), S(['teo'], 'full', 'w:steps', 'Teo steps round her toward the sofa (seen from behind)', { back: true, move: { kind: 'push', amount: 0.04 } }), shot.reaction('juno', 'she fails: he is already past', 'w:around')] });

// 6 try 3: Grandma offers a cookie
st.beat({ job: 'try', line: 'Grandma offers a cookie. Teo takes it and keeps going.', world: home, pad: 1.5,
  ir: { loc: 'living room', purpose: 'try 3: Grandma offers a cookie, Teo takes it and keeps going', chars: ['gran', 'teo'], not_literal: ['offers'] },
  do: [walk('gran', [-3.2, -2.5], 'start', { speed: 1.4 }), prop('cookie', { char: 'gran', socket: 'handR' }, 'start'), arm('gran', 'R', 'hold_out', 'w:offers'), face('gran', 'smile', 'w:offers'),
    prop('cookie', { char: 'teo', socket: 'handR' }, 'w:takes'), face('teo', 'happy', 'w:takes'), em('nod', 'gran', 'w:takes', { dur: 0.8 }), walk('teo', [L, -3.2], 'w:it', { speed: 0.7 }), turn('gran', 'toward:teo', 'w:cookie'), turn('teo', 0, 't:4.5')],
  shots: [shot.profile('gran', 'Grandma walks to Teo with the cookie', 'start'), S(['teo', 'gran'], 'full', 'w:takes', 'Teo takes the cookie and does not stop (over Teo)', { back: true, angle: 'high', move: { kind: 'push', amount: 0.04 } })] });

// 7 turn: Teo sits, something crinkles, it is a present
st.beat({ job: 'turn', line: 'He sits. Something crinkles. It is a present, and the tag says Grandma.', world: home, peak: true, pad: 0.6,
  ir: { loc: 'the left cushion', purpose: 'turn: Teo sits, finds a present with a tag for Grandma', chars: ['teo'] },
  do: [stance('teo', 'sit', 'w:sits'), sfx('thump', 'w:sits', 0.6), sfx('stinger', 'w:crinkles', 0.7), shake('w:crinkles', { dur: 0.4, amp: 0.4 }), flash('w:crinkles', { dur: 0.2, alpha: 0.4 }),
    face('teo', 'surprise', 'w:crinkles'), em('shock', 'teo', 'w:crinkles', { dur: 0.9 }), stance('teo', 'stand', 'w:present'), prop('present', { char: 'teo', socket: 'handR' }, 'w:present'), arm('teo', 'R', 'hold_out', 'w:present'), badge('TO', 'GRANDMA', 'w:tag'), em('nod', 'gran', 'w:Grandma', { dur: 0.8 })],
  shots: [shot.hero('teo', 'Teo drops onto the left cushion', 'start'), shot.punch('teo', 'he hears the crinkle', 'w:crinkles'), shot.medium('teo', 'he holds up the present and the tag', 'w:present', { angle: 'low' }), shot.reaction('gran', 'the tag says Grandma: she watches, calm', 'w:Grandma')] });

// 8 payoff: Grandma has known since Tuesday
st.beat({ job: 'payoff', line: 'Grandma shakes it by her ear. She has known since Tuesday.', world: home, peak: true, pad: 1.4,
  ir: { loc: 'living room', purpose: 'payoff: Grandma is calm, the family is stunned, she has known', chars: ['gran', 'mum', 'dad', 'juno', 'teo'], not_literal: ['known'] },
  do: [turn('gran', 0, 'start'), prop('present', { char: 'gran', socket: 'handR' }, 'start'), arm('gran', 'R', 'on_cheek', 'w:shakes'), face('gran', 'smug', 'w:ear'),
    flash('w:known', { dur: 0.2, alpha: 0.35 }), shake('w:known', { dur: 0.3, amp: 0.3 }), arm('gran', 'L', 'hand_on_chest', 'w:Tuesday'), face('mum', 'shock', 'w:known'), face('dad', 'shock', 'w:known'), face('juno', 'shock', 'w:known'), em('shock', 'mum', 'w:known', { dur: 0.9 })],
  shots: [shot.hero('gran', 'Grandma shakes the present by her ear', 'start'), shot.punch('gran', 'Grandma smiles: she has known', 'w:has'), shot.master(['mum', 'dad', 'juno'], 'the family stares: she knew', 'w:Tuesday', { crowd: true, hold: true })] });

// 9 button
st.beat({ job: 'button', line: 'Now nobody sits on the right cushion. Juno says it is broken.', world: home,
  ir: { loc: 'living room', purpose: 'button: the rule moves to the right cushion; Juno has her own secret', chars: ['juno', 'dad'], not_literal: ['sits'] },
  do: [stance('dad', 'stand', 'start'), walk('dad', [0.6, -1.9], 'w:nobody'), walk('juno', [-1.2, -2.3], 'w:nobody'), turn('juno', 0, 'w:cushion'), face('juno', 'sly', 'w:Juno'), arm('juno', 'R', 'hand_on_hip', 'w:Juno'), face('dad', 'confused', 'w:broken'), em('laugh', 'juno', 'w:broken', { dur: 0.9 })],
  shots: [shot.reaction('dad', 'Dad leaves the right cushion: nobody sits there now', 'start'), S(['juno'], 'full', 'w:says', 'Juno guards the right cushion', {}), shot.reaction('juno', 'her face gives it away', 'w:broken')] });

st.write(); console.log('wrote', dir);
