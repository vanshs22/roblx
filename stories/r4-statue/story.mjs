// Good Morning, Victor. In this town everyone says good morning to the park statue and the statue answers: a hidden old crossing guard, and the town knows.
import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { Story, extras, rowAt, face, em, arm, body, stance, walk, turn, look, sfx, flash, shake, vig, fade, badge, prop, S, shot } from '/projects/sandbox/roblx/engine/tools/dsl.mjs';
const dir = path.dirname(fileURLToPath(import.meta.url));

const BLUE = '#2f6fd6', ORANGE = '#ff7a1a';
const A = extras('a', 3, { seed: 3, adults: true, avoid: [BLUE, ORANGE, '#ffffff'] });       // a1 = the baker, a2 a3 = townspeople
const K = extras('k', 6, { seed: 7, avoid: [BLUE, ORANGE] });                                  // k1..k6 = kids
A.cast.a1 = { name: 'Baker', role: 'baker, first to greet the statue', extra: true, height_m: 1.7, look: { body: 'woman', top: { kind: 'chef', color: '#ffffff' }, pants: { kind: 'plain', color: '#2b2f3c' }, hair: { style: 'bun', color: '#5a3a1c' }, wear: ['chefhat'] } };
const CROWD = ['a2', 'a3', 'k2', 'k3', 'k4', 'k5', 'k6'];

const st = new Story(dir, {
  title: 'Good Morning, Victor', profile: 'warm',
  voice: { name: 'en-US-AvaNeural', rate: '+8', pitch: '+0Hz' },
  cast: {
    milo: { name: 'Milo', role: 'new boy, proud, wants to prove the statue is a fake', height_m: 1.3, look: { body: 'boy', top: { kind: 'jacket', color: BLUE }, pants: { kind: 'jeans', color: '#2b2f3c' }, hair: { style: 'spiky', color: '#2a1a12' }, wear: ['backpack'] } },
    victor: { name: 'Victor', role: 'old crossing guard who answers for the statue', height_m: 1.62, look: { body: 'old', top: { kind: 'vest', color: ORANGE }, pants: { kind: 'plain', color: '#3b3b44' }, hair: { style: 'none', color: '#d8d8d8' }, wear: [['cap', '#2a3a5a'], 'scarf'] } },
    ...A.cast, ...K.cast,
  },
  props: {
    c1: { kind: 'cookie', size_m: 0.45, start: { char: 'a1', socket: 'handR' } },
    c2: { kind: 'cookie', size_m: 0.45, start: { char: 'k1', socket: 'handR' } },
  },
});
const park = st.world('park', 'park', 'day');          // origin 0: the cookies' world coordinates are valid here
const tue = st.world('park_tue', 'park', 'day'), wed = st.world('park_wed', 'park', 'day'), thu = st.world('park_thu', 'park', 'day');
const fri = st.world('park_fri', 'park', 'golden'), sat = st.world('park_sat', 'park', 'golden');
const PI = Math.PI, VIC = { at: [0, -19.8], rotY: -2.4 };            // Victor stands behind the plinth (collider z -18..-10), out of every front and side camera
const row = z => rowAt(CROWD, [-6, z], [6, z], { toward: [0, -14] });
const ST = 'Statue says';

