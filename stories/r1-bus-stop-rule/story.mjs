// The Back-to-the-Road Rule. Card: storycard.md. Run: node story.mjs, then node engine/tools/build_story.mjs <dir>
import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { Story, face, em, arm, body, stance, walk, turn, look, speak, fx, sfx, flash, shake, vig, badge, S, shot } from '/projects/sandbox/roblx/engine/tools/dsl.mjs';
const dir = path.dirname(fileURLToPath(import.meta.url));

const st = new Story(dir, {
  title: 'The Back-to-the-Road Rule', profile: 'comedy',
  voice: { name: 'en-US-AvaNeural', rate: '+8', pitch: '+0Hz' },
  cast: {
    juno: { name: 'Juno', role: 'new kid who wants to watch the bus arrive and turns at every noise', height_m: 1.25, look: { body: 'girl', top: { kind: 'jacket', color: '#ff5a1f' }, pants: { kind: 'jeans', color: '#2b2f3c' }, hair: { style: 'pigtails', color: '#2a1a12' }, wear: ['backpack'] } },
    abara: { name: 'Mrs. Abara', role: 'oldest regular, keeps the rule with calm and hides a smile', height_m: 1.55, look: { body: 'woman', top: { kind: 'sweater', color: '#8a5a2b' }, pants: { kind: 'skirt', color: '#4a3b30' }, hair: { style: 'bun', color: '#cfcfcf' }, wear: ['bag'] } },
    dobbs: { name: 'Mr. Dobbs', role: 'dry deadpan commuter who speaks for the town', height_m: 1.85, look: { body: 'man', top: { kind: 'suit', color: '#4a4f57' }, pants: { kind: 'plain', color: '#2b2b33' }, hair: { style: 'slick', color: '#1b1b1b' }, wear: ['fedora', 'moustache'] } },
    tess: { name: 'Tess', role: 'smallest regular, cannot hide her giggles', height_m: 1.1, look: { body: 'boy', top: { kind: 'hoodie', color: '#c9a7ff' }, pants: { kind: 'shorts', color: '#3b5a8a' }, hair: { style: 'messy', color: '#6b4a2a' }, wear: ['beanie'] } },
    pell: { name: 'Mr. Pell', role: 'shy bus driver who dances in the road to warm up', height_m: 1.8, look: { body: 'man', top: { kind: 'uniform', color: '#e8b923' }, pants: { kind: 'plain', color: '#12172a' }, hair: { style: 'buzz', color: '#3a2a1a' }, wear: ['pilotcap'] } },
  },
});
const stop = st.world('stop', 'street', 'day');

// The line of neighbours stands at z 5.6 on the stop side. 0 rad faces +z = the camera = back to the road (the road is at -z).
const LINE = { abara: { at: [4.6, 5.6], rotY: 0 }, dobbs: { at: [6.1, 5.6], rotY: 0 }, tess: { at: [7.4, 5.6], rotY: 0 }, pell: { at: [2.4, 2.4], rotY: 0 } };
const GROUP = ['abara', 'dobbs', 'tess'];
const med = (who, why, at, o = {}) => shot.medium(who, why, at, { move: { kind: 'push', amount: 0.04 }, ...o });
const crowd = (who, why, at, o = {}) => S(who, o.size || 'wide', at, why, { crowd: true, move: { kind: 'push', amount: 0.04 }, ...o });
const ALL = ['juno', 'abara', 'dobbs', 'tess', 'pell'];

