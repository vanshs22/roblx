// The Three O'Clock Light. Card: storycard.md. Run: node story.mjs, then node engine/tools/build_story.mjs <dir>
import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { Story, face, em, arm, body, stance, walk, turn, look, speak, fx, sfx, flash, shake, vig, fade, ev, S, shot } from '/projects/sandbox/roblx/engine/tools/dsl.mjs';
const dir = path.dirname(fileURLToPath(import.meta.url));
const PI = Math.PI;

const st = new Story(dir, {
  title: "The Three O'Clock Light", profile: 'warm',
  voice: { name: 'en-US-AvaNeural', rate: '+2', pitch: '-2Hz' },
  cast: {
    nell: { name: 'Nell', role: 'child narrator who wants to know why the bakery light comes on; sleeps like a stone', height_m: 1.2,
      look: { body: 'girl', top: { kind: 'hoodie', color: '#f2b01e' }, pants: { kind: 'jeans', color: '#2b2f3c' }, hair: { style: 'pigtails', color: '#3a2418' } } },
    pop: { name: 'Grandpa', role: 'Nell\'s grandfather, a retired baker whose body still wakes at three', height_m: 1.6,
      look: { body: 'old', top: { kind: 'chef', color: '#c4b393' }, pants: { kind: 'plain', color: '#6b6f76', shoes: '#5b7fa6' }, hair: { style: 'none', color: '#cfcfcf' }, wear: ['moustache', 'glasses'] } },
    mom: { name: 'Mom', role: 'Nell\'s mother, tired, keeps the family secret to protect Nell', height_m: 1.7,
      look: { body: 'woman', top: { kind: 'sweater', color: '#4f7f8c' }, pants: { kind: 'plain', color: '#3a3f4a' }, hair: { style: 'bun', color: '#2a1a12' } } },
    bell: { name: 'Baker', role: 'the baker who turns on the light and lets Grandpa work', height_m: 1.65,
      look: { body: 'woman', top: { kind: 'sweater', color: '#8a5a3c' }, pants: { kind: 'plain', color: '#3a3f4a' }, hair: { style: 'bob', color: '#9aa0a6' }, wear: ['chefhat'] } },
  },
});
const town = st.world('town', 'town_night', 'night');
const home = st.world('home', 'home_in', 'dusk');
const town2 = st.world('town2', 'town_night', 'night');
const town3 = st.world('town3', 'town_night', 'night');
const bakery = st.world('bakery', 'bakery_in', 'golden');
const town4 = st.world('town4', 'town_night', 'night');

// 0 hook: the strange thing (the light) on a person (Nell), in frame 1; the light comes on inside 1.5 s
st.beat({ job: 'hook', line: 'Every night at three, I watch the bakery light come on, though the shop opens at seven.', world: town,
  place: { nell: { at: [14.2, -6.4], rotY: 0 } },
  ir: { loc: 'street at night in front of the bakery', purpose: 'hook: the bakery light on, Nell watching it', chars: ['nell'], not_literal: ['come'] },
  do: [face('nell', 'thinking'), look('nell', 'bakery', 'start'), sfx('pop', 't:0.7', 0.6), em('think', 'nell', 'w:watch')],
  shots: [
    shot.establish(['nell', 'bakery'], 'Nell small in front of the lit bakery: the strange thing on a person in frame 1', 'start', { back: true }),
    shot.medium('nell', 'Nell is the one who notices the light', 'w:bakery'),
    shot.insert('bakery', 'the bakery front: proof of the line', 'w:seven'),
  ] });

// 1 rule: how it works + clue 1 (Mom studies her shoes)
st.beat({ job: 'rule', line: 'It burns one hour, then clicks off. Ask Mom why, and she studies her shoes.', world: home, newWorld: true,
  place: { nell: { at: [1.0, 1.5], rotY: -0.8 }, mom: { at: [-0.4, 1.5], rotY: 0.8 } },
  ir: { loc: 'Nell\'s living room at night', purpose: 'rule: the light lasts an hour; Mom will not answer (clue 1)', chars: ['nell', 'mom'], not_literal: ['burns', 'clicks', 'studies', 'ask'] },
  do: [face('nell', 'confused'), em('point', 'nell', 'w:one'), face('mom', 'worried', 'w:Ask'), em('gulp', 'mom', 'w:Ask'), body('mom', 'look_down', 'w:studies')],
  shots: [
    shot.establish(['nell', 'mom'], 'new place: the room where Nell asks', 'start'),
    shot.medium('nell', 'Nell points at the window where the light is', 'w:then'),
    shot.medium('mom', 'Mom is asked and flinches', 'w:Ask'),
    shot.reaction('mom', 'Mom looks down at her shoes: the first clue', 'w:studies'),
  ] });

