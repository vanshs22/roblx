// Story DSL: write a whole story as ONE file of plain calls, get bible.json + beats.json + scene.json.
//   import { Story, extras, crowdAt, rowAt, face, em, arm, body, stance, walk, turn, look, S, shot, fx, sfx, flash, shake, badge, lamp, door, ev } from '<engine>/tools/dsl.mjs';
//   const st = new Story(dir, { title, profile: 'comedy'|'horror'|'warm', voice: {...}, cast: {...} });
//   st.world('park', 'playground', 'day');           // id, set (engine/sets/*.json), mood (day golden dusk night horror interior interior_day interior_night)
//   st.beat({ job:'hook', line:'In this town, ...', world:'park', place:{ kid:{ at:'swings', face:'toward:dog' } }, ir:{...}, do:[...], shots:[...] });
//   st.write();                                      // then: node engine/tools/build_story.mjs <dir>
// Times: 'start' | 'end' | 'w:<word>' (the spoken word, in the beat's line; 'w:word#2' = second occurrence) | 't:<seconds into beat>'.
import fs from 'node:fs'; import path from 'node:path';

// ---------- acting (all validated by the compiler and by critic C0)
export const face = (who, v, at = 'start') => ({ act: 'face', who, v, at });                       // 24 expressions: see references/direction-bible.md
export const em = (kind, who, at = 'start', o = {}) => ({ act: 'emote', kind, who, at, ...o });    // shock recoil cheer hop laugh nod shake_head point think proud facepalm wave tremble cower freeze gulp sob knock
export const arm = (who, side, pose, at = 'start') => ({ act: 'arm', who, side, pose, at });       // side 'L'|'R'|'both'
export const body = (who, pose, at = 'start', dur) => ({ act: 'body', who, pose, at, ...(dur ? { dur } : {}) });
export const stance = (who, pose, at = 'start', o = {}) => ({ act: 'stance', who, pose, at, ...o }); // stand crouch deep_crouch kneel sit (persists until changed)
export const walk = (who, to, at = 'start', o = {}) => ({ act: 'walk', who, to, at, ...o });         // to: mark name or [x,z]; {run:true} {speed}
export const turn = (who, to, at = 'start', o = {}) => ({ act: 'turn', who, to, at, ...o });         // to: radians or 'toward:<id>'
export const look = (who, at_target, t = 'start', o = {}) => ({ act: 'lookat', who, at: at_target, at_t: t, ...o });   // head turns to a character / landmark
export const speak = (who, from, to, o = {}) => ({ act: 'speak', who, from, to, ...o });              // lips move only on words this person says on screen
export const ev = (e, o) => ({ act: 'event', ev: e, at: 'start', ...o });                           // run_to knock_door hide_behind hear search pickup open_door
// ---------- world and effects
export const fx = (kind, at = 'start', o = {}) => ({ act: 'fx', kind, at, ...o });                  // hearts sparkle poof wind ...
export const sfx = (kind, at = 'start', gain = 1) => ({ act: 'sfx', kind, at, gain });              // thump heartbeat stinger creak whoosh hit pop thud thunder drip hiss lock sparkle poof bell ding
export const bed = (kind, at = 'start', dur = 4, gain = 1) => ({ act: 'bed', kind, at, dur, gain }); // drone heartbeat
export const flash = (at, o = {}) => ({ act: 'flash', at, ...o });
export const shake = (at, o = {}) => ({ act: 'shake', at, ...o });
export const vig = (at, o = {}) => ({ act: 'vignette', at, ...o });
export const fade = (at = 'end', o = {}) => ({ act: 'fade', at, ...o });
export const badge = (label, value, at, x = 0.5, y = 0.058) => ({ act: 'badge', label, value, at, x, y });   // on-screen stat label
export const lamp = (i, to, at, o = {}) => ({ act: 'lamp', i, to, at, ...o });
export const door = (id, to, at, o = {}) => ({ act: 'door', door: id, to, at, ...o });
export const prop = (id, where, at = 'start') => Array.isArray(where) ? { act: 'prop', id, world: where, at } : { act: 'prop', id, parent: where, at };   // where: {char, socket:'handR'|'handL'|'head'} or a world point [x,y,z]