// ---- helpers. The compiler wants keys per joint in time order, so every beat's `do` is sorted by the position of its anchor word in the line.
// the voice engine reports 'Pine Street' as ONE word, and strips punctuation like this; anchors must match its word list (see voice/timing.json)
const words = line => line.replace('Pine Street', 'PineStreet').split(/\s+/).map(w => w.toLowerCase().replace(/[^a-z0-9']/g, '')).filter(Boolean);
const wpos = (line, at) => { if (!at || at === 'start') return -1; if (at === 'end') return 1e9; const m = /^w:(.+?)(?:#(\d+))?$/.exec(at); if (!m) return 0; const ws = words(line); let n = +(m[2] || 1), idx = -1; for (let k = 0; k < ws.length; k++) if (ws[k] === m[1].toLowerCase() && --n === 0) { idx = k; break; } return idx; };
const keyOf = (line, a) => wpos(line, a.act === 'lookat' ? a.at_t : a.at);
const beat = (o) => { o.do = o.do.map((a, n) => [keyOf(o.line, a), n, a]).sort((x, y) => x[0] - y[0] || x[1] - y[1]).map(x => x[2]); return st.beat(o); };
// Gesture schedule from the real voice timing (voice/timing.json, written by build_story.mjs): an arm pose takes 0.5 s and two poses on one arm
// closer than that fail to compile, so anchors are picked at least `gap` seconds apart. First build has no timing: falls back to every 3rd word.
import fs from 'node:fs';
const TIM = fs.existsSync(path.join(dir, 'voice/timing.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'voice/timing.json'))) : null;
const strip = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
const anchors = (line, gap, phase = 0, skip = []) => {
  const L = TIM && TIM.lines.find(l => l.text === line); const ws = L ? L.words.map(w => [strip(w.word), w.start]) : words(line).map((w, i) => [w, i * 0.35]);
  const out = []; let last = -9, seen = {};
  ws.forEach(([w, t]) => { seen[w] = (seen[w] || 0) + 1; if (t - last >= gap && !skip.includes(w) && t >= 0.3 + phase * 0.2) { out.push('w:' + w + (seen[w] > 1 ? '#' + seen[w] : '')); last = t; } });
  return out;
};
// Deadpan people still breathe: a small arm change every second or so keeps them alive (C1 static_subject wants motion in every shot).
const ACT = ['hand_on_chest', 'behind_back', 'hold_belly', 'on_chin'];
const fidget = (who, line, phase = 0, skip = []) => anchors(line, 0.6, phase, skip).map((at, k) => { const j = k >> 1; return arm(who, k % 2 ? 'L' : 'R', j % 2 ? 'down' : ACT[((j >> 1) + phase) % ACT.length], at); });
// Mr. Pell dances all the time: alternating two-arm poses.
const DANCE = ['up', 'out', 'cheer', 'hand_on_hip', 'fist_up', 'out'];
const dance = (line, from = 0, skip = []) => anchors(line, 0.8, from, skip).map((at, k) => arm('pell', 'both', DANCE[k % DANCE.length], at));

// beat 0: hook
{ const line = 'At 7:42, everyone at the Pine Street bus stop stands with their back to the road.';
beat({ job: 'hook', line, world: stop, place: { ...LINE },
  ir: { loc: 'bus stop on Pine Street, road behind the line of people', purpose: 'hook: the odd line of backs to the road, a tiny dancer behind them', chars: ['abara', 'dobbs', 'tess', 'pell'], not_literal: ['stands'] },
  do: [face('abara', 'neutral'), face('dobbs', 'neutral'), face('tess', 'neutral'), face('pell', 'happy'), sfx('pop', 'start', 0.5), em('nod', 'dobbs', 'w:pinestreet'), ...fidget('abara', line, 0), ...fidget('dobbs', line, 1), ...fidget('tess', line, 2), ...dance(line, 0)],
  shots: [crowd(['abara', 'dobbs', 'tess', 'pell'], 'first frame: three people with their backs to a road, a tiny dancer behind them', 'start'),
    med('abara', 'she stands rigid, eyes front, like it is normal', 'w:everyone'),
    shot.closeup('dobbs', 'deadpan eyes front: nobody is bothered', 'w:pinestreet'),
    med('tess', 'Tess beside the BUS shelter: the place named in the line', 'w:bus'),
    crowd(['abara', 'dobbs', 'tess', 'pell'], 'the back-to-the-road line, road and dancer visible behind', 'w:stands')] }); }

// beat 1: rule
{ const line = 'Nobody wrote it down. Face the trees. Keep your back to the road, even when it waves.';
beat({ job: 'rule', line, world: stop, place: { ...LINE },
  ir: { loc: 'same stop', purpose: 'rule: face the trees, back to the road; the road waves and is ignored', chars: ['abara', 'dobbs', 'tess', 'pell'], not_literal: ['wrote', 'down'] },
  do: [...fidget('abara', line, 0), ...fidget('dobbs', line, 1), ...fidget('tess', line, 2, ['waves', 'when', 'even']), em('shake_head', 'abara', 'w:waves'), face('tess', 'smug', 'w:even'), face('abara', 'smug', 'w:when'), arm('pell', 'R', 'wave_up', 'w:when'), ...dance(line, 0, ['even', 'when', 'it', 'waves'])],
  shots: [med('dobbs', 'Dobbs stands straight, facing the trees', 'start'),
    med('abara', 'the rule is obeyed without a word', 'w:face'),
    shot.closeup('tess', 'Tess fights a giggle: a clue that they hide something', 'w:keep'),
    crowd(['abara', 'dobbs', 'tess', 'pell'], 'back to the road, the line of neighbours', 'w:back'),
    shot.closeup('abara', 'a smirk she hides: second clue', 'w:even'),
    crowd(['abara', 'dobbs', 'tess', 'pell'], 'the road waves at their backs and nobody turns', 'w:waves')] }); }

// beat 2: want
{ const line = 'New kid Juno wanted to watch the bus arrive. She turned toward every noise, even her own.';
beat({ job: 'want', line, world: stop, place: { ...LINE, juno: { at: [-2.4, 5.9], rotY: 1.57 } },
  ir: { loc: 'same stop, Juno arrives from the left', purpose: 'want and flaw: Juno wants the bus and turns at every noise', chars: ['juno', 'pell'], not_literal: ['arrive'] },
  do: [walk('juno', [1.0, 5.9], 'start', { speed: 1.8 }), face('juno', 'happy', 'w:wanted'), turn('juno', 0, 'w:she'), face('juno', 'surprise', 'w:noise'), look('juno', 'busstop', 'w:noise'), look('juno', [1.0, 40], 'w:even'), sfx('pop', 'w:own', 0.6), face('juno', 'embarrassed', 'w:own'), body('juno', 'look_down', 'w:own'), ...fidget('abara', line, 0), ...fidget('dobbs', line, 1), ...fidget('tess', line, 2), ...dance(line, 1)],
  shots: [shot.track('juno', 'new kid walks up to the line', 'start'),
    shot.closeup('juno', 'she wants to see the bus: eager face', 'w:wanted'),
    med('juno', 'she waits for the bus, hopeful', 'w:arrive'),
    shot.punch('juno', 'every noise makes her flinch toward it: the flaw', 'w:noise'),
    shot.closeup('juno', 'embarrassed by her own squeaky shoe', 'w:own')] }); }

// beat 3: crisis
{ const line = "Monday, she turned around. Three people gasped, as if she'd opened a bathroom door.";
beat({ job: 'crisis', line, world: stop, place: {},
  ir: { loc: 'same stop', purpose: 'crisis: turning costs her the whole line gasping', chars: ['juno', 'abara', 'dobbs', 'tess'], not_literal: ['opened'] },
  do: [arm('juno', 'R', 'hand_on_chest', 'start'), turn('juno', 1.0, 'w:turned'), face('juno', 'surprise', 'w:turned'), em('shock', 'abara', 'w:gasped'), em('recoil', 'dobbs', 'w:gasped'), em('shock', 'tess', 'w:gasped'), face('abara', 'shock', 'w:gasped'), face('dobbs', 'shock', 'w:gasped'), face('tess', 'shock', 'w:gasped'), face('juno', 'embarrassed', 'w:bathroom'), turn('juno', 0, 'w:door'), ...fidget('abara', line, 0, ['gasped', 'as', 'if', "she'd", 'opened', 'a', 'bathroom', 'door']), ...fidget('dobbs', line, 1, ['gasped', 'as', 'if', "she'd", 'opened', 'a', 'bathroom', 'door']), ...fidget('tess', line, 2, ['gasped', 'as', 'if', "she'd", 'opened', 'a', 'bathroom', 'door']), ...dance(line, 0, ['gasped', 'as', 'if', "she'd", 'opened', 'a', 'bathroom', 'door'])],
  shots: [med('juno', 'Juno stands at the end of the line, hopeful', 'start'),
    med('juno', 'she begins to turn around', 'w:turned'),
    crowd(GROUP.concat('juno'), 'three people gasp at once', 'w:three'),
    shot.punch('abara', 'her gasp lands on the word', 'w:gasped'),
    med('dobbs', 'he recoils: a privacy gasp, clue two', 'w:as'),
    shot.closeup('juno', 'Juno learns she did something very wrong', 'w:bathroom')] }); }

// beat 4: try 1
{ const line = 'Tuesday, she turned only her head. Three heads swung round to stare, like owls.';
beat({ job: 'try', line, world: stop, place: {},
  ir: { loc: 'same stop', purpose: 'try one: sneak with the head only; fails because three heads swing to stare', chars: ['juno', 'abara', 'dobbs', 'tess'], not_literal: ['swung'] },
  do: [arm('juno', 'R', 'on_chin', 'start'), face('juno', 'sly', 'w:only'), look('juno', 'busstop', 'w:head'), look('abara', 'juno', 'w:three'), look('dobbs', 'juno', 'w:three'), look('tess', 'juno', 'w:three'), look('juno', [1.0, 40], 'w:stare'), look('abara', [4.6, 40], 'w:like'), look('dobbs', [6.1, 40], 'w:like'), look('tess', [7.4, 40], 'w:like'), em('nod', 'abara', 'w:swung'), face('dobbs', 'annoyed', 'w:swung'), face('abara', 'annoyed', 'w:swung'), face('tess', 'annoyed', 'w:swung'), ...fidget('abara', line, 0, ['three', 'heads', 'swung', 'round']), ...fidget('dobbs', line, 1, ['three', 'heads', 'swung', 'round']), ...fidget('tess', line, 2, ['three', 'heads', 'swung', 'round']), ...dance(line, 0)],
  shots: [med('juno', 'Juno at the end of the line, scheming', 'start'),
    shot.closeup('juno', 'she sneaks a head turn', 'w:only'),
    crowd(GROUP.concat('juno'), 'three heads swing to stare at her', 'w:three'),
    shot.closeup('abara', 'her owl stare', 'w:swung'),
    shot.closeup('dobbs', 'his owl stare: this is how the fail looks', 'w:stare'),
    med('tess', 'little Tess too', 'w:owls')] }); }

// beat 5: try 2
{ const line = 'Wednesday, she yelled, free cake! Eyes lit up. Not one foot moved.';
beat({ job: 'try', line, world: stop, place: {},
  ir: { loc: 'same stop', purpose: 'try two: bait with cake; fails because nobody moves a foot', chars: ['juno', 'abara', 'dobbs', 'tess'], not_literal: ['lit'] },
  do: [arm('juno', 'both', 'behind_back', 'start'), face('juno', 'grin', 'w:yelled'), em('point', 'juno', 'w:free'), em('gulp', 'tess', 'w:eyes'), em('gulp', 'abara', 'w:lit'), face('tess', 'love', 'w:eyes'), face('abara', 'love', 'w:eyes'), face('dobbs', 'love', 'w:eyes'), face('dobbs', 'determined', 'w:not'), face('tess', 'determined', 'w:not'), face('abara', 'determined', 'w:not'), em('shake_head', 'abara', 'w:foot'), ...fidget('abara', line, 0, ['eyes', 'lit', 'up', 'not']), ...fidget('dobbs', line, 1, ['eyes', 'lit', 'up', 'not']), ...fidget('tess', line, 2, ['eyes', 'lit', 'up', 'not']), ...dance(line, 0)],
  shots: [med('juno', 'Juno winds up', 'start'),
    shot.punch('juno', 'she yells the bait', 'w:yelled'),
    shot.closeup('tess', 'his eyes light up at the word cake', 'w:eyes'),
    med('abara', 'her eyes light up too', 'w:lit'),
    med('dobbs', 'his shoes do not move', 'w:not'),
    crowd(GROUP.concat('juno'), 'the whole line stays put', 'w:moved')] }); }

// beat 6: try 3
{ const line = 'Thursday, she ran for the curb. Three neighbors blocked her, shoulder to shoulder, like a polite fence.';
beat({ job: 'try', line, world: stop, place: {},
  ir: { loc: 'same stop, Juno runs at the line from the left', purpose: 'try three: run for the curb; fails because the neighbours spread their arms into a fence', chars: ['juno', 'abara', 'dobbs', 'tess'], not_literal: ['curb', 'fence'] },
  do: [walk('juno', [3.6, 5.7], 'start', { run: true }), face('juno', 'determined', 'w:she'), turn('juno', 0, 'w:for'), em('recoil', 'juno', 'w:blocked'), arm('abara', 'both', 'stop', 'w:neighbors'), arm('dobbs', 'both', 'stop', 'w:neighbors'), arm('tess', 'both', 'stop', 'w:neighbors'), face('juno', 'worried', 'w:neighbors'), em('gulp', 'dobbs', 'w:shoulder#2'), em('nod', 'abara', 'w:polite'), em('nod', 'dobbs', 'w:polite'), em('nod', 'tess', 'w:polite'), ...dance(line, 0, ['curb', 'three', 'neighbors', 'blocked'])],
  shots: [shot.closeup('juno', 'Juno sets off, set jaw', 'start'),
    med('juno', 'Juno runs for the curb', 'w:ran'),
    crowd(GROUP, 'the neighbours put up their palms into a fence', 'w:three'),
    shot.closeup('juno', 'she skids to a stop', 'w:blocked'),
    med('dobbs', 'he does not even blink', 'w:shoulder#2'),
    shot.closeup('tess', 'Tess, polite and immovable', 'w:polite'),
    crowd(GROUP, 'a polite fence', 'w:fence')] }); }

// beat 7: turn
{ const line = 'Friday, she sneezed, spun around, and saw Mr. Pell, the driver, dancing alone.';
beat({ job: 'turn', line, world: stop, peak: true, place: {},
  ir: { loc: 'same stop, Juno faces the road', purpose: 'turn: Juno sees the dancing driver', chars: ['juno', 'pell'], not_literal: ['spun'] },
  do: [turn('juno', 0, 'start'), face('juno', 'surprise', 'w:sneezed'), em('recoil', 'juno', 'w:sneezed'), sfx('pop', 'w:sneezed', 0.7), turn('juno', 'toward:pell', 'w:spun'), face('juno', 'shock', 'w:saw'), em('shock', 'juno', 'w:saw'), flash('w:saw', { dur: 0.25, alpha: 0.7 }), shake('w:saw', { dur: 0.4, amp: 0.6 }), face('pell', 'embarrassed', 'w:alone'), arm('pell', 'both', 'cover_face', 'w:alone'), ...dance(line, 0, ['alone', 'dancing'])],
  shots: [med('juno', 'Friday at the stop: Juno feels a sneeze coming', 'start'),
    shot.closeup('juno', 'she sneezes', 'w:sneezed'),
    med('juno', 'she spins around', 'w:spun', { back: true }),
    med('juno', 'she sees him: shock, arms up', 'w:saw'),
    shot.reveal('pell', 'Mr. Pell in the road, dancing, seen at last', 'w:mr'),
    shot.punch('pell', 'he realises he is watched', 'w:alone')] }); }

// beat 8: payoff
{ const line = 'Everyone else already knew. The whole stop had been looking away to give him privacy.';
beat({ job: 'payoff', line, world: stop, peak: true, mood: 'golden', newWorld: true, place: {},
  ir: { loc: 'same stop, golden light', purpose: 'payoff: the kind reason, shown on every face', chars: ['juno', 'abara', 'dobbs', 'tess', 'pell'], not_literal: ['looking'] },
  do: [turn('juno', 0, 'start'), face('juno', 'smile', 'w:everyone'), em('nod', 'juno', 'w:else'), em('nod', 'dobbs', 'w:knew'), face('abara', 'smile', 'w:already'), face('dobbs', 'smile', 'w:already'), face('tess', 'grin', 'w:already'), flash('w:privacy', { dur: 0.3, alpha: 0.5 }), arm('pell', 'both', 'out', 'w:stop'), em('cheer', 'pell', 'w:privacy'), ...fidget('abara', line, 0), ...fidget('dobbs', line, 1), ...fidget('tess', line, 2)],
  shots: [med('tess', 'the giggle is finally allowed', 'start'),
    shot.closeup('juno', 'she has turned back to the line and smiles, in on it now', 'w:else'),
    med('dobbs', 'Mr. Dobbs, kind all along', 'w:already'),
    shot.closeup('abara', 'her smirk was a smile all along', 'w:knew'),
    crowd(GROUP.concat('juno'), 'the whole stop, looking kindly away; the light has warmed', 'w:whole'),
    shot.closeup('tess', 'a grin she no longer hides', 'w:looking'),
    shot.reveal('pell', 'Mr. Pell dances on, private at last', 'w:privacy')] }); }

// beat 9: button
{ const line = 'At 7:43, the whole stop applauds, with its back to the road.';
beat({ job: 'button', line, world: stop, place: {},
  ir: { loc: 'same stop', purpose: 'button: applause, still back to the road', chars: ['juno', 'abara', 'dobbs', 'tess', 'pell'], not_literal: ['applauds'] },
  do: [arm('abara', 'both', 'forward', 'w:applauds'), arm('dobbs', 'both', 'forward', 'w:applauds'), arm('tess', 'both', 'forward', 'w:applauds'), arm('juno', 'both', 'forward', 'w:applauds'), arm('abara', 'both', 'hold_belly', 'w:back'), arm('dobbs', 'both', 'hold_belly', 'w:back'), arm('tess', 'both', 'hold_belly', 'w:back'), arm('juno', 'both', 'hold_belly', 'w:back'), body('pell', 'bow', 'w:road'), ...fidget('abara', line, 0, ['applauds', 'with', 'its', 'back', 'to', 'the', 'road', 'whole', 'stop']), ...fidget('dobbs', line, 1, ['applauds', 'with', 'its', 'back', 'to', 'the', 'road', 'whole', 'stop']), ...fidget('tess', line, 2, ['applauds', 'with', 'its', 'back', 'to', 'the', 'road', 'whole', 'stop'])],
  shots: [crowd(GROUP.concat(['juno', 'pell']), 'the whole line, still, the dancer behind', 'start'),
    shot.closeup('tess', 'Tess, ready to clap', 'w:whole'),
    med('juno', 'Juno claps with the town', 'w:applauds'),
    shot.master(GROUP.concat(['juno', 'pell']), 'end still: backs to the road, Pell bows', 'w:back', { crowd: true, hold: true, side: -1 })] }); }

st.write(); console.log('wrote', dir);
