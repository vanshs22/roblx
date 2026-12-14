// C0: character state critic. Runs on the compiled timeline, before the camera solver, and checks what each character physically does.
// It reads the real animation (sampleCharacter) and the real cover geometry, so a pose label that never reached the rig, a posture that was
// silently reset, a "hide" with the character standing in the open, a teleport or a walk through a wall all fail here, not after a 30 minute render.
//   node critics/c0_state.mjs <storyDir>      (also called by tools/build_story.mjs)
import { sampleCharacter } from '../src/timeline.js';
import { makeBoxes } from '../src/boxes.js';
import { occluded } from '../src/camera.js';
import { studM, LEG } from '../src/units.js';

const RATIO = { stand: 1, crouch: 0.725, deep_crouch: 0.54, kneel: 0.455, sit: 0.8 };   // pelvis height / standing pelvis height, from anim/poses.json
const nearest = r => Object.entries(RATIO).reduce((a, b) => (Math.abs(b[1] - r) < Math.abs(a[1] - r) ? b : a))[0];
// narration verb -> an action in the same beat that shows it. A line that says it without showing it is the "narration and visuals disconnected" failure.
const VERBS = [
  [/\b(hid|hide|hiding|ducked|crouch\w*)\b/i, 'hiding', a => ['hide', 'stance', '__hide'].includes(a.act)],
  [/\b(ran|run|running|raced|sprint\w*|fled)\b/i, 'running', a => (a.act === 'walk' && a.run) || a.act === '__run'],
  [/\b(knock\w*)\b/i, 'knocking', a => (a.act === 'emote' && a.kind === 'knock') || a.act === '__knock'],
  [/\b(squeez\w*|held|holding|grabbed)\b/i, 'holding', a => a.act === 'arm' || a.act === '__hold' || (a.act === 'emote' && ['hold', 'grab'].includes(a.kind))],
  [/\b(counted|counting|pointed|point)\b/i, 'pointing', a => a.act === 'emote' && ['point', 'nod'].includes(a.kind)],
  [/\b(heard|listen\w*|footsteps)\b/i, 'listening', a => (a.act === 'emote' && ['freeze', 'listen', 'flinch'].includes(a.kind)) || a.act === '__listen' || a.act === 'hear' || a.act === 'peek' || (a.act === 'body' && ['listen', 'look_back'].includes(a.pose))],
  [/\b(walked|walks|walking)\b/i, 'walking', a => a.act === 'walk' || a.act === '__walk'],
  [/\b(stood|standing)\b/i, 'standing', a => a.act === 'walk' || a.act === 'stance' || a.act === 'turn' || a.act === 'body' || a.act === 'emote' || a.act === 'arm'],
  [/\b(tipped|waved|wave|salut\w*)\b/i, 'gesture', a => (a.act === 'arm' && ['salute', 'wave_up'].includes(a.pose)) || (a.act === 'emote' && a.kind === 'wave')],
];

