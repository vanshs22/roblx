// Five Minutes Fast. "In this town, the clock tower is always five minutes fast."  Run: node story.mjs
import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { Story, face, em, arm, body, walk, turn, look, sfx, flash, shake, vig, prop, S, shot, extras, crowdAt } from '/projects/sandbox/roblx/engine/tools/dsl.mjs';
const dir = path.dirname(fileURLToPath(import.meta.url));

const RUSH = extras('rush', 5, { seed: 5 });     // the morning sprinters
const YARD = extras('kid', 6, { seed: 9 });      // the yard Nia argues with

const st = new Story(dir, {
  title: 'Five Minutes Fast', profile: 'warm',
  voice: { name: 'en-US-AvaNeural', rate: '+4', pitch: '+0Hz' },
  props: { key: { kind: 'key', size_m: 0.25 } },
  cast: {
    nia: { name: 'Nia', role: 'new girl who wears a watch and wants the tower fixed', height_m: 1.3, look: { body: 'girl', top: { kind: 'hoodie', color: '#ffd21f' }, pants: { kind: 'jeans', color: '#243049' }, hair: { style: 'ponytail', color: '#2a1a12' }, wear: ['bracelet'] } },
    ortiz: { name: 'Ortiz', role: 'caretaker who keeps the tower fast so no child is last', height_m: 1.65, look: { body: 'old', top: { kind: 'sweater', color: '#9a7035' }, pants: { kind: 'plain', color: '#3a3d44' }, hair: { style: 'none', color: '#999999' }, wear: ['cap', 'moustache', 'badge'] } },
    reyes: { name: 'Miss Reyes', role: 'teacher who knows the secret and says tradition', height_m: 1.72, look: { body: 'woman', top: { kind: 'blouse', color: '#6b2f7a' }, pants: { kind: 'skirt', color: '#3a3d44' }, hair: { style: 'bun', color: '#4a3020' }, wear: ['glasses'] } },
    teo: { name: 'Teo', role: 'the slowest kid in school', height_m: 1.15, look: { body: 'boy', top: { kind: 'tee', color: '#f1efe6' }, pants: { kind: 'shorts', color: '#5b6b3a' }, hair: { style: 'messy', color: '#1b1b1b' }, wear: ['backpack'] } },
    ...RUSH.cast, ...YARD.cast,
  },
});
const yard = st.world('yard', 'schoolyard', 'day');

// 0 HOOK: Ortiz under the tower; the tower "strikes" inside 1.5 s
st.beat({ job: 'hook', line: 'In this town, the clock tower is always five minutes fast, and the caretaker keeps it that way.', world: yard, pad: 0.5,
  place: { ortiz: { at: [-26, -1], rotY: 0.2 } },
  ir: { loc: 'schoolyard under the clock tower', purpose: 'hook: the odd tower, the man who keeps it', chars: ['ortiz'], not_literal: ['keeps'] },
  do: [sfx('hit', 'start', 0.7), face('ortiz', 'smile', 'start'), body('ortiz', 'look_up', 'start', 1.2), arm('ortiz', 'R', 'hand_on_chest', 'w:caretaker'), em('nod', 'ortiz', 'w:keeps')],
  shots: [S(['ortiz', 'clocktower'], 'wide', 'start', 'frame 1: the odd tower and the caretaker under it', { newPlace: true, move: { kind: 'push', amount: 0.05 } }),
    shot.insert('clocktower', 'the tower itself: eight o clock', 'w:fast'),
    shot.closeup('ortiz', 'the keeper smiles like he knows', 'w:caretaker')] });

