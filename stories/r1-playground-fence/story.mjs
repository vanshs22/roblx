// One Kid at the Board. Card: storycard.md. Run: node story.mjs, then node engine/tools/build_story.mjs <dir>
import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { Story, face, em, arm, body, stance, walk, turn, look, sfx, flash, shake, prop, S, shot } from '/projects/sandbox/roblx/engine/tools/dsl.mjs';
const dir = path.dirname(fileURLToPath(import.meta.url));

const st = new Story(dir, {
  title: 'One Kid at the Board', profile: 'warm',
  voice: { name: 'en-US-AvaNeural', rate: '+8', pitch: '+0Hz' },
  cast: {
    pia: { name: 'Pia', role: 'new girl who must know the secret and cannot wait', height_m: 1.25, look: { body: 'girl', top: { kind: 'hoodie', color: '#e8452c' }, pants: { kind: 'jeans', color: '#2b3a55' }, hair: { style: 'pigtails', color: '#1a1210' }, wear: ['headband'] } },
    dev: { name: 'Dev', role: 'the keeper of the loose board; smug, splits everything', height_m: 1.38, look: { body: 'boy', top: { kind: 'jacket', color: '#5b3fb0' }, pants: { kind: 'jeans', color: '#2b2f3c' }, hair: { style: 'buzz', color: '#2a1a12' }, wear: ['cap', 'backpack'] } },
    tomas: { name: 'Tomas', role: 'rival spy who is always eating', height_m: 1.2, look: { body: 'chubby', top: { kind: 'sweater', color: '#d9a31b' }, pants: { kind: 'shorts', color: '#3b3b3b' }, hair: { style: 'curlymop', color: '#4a2a14' }, wear: ['nerd'] } },
    wren: { name: 'Wren', role: "Dev's tiny shadow who gets half of everything", height_m: 1.0, look: { body: 'girl', top: { kind: 'overalls', color: '#7fb8e8' }, pants: { kind: 'plain', color: '#7fb8e8' }, hair: { style: 'bun', color: '#7a4a22' }, wear: ['bow'] } },
  },
  props: { loaf: { size_m: 0.4, start: { world: [0, -6, 0] } } }   // a prop with no start is drawn from t=0 at its first stage (the loaf showed in frame 1); underground hides it until the turn,
});
const yard = st.world('yard', 'playground', 'day');
const gold = st.world('gold', 'playground', 'golden');
// The keeper works at the LEFT side fence (x = -16) so people face it in profile (the camera solver refuses faces turned more than 100 deg from the lens;
// a fence at the back, z = -10, put every camera behind the fence). rotY +pi/2 faces +x (right), -1.3 faces left and a little toward the lens.
const FENCE = -1.3, AWAY = Math.PI / 2;
// every shot at the fence is side-on (the solver puts the camera in front of a face, which here is behind the fence)
const beat = (o, side = true) => st.beat({ ...o, shots: o.shots.map(x => (side ? { profile: true, ...x } : x)) });

// 0 hook: the strange thing on a person in frame 1: Dev bent at the loose board, a creak inside 1.5 s
beat({ job: 'hook', line: 'In this town, only one kid at a time may know what hides behind the loose fence board.', pad: 0.5, world: yard,
  place: { dev: { at: [-15, 1], rotY: FENCE }, wren: { at: [-13.9, 1.9], rotY: FENCE }, tomas: { at: [-11.4, 1.9], rotY: FENCE }, pia: { at: [-13.2, 0.2], rotY: FENCE } },
  ir: { loc: 'playground fence', purpose: 'hook: the keeper at the loose board, three kids who may not know', chars: ['dev', 'pia'], not_literal: ['hides'] },
  do: [sfx('creak', 'start', 0.8), face('dev', 'smug'), body('dev', 'look_back', 'start'), arm('dev', 'R', 'forward', 'start'), face('pia', 'thinking', 'w:one'), em('think', 'pia', 'w:one'), arm('dev', 'L', 'hand_on_hip', 'w:know'), em('nod', 'dev', 'w:fence'), em('shake_head', 'wren', 'w:fence'), face('wren', 'confused', 'w:know'), face('tomas', 'sly', 'w:know'), em('think', 'tomas', 'w:loose')],
  shots: [shot.establish('dev', 'frame 1: the keeper bent at the loose board', 'start', { lens: 40 }), shot.closeup('pia', 'Pia, who does not know, stares', 'w:one'), shot.medium('dev', 'the one kid who knows', 'w:know'), shot.closeup('dev', 'smug: he is the one', 'w:loose'), shot.master(['dev', 'wren'], 'the fence behind them', 'w:fence')] });

