// The Lamps That Stop — stories/r5-leftside
// Reference: references/authoring.md (every call), references/direction-bible.md (what to choose), references/writing-masterclass.md (what to say).
import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { Story, face, em, arm, body, stance, walk, turn, look, sfx, flash, shake, vig, prop, S, shot } from '/projects/sandbox/roblx/engine/tools/dsl.mjs';
const dir = path.dirname(fileURLToPath(import.meta.url));

const st = new Story(dir, {
  title: 'The Lamps That Stop', profile: 'warm',
  voice: { name: 'en-US-AvaNeural', rate: '+8', pitch: '+0Hz' },
  cast: {
    mo: { name: 'Mo', role: 'the night courier, always cutting the fastest corner he can', height_m: 1.75,
      look: { body: 'man', top: { kind: 'jacket', color: '#e8531f' }, pants: { kind: 'jeans', color: '#2b2f3c' }, hair: { style: 'messy', color: '#2a1a12' }, wear: ['backpack'] } },
    nora: { name: 'Nora', role: 'the flower seller closing her stall, wants to walk home with her own light', height_m: 1.62,
      look: { body: 'woman', top: { kind: 'chef', color: '#f2c230' }, pants: { kind: 'plain', color: '#e8e2d0' }, hair: { style: 'bun', color: '#5a3a1c' } } },
  },
  props: {
    box1: { kind: 'box', size_m: 0.3, color: '#8a5a2b', start: { char: 'mo', socket: 'handL' } },     // Mo's last delivery, in hand from frame 1
    lantern1: { kind: 'lantern', size_m: 0.3, start: { char: 'nora', socket: 'handR' } },               // Nora's own light, hers to keep
    note1: { kind: 'letter', size_m: 0.22 },        // no start: invisible until he finds it (beat 7)
    torch1: { kind: 'flashlight', size_m: 0.22 },   // no start: invisible until he uses his own light (beat 8)
  },
});

const leftside = st.world('leftside', 'street_night', 'night');

// beat 0: hook. The oddity on a person, in frame 1; a sound inside 1.5 s.
st.beat({ job: 'hook', line: 'In this town, nobody walks the left side of the street after dark.',
  world: leftside, place: { mo: { at: [24, -6], rotY: 0 } },
  ir: { loc: 'the lit corner by the last lamp', purpose: 'hook: the rule stated, the courier already at its edge', chars: ['mo'], not_literal: ['walking'] },
  do: [sfx('gust', 'start', 0.5), vig('start', { dur: 1.0, alpha: 0.15 }), face('mo', 'worried', 'w:nobody'),
    em('tremble', 'mo', 'w:left', { dur: 0.5 }), body('mo', 'look_down', 'w:dark')],
  shots: [shot.establish('lamp4', 'the oddity in frame 1: a hard edge between light and black', 'start'),
    shot.medium('mo', 'the person the rule is about, already at the edge', 'w:nobody'),
    shot.reaction('mo', 'the word lands on him', 'w:left'),
    shot.reaction('mo', 'he feels the dark side pull at him', 'w:dark')] });

// beat 1: rule. Visible example, plus clue 1 (reads as colour).
st.beat({ job: 'rule', line: 'Every lamp burns warm on the right, but the light stops cold at the last post, like wiring that gave up.',
  world: leftside, place: { mo: { at: [24, -6] } },
  ir: { loc: 'the row of lit lamps, ending at the last post', purpose: 'rule: the lamps simply stop here; clue 1, planted as colour' },
  do: [body('mo', 'tilt', 'w:right'), body('mo', 'look_back', 'w:up')],
  shots: [shot.establish('lamp4', 'the rule, pointed at directly: the glow ends here', 'start'),
    shot.medium('mo', 'he lives by this pattern every night', 'w:right'),
    shot.insert('lamp4', 'the edge of the last pool of light, the visible proof', 'w:post'),
    shot.medium('mo', 'he knows this corner better than anyone', 'w:up')] });

