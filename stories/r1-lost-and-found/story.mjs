// The Heavy Lunchbox. Card: storycard.md. Run: node story.mjs, then node engine/tools/build_story.mjs stories/r1-lost-and-found
import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { Story, extras, crowdAt, face, em, arm, body, stance, walk, turn, look, fx, sfx, flash, shake, vig, fade, ev, prop, S, shot } from '/projects/sandbox/roblx/engine/tools/dsl.mjs';
const dir = path.dirname(fileURLToPath(import.meta.url));

const X = extras('kid', 6, { seed: 7 });
const st = new Story(dir, {
  title: 'The Heavy Lunchbox', profile: 'warm',
  voice: { name: 'en-US-AvaNeural', rate: '+14', pitch: '+0Hz' },
  cast: {
    ...X.cast,
    nina: { name: 'Nina', role: 'detective kid who wants the owner\'s name', height_m: 1.25, look: { body: 'girl', top: { kind: 'hoodie', color: '#e8531f' }, pants: { kind: 'jeans', color: '#2b2f3c' }, hair: { style: 'pigtails', color: '#1b1b1b' }, wear: ['glasses'] } },
    ortiz: { name: 'Mr. Ortiz', role: 'caretaker who keeps the lost-and-found', height_m: 1.8, look: { body: 'man', top: { kind: 'sweater', color: '#2f5d50' }, pants: { kind: 'plain', color: '#3b3b3b' }, hair: { style: 'slick', color: '#bdbdbd' }, wear: ['badge', 'moustache'] } },
    bea: { name: 'Bea', role: 'kid who is in on the secret', height_m: 1.2, look: { body: 'girl', top: { kind: 'sweater', color: '#b58cd9' }, pants: { kind: 'skirt', color: '#1f2a4a' }, hair: { style: 'bun', color: '#b8802a' }, wear: ['bow'] } },
    teo: { name: 'Teo', role: 'small kid who forgets his lunch', height_m: 1.05, look: { body: 'boy', top: { kind: 'tee', color: '#6fb7f2' }, pants: { kind: 'shorts', color: '#b59c6a' }, hair: { style: 'messy', color: '#5a3a1c' }, wear: ['backpack'] } },
  },
  props: { loaf: { size_m: 0.5, start: { world: [0, -20, 0] } } },
});
const room = st.world('room', 'classroom', 'interior');
const yard = st.world('yard', 'schoolyard', 'golden');

// 0 hook: the strange thing on a person in frame 1, a thud inside 1.5 s
st.beat({ job: 'hook', line: "Nobody claims the lunchbox in Mr. Ortiz's lost-and-found, and every morning it weighs more.", world: room, pad: 0.3, peak: true,
  place: { ortiz: { at: 'teacher', face: 'toward:nina' }, nina: { at: [-0.5, -2.0], face: 'toward:ortiz' } },
  ir: { loc: 'classroom lost-and-found corner', purpose: 'hook: the caretaker straining under a box nobody owns', not_literal: ['claims', 'weighs', 'morning'] },
  do: [sfx('thud', 'start', 0.8), face('ortiz', 'determined', 'start'), arm('ortiz', 'both', 'forward', 'start'), body('ortiz', 'lean_back', 'start'), body('ortiz', 'stagger', 'w:lunchbox'), em('gulp', 'ortiz', 'w:every'), body('ortiz', 'stagger', 'w:weighs'),
    face('nina', 'confused', 'start'), body('nina', 'tilt', 'w:claims'), em('think', 'nina', 'w:morning')],
  shots: [shot.establish('ortiz', 'frame 1: the caretaker strains under a load nobody owns', 'start'), shot.reaction('nina', 'Nina notices the groaning man', 'w:claims'), shot.medium('ortiz', 'he staggers under the lunchbox', 'w:lunchbox'),
    shot.medium('nina', 'Nina thinks it over', 'w:morning'), shot.punch('ortiz', 'it weighs more: the strain on his face', 'w:weighs'), shot.hero('ortiz', 'the load wins, low angle', 'w:more')] });

