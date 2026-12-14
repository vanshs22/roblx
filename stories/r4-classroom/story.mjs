// Friday Homework. Card: storycard.md. Run: node story.mjs
import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { Story, extras, face, em, arm, body, stance, walk, turn, look, sfx, flash, shake, vig, prop, S, shot } from '/projects/sandbox/roblx/engine/tools/dsl.mjs';
const dir = path.dirname(fileURLToPath(import.meta.url));

const X = extras('kid', 6, { seed: 5, avoid: ['#e8531f', '#6b4a2f', '#f2c230', '#2f6fd0'] });
// desks (x, z) with a pupil: chair is on the +z side of each desk, pupils face -z (rotY pi) toward the board
const DESKS = { dara: [-1.3, -0.8], ben: [1.3, -0.8], kid1: [-3.9, -0.8], kid2: [3.9, -0.8], kid3: [-3.9, 0.9], kid4: [-1.3, 0.9], kid5: [1.3, 0.9], kid6: [3.9, 0.9] };
const KIDS = Object.keys(DESKS);
const seat = id => ({ at: [DESKS[id][0], DESKS[id][1] + 0.55], rotY: Math.PI });
const pupils = Object.fromEntries(KIDS.map(id => [id, seat(id)]));
const props = { ws: { kind: 'letter', size_m: 0.45, start: { char: 'pell', socket: 'handR' } }, bag: { kind: 'bag', size_m: 0.7 }, bag2: { kind: 'bag', size_m: 0.95 }, cookie: { kind: 'cookie', size_m: 0.22 } };
for (const id of KIDS) props['stk_' + id] = { kind: 'book', size_m: 0.32, start: { world: [DESKS[id][0], 0.8, DESKS[id][1]] } };
// payoff: the stacks end up in a pile at Pell's feet (she stands at 1.3, -1.9)
const PILE = KIDS.map((id, i) => [-0.6 + (i % 4) * 0.4, 0.17 + Math.floor(i / 4) * 0.3, -1.75 - (i % 2) * 0.25]);

const st = new Story(dir, {
  title: 'Friday Homework', profile: 'comedy', props,
  voice: { name: 'en-US-AvaNeural', rate: '+8', pitch: '+0Hz' },
  cast: {
    pell: { name: 'Ms. Pell', role: 'new teacher with forty laminated worksheets', height_m: 1.72, look: { body: 'woman', top: { kind: 'blouse', color: '#e8531f' }, pants: { kind: 'plain', color: '#2b2f3c' }, hair: { style: 'bun', color: '#3a2418' }, wear: ['glasses', 'badge'] } },
    ortiz: { name: 'Mr. Ortiz', role: 'veteran teacher who keeps the Friday rule', height_m: 1.68, look: { body: 'old', top: { kind: 'sweater', color: '#6b4a2f' }, pants: { kind: 'plain', color: '#4a4f57' }, hair: { style: 'buzz', color: '#dcdcdc' }, wear: ['moustache', 'glasses'] } },
    dara: { name: 'Dara', role: 'class leader who grades in red', height_m: 1.25, look: { body: 'girl', top: { kind: 'sweater', color: '#f2c230' }, pants: { kind: 'skirt', color: '#3b3f8f' }, hair: { style: 'pigtails', color: '#2a1a12' } } },
    ben: { name: 'Ben', role: 'the kid who cracks first', height_m: 1.3, look: { body: 'chubby', top: { kind: 'hoodie', color: '#2f6fd0' }, pants: { kind: 'jeans', color: '#2b2f3c' }, hair: { style: 'spiky', color: '#a85a1e' } } },
    ...X.cast,
  },
});
const cls = st.world('class', 'classroom', 'interior_day');
const cls2 = st.world('class2', 'classroom', 'interior_day');
const CROWD = { crowd: true, foreground: X.ids };
const sitAll = KIDS.map(id => stance(id, 'sit', 'start'));

