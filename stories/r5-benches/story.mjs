// THE WRONG BENCH. Twist engine: "the mistake is the plan" (see storycard.md). Run: node story.mjs
import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { Story, extras, rowAt, face, em, arm, body, stance, walk, turn, look, sfx, flash, shake, vig, badge, prop, S, shot } from '/projects/sandbox/roblx/engine/tools/dsl.mjs';
const dir = path.dirname(fileURLToPath(import.meta.url));

const V = extras('v', 5, { seed: 4, adults: true, avoid: ['#e8531f', '#7b3fa0', '#2f6f8f'] });   // the five earlier sitters
const st = new Story(dir, {
  title: 'THE WRONG BENCH', profile: 'warm',
  voice: { name: 'en-US-AvaNeural', rate: '+8', pitch: '+0Hz' },
  cast: {
    pell: { name: 'Mr. Pell', role: 'new in town, wants to rest his feet, trusts paper over people', height_m: 1.82, look: { body: 'man', top: { kind: 'jacket', color: '#e8531f' }, pants: { kind: 'plain', color: '#3b3b4a' }, hair: { style: 'messy', color: '#3a2a1a' }, wear: [['fedora', '#4a3a2a'], 'moustache'] } },
    quill: { name: 'Mrs. Quill', role: 'town clerk who keeps the register and writes the slips; wants her bags carried', height_m: 1.5, look: { body: 'old', top: { kind: 'sweater', color: '#7b3fa0' }, pants: { kind: 'skirt', color: '#3c2f4a' }, hair: { style: 'bun', color: '#d4d4da' }, wear: ['glasses', 'badge'] } },
    dray: { name: 'Mr. Dray', role: 'owner of the next bench, guards it', height_m: 1.72, look: { body: 'chubby', top: { kind: 'vest', color: '#2f6f8f' }, pants: { kind: 'jeans', color: '#4b3b3b' }, hair: { style: 'none', color: '#1b1b1b' }, wear: ['beard'] } },
    ...V.cast,
  },
  props: {
    big: { kind: 'bag', size_m: 0.5, color: '#8a5a2b', start: { char: 'quill', socket: 'handR' } },
    dbag: { kind: 'bag', size_m: 0.35, color: '#5a4a3a', start: { char: 'dray', socket: 'handR' } },
    slip: { kind: 'letter', size_m: 0.3 },
    ...Object.fromEntries(V.ids.map((id, i) => ['xb' + (i + 1), { kind: 'bag', size_m: 0.35, color: ['#a33', '#357', '#573', '#a73', '#555'][i], start: { char: id, socket: 'handR' } }])),
  },
});
const park = st.world('park', 'park_day', 'day');
const rowV = Object.fromEntries(V.ids.map((id, i) => [id, { at: [-8.6 + i * 0.95, 2.3], rotY: 0.1 }]));   // a straight row, no stagger: nobody hides anybody           // five earlier sitters stand where the camera sees them behind Quill; hidden until a shot names them

// beat 0 hook: Pell on bench 41 (bench_1), Dray fuming at the next bench, Quill far back, relaxed (clue 1)
st.beat({ job: 'hook', line: 'In this town, every park bench belongs to one person, and Mr. Pell is sitting on the wrong one.', world: park,
  place: { pell: 'bench_1', dray: { at: [2.4, 0.9], face: 'toward:pell' }, quill: { at: [-5.4, 4.2], face: 'toward:pell' }, ...rowV },
  ir: { loc: 'park, a row of benches', purpose: 'hook: a man on a bench that is not his', chars: ['pell', 'dray', 'quill'], not_literal: ['sitting'] },
  do: [stance('pell', 'sit', 'start'), face('pell', 'smile', 'start'), arm('pell', 'both', 'relaxed', 'start'), face('dray', 'angry', 'start'), em('shock', 'dray', 't:0.7'), sfx('pop', 't:0.7', 0.6),
    em('point', 'dray', 'w:one'), em('shake_head', 'dray', 'w:wrong'),
    face('quill', 'sly', 'start'), arm('quill', 'L', 'hand_on_chest', 'w:person'), arm('quill', 'L', 'on_mouth', 'w:Mr.'),
    arm('pell', 'both', 'hand_on_chest', 'w:person'), em('wave', 'pell', 'w:sitting'), badge('BENCH', 'No. 41', 'w:wrong')],
  shots: [shot.establish(['pell', 'dray'], 'the strange thing on a person: a man on a bench, a neighbour shocked', 'start', { move: { kind: 'push', amount: 0.05 } }),
    shot.medium('dray', 'the owner next door points', 'w:park', { move: { kind: 'push', amount: 0.04 } }),
    shot.closeup('pell', 'Mr. Pell, perfectly comfortable', 'w:person'),
    shot.medium('quill', 'clue: the clerk at the back is smiling', 'w:Mr.', { move: { kind: 'push', amount: 0.04 } }),
    shot.closeup('pell', 'he waves hello to the glaring neighbour', 'w:sitting'),
    shot.reaction('dray', 'the owner shakes his head: wrong', 'w:wrong')] });