// 1 rule
st.beat({ job: 'rule', line: 'Monday, it weighed a sandwich. Tuesday, a bag of apples. Mr. Ortiz groaned, then hummed.', world: room, pad: 0.3,
  place: { ortiz: { at: 'teacher', face: 'toward:nina' } },
  ir: { loc: 'classroom', purpose: 'rule: heavier each day; clue 1: he hums', not_literal: ['weighed'] },
  do: [body('ortiz', 'lean_back', 'start'), arm('ortiz', 'both', 'forward', 'start'), em('gulp', 'ortiz', 'w:sandwich'), body('ortiz', 'stagger', 'w:tuesday'), em('shake_head', 'ortiz', 'w:apples', { dur: 0.5 }), face('ortiz', 'determined', 'w:groaned'), face('ortiz', 'smile', 'w:hummed'), body('ortiz', 'proud', 'w:hummed')],
  shots: [shot.medium('ortiz', 'Monday: a sandwich, he copes', 'start'), shot.reaction('ortiz', 'Monday: a small gulp', 'w:sandwich'), shot.medium('ortiz', 'Tuesday: he staggers', 'w:tuesday'), shot.closeup('ortiz', 'apples: the strain', 'w:apples'), shot.hero('ortiz', 'he groans', 'w:groaned'), shot.closeup('ortiz', 'then he hums: clue 1, he is not worried', 'w:hummed')] });

// 2 want
st.beat({ job: 'want', line: "Nina wanted the owner's name. But she only ever watched the box.", world: room, pad: 0.3,
  place: { nina: { at: [-0.5, -2.0], face: 'toward:ortiz' } },
  ir: { loc: 'classroom', purpose: 'want and flaw: she watches the box, never the kids', not_literal: [] },
  do: [face('nina', 'thinking', 'start'), arm('nina', 'R', 'on_chin', 'start'), face('nina', 'determined', 'w:name'), arm('nina', 'both', 'hand_on_hip', 'w:but'), body('nina', 'lean_fwd', 'w:only'), em('nod', 'nina', 'w:watched')],
  shots: [shot.medium('nina', 'the detective at work', 'start'), shot.closeup('nina', 'she wants a name', 'w:name'), shot.hero('nina', 'she is sure of herself: the flaw starts', 'w:but'), shot.profile('nina', 'she stares only one way', 'w:only'), shot.reaction('nina', 'eyes on the box, never the kids', 'w:watched')] });

// 3 crisis
st.beat({ job: 'crisis', line: 'Friday, Mr. Ortiz said unclaimed boxes go in the bin on Monday.', world: room, pad: 0.4, peak: true,
  place: { ortiz: { at: 'teacher', face: 'toward:nina' }, nina: { at: [-0.5, -2.0], face: 'toward:ortiz' } },
  ir: { loc: 'classroom', purpose: 'crisis: the box will be thrown away', not_literal: ['unclaimed'] },
  do: [face('ortiz', 'neutral', 'start'), body('ortiz', 'proud', 'start'), arm('ortiz', 'both', 'behind_back', 'w:said'), em('point', 'ortiz', 'w:bin'), face('nina', 'worried', 'w:unclaimed'), em('gulp', 'nina', 'w:unclaimed'), face('nina', 'sad', 'w:monday'), body('nina', 'look_down', 'w:monday')],
  shots: [shot.hero('ortiz', 'the caretaker states the rule', 'start'), shot.reaction('nina', 'Nina hears unclaimed and worries', 'w:unclaimed'), S('ortiz', 'face', 'w:bin', 'snap onto the cost: the bin', { crop: true, move: { kind: 'snap', amount: 0.2, dur: 0.3 } }), shot.medium('nina', 'the box goes Monday: she sags', 'w:monday')] });

// 4 try 1
st.beat({ job: 'try', line: 'First, Nina asked every kid. Each said, not mine, and smiled at their shoes.', world: room, pad: 0.3,
  place: { nina: { at: [-0.5, -2.0], face: 'toward:bea' }, bea: { at: [0.2, -2.0], face: 'toward:nina' }, teo: { at: [1.4, -2.2], face: 'toward:nina' } },
  ir: { loc: 'classroom', purpose: 'try 1: ask the kids; clue 2: every kid smiles at their shoes' },
  do: [arm('nina', 'R', 'point', 'start'), em('shake_head', 'bea', 'w:each', { dur: 0.5 }), face('bea', 'smile', 'w:smiled'), body('bea', 'look_down', 'w:shoes'), em('shake_head', 'teo', 'w:mine', { dur: 0.5 }), face('teo', 'smile', 'w:smiled'), body('teo', 'look_down', 'w:shoes')],
  shots: [shot.medium('nina', 'Nina asks, pointing at kid after kid', 'start'), shot.reaction('bea', 'Bea says not mine', 'w:each'), shot.reaction('teo', 'so does Teo', 'w:mine'), shot.medium('bea', 'Bea smiles', 'w:smiled'), shot.closeup('teo', 'at their shoes: clue 2', 'w:shoes')] });