// ---------- camera. S(subjects, size, at, purpose, opts): one shot. A shot with no `purpose` is a plan error (C1).
//   size: face (head, needs crop:true) | medium | full | wide | landmark.  angle: eye | low | high.
//   opts: move {kind:'push'|'pull'|'snap'|'slide'|'arc'|'rise', amount, dur}, crop, hold (long on purpose), cover, insert, profile, back, crowd,
//         foreground:[ids] (over-the-shoulder), shows:['F1'], newPlace, lens (mm)
export const S = (subjects, size, at, purpose, o = {}) => ({ subjects: [].concat(subjects), size, angle: 'eye', at, purpose, ...o });
// Named shots, the way a director calls them. Each one is a thin preset over S; `why` is the story reason (required, it is the shot's purpose).
export const shot = {
  establish: (place, why, at = 'start', o = {}) => S(place, 'wide', at, why, { newPlace: true, move: { kind: 'push', amount: 0.05 }, ...o }),   // where are we: wide, slow push
  master: (who, why, at = 'start', o = {}) => S(who, 'wide', at, why, { ...o }),                                                              // everyone in one frame
  medium: (who, why, at, o = {}) => S(who, 'full', at, why, o),                                                                               // whole body, readable gesture
  closeup: (who, why, at, o = {}) => S(who, 'face', at, why, { crop: true, move: { kind: 'push', amount: 0.04 }, ...o }),                      // the feeling lands
  punch: (who, why, at, o = {}) => S(who, 'face', at, why, { crop: true, move: { kind: 'snap', amount: 0.2, dur: 0.3 }, ...o }),              // shock / reveal
  reaction: (who, why, at, o = {}) => S(who, 'face', at, why, { crop: true, ...o }),
  hero: (who, why, at, o = {}) => S(who, 'full', at, why, { angle: 'low', ...o }),                                                            // power, awe, threat
  small: (who, why, at, o = {}) => S(who, 'full', at, why, { angle: 'high', ...o }),                                                          // weak, lost, being watched
  ots: (speaker, listener, why, at, o = {}) => S(speaker, 'medium', at, why, { foreground: [].concat(listener), back: false, ...o }),         // over the shoulder of `listener`
  profile: (who, why, at, o = {}) => S(who, 'full', at, why, { profile: true, ...o }),                                                         // side-on: walking, running, crossing
  insert: (thing, why, at, o = {}) => S(thing, 'landmark', at, why, { insert: true, ...o }),                                                   // the object that proves the line (sign, clock, door)
  track: (who, why, at, o = {}) => S(who, 'full', at, why, { profile: true, move: { kind: 'slide', amount: 0.05 }, ...o }),                                   // sideways with a walker: parallax on the background
  reveal: (who, why, at, o = {}) => S(who, 'full', at, why, { angle: 'low', hold: true, move: { kind: 'push', amount: 0.08 }, ...o }),        // the payoff, held
};

// ---------- the story file
export class Story {
  constructor(dir, { title, profile = 'comedy', voice = { name: 'en-US-AvaNeural', rate: '+8', pitch: '+0Hz' }, cast = {}, props = {}, facts = [], music = { mood: 'warm' }, keys, captionColors } = {}) {
    this.dir = path.resolve(dir); this.bible = { title, profile, voice, cast, props, facts, ...(keys ? { keys } : {}), ...(captionColors ? { captionColors } : {}) }; this.music = music; this.worlds = {}; this.beats = []; this.n = 0;
  }
  /** Register a place. origin is assigned for you (each world 500 m apart so lights and sky never mix). */
  world(id, set, mood, landmarks) { this.worlds[id] = { set, mood, origin: [this.n++ * 500, 0, 0], ...(landmarks ? { landmarks } : {}) }; return id; }
  /** One beat = one narrated line + what the camera and the people do during it. Returns the beat number. */
  beat({ job, line, pad = 0.4, lead, world, place = {}, ir, do: acts = [], shots, peak, mood, newWorld }) {
    if (!this.worlds[world]) throw new Error(`beat ${this.beats.length}: world "${world}" not registered (st.world(id, set, mood))`);
    const i = this.beats.length; this.beats.push({ line: { id: `b${i}`, job, line, pad, ...(lead ? { lead } : {}) }, scene: { beat: i, world, place: Object.fromEntries(Object.entries(place).map(([k, v]) => [k, typeof v === 'string' ? { at: v } : v])), ...(ir ? { ir } : {}), do: acts, shots: shots || [], ...(peak ? { peak: true } : {}), ...(mood ? { mood } : {}), ...(newWorld ? { newWorld: true } : {}) } }); return i;
  }
  write() {
    fs.mkdirSync(this.dir, { recursive: true });
    const w = (f, o) => fs.writeFileSync(path.join(this.dir, f), JSON.stringify(o, null, 1));
    w('bible.json', this.bible); w('beats.json', this.beats.map(b => b.line)); w('scene.json', { music: this.music, worlds: this.worlds, beats: this.beats.map(b => b.scene) });
    return this.dir;
  }
}