// 1 RULE: sprinters, the bell waits (clue 1)
const rushAt = Object.fromEntries(RUSH.ids.map((id, i) => [id, { at: [-6 + i * 0.9, -1.2 - i * 0.5], rotY: 1.57 }]));
st.beat({ job: 'rule', line: 'So every morning, kids sprint for the school door, sure they are late, and somehow the bell waits.', world: yard, pad: 0.4,
  place: rushAt,
  ir: { loc: 'schoolyard, kids rushing to the school door', purpose: 'rule: everyone hurries because the tower says late', chars: RUSH.ids, not_literal: ['waits'] },
  do: [...RUSH.ids.map((id, i) => walk(id, [5 + i * 0.9, -1.2 - i * 0.5], 'start', { run: true })), ...RUSH.ids.map(id => face(id, 'worried', 'start')), sfx('whoosh', 'start', 0.5)],
  shots: [S([RUSH.ids[1], RUSH.ids[2], RUSH.ids[3]], 'wide', 'start', 'kids sprint toward the school door', { crowd: true, foreground: RUSH.ids, profile: true, move: { kind: 'follow' } }),
    S([RUSH.ids[2]], 'full', 'w:sure', 'one worried kid, already running: sure they are late', { profile: true, move: { kind: 'follow' } }),
    shot.insert('school', 'the school door; nothing rings, the bell waits', 'w:bell')] });

// 2 WANT: Nia arrives
st.beat({ job: 'want', line: 'Then Nia arrived. She wore a watch, hated being wrong, and wanted that tower fixed.', world: yard, pad: 0.4,
  place: { nia: { at: [-33.5, 0.5], rotY: 0.2 } },
  ir: { loc: 'schoolyard', purpose: 'want: the outsider, the flaw, the watch', chars: ['nia'], not_literal: ['arrived'] },
  do: [walk('nia', [-30, 0.5], 'start', { speed: 1.4 }), face('nia', 'neutral', 'start'), arm('nia', 'L', 'hold_out', 'w:watch'), face('nia', 'annoyed', 'w:hated'), arm('nia', 'R', 'fist_up', 'w:wanted'), face('nia', 'determined', 'w:wanted')],
  shots: [shot.medium('nia', 'Nia walks in, the new girl', 'start', { move: { kind: 'follow' } }),
    shot.closeup('nia', 'the watch on her wrist, her flaw', 'w:watch', { move: false }),
    shot.hero('nia', 'she wants it fixed', 'w:wanted'),
    shot.insert('clocktower', 'the tower she wants fixed', 'w:fixed')] });

// 3 CRISIS: the nickname
st.beat({ job: 'crisis', line: 'Her watch said five to eight. The tower said eight. By Friday, kids called her the clock girl.', world: yard, pad: 0.7,
  place: Object.fromEntries(YARD.ids.map((id, i) => [id, { at: [[-32.0, -1.4], [-31.0, -2.2], [-30.2, -1.2], [-29.2, -2.0], [-33.0, -0.6], [-28.6, -1.0]][i], rotY: 0.2 }])),
  ir: { loc: 'schoolyard', purpose: 'crisis: she is teased for arguing with a clock', chars: ['nia', ...YARD.ids], not_literal: ['called'] },
  do: [turn('nia', 0.5, 'start'), arm('nia', 'L', 'forward', 'start'), face('nia', 'worried', 'w:watch'), em('shake_head', 'nia', 'w:tower'), face('nia', 'embarrassed', 'w:Friday'), arm('nia', 'R', 'hand_on_head', 'w:clock'), arm('nia', 'both', 'down', 'w:Friday'),
    ...YARD.ids.map((id, i) => em('point', id, 'w:called', { dur: 0.9 })), ...YARD.ids.map(id => face(id, 'smug', 'w:Friday'))],
  shots: [shot.closeup('nia', 'five to eight on her wrist', 'start', { move: false }),
    shot.insert('clocktower', 'the tower says eight', 'w:tower'),
    S(['nia', YARD.ids[2], YARD.ids[3]], 'wide', 'w:Friday', 'kids point at Nia: the clock girl', { crowd: true, foreground: YARD.ids }),
    shot.reaction('nia', 'she is the clock girl now', 'w:clock')] });

