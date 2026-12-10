// The Quiet Friday. Card: storycard.md. Run: node story.mjs, then node engine/tools/build_story.mjs stories/r2-bell
import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { Story, extras, crowdAt, face, em, arm, body, walk, turn, look, speak, sfx, flash, shake, vig, prop, S, shot } from '../../engine/tools/dsl.mjs';
const dir = path.dirname(fileURLToPath(import.meta.url));

const X = extras('kid', 6, { seed: 11 });
// distinct tops for the extras (the random palette collides with the hero and with itself)
['#e0b43a', '#5fae6a', '#9a6bc9', '#3fb6b0', '#d96b9a', '#b8c24a'].forEach((c, i) => { X.cast['kid' + (i + 1)].look.top.color = c; });
const st = new Story(dir, {
  title: 'The Quiet Friday', profile: 'warm',
  voice: { name: 'en-US-AvaNeural', rate: '+8', pitch: '+0Hz' },
  cast: {
    nina: { name: 'Nina', role: 'new kid who times everything; wants to find who gives the signal', height_m: 1.3, look: { body: 'girl', top: { kind: 'jacket', color: '#e8452c' }, pants: { kind: 'jeans', color: '#2b2f3c' }, hair: { style: 'ponytail', color: '#2a1a12' }, wear: ['backpack'] } },
    dev: { name: 'Dev', role: 'local kid who just knows', height_m: 1.25, look: { body: 'boy', top: { kind: 'hoodie', color: '#2f6fd0' }, pants: { kind: 'shorts', color: '#3c4a63' }, hair: { style: 'spiky', color: '#1b1b1b' } } },
    bram: { name: 'Mr. Bram', role: 'caretaker who wants every child heard', height_m: 1.75, look: { body: 'old', top: { kind: 'sweater', color: '#8a3b3b' }, pants: { kind: 'plain', color: '#3a3a3a' }, hair: { style: 'none', color: '#999999' }, wear: ['beanie', 'glasses', 'badge'] } },
    ...X.cast,
  },
  props: { phone: { kind: 'phone', size_m: 0.16, start: { char: 'nina', socket: 'handR' } }, book: { kind: 'book', size_m: 0.25 } },
});
const STEPS = [9, -8];
const mk = (id, id2) => st.world(id, 'schoolyard', id2 || 'day');
const yard = mk('yard'), yb = mk('yard_b'), yc = mk('yard_c'), yd = mk('yard_d'), ye = mk('yard_e'), yf = mk('yard_f', 'golden'), yg = mk('steps_g', 'golden');
const withDev = ['dev', ...X.ids];
const crowdPlace = (c, r, ids = withDev) => crowdAt(ids, c, { r, toward: STEPS });
// walk every crowd member by (dx,dz) from where crowdPlace put them
const crowdWalk = (pl, dx, dz, at = 'start') => Object.entries(pl).map(([id, p]) => walk(id, [+(p.at[0] + dx).toFixed(2), +(p.at[1] + dz).toFixed(2)], at));

// 0 hook
st.beat({ job: 'hook', line: 'In this town, the school bell never rings on Fridays.', world: yard,
  place: { nina: { at: [10, 3], rotY: 0 }, bram: { at: [9, -3], rotY: 0 } },
  ir: { loc: 'school yard, steps behind', purpose: 'hook: Nina waits for a bell that does not come', not_literal: ['rings'] },
  do: [face('nina', 'confused'), arm('nina', 'R', 'hold_out', 'start'), body('nina', 'look_up', 'w:bell'), arm('nina', 'L', 'shrug', 'w:never'), sfx('stinger', 't:0.3', 0.5), face('bram', 'smile', 'start')],
  shots: [S(['nina'], 'wide', 'start', 'the strange thing on a person: a kid in front of the school waiting for a bell', { newPlace: true, move: { kind: 'push', amount: 0.05 } }),
    shot.closeup('nina', 'Nina listens for a ring that does not come', 'w:never'),
    shot.insert('clocktower', 'proof of the hour: eight and no bell', 'w:Fridays')] });

// 1 rule: the crowd walks in together
const p1 = crowdPlace([1, 4], 2.2);
st.beat({ job: 'rule', line: 'Still, at eight, every kid walks in together, glancing at the school steps.', world: yard,
  place: p1, ir: { loc: 'school yard', purpose: 'rule: the whole school walks in without a bell', chars: ['dev'] },
  do: [...crowdWalk(p1, 4, -2), face('dev', 'smile', 'start'), look('dev', 'school', 'w:glancing'), face('bram', 'smile', 'start'), em('nod', 'bram', 'w:steps')],
  shots: [S(['dev'], 'wide', 'start', 'every kid walks in together', { crowd: true, foreground: X.ids, profile: true }),
    S(['dev'], 'full', 'w:glancing', 'one kid in step, glancing', { profile: true, move: { kind: 'follow' } }),
    S(['bram'], 'wide', 'w:steps', 'clue one: the man on the steps they all look at', { crowd: true, foreground: withDev, move: { kind: 'push', amount: 0.05 } })] });

