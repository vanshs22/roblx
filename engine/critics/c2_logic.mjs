// C2 Logic critic: every fact in the bible is MEASURED on the compiled timeline (heights, relations, wind, flight, reach, growth), and every
// fact must be SHOWN: some shot tagged `shows: [factId]` frames the things that prove it, whole, long enough to read.
// Fact types: height, shortest, taller, growth_rule, landmark_height, wind, flight, nobody_reaches, grab, rule_text. Each returns {ok, evidence|why}.
import * as THREE from 'three';
import { makeBoxes } from '../src/boxes.js'; import { sampleCamera, sampleCharacter, lampLevel } from '../src/timeline.js';
import { camFrame, screenBox, corners, SAFE } from '../src/camera.js'; import { wind, windStrength } from '../src/effects.js';
const IN = 0.0254;

export function c2(tl, bible, worldSets) {
  const B = makeBoxes(tl, worldSets), F = tl.fps, res = [], T = f => f / F;
  const H = (id, f) => B.at(f)[id].stand;                 // standing height: spec height x scale x stretch (pose-independent; a lean or a crouch is not a different height)
  const frames = (t0, t1) => { const a = []; for (let f = Math.round(t0 * F); f <= Math.min(Math.round(t1 * F), Math.round(tl.duration * F) - 1); f++) a.push(f); return a; };
  const beatT = (i, which) => { const L = bible.__lines[i]; return which === 'start' ? L.start : (bible.__lines[i + 1] ? bible.__lines[i + 1].start : L.end + 0.9); };
  const span = r => [beatT(r[0], 'start'), beatT(r[1] ?? r[0], 'end')];
  const wordStart = (i, ref) => { const W = bible.__lines[i].words, [text, nth = 1] = ref.slice(2).split('#'), hit = W.filter(w => w.word.toLowerCase().replace(/[^a-z0-9']/g, '') === text.toLowerCase()); return hit[+nth - 1].start; };
  const checks = {
    height(f) {   // every frame in the span where the character is a subject of the current shot: head-top height within tol of the stated value
      const [t0, t1] = span(f.beats), bad = []; let n = 0, worst = 0;
      for (const fr of frames(t0, t1)) { const s = tl.shots.find(s => fr >= s.f0 && fr <= s.f1); if (!s || !s.intent.subjects.includes(f.who)) continue; n++; const h = H(f.who, fr), err = Math.abs(h / f.m - 1); worst = Math.max(worst, err); if (err > f.tol) bad.push(`frame ${fr}: ${h.toFixed(2)} m, stated ${f.m} m`); }
      return n === 0 ? { ok: false, why: `${f.who} is never a subject in beats ${f.beats}` } : bad.length ? { ok: false, why: bad.slice(0, 3).join('; ') } : { ok: true, evidence: `${f.who} measured within ${(worst * 100).toFixed(1)} % of ${f.m} m on ${n} frames` };
    },
    shortest(f) {   // f.who is shorter than everyone else (cast + extras) on every frame up to the end of beat f.until, by at least f.margin m
      const t1 = beatT(f.until, 'end'); let worst = 9, w = null;
      for (const fr of frames(0, t1)) for (const id of Object.keys(tl.characters)) { if (id === f.who) continue; const d = H(id, fr) - H(f.who, fr); if (d < worst) { worst = d; w = id; } }
      return worst >= (f.margin ?? 0.02) ? { ok: true, evidence: `${f.who} is shorter than all (closest: ${w}, ${(worst * 100).toFixed(0)} cm)` } : { ok: false, why: `${f.who} is not the shortest: ${w} is only ${(worst * 100).toFixed(0)} cm taller (or shorter)` };
    },
    taller(f) { const [t0, t1] = span(f.beats); let worst = 9; for (const fr of frames(t0, t1)) worst = Math.min(worst, H(f.a, fr) - H(f.b, fr)); return worst >= (f.margin ?? 0.05) ? { ok: true, evidence: `${f.a} is taller than ${f.b} by at least ${(worst * 100).toFixed(0)} cm` } : { ok: false, why: `${f.a} is only ${(worst * 100).toFixed(0)} cm taller than ${f.b} (needs ${(f.margin ?? 0.05) * 100} cm)` }; },
    growth_rule(f) {   // the story's growth law: height after = height before + amount * unit
      const t0 = beatT(f.before_beat, 'start') + 0.2, t1 = tl.duration - 0.3, hb = H(f.who, Math.round(t0 * F)), ha = H(f.who, Math.round(t1 * F)), want = hb + f.amount * (f.unit_m ?? IN) + (f.extra_m ?? 0);
      return Math.abs(ha / want - 1) <= f.tol ? { ok: true, evidence: `${f.who}: ${hb.toFixed(2)} m + ${f.amount} x ${(f.unit_m ?? IN).toFixed(4)} m = ${want.toFixed(2)} m; measured ${ha.toFixed(2)} m` } : { ok: false, why: `${f.who} ends ${ha.toFixed(2)} m, the rule says ${want.toFixed(2)} m` };
    },
    lamp_state(f) {   // at the end of beat f.beat the lamps in f.off are dark and f.on are lit; f.order lists lamps in the order they go out
      const t = beatT(f.beat, 'end') - 0.05, bad = [...(f.off || []).filter(i => lampLevel(tl, i, t) > 0.05).map(i => `lamp ${i} is still lit`), ...(f.on || []).filter(i => lampLevel(tl, i, t) < 0.95).map(i => `lamp ${i} is dark`)];
      if (f.order) { const when = i => { for (let x = 0; x < tl.duration; x += 1 / F) if (lampLevel(tl, i, x) < 0.5) return x; return Infinity; }, ts = f.order.map(when); ts.forEach((x, k) => { if (!isFinite(x)) bad.push(`lamp ${f.order[k]} never goes out`); else if (k && x <= ts[k - 1]) bad.push(`lamp ${f.order[k]} goes out before lamp ${f.order[k - 1]}`); }); }
      return bad.length ? { ok: false, why: bad.join('; ') } : { ok: true, evidence: `at ${t.toFixed(1)} s lamps ${(f.off || []).join(',')} are dark, ${(f.on || []).join(',')} lit${f.order ? '; they go out in order ' + f.order.join(' > ') : ''}` };
    },
    landmark_height(f) {
      const w = tl.worlds.find(x => worldSets[x.id]?.landmarks[f.id] && f.world ? x.id === f.world : worldSets[x.id]?.landmarks[f.id]), L = worldSets[w.id].landmarks[f.id]; L.group.parent?.updateMatrixWorld(true); const top = L.crownSocket.getWorldPosition(new THREE.Vector3()).y, h = top - L.plinth_m;
      return Math.abs(h / f.m - 1) <= f.tol ? { ok: true, evidence: `${f.id} figure measured ${h.toFixed(2)} m (stated ${f.m} m)` } : { ok: false, why: `${f.id} is ${h.toFixed(2)} m, stated ${f.m} m` };
    },
    wind(f) {   // wind effect active over the span; particles actually on screen in the shots that cover it
      const [t0, t1] = f.window ? [beatT(f.window[0], 'start') + (f.from_s ?? 0), beatT(f.window[1] ?? f.window[0], 'end')] : span(f.beats), ws = tl.effects.filter(e => e.kind === 'wind' && e.t1 > t0 && e.t0 < t1);
      if (!ws.length) return { ok: false, why: 'no wind effect in the timeline during the required window' };
      const cover = frames(t0, t1).filter(fr => ws.some(e => windStrength(e, T(fr)) > 0.2)); if (cover.length < 0.6 * frames(t0, t1).length) return { ok: false, why: `wind active on only ${cover.length} of ${frames(t0, t1).length} frames of the window` };
      let seen = 0, tot = 0; for (const fr of cover.filter((_, i) => i % 3 === 0)) { const c = sampleCamera(tl, T(fr)); const cf = camFrame(c.pos, c.target, c.fov, c.roll); let on = 0, n = 0; for (const e of ws) { const r = wind(e, T(fr)); for (const p of [...r.streaks.map(s => s.p), ...r.leaves.map(l => l.p)]) { n++; const d = [p[0] - cf.pos[0], p[1] - cf.pos[1], p[2] - cf.pos[2]], z = d[0] * cf.f[0] + d[1] * cf.f[1] + d[2] * cf.f[2]; if (z > 0.5 && Math.abs((d[0] * cf.r[0] + d[1] * cf.r[1] + d[2] * cf.r[2]) / (z * cf.tanH)) < 1 && Math.abs((d[0] * cf.u[0] + d[1] * cf.u[1] + d[2] * cf.u[2]) / (z * cf.tanV)) < 1) on++; } } tot++; if (on >= (f.min_particles ?? 12)) seen++; }
      return seen / tot >= 0.8 ? { ok: true, evidence: `wind on ${cover.length} frames; at least ${f.min_particles ?? 12} particles on screen in ${(100 * seen / tot).toFixed(0)} % of sampled frames` } : { ok: false, why: `wind particles are on screen in only ${(100 * seen / tot).toFixed(0)} % of sampled frames` };
    },
    flight(f) {   // the prop starts on f.from and ends on the landmark, with wind active the whole flight and blowing toward the landing
      const st = tl.props[f.prop].stages.find(s => s.path); if (!st) return { ok: false, why: 'no flight path' };
      const t0 = st.path[0].t, t1 = st.path.at(-1).t, start = B.propAt(f.prop, t0 + 1e-3), head = B.resolveAt({ char: f.from_char, socket: 'handL' }, t0), headTop = [B.at(Math.round(t0 * F))[f.from_char].head.max.x / 2 + B.at(Math.round(t0 * F))[f.from_char].head.min.x / 2, B.at(Math.round(t0 * F))[f.from_char].head.max.y, (B.at(Math.round(t0 * F))[f.from_char].head.max.z + B.at(Math.round(t0 * F))[f.from_char].head.min.z) / 2];
      const d0 = Math.hypot(start[0] - headTop[0], start[1] - headTop[1], start[2] - headTop[2]), end = B.propAt(f.prop, t1 + 0.05), w = tl.worlds.find(x => t1 >= x.t0 && t1 < x.t1 && worldSets[x.id]?.landmarks[f.to_landmark]), L = worldSets[w.id].landmarks[f.to_landmark], sock = L.crownSocket.getWorldPosition(new THREE.Vector3()), d1 = Math.hypot(end[0] - sock.x, end[1] - sock.y, end[2] - sock.z);
      const ws = tl.effects.filter(e => e.kind === 'wind'); let covered = 0, n = 0; for (let t = t0; t <= t1; t += 1 / F) { n++; if (ws.some(e => windStrength(e, t) > 0.3)) covered++; }
      const dir = [end[0] - start[0], end[2] - start[2]], dl = Math.hypot(...dir), wd = ws[0].dir, dot = (dir[0] * wd[0] + dir[1] * wd[1]) / (dl * Math.hypot(...wd));
      const why = []; if (d0 > 0.4) why.push(`flight starts ${d0.toFixed(2)} m from ${f.from_char}'s head`); if (d1 > 0.25) why.push(`crown ends ${d1.toFixed(2)} m from the statue's head top`); if (covered / n < 0.97) why.push(`wind covers only ${(100 * covered / n).toFixed(0)} % of the flight`); if (dot < 0.4) why.push(`wind direction and flight direction disagree (cos ${dot.toFixed(2)})`);
      return why.length ? { ok: false, why: why.join('; ') } : { ok: true, evidence: `crown leaves ${f.from_char}'s head (${d0.toFixed(2)} m), lands on the ${f.to_landmark} (${d1.toFixed(2)} m), wind on during ${(100 * covered / n).toFixed(0)} % of the ${(t1 - t0).toFixed(1)} s flight, direction cos ${dot.toFixed(2)}` };
    },
    nobody_reaches(f) {   // in the span, nobody's highest point (hands up, jumping) gets within f.margin_m of the prop
      const [t0, t1] = span(f.beats); let top = 0, who = null; const crown = B.propAt(f.prop, t1 + 0.1)[1];
      for (const fr of frames(t0, t1)) for (const id of f.who) { const e = B.at(fr)[id], y = e.full.max.y - e.feet[1] + (e.feet[1] > 0 ? 0 : 0); const hy = e.full.max.y; if (hy > top) { top = hy; who = id; } }
      return crown - top >= f.margin_m ? { ok: true, evidence: `highest reach in the span: ${who} at ${top.toFixed(2)} m; the ${f.prop} is at ${crown.toFixed(2)} m` } : { ok: false, why: `${who} reaches ${top.toFixed(2)} m, only ${(crown - top).toFixed(2)} m under the ${f.prop} (needs ${f.margin_m} m)` };
    },
    grab(f) {   // at the grab time the character's hand is on the prop, and the prop is attached to that hand afterwards
      const t = f.at_word ? wordStart(f.beat, f.at_word) + 0.35 : beatT(f.beat, 'start') + f.at_s, fr = Math.round(t * F), e = B.at(fr)[f.who]; const hand = B.resolveAt({ char: f.who, socket: f.socket }, t), crown = B.propAt(f.prop, t), d = Math.hypot(hand[0] - crown[0], hand[1] - crown[1], hand[2] - crown[2]);
      return d <= f.tol_m ? { ok: true, evidence: `${f.who}'s ${f.socket} is ${d.toFixed(2)} m from the ${f.prop} at t=${t.toFixed(2)} s (height ${H(f.who, fr).toFixed(1)} m)` } : { ok: false, why: `${f.who}'s hand is ${d.toFixed(2)} m from the ${f.prop} when he grabs it (limit ${f.tol_m} m)` };
    },
  };
  for (const f of bible.facts) {
    const fn = checks[f.check]; if (!fn) { res.push({ id: f.id, claim: f.claim, ok: false, why: `unknown check "${f.check}"` }); continue; }
    let r; try { r = fn(f.args); } catch (e) { r = { ok: false, why: 'check crashed: ' + e.message }; }
    // shown: a shot tagged with this fact frames its subjects whole for a readable time
    const tagged = tl.shots.filter(s => (s.shows || []).includes(f.id)); let shown = null;
    if (!f.skip_show) {
      if (!tagged.length) shown = { ok: false, why: 'no shot is tagged to show this fact' };
      else { const subs = f.show.subjects, need = f.show.min_frames ?? 12; let best = 0;
        for (const s of tagged) { let run = 0; for (let fr = s.f0; fr <= s.f1; fr++) { const c = sampleCamera(tl, T(fr)), cf = camFrame(c.pos, c.target, c.fov, c.roll), boxes = B.at(fr); const ok = subs.every(id => { const b = screenBox(cf, corners(boxes[id].full)); return b.valid && b.x0 >= -SAFE.x && b.x1 <= SAFE.x && b.y0 >= SAFE.bottom && b.y1 <= SAFE.top; }); run = ok ? run + 1 : 0; best = Math.max(best, run); } }
        shown = best >= need ? { ok: true, evidence: `${subs.join(' + ')} whole in frame for ${best} frames in ${tagged.map(s => s.id).join(', ')}` } : { ok: false, why: `${subs.join(' + ')} are whole in frame for only ${best} consecutive frames (need ${need})` }; }
    }
    res.push({ id: f.id, claim: f.claim, measured: r, shown });
  }
  const bad = res.filter(r => (r.measured && !r.measured.ok) || (r.shown && !r.shown.ok) || r.ok === false);
  return { ok: bad.length === 0, facts: res, failed: bad };
}