// 4 TRY 1: Miss Reyes
st.beat({ job: 'try', line: 'First, she showed her watch to Miss Reyes, the teacher, who smiled and said, tradition.', world: yard, pad: 0.5,
  place: { reyes: { at: [-28.3, 0.9], rotY: -0.8 } },
  ir: { loc: 'schoolyard', purpose: 'try 1: the teacher shrugs it off', chars: ['nia', 'reyes'], not_literal: [] },
  do: [turn('nia', 0.8, 'start'), arm('nia', 'L', 'hold_out', 'w:showed'), face('nia', 'determined', 'start'), em('nod', 'reyes', 'w:Reyes'), face('reyes', 'smile', 'w:smiled'), arm('reyes', 'both', 'shrug', 'w:said'), em('nod', 'reyes', 'w:tradition'), face('nia', 'bored', 'w:tradition'), body('nia', 'slouch', 'w:tradition')],
  shots: [S(['nia', 'reyes'], 'full', 'start', 'Nia holds out the watch to the teacher', { crowd: false }),
    shot.closeup('reyes', 'Miss Reyes, the teacher', 'w:Reyes'),
    shot.medium('reyes', 'she smiles and shrugs', 'w:smiled'),
    shot.reaction('nia', 'deflated, nobody cares', 'w:tradition')] });

// 5 TRY 2: the yard cheers
st.beat({ job: 'try', line: 'Second, she told the whole yard the tower was wrong. Everybody cheered, and nobody listened.', world: yard, pad: 0.5,
  ir: { loc: 'schoolyard', purpose: 'try 2: the crowd cheers, nothing changes', chars: ['nia', ...YARD.ids], not_literal: ['listening','listened'] },
  do: [turn('nia', 0.5, 'start'), body('nia', 'lean_fwd', 'w:she'), arm('nia', 'L', 'hold_out', 'w:told'), arm('nia', 'R', 'forward', 'w:wrong'), face('nia', 'angry', 'w:told'), ...YARD.ids.map((id, i) => em('cheer', id, 'w:cheered', { dur: 0.9 })), ...YARD.ids.map(id => face(id, 'happy', 'w:Everybody')), face('nia', 'sad', 'w:nobody'), arm('nia', 'both', 'shrug', 'w:and')],
  shots: [shot.medium('nia', 'Nia tells the yard', 'start'),
    shot.insert('clocktower', 'the tower she says is wrong', 'w:tower'),
    S(['nia', YARD.ids[0], YARD.ids[2]], 'wide', 'w:Everybody', 'the yard cheers and does not care', { crowd: true, foreground: YARD.ids }),
    shot.reaction('nia', 'nobody listened', 'w:nobody')] });

// 6 TRY 3: Ortiz and the key (clue 2: he looks at the school door)
st.beat({ job: 'try', line: 'Third, she marched to the tower and demanded the key from Ortiz. He said no, eyes on the school door.', world: yard, pad: 0.6,
  ir: { loc: 'under the clock tower', purpose: 'try 3: the key; Ortiz watches the school door, not her', chars: ['nia', 'ortiz'], not_literal: [] },
  do: [walk('nia', [-27.8, -0.7], 't:0.4', { speed: 2.4 }), face('nia', 'determined', 'start'), arm('nia', 'both', 'fist_up', 'w:marched'), arm('nia', 'R', 'hold_out', 'w:demanded'), prop('key', { char: 'ortiz', socket: 'handR' }, 'w:key'),
    turn('ortiz', -0.8, 'w:key'), turn('nia', 0.8, 'w:and'), body('ortiz', 'lean_back', 'w:from'), arm('ortiz', 'L', 'behind_back', 'w:from'), em('shake_head', 'ortiz', 'w:no'), look('ortiz', 'school', 'w:eyes'), turn('ortiz', -0.4, 'w:door')],
  shots: [shot.track('nia', 'Nia marches across the yard', 'start', { move: { kind: 'follow' } }),
    shot.insert('clocktower', 'the tower she marches to', 'w:tower'),
    shot.medium('nia', 'she reaches him and demands the key', 'w:demanded', { profile: true, move: { kind: 'follow' } }),
    shot.medium(['ortiz', 'nia'], 'Nia demands the key, Ortiz refuses', 'w:said'),
    shot.profile('ortiz', 'he says no and looks at the school door', 'w:eyes'),
    shot.insert('school', 'what he is watching: the school door', 'w:door')] });