// ---------- extras: unnamed background people so "everyone" is a crowd, not two kids
/** extras('kid', 6, { seed, adults:false, avoid:['#e8531f', ...] }) -> { cast, ids }. Spread cast into the Story cast. Seeded: same seed, same people. */
export function extras(prefix, n, { seed = 1, adults = false, avoid = [] } = {}) {
  let s = seed * 2654435761 >>> 0; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296), pick = a => a[Math.floor(r() * a.length)];
  const TOP = ['#d94f4f', '#4f8fd9', '#e0b43a', '#5fae6a', '#9a6bc9', '#e8873a', '#3fb6b0', '#d96b9a', '#8a8f99'], PANTS = ['#2b2f3c', '#3c4a63', '#6b5a43', '#4b3b3b', '#556b4a'];
  const HAIR = ['swept', 'messy', 'bun', 'pigtails', 'spiky', 'ponytail', 'buzz'], HC = ['#1b1b1b', '#5a3a1c', '#b8802a', '#8a4b2a', '#d8c9a0'];
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), far = c => avoid.every(a => Math.hypot(...rgb(c).map((v, i) => v - rgb(a)[i])) > 90), cast = {}, ids = [];
  for (let i = 0; i < n; i++) {
    const id = `${prefix}${i + 1}`, girl = r() < 0.5; ids.push(id);
    cast[id] = { name: id, role: 'extra', extra: true, height_m: adults ? 1.6 + r() * 0.25 : 1.0 + r() * 0.3,
      look: { body: adults ? (girl ? 'woman' : 'man') : (girl ? 'girl' : 'boy'), top: { kind: pick(['tee', 'hoodie', 'sweater', 'stripes']), color: pick(TOP.filter(far).length ? TOP.filter(far) : TOP) }, pants: { kind: girl && r() < 0.4 ? 'skirt' : pick(['jeans', 'shorts', 'plain']), color: pick(PANTS) }, hair: { style: pick(HAIR), color: pick(HC) } } };
  }
  return { cast, ids };
}
/** crowdAt(ids, [x,z], { r, toward:[x,z] }) -> a `place` map: the extras stand in a loose arc around a point, facing it (or `toward`).
 *  Name them in a shot's `foreground:[...]` to show them; any other shot hides them. */
export function crowdAt(ids, c, { r = 2.6, toward } = {}) {
  const out = {}, n = ids.length, f = toward || c;
  ids.forEach((id, i) => { const a = (i / n) * 2 * Math.PI + 0.6, rr = r * (0.8 + 0.4 * ((i * 37) % 10) / 10), x = c[0] + Math.sin(a) * rr, z = c[1] + Math.cos(a) * rr; out[id] = { at: [+x.toFixed(2), +z.toFixed(2)], rotY: +Math.atan2(f[0] - x, f[1] - z).toFixed(3) }; });
  return out;
}
/** rowAt(ids, [x0,z0], [x1,z1], { toward }) -> a `place` map: the extras stand in a shallow staggered row (nobody hides anybody from a camera on the +z side). */
export function rowAt(ids, a, b, { toward } = {}) {
  const out = {}, n = ids.length;
  ids.forEach((id, i) => { const t = n === 1 ? 0.5 : i / (n - 1), x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t + (i % 2 ? 0.45 : 0), f = toward || [x, z + 10]; out[id] = { at: [+x.toFixed(2), +z.toFixed(2)], rotY: +Math.atan2(f[0] - x, f[1] - z).toFixed(3) }; });
  return out;
}