// 0 HOOK: first frame = the strange thing on a person (a baker waving up at a statue, a queue behind her); an event inside 1.5 s
st.beat({ job: 'hook', line: 'In this town, everyone must say good morning to the statue, and the statue says it back.', world: park,
  place: { a1: { at: [0.8, -5.2], rotY: 1.0 }, k1: { at: [-1.2, -4.4], rotY: 1.0 }, ...row(-3.0), victor: VIC },
  ir: { loc: 'park plaza at the statue', purpose: 'hook: a queue greets a statue and the statue answers', chars: ['a1', 'k1'], not_literal: ['back', 'say', 'says'] },
  do: [face('a1', 'smile'), em('wave', 'a1', 'start', { side: 'L' }), body('a1', 'look_up', 'start', 0.7), em('nod', 'k1', 'w:everyone'), em('nod', 'a1', 'w:back'), sfx('pop', 't:0.8', 0.6), sfx('ding', 'w:says', 0.8), badge(ST, 'Good morning', 'w:says')],
  shots: [shot.establish(['statue'], 'frame 1: the big statue, with a baker and a queue at its foot', 'start', { crowd: true, foreground: ['a1', 'k1', ...CROWD] }),
    S(['a1'], 'wide', 'w:everyone', 'a baker waves up at the statue and a queue waits behind her', { crowd: true, foreground: ['k1', ...CROWD], move: { kind: 'push', amount: 0.05 } }),
    shot.profile('a1', 'the baker is talking to a statue', 'w:say'),
    shot.insert('statue', 'the statue is the one that answers', 'w:and', { move: { kind: 'push', amount: 0.06 } }),
    shot.reaction('a1', 'she smiles: this is normal here', 'w:back')] });

// 1 RULE: the ritual with a visible example. Clue 1: the cookies are gone by lunch.
st.beat({ job: 'rule', line: 'Kids say it. Bakers say it. Each leaves a cookie on the step, and by lunch every cookie is gone.', world: park,
  place: { a1: { at: [0.8, -5.2], rotY: 1.0 }, k1: { at: [-1.2, -4.4], rotY: 1.0 }, victor: VIC },
  ir: { loc: 'foot of the statue', purpose: 'the rule: greet, leave a cookie; clue: the cookies vanish', chars: ['k1', 'a1'], not_literal: ['say', 'gone'] },
  do: [walk('k1', [-0.8, -9.0], 'start', { speed: 1.5 }), walk('a1', [0.9, -9.2], 'start', { speed: 1.5 }), body('k1', 'lean_fwd', 'w:Kids'), face('k1', 'smile', 'w:Kids'), em('nod', 'k1', 'w:cookie'), em('nod', 'a1', 'w:every'), face('a1', 'happy', 'w:Bakers'), turn('a1', 0.7, 'w:and'), turn('k1', 0.7, 'w:and'),
    prop('c2', [-0.7, 0.72, -10.3], 'w:leaves'), prop('c1', [0.7, 0.72, -10.3], 'w:step'), face('a1', 'sly', 'w:gone'), arm('a1', 'both', 'shrug', 'w:gone'),
    prop('c1', [0.3, 1.0, -19.2], 'w:gone'), prop('c2', [-0.3, 1.0, -19.2], 'w:gone')],
  shots: [shot.profile('k1', 'a kid steps up and says it', 'start', { move: { kind: 'push', amount: 0.05 } }),
    shot.profile('a1', 'a baker says it too', 'w:Bakers', { move: { kind: 'follow' } }),
    S(['a1'], 'full', 'w:and', 'both cookies sit on the step: the planted clue', { foreground: ['k1'], profile: true, move: { kind: 'pull', amount: 0.05 } }),
    shot.reaction('a1', 'she smirks as the cookies are gone: she knows where they went', 'w:gone')] });

// 2 WANT: the outsider and his flaw
st.beat({ job: 'want', line: 'Milo, new in town, is certain statues cannot talk. He means to catch the fake.', world: park,
  place: { milo: { at: 'plaza_left', rotY: 2.3 }, victor: VIC },
  ir: { loc: 'plaza, left of the path', purpose: 'want and flaw: Milo is sure it is a trick', chars: ['milo'], not_literal: ['catch'] },
  do: [arm('milo', 'both', 'hand_on_hip', 'start'), body('milo', 'proud', 'start', 1.2), face('milo', 'smug', 'w:certain'), face('milo', 'determined', 'w:fake'), em('shake_head', 'milo', 'w:cannot'), em('nod', 'milo', 'w:fake')],
  shots: [shot.hero('milo', 'the new kid with an opinion', 'start'),
    shot.closeup('milo', 'smug: statues do not talk', 'w:certain'),
    shot.punch('milo', 'determined: he will catch it', 'w:fake')] });