// 1 rule
beat({ job: 'rule', line: 'That kid is Dev. Each noon he kneels at the board, and nobody may look.', pad: 0.5, world: yard,
  ir: { loc: 'playground fence', purpose: 'rule: Dev kneels, the others turn away, Pia looks anyway', chars: ['dev', 'wren', 'tomas', 'pia'] },
  do: [body('dev', 'look_back', 'start'), em('proud', 'dev', 'w:is'), stance('dev', 'kneel', 'w:kneels'), face('dev', 'neutral', 'w:kneels'), turn('wren', 0.3, 'w:nobody'), turn('tomas', 0.3, 'w:nobody'), face('wren', 'worried', 'w:nobody'), look('pia', 'dev', 'w:look', { dur: 1.0 }), face('pia', 'sly', 'w:look'), arm('pia', 'R', 'on_chin', 'w:look')],
  shots: [shot.closeup('dev', 'name the keeper: the cap kid', 'start'), shot.profile('dev', 'the example: he kneels at the board', 'w:kneels', { move: { kind: 'push', amount: 0.05 } }), shot.medium('wren', 'nobody looks: she turns away', 'w:nobody', { profile: false, move: { kind: 'push', amount: 0.05 } }), shot.closeup('pia', 'except Pia', 'w:look')] });

// 2 want
beat({ job: 'want', line: 'Pia, the new girl, wanted that secret more than lunch. She was terrible at waiting.', pad: 0.5, world: yard,
  ir: { loc: 'playground', purpose: 'want and flaw: Pia must know and cannot wait', chars: ['pia'], not_literal: ['waiting'] },
  do: [turn('pia', 0.15, 'start'), em('think', 'pia', 'w:Pia'), face('pia', 'determined', 'w:wanted'), arm('pia', 'both', 'fist_up', 'w:wanted'), face('pia', 'annoyed', 'w:terrible'), em('hop', 'pia', 'w:waiting')],
  shots: [shot.medium('pia', 'meet the new girl in the loudest hoodie', 'start', { move: { kind: 'push', amount: 0.05 } }), shot.closeup('pia', 'she wants it', 'w:wanted'), shot.medium('pia', 'she bounces: no patience', 'w:terrible')] }, false);

// 3 crisis
beat({ job: 'crisis', line: 'On Friday Dev would choose the next kid. Pia was not on his list.', pad: 0.6, world: yard,
  ir: { loc: 'playground', purpose: 'crisis: Dev will pick Tomas, not Pia', chars: ['dev', 'tomas', 'pia'], not_literal: ['know'] },
  do: [stance('dev', 'stand', 'start'), turn('dev', 0.5, 'w:choose'), em('point', 'dev', 'w:choose'), face('tomas', 'happy', 'w:choose'), face('pia', 'worried', 'w:Pia'), em('gulp', 'pia', 'w:Pia'), face('pia', 'sad', 'w:list'), body('pia', 'slouch', 'w:list')],
  shots: [shot.master(['dev', 'tomas'], 'Dev stands and picks the next kid', 'start', { move: { kind: 'push', amount: 0.05 } }), shot.medium('pia', 'Pia, left out', 'w:Pia', { profile: false }), shot.reaction('pia', 'the cost lands on her face', 'w:list', { profile: false })] });