// 0 hook
st.beat({ job: 'hook', line: 'In this town, no teacher gives homework on Fridays. Ms. Pell is about to.', world: cls, pad: 0.5,
  place: { pell: { at: 'board', rotY: 0 }, ortiz: { at: 'teacher', rotY: 0 }, ...pupils },
  ir: { loc: 'a classroom on a Friday morning', purpose: 'hook: Ms. Pell holds a worksheet in front of a frozen class', chars: ['pell', 'ortiz', 'dara', 'ben'], not_literal: ['town', 'gives'] },
  do: [...sitAll, face('pell', 'determined', 'start'), em('nod', 'pell', 'w:town'), em('proud', 'pell', 'w:Pell'), sfx('stinger', 'start', 0.6),
    face('dara', 'shock', 'w:homework'), em('freeze', 'dara', 'w:homework'), face('ben', 'scared', 'w:homework'), em('freeze', 'ben', 'w:homework'),
    face('ortiz', 'worried', 'w:Pell'), arm('ortiz', 'R', 'on_mouth', 'w:Pell'), face('pell', 'smug', 'w:about'), flash('w:about', { dur: 0.25, alpha: 0.35 })],
  shots: [shot.hero('pell', 'frame 1: Ms. Pell holds her worksheet over a silent class, the strange thing on a person', 'start', { foreground: ['ben'] }),
    shot.reaction('dara', 'Dara freezes at the word homework', 'w:homework'),
    shot.medium('pell', 'Ms. Pell lifts the sheet', 'w:Fridays'),
    shot.punch('pell', 'her smug face lands on "about to"', 'w:about')] });

// 1 rule (clue 1: the heavy bag)
st.beat({ job: 'rule', line: 'Mr. Ortiz has obeyed that for thirty years. Each Friday, he goes home bent under a heavy bag.', world: cls, pad: 0.5,
  ir: { loc: 'classroom, Ortiz by his desk', purpose: 'rule: the veteran obeys; his heavy bag is clue 1', chars: ['ortiz'], not_literal: ['obeyed', 'goes', 'home'] },
  do: [prop('bag', { char: 'ortiz', socket: 'handR' }, 'start'), face('ortiz', 'sleepy', 'w:Ortiz'), em('shake_head', 'ortiz', 'w:Ortiz'), em('nod', 'ortiz', 'w:thirty'), body('ortiz', 'slouch', 'w:for'),
    arm('ortiz', 'L', 'hold_belly', 'w:Friday'), body('ortiz', 'bow', 'w:bent', 0.8), face('ortiz', 'sad', 'w:bent'), em('tremble', 'ortiz', 'w:heavy'), face('ortiz', 'worried', 'w:bag')],
  shots: [shot.medium('ortiz', 'the old teacher, thirty years of the same rule', 'start'),
    shot.closeup('ortiz', 'thirty years of the rule on his tired face', 'w:thirty'),
    shot.small('ortiz', 'bent double under the bag', 'w:Friday'),
    shot.closeup('ortiz', 'the heavy bag shows on his face', 'w:heavy')] });

// 2 want
st.beat({ job: 'want', line: 'Ms. Pell is new. She laminated forty worksheets and takes no advice.', world: cls, pad: 0.4,
  ir: { loc: 'classroom, Pell at the board', purpose: 'want and flaw: new, over-prepared, deaf to advice', chars: ['pell'], not_literal: ['takes'] },
  do: [face('pell', 'proud', 'w:new'), em('nod', 'pell', 'w:Ms'), arm('pell', 'L', 'hand_on_hip', 'w:laminated'), em('proud', 'pell', 'w:forty'), face('pell', 'smug', 'w:advice'), em('shake_head', 'pell', 'w:advice')],
  shots: [shot.hero('pell', 'new teacher, chin up', 'start'),
    shot.closeup('pell', 'forty worksheets, proud face', 'w:She'),
    shot.medium('pell', 'she holds out the laminated stack', 'w:forty'),
    shot.punch('pell', 'she shakes her head at advice', 'w:advice')] });

// 3 crisis (clue 2: stacks of paper in front of every kid)
st.beat({ job: 'crisis', line: 'Mr. Ortiz begs her to stop. The kids sit stiff behind thick stacks of paper.', world: cls, pad: 0.4,
  ir: { loc: 'classroom: Ortiz crosses to Pell, kids at desks', purpose: 'crisis: the veteran begs, the class sits rigid with stacks', chars: ['ortiz', 'pell', 'dara', 'ben'], not_literal: ['sit'] },
  do: [walk('ortiz', [-0.8, -2.6], 'start', { speed: 1.4 }), face('ortiz', 'worried', 'start'), arm('ortiz', 'L', 'hold_out', 'w:begs'), em('cower', 'ortiz', 'w:stop'),
    face('pell', 'annoyed', 'w:stop'), em('shake_head', 'pell', 'w:stop'), arm('pell', 'L', 'hand_on_hip', 'w:stop'), vig('w:kids', { dur: 0.8, alpha: 0.35 }),
    face('dara', 'worried', 'w:kids'), em('gulp', 'dara', 'w:kids'), face('ben', 'scared', 'w:kids'), em('gulp', 'ben', 'w:stiff')],
  shots: [shot.medium(['ortiz', 'pell'], 'Ortiz crosses to beg Ms. Pell', 'start'),
    shot.reaction('pell', 'she is not listening', 'w:stop'),
    shot.master(['dara', 'ben'], 'the whole class sits rigid, each behind a stack', 'w:kids', CROWD),
    shot.insert('desk_1', 'proof: a thick stack of paper on Dara\'s desk', 'w:of')] });