// 3 CRISIS: he walks past silently and the whole park freezes (the cost: nobody can move until he says it)
st.beat({ job: 'crisis', line: 'Monday, he walks past without a word. The whole park freezes. Nobody moves until he says it.', world: park,
  place: { milo: { at: [-3, 1], rotY: 1.57 }, victor: VIC },
  ir: { loc: 'plaza in front of the statue', purpose: 'crisis: his silence stops the whole town', chars: ['milo'], not_literal: ['says', 'moves', 'freezes'] },
  do: [walk('milo', [4, -1.5], 'start', { speed: 1.5 }), face('milo', 'determined', 'start'), look('a2', 'milo', 'w:whole'), look('k2', 'milo', 'w:whole'), look('a1', 'milo', 'w:whole'),
    em('freeze', 'a2', 'w:freezes'), em('freeze', 'k2', 'w:freezes'), em('freeze', 'a1', 'w:freezes'), face('a1', 'worried', 'w:freezes'), face('a2', 'shock', 'w:freezes'), face('k2', 'surprise', 'w:freezes'), em('gulp', 'milo', 'w:says')],
  shots: [shot.track('milo', 'Milo marches past in front of the statue', 'start', { move: { kind: 'follow' } }),
    S(['milo'], 'wide', 'w:whole', 'the whole park turns and freezes', { crowd: true, foreground: ['a1', ...CROWD] }),
    shot.reaction('a1', 'the baker freezes mid-greeting', 'w:Nobody'),
    shot.punch('milo', 'he gulps: he did not expect the silence', 'w:says')] });

// 4 TRY 1 (Tuesday): he looks for a speaker in the plinth
st.beat({ job: 'try', line: 'Tuesday, he checks the plinth for a speaker. "Good morning," says the statue. Only stone.', world: tue,
  place: { milo: { at: [1.2, -9.0], rotY: 1.0 }, victor: VIC },
  ir: { loc: 'foot of the plinth', purpose: 'try 1: he searches the stone and finds nothing', chars: ['milo'], not_literal: ['says', 'checks'] },
  do: [stance('milo', 'crouch', 'start'), face('milo', 'thinking', 'start'), em('think', 'milo', 'w:plinth'), face('milo', 'surprise', 'w:Good'), sfx('ding', 'w:Good', 0.8), badge(ST, 'Good morning', 'w:Good'), face('milo', 'bored', 'w:Only'), em('shake_head', 'milo', 'w:Only')],
  shots: [shot.establish(['statue', 'milo'], 'Tuesday: Milo crouches at the foot of the plinth', 'start'),
    shot.closeup('milo', 'thinking: where is the speaker', 'w:plinth'),
    shot.insert('statue', 'the statue answers anyway', 'w:Good'),
    shot.reaction('milo', 'flat: only stone', 'w:statue')] });

// 5 TRY 2 (Wednesday): he asks it the time; clue 2: it coughs
st.beat({ job: 'try', line: 'Wednesday, he asks it the time. "Good morning," says the statue, and coughs.', world: wed,
  place: { milo: { at: [0.8, -8.6], rotY: 1.0 }, victor: VIC },
  ir: { loc: 'foot of the statue', purpose: 'try 2: a wrong question gets the same answer; clue: the cough', chars: ['milo'], not_literal: ['says', 'asks', 'coughs'] },
  do: [em('point', 'milo', 'w:asks', { side: 'R' }), face('milo', 'annoyed', 'w:asks'), face('milo', 'surprise', 'w:Good'), sfx('ding', 'w:Good', 0.8), badge(ST, 'Good morning', 'w:Good'), sfx('pop', 'w:coughs', 0.7), face('milo', 'confused', 'w:coughs'), em('recoil', 'milo', 'w:coughs')],
  shots: [shot.establish(['statue', 'milo'], 'Wednesday: Milo demands the time from a statue', 'start'),
    shot.closeup('milo', 'annoyed: ask a real question', 'w:time'),
    shot.insert('statue', 'same answer again', 'w:Good'),
    shot.punch('milo', 'the cough: a statue should not cough', 'w:and')] });