// 5 try 2: the stakeout
st.beat({ job: 'try', line: 'Second, she hid behind the desk. Nobody touched the box. It still got heavier.', world: room, pad: 0.3,
  place: { nina: { at: [-0.5, -2.0], face: 'toward:ortiz' }, ortiz: { at: 'teacher', face: 'toward:nina' } },
  ir: { loc: 'classroom behind the desk', purpose: 'try 2: stakeout, nothing happens, it still gets heavier', not_literal: ['touched', 'heavier'] },
  do: [ev('hide_behind', { who: 'nina', cover: 'desk_1', from: [-3.4, -2.6], via: [[0.0, -1.0]], shots: false }), arm('ortiz', 'both', 'forward', 'start'), body('ortiz', 'lean_back', 'w:nobody'), em('tremble', 'nina', 'w:touched'), body('ortiz', 'stagger', 'w:still'), arm('ortiz', 'both', 'clutch', 'w:heavier')],
  shots: [S(['nina'], 'full', 'start', 'Nina ducks behind the desk', { cover: true }), S(['nina'], 'face', 'w:hid', 'her eyes just above the desk edge', { crop: true, cover: true }), shot.medium('ortiz', 'he lifts the box again; nobody touches it', 'w:nobody'), S(['nina'], 'face', 'w:touched', 'she sees nothing happen', { crop: true, cover: true }), shot.medium('ortiz', 'he staggers anyway', 'w:still'), shot.punch('ortiz', 'it still got heavier', 'w:heavier')] });

// 6 try 3
st.beat({ job: 'try', line: "Third, she asked Mr. Ortiz. He winked and said, everybody's, until somebody's.", world: room, pad: 0.4,
  place: {},
  ir: { loc: 'classroom', purpose: 'try 3: ask the keeper; he will not say', not_literal: ['winked'] },
  do: [em('nod', 'ortiz', 'start'), stance('nina', 'stand', 'start'), walk('nina', [-0.2, -1.7], 'start', { speed: 2.4 }), walk('nina', [-2.0, -1.6], 't:1.3', { speed: 2.4 }), em('point', 'nina', 'w:ortiz'), face('ortiz', 'sly', 'w:winked'), arm('ortiz', 'R', 'on_mouth', 'w:winked'), em('nod', 'ortiz', 'w:said'), face('nina', 'confused', 'w:until'), body('nina', 'tilt', 'w:until')],
  shots: [shot.medium('ortiz', 'the keeper waits while she crosses the room', 'start'), shot.medium('nina', 'she asks him straight', 'w:ortiz'), shot.closeup('ortiz', 'he winks: he knows', 'w:winked'), shot.medium('ortiz', 'he says it, hand to mouth', 'w:said'), shot.reaction('nina', 'confused: no answer yet', 'w:until')] });

// 7 turn: the yard, golden light
st.beat({ job: 'turn', line: 'Monday, Nina turned around in the schoolyard. Every kid in line was handing Mr. Ortiz half a lunch.', world: yard, pad: 0.4, newWorld: true, peak: true,
  place: { ...crowdAt(X.ids, [8.5, 9.2], { r: 3.4, toward: [8.5, 9.2] }), nina: { at: [3, 8.5], rotY: -1.57 }, ortiz: { at: [11, 8.0], face: 'toward:bea' }, bea: { at: [9, 9.2], face: 'toward:ortiz' }, teo: { at: [7.4, 8.4], face: 'toward:ortiz' } },
  ir: { loc: 'schoolyard in front of the school', purpose: 'turn: the whole school feeds the box', not_literal: ['turned', 'around'] },
  do: [turn('nina', 'toward:ortiz', 'w:turned'), face('nina', 'shock', 'w:around'), em('shock', 'nina', 'w:around'), flash('w:around', { dur: 0.4, alpha: 0.6 }), shake('w:around', { dur: 0.4, amp: 0.4 }), sfx('stinger', 'w:around', 0.7), arm('bea', 'both', 'hold_out', 'w:every'), face('bea', 'smile', 'w:every'), face('ortiz', 'happy', 'w:handing'), arm('ortiz', 'both', 'hold_out', 'w:handing'), em('nod', 'bea', 'w:half')],
  shots: [shot.establish('ortiz', 'new place: the schoolyard in golden light', 'start', { crowd: true, foreground: X.ids }), shot.medium('nina', 'she turns round', 'w:turned', { back: true }), shot.punch('nina', 'she sees it', 'w:around'), shot.master(['bea', 'teo', 'ortiz'], 'the whole line in the yard', 'w:line', { crowd: true, profile: true, foreground: X.ids }), shot.medium('bea', 'every kid holds out half a lunch', 'w:every'), shot.medium('ortiz', 'he takes it, delighted', 'w:handing'), shot.closeup('bea', 'half a lunch: the proof', 'w:half')] });