// beat 1 rule
st.beat({ job: 'rule', line: 'Each bench wears its owner\'s number. Sit on someone else\'s, and you carry their bags. For a week.', world: park,
  place: { pell: 'bench_1' },
  ir: { loc: 'park', purpose: 'rule: owner numbers, the price is carrying bags', chars: ['dray', 'pell'], not_literal: ['wears'] },
  do: [em('point', 'dray', 'w:Each'), face('dray', 'annoyed', 'w:Each'), arm('dray', 'L', 'hand_on_hip', 'w:number'), em('nod', 'dray', 'w:number'),
    face('pell', 'worried', 'w:Sit'), em('gulp', 'pell', 'w:Sit'), face('dray', 'smug', 'w:and'), arm('dray', 'R', 'up', 'w:carry'), em('recoil', 'pell', 'w:For')],
  shots: [shot.medium('dray', 'Dray shows his bench and his bag: the example', 'start', { move: { kind: 'push', amount: 0.04 } }),
    shot.master(['pell', 'dray'], 'two benches, two people: how the rule looks', 'w:number'),
    shot.closeup('pell', 'the price lands on him', 'w:Sit'),
    shot.medium('dray', 'the owner lifts his bag: this is what you carry', 'w:and'),
    shot.reaction('pell', 'a week of bags', 'w:For')] });

// beat 2 want
st.beat({ job: 'want', line: 'Mr. Pell only wanted to rest his feet. He never gave up a seat.', world: park,
  place: { pell: 'bench_1' },
  ir: { loc: 'park bench', purpose: 'want and flaw: tired, and too stubborn to stand', chars: ['pell'], not_literal: ['gave'] },
  do: [body('pell', 'slouch', 'w:Pell'), face('pell', 'sleepy', 'w:rest'), em('nod', 'pell', 'w:rest'), face('pell', 'determined', 'w:He'), body('pell', 'lean_fwd', 'w:He'), em('proud', 'pell', 'w:seat')],
  shots: [shot.medium('pell', 'Pell sinks into the bench', 'start', { move: { kind: 'push', amount: 0.04 } }), shot.closeup('pell', 'the tired head droops', 'w:rest'),
    shot.medium('pell', 'the stubborn lean', 'w:He', { angle: 'low' }), shot.closeup('pell', 'the proud jaw', 'w:seat')] });

// beat 3 crisis
st.beat({ job: 'crisis', line: 'Mrs. Quill, the town clerk, strolled over. Her bag was huge.', world: park,
  place: { pell: 'bench_1' },
  ir: { loc: 'park', purpose: 'crisis: the owner arrives, the bag is the cost', chars: ['quill', 'pell'] },
  do: [walk('quill', [-2.8, 2.6], 'start', { speed: 1.1 }), turn('quill', 1.0, 'w:Her'), face('quill', 'smile', 'start'), face('pell', 'worried', 'w:Her'), em('gulp', 'pell', 'w:Her'), em('recoil', 'pell', 'w:huge')],
  shots: [shot.track('quill', 'the clerk strolls in, bag swinging', 'start', { move: { kind: 'follow' } }), shot.closeup('quill', 'a pleasant face on the way over', 'w:clerk', { profile: true }),
    shot.medium('quill', 'the huge bag, in her hand', 'w:Her', { angle: 'low' }), shot.punch('pell', 'he sees the size of the bag', 'w:huge')] });

// beat 4 try 1 (physical): move to the next bench
st.beat({ job: 'try', line: 'He scooted to the next bench. It belonged to Dray. Now he owed two bags.', world: park,
  place: { pell: 'bench_1' },
  ir: { loc: 'park, two benches', purpose: 'try 1, physical: change benches; it only gets worse', chars: ['pell', 'dray'], not_literal: ['scooted'] },
  do: [stance('pell', 'stand', 'start'), walk('pell', [-1, 3.6], 't:0.2', { speed: 2.6 }), walk('pell', [4, 3.2], 't:0.7', { speed: 3.0 }), walk('pell', 'bench_3', 't:3.0', { speed: 2.0 }), stance('pell', 'sit', 't:3.75'),
    face('pell', 'smug', 'start'), em('shock', 'dray', 'w:It'), face('dray', 'angry', 'w:It'), em('point', 'dray', 'w:Now'), face('pell', 'shock', 'w:owed'), em('shock', 'pell', 'w:two')],
  shots: [shot.track('pell', 'the scoot between benches', 'start', { move: { kind: 'follow' } }), shot.track('pell', 'he cuts behind the benches', 'w:bench', { move: { kind: 'follow' } }),
    shot.medium('dray', 'Dray realises whose bench it is', 'w:It'), shot.reaction('pell', 'smug no more: the new sitter, under Dray\'s eye', 'w:Now'), shot.punch('pell', 'two debts now', 'w:two')] });