// 6 TRY 3 (Thursday): he tries to walk round the plinth; the town blocks him, smiling
st.beat({ job: 'try', line: 'Thursday, he circles the plinth, but the whole town steps into his path, smiling.', world: thu,
  place: { milo: { at: [-3.6, -3.2], rotY: 3.6 }, a1: { at: [-2.5, -7.0], rotY: PI }, a2: { at: [-3.5, -7.5], rotY: PI }, k2: { at: [-5.2, -7.8], rotY: PI }, k3: { at: [-4.2, -7.0], rotY: PI }, a3: { at: [-1.4, -7.5], rotY: PI }, victor: VIC },
  ir: { loc: 'left side of the plinth', purpose: 'try 3: the whole town blocks his way', chars: ['milo', 'a1'], not_literal: ['circles', 'steps'] },
  do: [walk('milo', [-6.6, -5.6], 'start', { speed: 1.3 }), face('milo', 'determined', 'start'),
    walk('a1', [-8.2, -8.4], 'w:circles', { speed: 2.0 }), walk('a2', [-9.6, -8.3], 'w:circles', { speed: 2.0 }), walk('k3', [-6.9, -8.2], 'w:circles', { speed: 2.0 }), walk('k2', [-11.0, -8.4], 'w:circles', { speed: 2.0 }), walk('a3', [-8.6, -7.0], 'w:circles', { speed: 2.0 }),
    face('a1', 'smile', 'w:smiling'), em('nod', 'a1', 'w:smiling'), face('a2', 'smile', 'w:smiling'), face('k3', 'grin', 'w:smiling'), face('k2', 'grin', 'w:smiling'), face('a3', 'smile', 'w:smiling'), face('milo', 'worried', 'w:path')],
  shots: [S(['milo'], 'wide', 'start', 'Thursday: Milo heads for the side of the plinth', { newPlace: true, foreground: ['a1', 'a2', 'k2', 'k3', 'a3'], move: { kind: 'push', amount: 0.05 } }),
    S(['milo'], 'wide', 'w:town', 'the whole town steps into his path', { crowd: true, foreground: ['a1', 'a2', 'a3', 'k2', 'k3'] }),
    shot.reaction('a1', 'the baker smiles and does not let him by', 'w:smiling'),
    shot.punch('milo', 'worried: why would a whole town do this', 'w:path')] });

// 7 TURN (Friday, sunrise, golden): he slips round at dawn and finds Victor holding the cookies
st.beat({ job: 'turn', peak: true, line: 'Friday, at sunrise, he slips round the plinth. There stands Victor, the old crossing guard, holding every cookie.', world: fri,
  place: { milo: { at: [-5.6, -16.5], rotY: PI }, victor: VIC },
  ir: { loc: 'behind the statue plinth at sunrise', purpose: 'the turn: the voice is an old man behind the plinth', chars: ['milo', 'victor'], not_literal: ['crossing'] },
  do: [walk('milo', [-3.6, -20.6], 'start', { speed: 1.3 }),
    prop('c1', { char: 'victor', socket: 'handR' }, 'start'), prop('c2', { char: 'victor', socket: 'handL' }, 'start'), face('victor', 'embarrassed', 'w:stands'), arm('victor', 'both', 'hold_out', 'w:holding'),
    face('milo', 'shock', 'w:stands'), em('shock', 'milo', 'w:stands'), flash('w:stands', { dur: 0.5, alpha: 0.5 }), shake('w:stands', { dur: 0.45, amp: 0.02 }), sfx('stinger', 'w:stands', 0.7)],
  shots: [S(['statue'], 'wide', 'start', 'Friday at sunrise: the golden park before anyone is up', { newPlace: true, insert: true, move: { kind: 'push', amount: 0.04 } }),
    shot.track('milo', 'Milo slips round the plinth', 'w:at', { move: { kind: 'follow' } }),
    shot.hero('victor', 'the reveal: an old man stands where the voice came from', 'w:There', { hold: true, move: { kind: 'push', amount: 0.06 } }),
    shot.punch('milo', 'shock: it was a person', 'w:old'),
    shot.medium('victor', 'the cookies are in his hands: clue 1 pays off', 'w:holding')] });