// 4 try 1: the board
st.beat({ job: 'try', line: 'She writes Page Forty on the board. The class gasps.', world: cls, pad: 0.4,
  ir: { loc: 'classroom, Pell at the board', purpose: 'try 1: she announces homework in chalk; the class gasps', chars: ['pell', 'dara', 'ben'], not_literal: ['gasps'] },
  do: [turn('pell', Math.PI, 'start'), arm('pell', 'R', 'reach_up', 'w:writes'), turn('pell', 0, 'w:class'), arm('pell', 'R', 'down', 'w:class'), face('pell', 'determined', 'w:Page'),
    em('shock', 'dara', 'w:class'), face('dara', 'shock', 'w:gasps'), em('shock', 'ben', 'w:class'), face('ben', 'shock', 'w:gasps'), sfx('stinger', 'w:class', 0.7), flash('w:class', { dur: 0.2, alpha: 0.4 })],
  shots: [S(['pell'], 'wide', 'start', 'she writes with her back to us, the board beyond', { back: true }),
    shot.master(['dara', 'ben'], 'the class gasps together', 'w:board', CROWD),
    shot.punch('ben', 'Ben recoils, mouth open', 'w:gasps')] });

// 5 try 2: hand out the worksheet
st.beat({ job: 'try', line: 'She hands out worksheets. Dara slides hers back, trembling.', world: cls, pad: 0.4,
  ir: { loc: 'classroom, Pell at Dara\'s desk', purpose: 'try 2: she hands Dara a worksheet; Dara returns it shaking', chars: ['pell', 'dara'], not_literal: ['slides'] },
  do: [walk('pell', [-1.3, -1.9], 'start', { speed: 2.2 }), turn('pell', 'toward:dara', 'w:worksheets'), arm('pell', 'R', 'hold_out', 'w:hands'), prop('ws', { char: 'dara', socket: 'handR' }, 'w:worksheets'),
    face('dara', 'scared', 'w:Dara'), em('recoil', 'dara', 'w:worksheets'), arm('dara', 'R', 'forward', 'w:slides'), prop('ws', { char: 'pell', socket: 'handR' }, 'w:back'), em('tremble', 'dara', 'w:trembling'), face('pell', 'confused', 'w:back')],
  shots: [shot.profile('pell', 'she crosses the front row with a worksheet', 'start'),
    shot.ots('dara', 'pell', 'Dara faces the sheet over Ms. Pell\'s shoulder', 'w:worksheets'),
    shot.reaction('dara', 'Dara pushes it back', 'w:slides'),
    shot.closeup('dara', 'Dara trembles', 'w:trembling')] });

// 6 try 3: the cookie
st.beat({ job: 'try', line: 'She offers a cookie. Ben bursts into tears.', world: cls, pad: 0.5,
  ir: { loc: 'classroom, Pell at Ben\'s desk', purpose: 'try 3: a bribe; Ben cries', chars: ['pell', 'ben'], not_literal: ['bursts'] },
  do: [prop('cookie', { char: 'pell', socket: 'handL' }, 'start'), walk('pell', [1.3, -1.9], 'start', { speed: 2.2 }), turn('pell', 'toward:ben', 'w:Ben'), arm('pell', 'L', 'hold_out', 'w:cookie'), face('pell', 'happy', 'w:cookie'),
    face('ben', 'cry', 'w:Ben'), em('sob', 'ben', 'w:bursts'), face('pell', 'confused', 'w:tears'), prop('cookie', [1.3, 0.82, -0.5], 'w:tears')],
  shots: [shot.profile('pell', 'she crosses to Ben holding a cookie', 'start'),
    shot.ots('ben', 'pell', 'Ben looks at the cookie over her shoulder', 'w:cookie'),
    shot.punch('ben', 'Ben bursts into tears', 'w:tears')] });