// beat 2: want. Role, flaw, visible.
st.beat({ job: 'want', line: 'Mo is the night courier. Six years tired. He always takes the fastest way, rules or not.',
  world: leftside, place: { mo: { at: [24, -6] } },
  ir: { loc: 'the lit corner', purpose: 'want: who he is and the flaw (cuts corners) that will cost him', chars: ['mo'] },
  do: [em('nod', 'mo', 'start', { dur: 0.5 }), face('mo', 'sleepy', 'w:Six'), body('mo', 'slouch', 'w:Six'),
    body('mo', 'lean_fwd', 'w:He'), arm('mo', 'R', 'point', 'w:He'), face('mo', 'determined', 'w:rules'), arm('mo', 'both', 'fist_up', 'w:rules')],
  shots: [shot.medium('mo', 'his box, his hustle: who he is', 'start'),
    shot.closeup('mo', 'six years, shown as a slump', 'w:Six'),
    shot.medium('mo', 'he always takes the shortcut', 'w:He'),
    shot.closeup('mo', 'the determined, fastest-way face', 'w:rules')] });

// beat 3: crisis. The cost lands.
st.beat({ job: 'crisis', line: "Tonight his last stop sits past the dark curb, and his watch already reads nine.",
  world: leftside, place: { mo: { at: [24, -6] } },
  ir: { loc: 'the lit corner, looking at the border', purpose: 'crisis: the deadline and the dark side now collide' },
  do: [em('point', 'mo', 'w:stop'), body('mo', 'look_back', 'w:curb'), arm('mo', 'R', 'hold_out', 'w:watch'),
    face('mo', 'worried', 'w:nine'), em('gulp', 'mo', 'w:nine')],
  shots: [shot.establish('lamp4', 'the border, named again', 'start'),
    shot.medium('mo', 'his last stop, still ahead', 'w:stop'),
    shot.insert('lamp4', 'the curb he has to cross tonight', 'w:curb'),
    shot.reaction('mo', 'he checks the time', 'w:watch'),
    shot.closeup('mo', 'the deadline lands on his face', 'w:nine')] });

// beat 4: try 1, physical. A quick, loud attempt; fails for a stated reason.
st.beat({ job: 'try', line: 'He tries running at the dark curb. The box slips. Thud.',
  world: leftside, place: { mo: { at: [24, -6] } },
  ir: { loc: 'the south curb', purpose: 'try 1 (physical): speed alone is not enough' },
  do: [face('mo', 'determined', 'start'), walk('mo', [24, -4.3], 'w:running', { run: true, speed: 2.4 }),
    body('mo', 'stagger', 'w:slips'), face('mo', 'annoyed', 'w:Thud'), em('shock', 'mo', 'w:Thud', { dur: 0.5 })],
  shots: [shot.medium('mo', 'the run at the curb, speed as the first idea', 'w:running'),
    shot.reaction('mo', 'the grip starting to go', 'w:slips'),
    shot.punch('mo', 'the fumble: the fast way just failed', 'w:Thud')] });

// beat 5: try 2, social. Ask for help; fails for a stated, different reason.
st.beat({ job: 'try', pad: 1.5, line: 'He begs Nora at her stall for the lantern, but she needs it to walk home herself.',
  world: leftside, place: { mo: { at: [24, -4.3] }, nora: { at: 'stall' } },
  ir: { loc: "Nora's flower stall", purpose: 'try 2 (social): asking costs him nothing, and still fails', chars: ['mo', 'nora'] },
  do: [walk('mo', [14, -8], 'start', { speed: 3.5 }),
    arm('mo', 'both', 'reach_up', 'w:lantern'), body('mo', 'lean_fwd', 'w:needs'),
    face('nora', 'sad', 'w:needs'), em('shake_head', 'nora', 'w:herself')],
  shots: [S('mo', 'wide', 'start', 'hurrying to ask, speed and hope', { move: { kind: 'push', amount: 0.05 } }),
    shot.medium(['mo', 'nora'], 'the ask, face to face', 'w:lantern'),
    shot.reaction('mo', 'he reaches for it anyway', 'w:needs'),
    shot.reaction('nora', 'she needs her own light too; the refusal', 'w:herself')] });

// beat 6: try 3, clever. Timing/positioning; the highest-cost fail, and clue 2.
st.beat({ job: 'try', lead: 5.0, line: 'He edges into the pool of light at the last post. Three steps short. The dark swallows him.',
  world: leftside, place: { mo: { at: [14, -8] } },
  ir: { loc: 'the last pool of light, then the gap', purpose: 'try 3 (clever): he rations the light itself, and still runs out of it; clue 2, the exact spot' },
  do: [face('mo', 'determined', 'start'), walk('mo', [24, -5], 'start', { speed: 2.0 }),
    walk('mo', [24, 0], 't:5.3', { speed: 1.0 }), face('mo', 'scared', 'w:short'), em('freeze', 'mo', 'w:swallows')],
  shots: [S('mo', 'wide', 't:0.1', 'entering the last pool of light', { profile: true, move: { kind: 'slide', amount: 0.05 } }),
    S('mo', 'wide', 't:2.5', 'rationing the glow, step by step', { profile: true, move: { kind: 'slide', amount: 0.05 } }),
    shot.reaction('mo', 'the light is almost gone now', 't:5.3'),
    shot.medium('mo', 'three steps short, and still dark', 'w:short'),
    shot.punch('mo', 'frozen; the dark swallows him', 'w:swallows')] });