// 2 want
st.beat({ job: 'want', line: 'Nina is new, and she times everything on her phone, so she wants to know who gives the signal.', world: yard,
  ir: { loc: 'school yard', purpose: 'want and flaw: Nina times everything', not_literal: ['signal'] },
  do: [em('nod', 'nina', 'start'), face('nina', 'determined', 'w:times'), arm('nina', 'R', 'hold_out', 'w:phone'), body('nina', 'tilt', 'w:wants'), face('nina', 'thinking', 'w:wants')],
  shots: [shot.medium('nina', 'the new kid with her phone, timing', 'start'),
    shot.closeup('nina', 'a face that needs to know', 'w:phone'),
    shot.hero('nina', 'she wants the signal', 'w:signal', { move: { kind: 'push', amount: 0.06 } })] });

// 3 crisis
const p3 = crowdPlace([-3, 5], 2);
st.beat({ job: 'crisis', line: 'Her first Friday, the phone said eight, and the whole yard walked in without her.', world: yb,
  place: { nina: { at: [3, 4], rotY: 0 }, ...p3 }, ir: { loc: 'school yard', purpose: 'crisis: she is left behind', not_literal: ['said'] },
  do: [...crowdWalk(p3, 3.5, -1, 'w:eight'), face('nina', 'worried', 'start'), em('gulp', 'nina', 'start'), arm('nina', 'R', 'hold_out', 'start'), body('nina', 'look_down', 'w:phone'), em('gulp', 'nina', 'w:said'), face('nina', 'shock', 'w:without'), em('shock', 'nina', 'w:without'), vig('w:without', { dur: 1.2, alpha: 0.4 })],
  shots: [S(['nina', 'dev'], 'wide', 'start', 'Nina alone while the crowd gathers', { newPlace: true, crowd: true, foreground: withDev, move: { kind: 'push', amount: 0.05 } }),
    shot.closeup('nina', 'the phone says eight', 'w:phone'),
    S(['nina', 'dev'], 'wide', 'w:walked', 'the whole yard leaves her', { crowd: true, foreground: withDev }),
    shot.punch('nina', 'left behind', 'w:without')] });

// 4 try
st.beat({ job: 'try', line: 'Next Friday, she asked a boy named Dev who gave the signal. He said, nobody tells us. You just know.', world: yc,
  place: { nina: { at: [7.5, 4], rotY: 0.55 }, dev: { at: [9.1, 4.2], rotY: -0.6 } }, ir: { loc: 'school yard', purpose: 'try one: ask Dev', not_literal: ['gave'] },
  do: [face('nina', 'confused', 'start'), em('nod', 'nina', 'start'), em('point', 'nina', 'w:asked'), face('dev', 'smile', 'w:nobody'), speak('dev', 'w:nobody', 'w:know'), arm('dev', 'both', 'shrug', 'w:nobody'), face('nina', 'worried', 'w:know'), em('shake_head', 'nina', 'w:just')],
  shots: [S(['nina', 'dev'], 'wide', 'start', 'two kids talk in the yard', { newPlace: true }),
    shot.medium('nina', 'she asks', 'w:asked', { move: { kind: 'push', amount: 0.06 } }),
    shot.closeup('dev', 'Dev says nobody tells them', 'w:nobody'),
    shot.reaction('nina', 'no answer: it fails', 'w:just')] });

// 5 try
const p5 = crowdPlace([-1, 5], 2.2);
st.beat({ job: 'try', line: 'The Friday after, she watched the clock tower, but the clock only ticked, and they walked in anyway.', world: yd,
  place: { nina: { at: [-7, 4], rotY: 0 }, ...p5 }, ir: { loc: 'school yard by the clock tower', purpose: 'try two: the clock is not the signal', not_literal: ['ticked'] },
  do: [face('nina', 'thinking', 'start'), look('nina', 'clocktower', 'start'), ...crowdWalk(p5, 4, -1, 'w:clock#2'), em('shake_head', 'nina', 'w:ticked'), face('nina', 'annoyed', 'w:anyway')],
  shots: [S(['nina'], 'wide', 'start', 'Nina stares at the clock tower, seen from behind', { newPlace: true, back: true }),
    shot.insert('clocktower', 'the clock only ticks', 'w:but'),
    S(['nina'], 'wide', 'w:ticked', 'they walk in anyway', { crowd: true, foreground: withDev }),
    shot.reaction('nina', 'the clock failed too', 'w:anyway')] });