// 4 try 1: bribe
beat({ job: 'try', line: 'First she offered Dev her cookie. He tore it, gave half to Wren, and said no.', pad: 0.5, world: yard,
  ir: { loc: 'playground fence', purpose: 'try 1: a bribe; clue 1: Dev splits everything', chars: ['pia', 'dev', 'wren'] },
  do: [turn('dev', 0.3, 't:1.4'), arm('pia', 'R', 'hold_out', 'w:offered'), face('pia', 'smile', 'w:offered'), arm('dev', 'both', 'forward', 'w:tore'), face('dev', 'smug', 'w:tore'), arm('dev', 'R', 'hold_out', 'w:gave'), face('wren', 'happy', 'w:gave'), em('shake_head', 'dev', 'w:no'), face('pia', 'sad', 'w:no'), turn('pia', 0.3, 'w:tore')],
  shots: [S(['pia', 'dev'], 'full', 'start', 'the offer: Pia holds out the cookie to Dev', { move: { kind: 'push', amount: 0.05 } }), shot.closeup('dev', 'he tears it', 'w:tore'), S(['dev', 'wren'], 'full', 'w:gave', 'clue: he shares half with Wren', { move: { kind: 'push', amount: 0.05 } }), shot.reaction('pia', 'the no lands', 'w:said', { profile: false })] });

// 5 try 2: spy; Tomas chews (clue 2)
beat({ job: 'try', line: 'Next she ran behind the swings at noon. Tomas crouched beside her, chewing so loudly that Dev froze.', pad: 0.5, world: yard,
  ir: { loc: 'playground swings', purpose: 'try 2: spying from behind the swings; clue 2: Tomas chews at noon', chars: ['pia', 'tomas', 'dev'], not_literal: ['loudly'] },
  do: [turn('dev', FENCE, 't:0.5'), stance('dev', 'kneel', 't:1.0'), walk('pia', [-10.8, -0.6], 't:0.15', { run: true }), walk('tomas', [-9.6, -0.4], 'start', { run: true }), stance('pia', 'crouch', 'w:crouched'), stance('tomas', 'crouch', 'w:crouched'), turn('tomas', 0.3, 'w:Tomas'), turn('pia', 0.3, 'w:Tomas'), face('tomas', 'happy', 'w:chewing'), em('nod', 'tomas', 'w:chewing'), body('dev', 'look_back', 'w:that'), em('freeze', 'dev', 'w:froze'), face('dev', 'shock', 'w:froze')],
  shots: [shot.master('pia', 'Pia runs to hide behind the swings', 'start', { profile: true }), S(['pia', 'tomas'], 'full', 'w:crouched', 'two spies behind the swings', { move: { kind: 'push', amount: 0.05 } }), shot.closeup('tomas', 'he is eating at noon (clue)', 'w:chewing'), shot.punch('dev', 'Dev freezes', 'w:froze')] });

// 6 try 3: the board will not move
beat({ job: 'try', line: 'Last, she grabbed the loose board and pulled. Something on the other side pulled back.', pad: 0.6, lead: 2.0, world: yard,
  ir: { loc: 'playground fence', purpose: 'try 3: she pulls the board and something pulls back; Dev is calm (clue 3)', chars: ['pia', 'dev'], not_literal: ['something'] },
  do: [stance('dev', 'stand', 'start'), turn('dev', 0.1, 't:0.6'), arm('dev', 'both', 'behind_back', 't:0.8'), face('dev', 'smug', 't:0.8'), stance('pia', 'stand', 'start'), walk('pia', [-14.9, -0.5], 't:0.3', { run: true }), arm('pia', 'both', 'forward', 'w:grabbed'), body('pia', 'lean_back', 'w:pulled'), face('pia', 'determined', 'w:pulled'), face('pia', 'shock', 'w:something'), body('pia', 'look_back', 'w:something'), em('recoil', 'pia', 'w:back'), sfx('thump', 'w:back', 0.9)],
  shots: [shot.master('pia', 'she runs back to the board', 'start', { profile: true }), shot.medium('pia', 'she grabs the board', 'w:she', { move: { kind: 'push', amount: 0.05 } }), shot.closeup('pia', 'she hauls on it', 'w:pulled'), shot.punch('pia', 'something pulls back', 'w:something'), shot.medium('dev', 'Dev calm, arms behind his back: he knew', 'w:back', { profile: false, move: { kind: 'push', amount: 0.05 } })] });