// 2 want + flaw
st.beat({ job: 'want', line: 'I had to know. But I sleep like a stone, and three o\'clock never found me awake.', world: home,
  ir: { loc: 'living room', purpose: 'want: to know; flaw: she sleeps through three', chars: ['nell'], not_literal: ['stone', 'found', 'sleep'] },
  do: [face('nell', 'determined'), arm('nell', 'R', 'fist_up', 'w:know'), arm('nell', 'R', 'down', 'w:But'), face('nell', 'sleepy', 'w:stone'), body('nell', 'slouch', 'w:stone'), arm('nell', 'both', 'hold_belly', 'w:never'), body('nell', 'look_down', 'w:never')],
  shots: [
    shot.medium('nell', 'Nell wants to know: fist up', 'start'),
    shot.closeup('nell', 'the flaw lands on her sleepy face', 'w:stone'),
    shot.master('nell', 'wide: small in the big quiet room while three o\'clock goes by', 'w:never'),
  ] });

// 3 crisis: the cost (Mom tired) + clue 2 (wet slippers)
st.beat({ job: 'crisis', line: 'Mom\'s eyes grew red. And every morning, Grandpa\'s slippers sat wet by the door.', world: home, pad: 0.6,
  place: { pop: { at: 'door', rotY: PI } },
  ir: { loc: 'living room and front door', purpose: 'crisis: Mom is wearing out; the wet slippers are clue 2', chars: ['mom', 'pop'], not_literal: ['grew', 'sat', 'eyes'] },
  do: [face('mom', 'sad'), arm('mom', 'R', 'on_cheek', 'start'), face('pop', 'neutral'), body('pop', 'look_down', 'w:slippers'), face('pop', 'confused', 'w:wet'), arm('pop', 'R', 'scratch_head', 'w:wet')],
  shots: [
    shot.closeup('mom', 'the cost: Mom\'s tired face', 'start'),
    shot.hero('pop', 'Grandpa at the door, the blue slippers in frame: clue 2', 'w:every'),
    shot.punch('pop', 'his lost face: he does not know where he has been', 'w:wet'),
  ] });

// 4 try 1: falls asleep (fail 1: the flaw)
st.beat({ job: 'try', line: 'Monday, I stayed up. I fell asleep at ten to three.', world: home,
  ir: { loc: 'by the window', purpose: 'try 1: stays up and falls asleep before three', chars: ['nell'], not_literal: ['stayed', 'up', 'fell'] },
  do: [face('nell', 'determined'), em('nod', 'nell', 'w:stayed'), face('nell', 'sleepy', 'w:asleep'), body('nell', 'slouch', 'w:asleep')],
  shots: [
    shot.medium('nell', 'she keeps watch at the window', 'start'),
    shot.closeup('nell', 'her eyes give out', 'w:asleep'),
    shot.master('nell', 'wide: small and slumped, asleep before the hour', 'w:ten'),
  ] });

// 5 try 2: the glass is steamed (fail 2)
st.beat({ job: 'try', line: 'Tuesday, I set an alarm and ran. The bakery glass was steamed white.', world: town2, newWorld: true, pad: 0.5,
  place: { nell: { at: [6.4, -6.6], rotY: PI / 2 } },
  ir: { loc: 'street, then bakery front', purpose: 'try 2: she runs to the bakery; the window is steamed', chars: ['nell'], not_literal: ['set'] },
  do: [face('nell', 'determined'), sfx('stinger', 'w:alarm', 0.4), walk('nell', [13.2, -9], 'w:ran', { run: true }), face('nell', 'confused', 'w:steamed')],
  shots: [
    shot.establish(['bakery', 'nell'], 'new night: bakery and Nell about to run', 'start'),
    shot.track('nell', 'she runs along the sidewalk', 'w:ran', { move: { kind: 'follow' } }),
    shot.insert('bakery', 'the steamed bakery glass: nothing to see', 'w:glass'),
    shot.reaction('nell', 'her face: nothing to see', 'w:white'),
  ] });

// 6 try 3: sees only a back (fail 3)
st.beat({ job: 'try', line: 'Wednesday, I hid by the crates. A slow pale shape shuffled to the door. I saw only its back.', world: town3, newWorld: true, pad: 0.6,
  place: { nell: { at: [10.4, -11.0], rotY: PI }, pop: { at: [12.8, -8.4], rotY: PI / 2 + 0.6 } },
  ir: { loc: 'alley beside the bakery', purpose: 'try 3: she hides by the crates and sees a shape from behind', chars: ['nell', 'pop'], not_literal: ['slow', 'only'] },
  do: [face('nell', 'worried'), ev('hide_behind', { who: 'nell', cover: 'alley_crates', from: [11, -7], via: [[7.7, -12.6], [7.4, -14.8]], shots: false }), face('pop', 'neutral'), body('pop', 'slouch', 'w:slow'), walk('pop', [15.2, -9.1], 'w:slow', { speed: 0.9 }), face('nell', 'worried', 'w:only')],
  shots: [
    shot.establish(['nell'], 'the alley beside the bakery: where she runs to hide', 'start', { back: true }),
    shot.medium('pop', 'the shape, seen from behind only', 'w:slow', { back: true }),
    shot.punch('nell', 'she saw only a back', 'w:only', { cover: true }),
  ] });