// 6 try
const p6 = crowdPlace([2, 4], 2, X.ids);
st.beat({ job: 'try', line: 'Then she came early, and listened for a whistle. Nobody whistled. The kids only looked at the steps.', world: ye,
  place: { nina: { at: [16, 6.5], rotY: -1.5 }, bram: { at: [9, -3], rotY: 0 }, ...p6 }, ir: { loc: 'school yard, early', purpose: 'try three: no whistle; clue two, the steps', not_literal: ['whistled'] },
  do: [walk('nina', [11, 5], 'start'), face('nina', 'worried', 'start'), body('nina', 'listen', 'w:listened', 1.2), face('bram', 'smile', 'start'), look('kid1', 'school', 'w:looked'), look('kid2', 'school', 'w:looked'), face('nina', 'confused', 'w:Nobody'), em('nod', 'kid1', 'w:Nobody'), em('nod', 'kid2', 'w:Nobody'), em('nod', 'bram', 'w:steps')],
  shots: [shot.profile('nina', 'Nina arrives early', 'start', { newPlace: true, move: { kind: 'follow' } }),
    shot.closeup('nina', 'she listens for a whistle', 'w:listened'),
    S(['kid1', 'kid2'], 'wide', 'w:Nobody', 'no whistle, the kids only look', { crowd: true, foreground: X.ids }),
    shot.medium('bram', 'clue two: Mr. Bram on the steps, lips moving', 'w:steps')] });

// 7 turn
const p7 = crowdPlace([8.5, 1], 2.1, withDev);
st.beat({ job: 'turn', line: "On the school steps, Mr. Bram, the caretaker, said every child's name, once.", world: yf, peak: true,
  place: { nina: { at: [11.5, 3.5], rotY: 0 }, bram: { at: [9, -3], rotY: 0 }, ...p7 }, ir: { loc: 'school steps', purpose: 'turn: the signal is a name', chars: ['bram'] },
  do: [face('bram', 'smile', 'start'), speak('bram', 'w:said', 'w:once'), arm('bram', 'R', 'hand_on_chest', 'w:every'), em('nod', 'dev', 'w:once'), em('nod', 'bram', 'start'), em('proud', 'bram', 'w:Bram'), flash('w:Mr.', { dur: 0.4, alpha: 0.5 }), shake('w:Mr.', { dur: 0.3, amp: 0.3 }), face('nina', 'surprise', 'w:caretaker')],
  shots: [S(['bram'], 'wide', 'start', 'the steps, the crowd below, golden light', { newPlace: true, crowd: true, foreground: [...X.ids, 'nina', 'dev'] }),
    shot.hero('bram', 'Mr. Bram, the quiet reason', 'w:Mr.', { hold: false }),
    shot.punch('bram', 'he says the names', 'w:said')] });

// 8 payoff
st.beat({ job: 'payoff', line: 'A bell would have drowned them. Nina heard her own name, and lowered her phone, smiling.', world: yf, peak: true,
  ir: { loc: 'school steps', purpose: 'payoff: Nina hears her name and stops timing', not_literal: ['drowned'] },
  do: [em('nod', 'bram', 'start'), flash('w:heard', { dur: 0.3, alpha: 0.35 }), em('freeze', 'nina', 'w:heard'), face('nina', 'surprise', 'w:heard'), arm('nina', 'R', 'down', 'w:lowered'), face('nina', 'smile', 'w:smiling'), ...withDev.flatMap(id => [turn(id, 0, 'w:heard'), face(id, 'happy', 'w:heard')]), em('cheer', 'dev', 'w:lowered'), em('wave', 'kid1', 'w:lowered'), sfx('sparkle', 'w:smiling', 0.5)],
  shots: [S(['bram'], 'wide', 'start', 'the whole school in golden light listening', { crowd: true, foreground: [...X.ids, 'nina', 'dev'] }),
    shot.closeup('nina', 'she hears her own name', 'w:heard'),
    S(['dev'], 'wide', 'w:lowered', 'the crowd, seen from the other side, all smiling at her', { crowd: true, foreground: [...X.ids, 'nina'] }),
    shot.reveal('nina', 'she smiles: held payoff', 'w:smiling')] });

// 9 button
st.beat({ job: 'button', line: 'The bell rings Monday to Thursday. On Fridays, Mr. Bram arrives at school early, to practice new names.', world: yg,
  place: { bram: { at: [9, -3], rotY: 0 } }, ir: { loc: 'school steps, early', purpose: 'button: he comes early to learn the names', not_literal: ['rings'] },
  do: [prop('book', { char: 'bram', socket: 'handL' }, 'start'), face('bram', 'thinking', 'start'), arm('bram', 'L', 'hold_out', 'start'), em('nod', 'bram', 'w:Fridays'), em('nod', 'bram', 'w:practice')],
  shots: [S(['bram'], 'wide', 'start', 'the empty yard, Mr. Bram alone with his book', { newPlace: true, move: { kind: 'push', amount: 0.05 } }),
    shot.insert('clocktower', 'Monday to Thursday, the bell hours', 'w:Monday'),
    shot.medium('bram', 'he practices the names', 'w:Fridays'),
    S(['bram'], 'wide', 'w:practice', 'end wide on the empty yard and Mr. Bram, quiet', { hold: true, move: { kind: 'pull', amount: 0.05 } })] });

st.write(); console.log('wrote', dir);