// 7 turn (new world: golden, the warm truth). Dev holds the loaf.
beat({ job: 'turn', line: 'The baker was holding it shut. Behind it: one shelf, one warm loaf, and a gap one kid wide.', pad: 0.8, world: gold, newWorld: true, peak: true, mood: 'golden',
  place: { pia: { at: [-15, 1.2], rotY: 0.3, pose: 'stand' }, dev: { at: [-13.4, 1.2], rotY: -AWAY, pose: 'stand' }, tomas: { at: [-11.6, 2.2], rotY: FENCE, pose: 'stand' }, wren: { at: [-12.6, 0.2], rotY: FENCE, pose: 'stand' } },
  ir: { loc: 'playground fence', purpose: 'turn: the loaf appears in Dev hands; the board was a baker, a shelf, a loaf', chars: ['pia', 'dev'], not_literal: ['holding', 'shut'] },
  do: [stance('tomas', 'stand', 'start'), face('pia', 'shock', 'start'), flash('t:0.8', { dur: 0.4, alpha: 0.7 }), shake('t:0.8', { dur: 0.35, amp: 0.3 }), em('recoil', 'pia', 't:0.8'), face('dev', 'smile', 'w:Behind'), prop('loaf', { char: 'dev', socket: 'handL' }, 'w:shelf'), arm('dev', 'L', 'hold_out', 'w:shelf'), face('pia', 'surprise', 'w:loaf'), em('gulp', 'pia', 'w:gap'), face('pia', 'love', 'w:wide')],
  shots: [S(['pia', 'dev'], 'wide', 'start', 'new place: the same fence, now in golden light', { newPlace: true, profile: false, move: { kind: 'push', amount: 0.05 } }), shot.punch('pia', 'she realises what pulled back', 't:0.8', { profile: false }), shot.hero('dev', 'the loaf rises in his hand', 'w:shelf', { move: { kind: 'rise', amount: 0.05 } }), shot.closeup('pia', 'wonder: one kid wide', 'w:gap', { profile: false })] });

// 8 payoff: shown, then named
beat({ job: 'payoff', line: 'Dev tore the loaf in ten, and Pia got the first piece.', pad: 1.0, world: gold, peak: true,
  ir: { loc: 'playground fence', purpose: 'payoff: the secret is shared, Pia gets the first piece', chars: ['dev', 'pia', 'tomas', 'wren'] },
  do: [arm('dev', 'both', 'hold_out', 'start'), face('dev', 'proud', 'start'), em('cheer', 'tomas', 'w:ten'), em('cheer', 'wren', 'w:ten'), face('tomas', 'grin', 'w:ten'), face('wren', 'happy', 'w:ten'), prop('loaf', { char: 'pia', socket: 'handR' }, 'w:Pia'), face('pia', 'love', 'w:Pia'), arm('pia', 'R', 'hold_out', 'w:Pia'), flash('w:Pia', { dur: 0.3, alpha: 0.5 }), sfx('sparkle', 'w:first', 0.7)],
  shots: [shot.master(['dev', 'pia'], 'the geography: the fence, Dev, Pia', 'start'), S(['tomas', 'wren'], 'full', 'w:ten', 'they cheer', { move: { kind: 'push', amount: 0.05 } }), shot.closeup('pia', 'Pia with the first piece, held', 'w:Pia', { hold: true, profile: false })] });

// 9 button: callback to frame 1, one detail changed (the keeper is Pia; Dev looks away)
beat({ job: 'button', line: "On Friday the board was Pia's. The baker already knew her name.", pad: 1.3, world: gold,
  ir: { loc: 'playground fence', purpose: 'button: Pia is the new keeper; callback to frame 1', chars: ['pia', 'dev'], not_literal: ['knew'] },
  do: [turn('pia', FENCE, 'start'), stance('pia', 'kneel', 't:0.4'), body('pia', 'look_back', 't:0.8'), turn('dev', 0.3, 'start'), turn('tomas', 0.3, 'start'), turn('wren', 0.3, 'start'), face('pia', 'smile', 'w:baker'), em('nod', 'pia', 'w:baker'), em('knock', 'pia', 'w:name'), sfx('thud', 'w:name', 0.7)],
  shots: [shot.master(['pia', 'dev'], 'frame 1 again: a kid kneels at the board, the others look away', 'start'), shot.closeup('pia', 'she smiles: the baker knows her', 'w:baker', { profile: false }), S(['pia'], 'wide', 'w:name', 'last still: the board is hers', { hold: true, move: { kind: 'push', amount: 0.04 } })] });

st.write(); console.log('wrote', dir);