// beat 5 try 2 (argument): the slip
st.beat({ job: 'try', line: 'He showed his slip. It said forty-one. The register said fourteen, and the register is never wrong.', world: park,
  place: { pell: 'bench_3' },
  ir: { loc: 'park', purpose: 'try 2, argument: his slip says forty-one; her register says fourteen (clue 2: she keeps both)', chars: ['pell', 'quill'] },
  do: [stance('pell', 'stand', 'start'), walk('pell', [4, 3.3], 'start', { speed: 1.8 }), walk('pell', [-0.5, 4.2], 't:0.95', { speed: 2.0 }), prop('slip', { char: 'pell', socket: 'handR' }, 'start'),
    arm('pell', 'R', 'hold_out', 'w:slip'), face('pell', 'determined', 'w:showed'), arm('pell', 'L', 'point', 'w:said'), badge('SLIP', 'No. 41', 'w:forty-one'),
    face('quill', 'sly', 'w:The'), arm('quill', 'R', 'on_mouth', 'w:The'), body('quill', 'tilt', 'w:The'), body('quill', 'lean_back', 'w:fourteen'), badge('REGISTER', 'No. 14', 'w:fourteen'),
    em('shake_head', 'pell', 'w:and'), face('pell', 'worried', 'w:wrong'), em('gulp', 'pell', 'w:wrong')],
  shots: [shot.medium('pell', 'he walks up holding the slip out', 'start'), shot.medium('pell', 'the slip pointed at the clerk', 'w:It', { angle: 'low' }),
    shot.reaction('quill', 'she hides a smile behind her hand: the register is hers', 'w:The'), shot.medium(['pell', 'quill'], 'slip versus clerk', 'w:and', { profile: true }),
    shot.closeup('pell', 'the argument fails', 'w:wrong')] });

// beat 6 try 3 (clever): the loophole
st.beat({ job: 'try', line: 'He knelt beside the bench. Kneeling is not sitting. Mrs. Quill disagreed. Knees count.', world: park,
  place: { pell: { at: [-0.5, 4.2], face: 'toward:quill' } },
  ir: { loc: 'park, bench 41', purpose: 'try 3, clever: a loophole; fails by her ruling', chars: ['pell', 'quill'] },
  do: [walk('pell', [1.2, 2.5], 'start', { speed: 1.8 }), stance('pell', 'kneel', 'w:Kneeling'), face('pell', 'sly', 'w:Kneeling'), arm('pell', 'R', 'hand_on_chest', 'w:Kneeling'), arm('pell', 'R', 'on_chin', 'w:sitting'),
    em('nod', 'quill', 'w:Mrs.'), face('quill', 'smug', 'w:Mrs.'), body('quill', 'lean_fwd', 'w:disagreed'), arm('quill', 'R', 'point', 'w:Knees'), em('facepalm', 'pell', 'w:Knees'), face('pell', 'sad', 'w:Knees')],
  shots: [shot.medium('pell', 'he marches to the bench', 'start', { move: { kind: 'push', amount: 0.04 } }), shot.medium('pell', 'the man down on one knee beside the bench', 'w:bench', { angle: 'high' }),
    shot.closeup('pell', 'the clever face', 'w:sitting'), shot.hero('quill', 'her ruling, low and final', 'w:Mrs.'), shot.reaction('pell', 'the loophole dies', 'w:Knees')] });