// 7 TURN: the reason (golden light)
st.beat({ job: 'turn', line: 'Ortiz was late every day as a boy, and the class teased him. So he set the tower ahead, not the bell.', world: yard, pad: 0.9, peak: true, mood: 'golden', newWorld: true,
  ir: { loc: 'under the clock tower', purpose: 'turn: Ortiz was the slow kid and moved the tower for children like him', chars: ['ortiz', 'nia'], not_literal: ['set', 'ahead', 'late', 'teased'] },
  do: [turn('ortiz', -0.4, 'start'), turn('nia', 0.4, 'start'), face('ortiz', 'embarrassed', 'w:late'), arm('ortiz', 'R', 'hand_on_head', 'w:late'), face('nia', 'surprise', 'w:boy'), face('ortiz', 'proud', 'w:So'), arm('ortiz', 'R', 'hand_on_chest', 'w:So'), em('nod', 'ortiz', 'w:not'), flash('w:So', { dur: 0.35, alpha: 0.5 }), vig('w:So', { dur: 1.0, alpha: 0.2 }), sfx('hit', 'w:So', 0.6), face('nia', 'shock', 'w:ahead'), em('recoil', 'nia', 'w:class')],
  shots: [shot.master(['ortiz', 'nia'], 'golden light: the tower, Ortiz and Nia, the truth is coming', 'start', { newPlace: true }),
    shot.closeup('ortiz', 'he was the slow kid', 'w:late'),
    shot.reaction('nia', 'Nia did not know', 'w:class'),
    shot.hero('ortiz', 'he set it on purpose', 'w:So', { move: { kind: 'snap', amount: 0.15, dur: 0.3 } }),
    shot.insert('clocktower', 'the tower, ahead on purpose', 'w:tower'),
    shot.reaction('ortiz', 'proud and a little shy: not the bell', 'w:not')] });

// 8 PAYOFF: Teo dashes in, then the bell
st.beat({ job: 'payoff', line: 'At eight by the tower, the slowest kid dashed in. Then the bell rang.', world: yard, pad: 1.0, peak: true,
  place: { teo: { at: [-3, -3], rotY: 1.57 } },
  ir: { loc: 'schoolyard, the school door', purpose: 'payoff: the slow kid is on time, the bell rings after him', chars: ['teo', 'nia', 'ortiz'], not_literal: [] },
  do: [walk('teo', [9, -3], 'w:eight', { run: true, speed: 3.2 }), face('teo', 'worried', 'start'), face('ortiz', 'smile', 'w:slowest'), face('nia', 'love', 'w:Then'), sfx('hit', 'w:bell', 0.7), sfx('sparkle', 'w:rang', 0.6), em('hop', 'nia', 'w:rang'), flash('w:rang', { dur: 0.4, alpha: 0.45 })],
  shots: [shot.insert('clocktower', 'eight by the tower', 'start'),
    S(['teo'], 'full', 'w:slowest', 'the slowest kid runs for the door, backpack bouncing', { profile: true, move: { kind: 'follow' } }),
    shot.reaction('ortiz', 'Ortiz watches him make it', 'w:Then'),
    shot.reaction('nia', 'Nia understands', 'w:rang', { move: { kind: 'snap', amount: 0.2, dur: 0.3 } })] });

// 9 BUTTON
st.beat({ job: 'button', line: 'Nia still wears her watch. She just set it five minutes fast.', world: yard, pad: 1.2,
  ir: { loc: 'under the clock tower', purpose: 'button: Nia joins the kindness', chars: ['nia', 'ortiz'], not_literal: [] },
  do: [turn('nia', 0.3, 'start'), face('nia', 'smile', 'start'), arm('nia', 'L', 'forward', 'w:watch'), face('nia', 'grin', 'w:set'), em('nod', 'ortiz', 'w:fast')],
  shots: [S(['nia'], 'full', 'start', 'the watch on her wrist', { move: { kind: 'push', amount: 0.06 } }),
    shot.medium('nia', 'Nia sets it', 'w:just'),
    S(['nia', 'ortiz'], 'wide', 'w:five', 'echo of frame 1: Ortiz and the tower, now Nia beside him', { hold: true, angle: 'low', lens: 24, move: { kind: 'rise', amount: 0.05 } })] });

// a slow push on every shot that has no explicit move: avoids C1 plain_cuts
for (const b of st.beats) for (const sh of b.scene.shots) if (sh.move === undefined) sh.move = { kind: 'push', amount: 0.04 };
st.write(); console.log('wrote', dir);