// 8 payoff
st.beat({ job: 'payoff', line: 'Teo, who forgot lunch daily, took one warm roll. Everyone looked away on purpose.', world: yard, pad: 0.6, peak: true,
  place: { teo: { at: [7.4, 8.4], face: 'toward:ortiz' }, ortiz: { at: [11, 8.0], face: 'toward:teo' }, nina: { at: [3, 8.5], face: 'toward:teo' }, bea: { at: [9, 9.2], face: 'toward:ortiz' } },
  ir: { loc: 'schoolyard in front of the school', purpose: 'payoff: Teo eats, everybody looks away kindly', not_literal: ['forgot'] },
  do: [em('cower', 'teo', 'start', { dur: 0.8 }), face('teo', 'sad', 'w:forgot'), em('gulp', 'teo', 'w:forgot'), body('teo', 'stand', 'w:took'), walk('teo', [9.6, 8.5], 'w:took', { speed: 1.0 }), prop('loaf', { char: 'teo', socket: 'handR' }, 'w:took'), arm('teo', 'R', 'hold_out', 'w:took'), face('teo', 'happy', 'w:roll'), fx('sparkle', 'w:roll'), flash('w:roll', { dur: 0.5, alpha: 0.4 }), arm('bea', 'both', 'behind_back', 'w:everyone'), look('nina', 'school', 'w:looked'), look('bea', 'school', 'w:looked'), face('ortiz', 'love', 'w:looked'), fx('hearts', 'w:purpose')],
  shots: [shot.hero('teo', 'Teo, the smallest', 'start'), shot.reaction('teo', 'he forgot again: shy', 'w:forgot'), shot.medium('teo', 'he takes his roll', 'w:took'), shot.closeup('teo', 'the warm roll in his hand: the proof', 'w:roll'), shot.medium('bea', 'Bea looks away on purpose', 'w:everyone'), shot.reaction('nina', 'Nina looks away, finally seeing', 'w:looked'), shot.reveal('teo', 'hold the payoff: Teo safe and warm', 'w:purpose')] });

// 9 button: back in the first room, one detail changed
st.beat({ job: 'button', line: "Nobody claims the lunchbox. But Nina's lunch weighs less every morning now.", world: room, pad: 0.6, newWorld: true,
  place: { ortiz: { at: 'teacher', face: 'toward:nina' }, nina: { at: [-1.6, -2.0], face: 'toward:ortiz' } },
  ir: { loc: 'classroom lost-and-found corner', purpose: 'button: callback to frame 1, Ortiz is easy now, Nina gives', not_literal: ['claims', 'weighs', 'morning'] },
  do: [face('ortiz', 'proud', 'start'), body('ortiz', 'proud', 'start'), em('nod', 'ortiz', 'w:lunchbox'), arm('nina', 'both', 'hold_out', 'w:but'), face('nina', 'smile', 'w:lunch'), fx('hearts', 'w:weighs'), face('ortiz', 'love', 'w:weighs'), fade('end', { dur: 0.8 })],
  shots: [shot.master(['ortiz', 'nina'], 'same room as frame 1: the caretaker stands easy now', 'start', { profile: true }), shot.medium('ortiz', 'he stands easy, nodding', 'w:lunchbox'), shot.medium('nina', 'Nina holds out half her lunch', 'w:but'), shot.closeup('nina', 'she smiles: she joined in', 'w:lunch'), shot.reaction('ortiz', 'he is moved', 'w:weighs'), shot.reveal('nina', 'hold: the detective, now one of them', 'w:every')] });

st.write(); console.log('wrote', dir);