// beat 7 turn (peak): the slip is in her handwriting
st.beat({ job: 'turn', line: 'Then he looked closer at the slip. The handwriting was hers.', world: park, peak: true, pad: 0.8,
  place: { pell: { at: [1.2, 2.5], face: 'toward:quill' } },
  ir: { loc: 'park', purpose: 'turn: she wrote the slip herself; his blunder was her plan', chars: ['pell', 'quill'], not_literal: ['closer'] },
  do: [stance('pell', 'stand', 'start'), face('pell', 'confused', 'w:looked'), body('pell', 'look_down', 'w:looked'), arm('pell', 'R', 'hold_out', 'w:Then'), em('think', 'pell', 'w:slip'),
    body('pell', 'lean_fwd', 'w:handwriting'), badge('WRITTEN BY', 'MRS. QUILL', 'w:handwriting'),
    face('pell', 'shock', 'w:hers'), em('shock', 'pell', 'w:hers'), flash('w:hers', { dur: 0.25, alpha: 0.5 }), shake('w:hers', { dur: 0.4, amp: 0.3 }), sfx('stinger', 'w:hers', 0.7),
    face('quill', 'grin', 'w:hers'), em('proud', 'quill', 'w:hers')],
  shots: [shot.medium('pell', 'he studies the slip', 'start', { move: { kind: 'push', amount: 0.05 } }), shot.closeup('pell', 'the squint', 'w:slip'),
    shot.punch('pell', 'the number is in her hand', 'w:handwriting'), shot.hero('quill', 'the clerk beams: it was the plan all along', 'w:hers', { hold: true })] });

// beat 8 payoff (peak): the many
st.beat({ job: 'payoff', line: 'Behind her stood five neighbors, each holding one bag. Mr. Pell took the sixth.', world: park, peak: true, pad: 0.8,
  place: { pell: { at: [1.2, 2.5], face: 'toward:quill' } },
  ir: { loc: 'park', purpose: 'payoff: five earlier sitters with bags behind her; Pell becomes the sixth', chars: ['quill', 'pell'] },
  do: [walk('pell', [-1.6, 4.1], 'start', { speed: 1.8 }), ...V.ids.map(id => face(id, 'bored', 'start')), ...V.ids.map(id => arm(id, 'R', 'hold_out', 'start')), turn('quill', 0.3, 'start'), em('hop', V.ids[2], 'w:each'), arm(V.ids[0], 'R', 'up', 'w:each'), arm(V.ids[4], 'R', 'up', 'w:each'),
    flash('w:five', { dur: 0.2, alpha: 0.35 }), shake('w:five', { dur: 0.3, amp: 0.2 }),
    em('point', 'quill', 'w:Mr.'), prop('big', { char: 'pell', socket: 'handR' }, 'w:took'), face('pell', 'sad', 'w:took'), body('pell', 'slouch', 'w:took'), arm('pell', 'R', 'down', 'w:took'), em('sob', 'pell', 'w:sixth')],
  shots: [S(['quill', V.ids[0]], 'wide', 'start', 'the many: five neighbours in a row, a bag each', { crowd: true, foreground: V.ids, hold: true, move: { kind: 'push', amount: 0.04 } }),
    S([V.ids[2]], 'full', 'w:each', 'one of them, bag held up: proof they are carrying', { foreground: [V.ids[2]] }),
    shot.medium(['pell', 'quill'], 'she points at him: you are next', 'w:Mr.', { profile: true }), shot.medium(['pell', 'quill'], 'the bag changes hands', 'w:took', { profile: true }), shot.closeup('pell', 'the sixth', 'w:sixth')] });

// beat 9 button
st.beat({ job: 'button', line: 'Six people have found bench forty-one wrong this year. Mrs. Quill has not lifted a bag since spring.', world: park, pad: 1.0,
  place: { pell: { at: [-1.6, 4.1], face: 'toward:quill' } },
  ir: { loc: 'park', purpose: 'button: the loop; bench 41 now holds its owner, six carry', chars: ['quill', 'pell'], not_literal: ['found', 'lifted'] },
  do: [walk('quill', [-0.2, 3.6], 'start', { speed: 1.9 }), walk('quill', 'bench_1', 't:1.75', { speed: 1.4 }), stance('quill', 'sit', 't:2.9'), face('quill', 'smile', 'w:Mrs.'), body('quill', 'proud', 'w:since'),
    face('pell', 'bored', 'w:Six'), arm('pell', 'L', 'shrug', 'w:Six'), em('shake_head', 'pell', 'w:found'), face('dray', 'smug', 'w:wrong'), em('nod', 'dray', 'w:wrong')],
  shots: [shot.track('quill', 'she walks back to her bench, hands empty', 'start', { move: { kind: 'follow' } }), shot.medium('pell', 'Pell and his bag: the sixth', 'w:found'), shot.reaction('dray', 'the neighbour nods, satisfied', 'w:wrong'),
    shot.medium(['quill'], 'bench 41 is hers again; the loop: now she is the one sitting', 'w:Mrs.'),
    S(['quill'], 'full', 'w:since', 'she sits, hands free, and we hold', { hold: true, move: { kind: 'push', amount: 0.05 } })] });

st.write(); console.log('wrote', dir);