// 8 PAYOFF (peak): the town greets; the answer comes from Victor; shown, then named
st.beat({ job: 'payoff', peak: true, line: "Forty years he crossed the town's kids. Now his legs are slow, so the town brings him the mornings.", world: fri,
  place: { milo: { at: [-3.6, -20.6], rotY: 1.57 }, victor: VIC, a1: { at: [0.8, -6.2], rotY: 1.0 }, ...rowAt(['a2', 'k1', 'k2', 'k3'], [-3, -4.5], [3, -4.5], { toward: [0, -14] }) },
  ir: { loc: 'behind and in front of the plinth', purpose: 'payoff: the daily crowd is a gift for Victor', chars: ['victor', 'milo'], not_literal: ['crossed', 'brings', 'mornings'] },
  do: [look('milo', 'victor', 'start'), face('milo', 'smile', 'w:town'), face('victor', 'happy', 'w:Forty'), arm('victor', 'both', 'down', 'w:Forty'),
    walk('a2', [-1.8, -7.6], 'w:Now', { speed: 1.6 }), walk('k1', [-0.4, -7.5], 'w:Now', { speed: 1.6 }), em('wave', 'a1', 'w:town', { side: 'L' }), face('a1', 'smile', 'w:slow'),
    face('victor', 'love', 'w:brings'), badge('Victor says', 'Good morning', 'w:mornings'), sfx('ding', 'w:mornings', 0.8), flash('w:mornings', { dur: 0.6, alpha: 0.35 })],
  shots: [shot.reveal('victor', 'Victor, who has crossed these kids for forty years', 'start', { hold: false, move: { kind: 'push', amount: 0.05 } }),
    S(['statue'], 'wide', 'w:slow', 'the town lines up and brings him the mornings', { crowd: true, foreground: ['a1', 'a2', 'k1', 'k2', 'k3'] }),
    shot.closeup('victor', 'his face: he is loved', 'w:brings'),
    shot.hero('victor', 'the answer comes from him: the town gave him his mornings', 'w:mornings', { hold: true, move: { kind: 'push', amount: 0.05 } })] });

// 9 BUTTON (Saturday): loop to the hook with one detail changed; new fact: the statue now knows his name
st.beat({ job: 'button', line: 'Saturday, Milo says good morning first, and the statue answers with his name.', world: sat,
  place: { milo: { at: [0.8, -5.2], rotY: 1.0 }, a1: { at: [-1.2, -4.4], rotY: 1.0 }, victor: VIC, ...rowAt(['a2', 'k2', 'k3', 'k4'], [-5, -3.0], [5, -3.0], { toward: [0, -14] }) },
  ir: { loc: 'foot of the statue', purpose: 'button: Milo greets first; the statue says his name', chars: ['milo'], not_literal: ['says', 'answers', 'first'] },
  do: [face('milo', 'smile', 'start'), look('milo', 'statue', 'start'), em('wave', 'milo', 'w:says', { side: 'L' }), face('milo', 'happy', 'w:good'), badge('The statue', 'Good morning, Milo', 'w:answers'), sfx('ding', 'w:answers', 0.9), face('a1', 'smile', 'start'), fade('end', { dur: 1.0 })],
  shots: [shot.establish(['statue', 'milo'], 'Saturday: Milo is first at the foot of the statue', 'start', { crowd: true, foreground: ['milo', 'a1', 'a2', 'k2', 'k3', 'k4'] }),
    shot.closeup('milo', 'happy: he says it', 'w:good'),
    shot.insert('statue', 'the statue answers with his name', 'w:statue'),
    shot.establish(['milo'], 'the first frame again, one detail changed: Milo is at the head of the queue', 'w:answers', { hold: true, crowd: true, foreground: ['milo', 'a1', 'a2', 'k2', 'k3', 'k4'] })] });

st.write(); console.log('wrote', dir, '-> next: node engine/tools/build_story.mjs', dir);