// beat 7: turn (peak). The fact that re-explains the hook; a picture, not a feeling.
st.beat({ job: 'turn', peak: true, lead: 4.5,
  line: 'His glove catches a tag on the post. T. Finch wired this far. He ran out of wire. Forty years back.',
  world: leftside, place: { mo: { at: [24, 0] } },
  ir: { loc: "back at the last lamp's post", purpose: 'turn: the rule has an author, and the reason is not kindness, just an unfinished job', chars: ['mo'], not_literal: ['running'] },
  do: [walk('mo', [24, -6], 'start', { speed: 1.4 }), turn('mo', 0, 't:4.4'),
    prop('note1', { char: 'mo', socket: 'handR' }, 'w:tag'), arm('mo', 'L', 'on_chin', 'w:tag'),
    face('mo', 'thinking', 't:5.3'), face('mo', 'surprise', 'w:Finch'), body('mo', 'look_down', 'w:far'),
    flash('w:Finch', { dur: 0.3, alpha: 0.45 }), em('shake_head', 'mo', 'w:back')],
  shots: [S('mo', 'full', 't:0.1', 'backing into the post for balance', { back: true, move: { kind: 'push', amount: 0.05 } }),
    S('mo', 'full', 't:2.2', 'his glove finds the edge of something', { back: true, lens: 50 }),
    shot.closeup('mo', 'he turns back toward the light', 't:5.3'),
    shot.medium('mo', 'a tag, not a sign', 'w:tag'),
    shot.closeup('mo', 'the tag, read for the first time', 'w:Finch'),
    shot.medium('mo', 'a name he has never heard before', 'w:far'),
    shot.punch('mo', "a name, not a rule: Finch's forty-year-old job, never finished", 'w:back')] });

// beat 8: payoff (peak). Shown, not told: the new meaning as a picture.
st.beat({ job: 'payoff', peak: true, lead: 2.0, line: 'Mo clicks on his own flashlight and walks the dark side, straight to the door.',
  world: leftside, place: { mo: { at: [24, -6] } },
  ir: { loc: 'crossing from the last lamp to the far curb', purpose: 'payoff: he does not wait for the town to fix it; he carries his own light across', chars: ['mo'] },
  do: [prop('torch1', { char: 'mo', socket: 'handR' }, 'start'), flash('start', { dur: 0.25, alpha: 0.4 }),
    face('mo', 'determined', 'start'), walk('mo', [24, 6], 'start', { speed: 2.2 })],
  shots: [shot.hero('mo', "the one new light, moving where none ever has", 't:0.1'),
    shot.closeup('mo', 'the small click, the decision made', 't:1.3'),
    S('mo', 'wide', 't:2.5', 'the beam cutting the dark, step by step', { profile: true, move: { kind: 'slide', amount: 0.05 } }),
    shot.reveal('mo', 'the crossing itself, held: this is the geography that matters', 'w:door')] });

// beat 9: button. A new fact, echoing the hook's own words.
st.beat({ job: 'button', line: 'Now the only lamp on the left side of the street is the one he carries.',
  world: leftside, place: { mo: { at: [24, 6] } },
  ir: { loc: 'the far side, delivery made', purpose: 'button: the hook answered, one new fact added', chars: ['mo'] },
  do: [body('mo', 'tilt', 'w:left'), face('mo', 'grin', 'w:carries'), em('proud', 'mo', 'w:carries')],
  shots: [shot.establish('lamp4', 'the callback: the same framing as beat 0, now with a second light in it', 'start'),
    shot.punch('mo', 'the hook, answered', 'w:left'),
    shot.medium('mo', 'his own light, held up, the new fact', 'w:carries', { hold: true })] });

st.write(); console.log('wrote', dir, '-> next: node engine/tools/build_story.mjs', dir);