export function c0(tl, worldSets, { beats = [], sceneBeats = [] } = {}) {
  const errors = [], warns = [], facts = [], fps = tl.fps, nF = Math.round(tl.duration * fps);
  const E = (rule, msg, extra = {}) => errors.push({ rule, msg, ...extra }), W = (rule, msg, extra = {}) => warns.push({ rule, msg, ...extra });
  const worldAt = t => tl.worlds.find(w => t >= w.t0 - 1e-6 && t < w.t1) || tl.worlds.at(-1);
  const placed = st => st.pos[0] > -1000;

  // 1. posture persistence: a stance holds until an explicit stance change, whatever clip, emote, cut or world change comes next
  for (const [id, list] of Object.entries(tl.posture || {})) {
    const u = studM(tl.characters[id].height_m); let bad = 0, first = null;
    for (let f = 0; f < nF; f += 2) {
      const t = f / fps, i = list.reduce((k, e, j) => (e.t <= t ? j : k), -1); if (i < 0) continue;
      if (t < list[i].t + 0.7 || list[i].pose === 'stand') { bad = 0; continue; }   // let the transition finish; a standing character may crouch inside a jump or emote
      const st = sampleCharacter(tl, id, t, { idle: false }); if (!placed(st)) continue;
      const r = (st.pelvisY ?? LEG * u) / (LEG * u), want = RATIO[list[i].pose];
      if (Math.abs(r - want) > 0.14) { if (!bad++) first = { t, saw: nearest(r), want: list[i].pose }; if (bad === 4) { E('posture_reset', `${id} should be ${first.want} from ${list[i].t.toFixed(1)} s but is ${first.saw} at ${first.t.toFixed(1)} s (a later clip reset the posture)`); break; } } else bad = 0;
    }
  }

  // 2. hiding is measured: crouched, and the cover blocks the line from the threat to the body
  const B = makeBoxes(tl, worldSets);
  for (const h of tl.hides || []) {
    const list = tl.posture[h.who] || [], up = list.find(e => e.t > h.t0 && e.pose === 'stand'), end = up ? up.t - 0.2 : tl.duration - 0.2;
    const cols = worldSets[h.world].colliders.filter(c => c.id === h.behind); let n = 0, hid = 0, crouched = 0, head = 0;
    for (let t = h.t0 + 0.3; t <= end; t += 0.2) {
      const f = Math.round(t * fps), e = B.at(f)[h.who]; if (!e) continue; const b = e.full, cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2, H = b.max.y - b.min.y, eye = [h.from[0], 1.5, h.from[1]];
      let blocked = 0, pts = 0; for (const fy of [0.9, 0.7, 0.5, 0.3, 0.1]) for (const dx of [-0.2, 0.2]) { pts++; if (occluded({ colliders: cols }, eye, [cx + dx * 0.5, b.min.y + H * fy, cz], h.who, {})) blocked++; }
      n++; hid += blocked / pts; if (blocked / pts < 0.6) head++;
      const st = sampleCharacter(tl, h.who, t, { idle: false }); if ((st.pelvisY ?? 99) / (LEG * studM(tl.characters[h.who].height_m)) < 0.8) crouched++;
    }
    if (!n) { E('hide_unmeasured', `${h.who} hide behind ${h.behind}: no frames to measure`); continue; }
    const mean = hid / n, cr = crouched / n;
    facts.push({ who: h.who, behind: h.behind, span: [h.t0, end], hidden: +mean.toFixed(2), crouched: +cr.toFixed(2) });
    if (cr < 0.95) E('hide_not_crouched', `${h.who} hides behind ${h.behind} but is crouched on only ${(cr * 100) | 0} % of the frames from ${h.t0.toFixed(1)} s to ${end.toFixed(1)} s`);
    if (mean < 0.45) E('hide_not_concealed', `${h.who} hides behind ${h.behind} but ${((1 - mean) * 100) | 0} % of the body is in the open from the threat side (need at least 45 % hidden): raise the cover, move the spot or crouch deeper`);
  }

  // 3. teleports and walking through geometry
  const hit = {}, jump = (st, prev) => Math.hypot(st.pos[0] - prev.x, st.pos[2] - prev.z);
  for (const id of Object.keys(tl.characters)) {
    let prev = null;
    for (let f = 0; f < nF; f++) {
      const t = f / fps, st = sampleCharacter(tl, id, t, { idle: false }); if (!placed(st)) { prev = null; continue; }
      const w = worldAt(t); if (prev && prev.w === w.id && jump(st, prev) > 0.5 && jump(st, prev) < 50 && !hit[id + 'tp']) { hit[id + 'tp'] = 1; E('teleport', `${id} jumps ${jump(st, prev).toFixed(1)} m in one frame at ${t.toFixed(2)} s`); }
      prev = { w: w.id, x: st.pos[0], z: st.pos[2] };
      const ws = worldSets[w.id], atSeat = Object.entries(ws?.marks || {}).some(([k, m]) => /^bench_\d+$|_[LRM]$/.test(k) && Math.hypot(st.pos[0] - (m[0] + ws.origin[0]), st.pos[2] - (m[1] + ws.origin[2])) < 0.5), seated = atSeat || (st.pelvisY ?? 9e9) / (LEG * studM(tl.characters[id].height_m)) < 0.9;   // someone sitting on a sofa or bench is inside its collider on purpose
      if (!seated) for (const c of worldSets[w.id]?.colliders || []) if (st.pos[0] > c.x0 + 0.05 && st.pos[0] < c.x1 - 0.05 && st.pos[2] > c.z0 + 0.05 && st.pos[2] < c.z1 - 0.05 && !hit[id + c.id]) { hit[id + c.id] = 1; E('through_geometry', `${id} stands inside ${c.id} at ${t.toFixed(2)} s`); }
    }
  }

  // 4. every beat that says a visible verb shows it
  beats.forEach((b, i) => {
    const sb = sceneBeats.find(x => x.beat === i); if (!sb) return;
    // an event stands for the acting it expands to (director.js): which narration verbs it shows
    const EV = { run_to: e => ['walk', ...(e.run !== false ? ['run'] : [])], knock_door: () => ['walk', 'knock'], hide_behind: e => ['run', 'walk', 'hide', ...(e.peek ? ['listen'] : [])], hear: () => ['listen'], search: () => ['listen', 'look'], pickup: () => ['hold', 'walk'], open_door: () => ['walk', 'hold'] };
    const acts = [...(sb.do || []), ...(sb.shots || []).flatMap(s => s.fx || [])].flatMap(a => a.act === 'event' ? (EV[a.ev]?.(a) || []).map(k => ({ act: '__' + k })) .concat([a]) : [a]);
    for (const [re, label, ok] of VERBS) if (re.test(b.line) && !acts.some(ok) && !(sb.ir?.not_literal || []).includes(label)) {
      const m = `beat ${i} says "${b.line.match(re)[0]}" (${label}) but no action in the beat shows it. Add the action, or set ir.not_literal:["${label}"] if the line is figurative`;
      (['hiding', 'running', 'knocking', 'listening', 'walking'].includes(label) ? E : W)('narration_unshown', m, { beat: i });
    }
  });

  // 5. IR: the end state the plan declares must be the end state the animation reaches
  for (const x of tl.ir || []) {
    const bt = tl.beats[x.beat]; if (!x.ir) { W('ir_missing', `beat ${x.beat} has no "ir" block (location, purpose, characters, emotion, transition)`, { beat: x.beat }); }
    for (const [id, ex] of Object.entries(x.expect || {})) {
      const t = bt.t1 - 0.15, st = sampleCharacter(tl, id, t, { idle: false }), u = studM(tl.characters[id].height_m), r = (st.pelvisY ?? LEG * u) / (LEG * u);
      if (ex.pose) { const seen = nearest(r); if (Math.abs(r - RATIO[ex.pose]) > 0.1) E('ir_end_state', `beat ${x.beat}: ${id} should end ${ex.pose}, ends ${seen}`); }
      if (ex.near) { const d = Math.hypot(st.pos[0] - (ex.near[0] + (worldAt(bt.t1 - 0.15).origin?.[0] || 0)), st.pos[2] - (ex.near[1] + (worldAt(bt.t1 - 0.15).origin?.[2] || 0))); if (d > (ex.near[2] ?? 1.5)) E('ir_end_state', `beat ${x.beat}: ${id} should end within ${ex.near[2] ?? 1.5} m of ${ex.near.slice(0, 2)}, ends ${d.toFixed(1)} m away`); }
    }
  }
  return { ok: !errors.length, errors, warns, facts };
}