// 7 turn: it was Grandpa
st.beat({ job: 'turn', line: 'Inside, it was Grandpa. He baked here his whole life, and at three, his hands still remember.', world: bakery, newWorld: true, peak: true, pad: 0.6,
  place: { pop: { at: [-0.9, 0.9], rotY: 0.2 }, bell: { at: [3.0, -2.8], face: 'toward:pop' }, nell: { at: [0.9, 1.2], rotY: -0.6 } },
  ir: { loc: 'inside the bakery', purpose: 'turn: the person is Grandpa, baking', chars: ['pop', 'nell', 'bell'], not_literal: ['remember', 'whole'] },
  do: [stance('nell', 'stand', 'start'), face('pop', 'happy'), body('pop', 'lean_fwd', 'start', 1.0), arm('pop', 'both', 'forward', 'start'), arm('pop', 'both', 'down', 'w:life'), arm('pop', 'both', 'forward', 'w:his#2'), arm('pop', 'both', 'down', 'w:remember'), face('pop', 'smile', 'w:remember'), face('nell', 'shock', 'w:Grandpa'), body('nell', 'stagger', 't:0.5'), arm('nell', 'R', 'on_mouth', 't:0.9'), flash('w:Grandpa', { dur: 0.3, alpha: 0.35 }), shake('w:Grandpa', { dur: 0.3, amp: 0.4 }), face('bell', 'worried'), face('bell', 'sad', 'w:three'), body('bell', 'tilt', 'w:three')],
  shots: [
    shot.establish(['pop', 'nell'], 'the first warm room: counter, oven, lamps, and the two of them', 'start'),
    shot.punch('nell', 'Nell sees Grandpa', 'w:Grandpa', { lens: 60 }),
    shot.hero('pop', 'Grandpa at work, hands in the dough', 'w:baked'),
    shot.medium('bell', 'the baker watches: she knows, she has seen it every night', 'w:three'),
  ] });

// 8 payoff: the polite customer smile
st.beat({ job: 'payoff', line: 'He smiled at me, the way you smile at a customer.', world: bakery, peak: true, pad: 0.9,
  ir: { loc: 'inside the bakery', purpose: 'payoff: he does not know her', chars: ['pop', 'nell', 'bell'], not_literal: ['way'] },
  do: [look('pop', 'nell', 'start'), face('pop', 'smile', 'w:smiled'), arm('pop', 'R', 'hand_on_chest', 'w:smiled'), face('nell', 'sad', 'w:smiled'), em('gulp', 'nell', 'w:way'), face('bell', 'sad'), body('bell', 'look_down', 'w:customer'), vig('w:smiled', { dur: 1.5, alpha: 0.35 })],
  shots: [
    shot.closeup('pop', 'the polite smile held: the gut punch', 'start', { hold: true, side: -1, move: { kind: 'push', amount: 0.06 } }),
    shot.reaction('nell', 'Nell understands he does not know her', 'w:way', { angle: 'high' }),
    shot.medium('bell', 'the baker looks down: she has seen this every night', 'w:customer'),
  ] });

// 9 button: the first frame again, two people
st.beat({ job: 'button', line: 'Now at three, I walk him to the bakery, and the light burns for us both.', world: town4, newWorld: true, pad: 0.8,
  place: { nell: { at: [12.8, -7.4], rotY: PI / 2 }, pop: { at: [11.4, -7.4], rotY: PI / 2 } },
  ir: { loc: 'street in front of the bakery at night', purpose: 'button: Nell walks Grandpa to the light', chars: ['nell', 'pop'], not_literal: ['comes', 'on'] },
  do: [face('nell', 'smile'), face('pop', 'smile'), body('pop', 'stand', 'start'), walk('nell', [15.2, -8.6], 'start', { speed: 1.0 }), walk('pop', [13.8, -8.6], 'start', { speed: 1.0 }), turn('nell', PI, 'w:for'), turn('pop', PI, 'w:for'), fade('end', { dur: 1.0 })],
  shots: [
    shot.establish(['bakery', 'nell', 'pop'], 'the first frame again, now two people before the light', 'start'),
    shot.track(['nell', 'pop'], 'they walk together toward the light', 'w:walk', { move: { kind: 'follow' } }),
    shot.master(['nell', 'pop'], 'end on a still: two small figures and the lit bakery', 'w:for', { hold: true, back: true }),
  ] });

st.write(); console.log('wrote', dir);