// 7 turn
st.beat({ job: 'turn', line: 'Then Dara stands, and so does everyone. On Fridays, the kids give the teachers homework.', world: cls, pad: 0.8, peak: true,
  ir: { loc: 'classroom: the class stands holding stacks', purpose: 'turn: Friday is the day the kids give homework to the teachers', chars: ['dara', 'pell', 'ortiz'], not_literal: ['give'] },
  do: [walk('pell', [0, -2.3], 'start'), turn('pell', 0, 'w:everyone'), ...KIDS.map(id => stance(id, 'stand', 'w:stands')), face('dara', 'determined', 'w:stands'), em('nod', 'dara', 'w:everyone'), ...KIDS.map(id => prop('stk_' + id, { char: id, socket: 'handR' }, 'w:everyone')),
    ...KIDS.map(id => arm(id, 'both', 'hold_out', 'w:Fridays')), ...KIDS.map(id => face(id, 'determined', 'w:Fridays')),
    face('pell', 'shock', 'w:Fridays'), em('shock', 'pell', 'w:Fridays'), em('recoil', 'pell', 'w:homework'), face('ortiz', 'smug', 'w:kids'), arm('ortiz', 'both', 'behind_back', 'w:kids'),
    flash('w:Fridays', { dur: 0.3, alpha: 0.5 }), sfx('stinger', 'w:Fridays', 0.8)],
  shots: [shot.hero('dara', 'Dara stands, low angle, the class follows', 'start'),
    shot.master(['dara', 'ben'], 'everyone stands with a stack in their hands', 'w:everyone', CROWD),
    shot.punch('pell', 'Ms. Pell understands', 'w:Fridays'),
    shot.reaction('ortiz', 'Mr. Ortiz folds his arms: he knew', 'w:kids'),
    shot.reveal(['pell'], 'the kids hold out their homework to the teacher', 'w:homework', { crowd: true, foreground: ['dara', 'ben', ...X.ids], move: false })] });

// 8 payoff
st.beat({ job: 'payoff', line: 'Ms. Pell sags under the heaviest bag in town.', world: cls, pad: 0.8, peak: true,
  ir: { loc: 'classroom, Pell with a bag, the pile at her feet', purpose: 'payoff: Ms. Pell now carries the heavy bag Mr. Ortiz always did', chars: ['pell'], not_literal: ['town', 'sags'] },
  do: [...KIDS.map((id, i) => prop('stk_' + id, PILE[i], 'start')), ...KIDS.map(id => arm(id, 'both', 'down', 'start')), ...KIDS.map(id => face(id, 'smile', 'start')),
    em('tremble', 'pell', 'start', { dur: 0.8 }), prop('bag2', { char: 'pell', socket: 'handR' }, 'w:sags'), body('pell', 'bow', 'w:heaviest', 0.9), face('pell', 'sad', 'w:sags'), shake('w:heaviest', { dur: 0.5, amp: 0.5 }), sfx('thud', 'w:heaviest', 0.9)],
  shots: [shot.master(['pell'], 'Ms. Pell alone in the middle of the smiling class, the pile at her feet', 'start', { crowd: true, angle: 'high', foreground: ['dara', 'ben', ...X.ids] }),
    shot.closeup('pell', 'her face under the weight', 'w:sags'),
    shot.small('pell', 'high angle: small under the bag', 'w:heaviest', { hold: true, move: { kind: 'push', amount: 0.05 } })] });

// 9 button (Monday, a second world)
st.beat({ job: 'button', line: 'On Monday, Dara grades the homework in red. Ms. Pell gets a C. Mr. Ortiz gets an A.', world: cls2, pad: 0.6,
  place: { dara: { at: [-1.1, -2.6], rotY: Math.PI / 2 }, pell: { at: [0, -2.3], rotY: 0 }, ortiz: { at: [0.9, -2.3], rotY: 0 } },
  ir: { loc: 'the same classroom on Monday, Dara at the back with her marks', purpose: 'button: the kids grade the teachers; Ortiz has had thirty years of practice', chars: ['dara', 'pell', 'ortiz'], not_literal: ['grades', 'gets'] },
  do: [face('dara', 'determined', 'start'), em('nod', 'pell', 'w:Monday'), em('nod', 'ortiz', 'w:Monday'), arm('dara', 'R', 'hold_out', 'w:grades'), face('pell', 'worried', 'w:homework'), em('gulp', 'pell', 'w:red'),
    face('pell', 'sad', 'w:Pell'), body('pell', 'slouch', 'w:Pell'), em('facepalm', 'pell', 'w:C'), face('ortiz', 'proud', 'w:Mr'), em('proud', 'ortiz', 'w:Mr'), em('nod', 'ortiz', 'w:A#2')],
  shots: [shot.master(['pell', 'ortiz', 'dara'], 'Monday: two teachers lined up facing Dara, who holds the marks', 'start', { crowd: true }),
    shot.medium('dara', 'Dara marks the homework in red', 'w:homework', { profile: true }),
    shot.medium('pell', 'Ms. Pell waits for her mark', 'w:red'),
    shot.reaction('pell', 'her grade lands: a C, and she covers her face', 'w:C'),
    shot.medium('ortiz', 'Mr. Ortiz stands tall, he has done this for thirty years', 'w:Mr'),
    shot.punch('ortiz', 'an A: thirty years of practice', 'w:A#2', { hold: true })] });

st.write(); console.log('wrote', dir);
