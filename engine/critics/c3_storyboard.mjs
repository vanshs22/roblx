// C3 Storyboard critic: geometry only, runs on the compiled timeline before any pixel is rendered. Independent of the solver.
import { makeBoxes } from '../src/boxes.js'; import { sampleCamera, MAX_ROLL_DEG } from '../src/timeline.js';
import { readNeed, NO_READ_TAGS } from './rules.mjs';
import { camFrame, screenBox, corners, requiredBox, SAFE, BAND, occluded, insideGeometry, faceLimit, overlapFraction, bodyClear } from '../src/camera.js';
const R2D = 180 / Math.PI;
export function c3(tl, set = {}) {
  const B = makeBoxes(tl, undefined, true), errors = [], warns = [], E = (shot, f, rule, msg) => errors.push({ shot: shot.id, frame: f, rule, msg }), W = (shot, rule, msg) => warns.push({ shot: shot.id, rule, msg });
  const sideOf = {}; let prev = null;
  for (const shot of tl.shots) {
    const I = shot.intent, size = I.size || 'medium', fg = new Set(I.foreground || []); let last = null, nChar = 0;
    for (let f = shot.f0; f <= shot.f1; f++) {
      const k = sampleCamera(tl, f / tl.fps); if (!k.pos) { E(shot, f, 'camera', 'no camera key'); break; }
      const c = camFrame(k.pos, k.target, k.fov, k.roll), boxes = B.at(f);
      if (Object.values(boxes).some(e => !e.landmark && (q => q.valid && q.x1 > -1 && q.x0 < 1 && q.y1 > -1 && q.y0 < 1)(screenBox(c, corners(e.full))))) nChar++;
      // roll is allowed only when the shot declares intent.roll (a dutch tilt), and never above MAX_ROLL_DEG: a tilt nobody asked for, or a runaway one, is a bug
      { const deg = Math.abs(k.roll || 0) * R2D, declared = Math.abs(I.roll || 0); if (deg > declared + 1e-6) E(shot, f, 'roll', `camera rolls ${deg.toFixed(1)} deg but the shot declares ${declared}`); if (declared > MAX_ROLL_DEG) E(shot, f, 'roll', `roll ${declared} deg is above the ${MAX_ROLL_DEG} deg limit`); }
      const pitch = Math.asin(c.f[1]) * R2D;
      const pf = last && last.feet;   // feet of the previous frame (last is replaced below; the teleport check below used to compare a frame with itself and never fired)
      if (last) {   // speed and acceleration limits between consecutive frames
        const dpos = Math.hypot(k.pos[0] - last.k.pos[0], k.pos[1] - last.k.pos[1], k.pos[2] - last.k.pos[2]) * tl.fps, dp = Math.abs(pitch - last.pitch) * tl.fps, dfov = Math.abs(k.fov - last.k.fov) * tl.fps;
        if (dp > 20 + 1e-6 && I.move?.kind !== 'grow') E(shot, f, 'pitch_speed', `pitch changes ${dp.toFixed(0)} deg/s (limit 20)`);
        if (dfov > 30) E(shot, f, 'zoom_snap', `fov changes ${dfov.toFixed(0)} deg/s`);
        const dist = Math.hypot(k.pos[0] - k.target[0], k.pos[1] - k.target[1], k.pos[2] - k.target[2]) || 1;
        if (last.dpos !== undefined && (Math.abs(dpos - last.dpos) * tl.fps) / dist > (I.move?.kind === 'snap' ? 60 : 8)) E(shot, f, 'jerk', `camera acceleration ${((Math.abs(dpos - last.dpos) * tl.fps) / dist).toFixed(1)} per s (limit 8 x distance)`);
        last = { k, pitch, dpos };
      } else last = { k, pitch };
      last.feet = Object.fromEntries(Object.entries(boxes).map(([i, e]) => [i, e.feet]));
      const g = insideGeometry(set, k.pos); if (g) E(shot, f, 'inside_geometry', `camera is inside ${g.id}`);
      if (pf) for (const [id, e] of Object.entries(boxes)) { const a = pf[id]; if (!a) continue; const dm = Math.hypot(e.feet[0] - a[0], e.feet[2] - a[2]), v = dm * tl.fps;
        if (dm > 1.0) E(shot, f, 'teleport', `${id} jumps ${dm.toFixed(1)} m in one frame (${v.toFixed(0)} m/s): missing position key?`);   // nothing moves 1 m in 1/30 s: always wrong
        else if (v > 7 && dm >= 0.15 && !warns.some(w => w.shot === shot.id && w.rule === 'pop')) W(shot, 'pop', `${id} steps ${(dm * 100).toFixed(0)} cm in one frame (${v.toFixed(1)} m/s, a sprint is 7): the end of a walk or a stance change snaps to its spot`); }
      if (!I.subjects.some(id => !boxes[id] || boxes[id].landmark || id === "statue") && I.move?.kind !== 'grow' && !I.scale) {   // scale:true (a scale-reference shot: a whale in an empty sea) is exempt. The biggest person in the shot must read: 30 % of the frame height, wide shots 12 % (a portrait frame is narrow: two people side by side need to stand under 1 m apart)
        // A wide shot exists to show the place, so people in it are small on purpose (the references open on a street with a clock tower and specks of people).
        // Wide/landmark/establish/reveal/dread shots: a WARN under 4 % (a character you cannot find at all); every other shot: an ERROR under 25 %.
        const wideLike = size === 'wide' || size === 'landmark' || ['establish', 'reveal', 'dread'].includes(shot.tag), minH = wideLike ? 0.04 : 0.25, hs = I.subjects.filter(id => boxes[id]).map(id => { const q = screenBox(c, corners(boxes[id].full)); return (q.y1 - q.y0) / 2; }), best = Math.max(...hs);
        if (hs.length && best < minH) { const msg = `the biggest character is only ${(best * 100).toFixed(1)} % of the frame height (minimum ${minH * 100} %): put the characters closer together or use fewer`; if (wideLike) { if (!warns.some(w => w.shot === shot.id && w.rule === 'too_small')) W(shot, 'too_small', msg); } else E(shot, f, 'too_small', msg); } }
      for (const [id, e] of Object.entries(boxes)) {
        const subject = I.subjects.includes(id);
        if (subject) {
          const need = screenBox(c, corners(requiredBox(e, size)));
          if (!need.valid) { E(shot, f, 'behind_camera', `${id} is behind the camera`); continue; }
          if (need.x0 < -SAFE.x - 1e-6 || need.x1 > SAFE.x + 1e-6 || need.y1 > SAFE.top + 1e-6) E(shot, f, 'subject_cut', `${id} ${size} box leaves the safe area (x ${need.x0.toFixed(2)}..${need.x1.toFixed(2)}, top ${need.y1.toFixed(2)})`);
          if (size !== 'face' && size !== 'medium' && need.y0 < SAFE.bottom - 1e-6) E(shot, f, 'subject_cut', `${id} feet below the safe area (${need.y0.toFixed(2)})`);
          if (!I.crop && (size === 'face' || size === 'medium')) E(shot, f, 'cropped_subject', `${id} is cropped by the frame edge; set crop:true only for a deliberate close-up`);
          const ovs = overlapFraction(c, boxes, id); if (ovs > 0.3 && !I.allowOverlap) E(shot, f, 'hidden_subject', `${id} is ${(ovs * 100).toFixed(0)} % hidden behind another character`);
          const bc = bodyClear(set, k.pos, e, id); if (bc < (I.cover ? 0.4 : 0.75)) E(shot, f, 'hidden_by_set', `${id} is ${(100 - bc * 100).toFixed(0)} % hidden behind set pieces`);
                    const hc = [(e.head.min.x + e.head.max.x) / 2, (e.head.min.y + e.head.max.y) / 2, (e.head.min.z + e.head.max.z) / 2], v = [k.pos[0] - hc[0], k.pos[2] - hc[2]], l = Math.hypot(...v) || 1;
          const ang = Math.acos(Math.max(-1, Math.min(1, (e.facing[0] * v[0] + e.facing[1] * v[1]) / l))) * R2D;
          if (!I.back && ang > faceLimit(I, id) + 1e-6) E(shot, f, 'face_angle', `${id} faces ${ang.toFixed(0)} deg away from the camera`);
          const o = id === I.subjects[0] ? occluded(set, k.pos, hc, id, boxes) : occluded({ colliders: set.colliders }, k.pos, hc, id, {}); if (o && !(I.cover && size !== 'face')) E(shot, f, 'occluded', `${o} is between the camera and ${id}'s face`);
        } else if (!fg.has(id) && !e.landmark) {   // bystanders: all-or-nothing
          const sb = screenBox(c, corners(e.full)); if (!sb.valid && sb.zmin < -1) continue;
          const ix0 = Math.max(sb.x0, -1), ix1 = Math.min(sb.x1, 1), iy0 = Math.max(sb.y0, -1), iy1 = Math.min(sb.y1, 1), vis = ix1 > ix0 && iy1 > iy0;
          if (vis && sb.valid) { const whole = sb.x0 >= -SAFE.x && sb.x1 <= SAFE.x && sb.y0 >= SAFE.bottom && sb.y1 <= SAFE.top, area = (ix1 - ix0) * (iy1 - iy0) / Math.max(1e-9, (sb.x1 - sb.x0) * (sb.y1 - sb.y0));
            const ov = overlapFraction(c, boxes, id); if (ov > 0.05 && ov < 0.9 && !I.allowOverlap) E(shot, f, 'sliver', `${id} is ${(ov * 100).toFixed(0)} % hidden behind another character: either clearly visible or gone`);
            if (!whole && area > 0.002) E(shot, f, 'partly_in_frame', `${id} is ${(100 * (1 - area)).toFixed(0)} % outside the frame or the margin; keep them whole or fully out`); }
        }
      }
    }
    // a shot of more than a second shows at least one person for most of its length (a place-only shot is an insert: flag insert:true and keep it under a second)
    { const n = shot.f1 - shot.f0 + 1, d = n / tl.fps; if (I.insert && d > 1.8) E(shot, shot.f0, 'long_insert', `an insert (a place-only cutaway) lasts ${d.toFixed(1)} s: keep it under 1.8 s`); if (d > 1.0 && nChar / n < 0.6 && !I.insert) E(shot, shot.f0, 'no_character', `no character in frame for ${(100 - 100 * nChar / n).toFixed(0)} % of this ${d.toFixed(1)} s shot: anchor the place with the people in it, or shorten it under 1 s and flag insert:true`); }
    // continuity: 180 degree line for shots that declare one
    if (I.line) { const key = I.line.slice().sort().join('|'), b = B.at(shot.f0), a = b[I.line[0]].feet, z = b[I.line[1]].feet, k = sampleCamera(tl, shot.f0 / tl.fps);
      const s = Math.sign((z[0] - a[0]) * (k.pos[2] - a[2]) - (z[2] - a[2]) * (k.pos[0] - a[0])); if (sideOf[key] && sideOf[key].s !== s && sideOf[key].scene === (shot.scene || 0)) E(shot, shot.f0, 'line_180', `camera crosses the ${I.line.join('-')} line (shot ${sideOf[key].shot} was on the other side)`); else sideOf[key] ??= { s, shot: shot.id, scene: shot.scene || 0 }; }
    // duration vs read time
    // read time: the same formula C1 uses (rules.mjs). The pace profile sets how patient the audience is; reaction, hook, insert and button shots are not judged on it.
    const dur = (shot.f1 - shot.f0 + 1) / tl.fps, need = readNeed(I, tl.pace === 'reel_short' ? 0.85 : 1);
    if (dur < Math.min(need, 6) - 0.3 && !I.reaction && !NO_READ_TAGS.has(shot.tag) && !I.insert) W(shot, 'read_time', `${dur.toFixed(1)} s is short for ${I.elements ?? I.subjects.length} new element(s) (reading takes about ${need.toFixed(1)} s)`);
    if (prev && I.line && prev.intent.line && prev.intent.size === size && I.subjects.join() === prev.intent.subjects.join() && I.angle === prev.intent.angle && !I.move) W(shot, 'jump_cut', 'same subjects, size and angle as the previous shot: change the size or angle, or merge');
    prev = shot;
  }
  for (const g of tl.growths || []) { const sh = tl.shots.find(s => g.t0 * tl.fps >= s.f0 && g.t0 * tl.fps <= s.f1); if (sh && sh.intent.move?.kind === 'grow' && g.t1 * tl.fps > sh.f1 + 2) errors.push({ shot: sh.id, frame: sh.f1, rule: 'growth_crosses_cut', msg: `${g.id}'s growth runs until ${g.t1.toFixed(2)} s but the shot ends at ${((sh.f1 + 1) / tl.fps).toFixed(2)} s: the camera would frame the small version. Shorten the growth or start the next shot later.` }); }
  // drift lint: a long eased segment (> 1.5 s) between two different values is a slow unplanned move (a spin, a slide) nobody asked for
  for (const [name, keys] of Object.entries(tl.tracks)) { if (name.startsWith('cam.') || name.includes('.ikworld') || name.includes('.ik.')) continue;
    for (let i = 0; i + 1 < keys.length; i++) { const a = keys[i], b = keys[i + 1]; if (b.t - a.t < 1.5 || a.e === 'hold') continue; const d = Array.isArray(a.v) ? Math.hypot(...a.v.map((x, k) => x - b.v[k])) : Math.abs(a.v - b.v); if (d > (name.endsWith('.scale') ? 0.2 : 0.35) && !name.endsWith('.lift')) errors.push({ shot: 'timeline', frame: Math.round(a.t * tl.fps), rule: 'slow_drift', msg: `${name} changes by ${d.toFixed(2)} over ${(b.t - a.t).toFixed(1)} s with a smooth ease (t=${a.t.toFixed(1)}..${b.t.toFixed(1)}): make it a planned gesture or hold the value` }); } }
  // captions must not sit on any face: every caption is checked against every head that is in frame at its middle
  for (const cap of (tl.hud || []).filter(h => h.kind === 'caption')) {
    const f = Math.min(Math.round(((cap.t0 + cap.t1) / 2) * tl.fps), tl.shots.at(-1).f1), c = camFrame(...(k => [k.pos, k.target, k.fov, k.roll])(sampleCamera(tl, f / tl.fps))), boxes = B.at(f), yc = 1 - 2 * (cap.y ?? 0.70), shot = tl.shots.find(s => f >= s.f0 && f <= s.f1);
    for (const [id, e] of Object.entries(boxes)) { if (e.landmark) continue; const hb = screenBox(c, corners(e.head)); if (!hb.valid) continue; if (hb.x1 < -1 || hb.x0 > 1) continue; if (hb.y1 > yc - 0.09 && hb.y0 < yc + 0.09 && hb.y1 > -1 && hb.y0 < 1) errors.push({ shot: shot?.id, frame: f, rule: 'caption_on_face', msg: `caption "${cap.text}" at y=${cap.y ?? 0.7} sits on ${id}'s head` }); }
  }
  return { ok: errors.length === 0, errors, warns, shots: tl.shots.length, frames: tl.shots.reduce((n, s) => n + s.f1 - s.f0 + 1, 0) };
}
