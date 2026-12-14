// C11 continuity critic: changing the camera angle must never change the shape, size, position, number or colour of anything (PLAN-CINEMATIC 5b).
// Reads the solved timeline frame by frame. Every finding is a warning unless the caller passes strict (build_story --strict-continuity).
// Old stories may lack data (no solved camera, no tl.propActs, no intent.sizeWritten): a check with nothing to read is skipped and noted in metrics.skipped.
// Set pieces: no renderer path hides a collider or landmark (cover:true only relaxes the solver's occlusion test, camera.js), so PRESENCE checks
// characters (player.html hides shot.hide) and props (fxrender hides a prop's meshes with its hidden holder).
import { sampleTrack, sampleCamera, sampleCharacter, lampLevel } from '../src/timeline.js'; import { camFrame, screenBox, corners } from '../src/camera.js'; import { makeBoxes } from '../src/boxes.js';
const STEP = 0.05, REACH = 0.8, NEAR = 60, MIN_H = 0.02;   // m per frame off a character; m per frame on a character (hand reach); PRESENCE: max camera distance (m), min share of frame height
const stageAt = (p, t) => { let st = p.stages?.[0]; for (const s of p.stages || []) if (s.t0 <= t) st = s; return st; };
const owner = st => !st ? 'none' : st.path ? 'flight' : st.world ? 'none' : st.parent?.char ? `${st.parent.char}.${st.parent.socket}` : st.parent?.landmark ? `${st.parent.landmark}` : 'none';
const inFrame = sb => sb.valid && sb.x1 > -1 && sb.x0 < 1 && sb.y1 > -1 && sb.y0 < 1;
export function c11(tl, worldSets = {}, G = {}, opts = {}) {
  const errors = [], warns = [], m = { skipped: [], presence: 0, prop_teleport: 0, prop_touch: 0, prop_state: 0, size_downgrade: 0 }, W = (rule, msg, shot, frame) => (opts.strict ? errors : warns).push({ shot, rule, msg, frame });
  try {
    const S = tl.shots || [], fps = tl.fps || 30, F = S.length ? S.at(-1).f1 + 1 : Math.round((tl.duration || 0) * fps), shotAt = f => S.find(s => f >= s.f0 && f <= s.f1), props = tl.props || {};
    const hasCam = opts.camera !== false && !!tl.tracks?.['cam.pos']?.length, camAt = t => { const k = sampleCamera(tl, t); return k.pos && k.target ? camFrame(k.pos, k.target, k.fov, k.roll) : null; };
    let B = null; try { B = makeBoxes(tl, worldSets, false); } catch (e) { m.skipped.push('PRESENCE, PROP_TELEPORT, PROP_TOUCH: no rigs (' + e.message + ')'); }
    const propPos = (id, t) => { try { return B.propAt(id, t); } catch { return null; } };
    // PRESENCE: a character the shot hides (shot.hide), or a prop hidden with its holder, stands where the solved camera sees it: it vanishes on this angle
    if (hasCam && B) for (const s of S) { const seen = {};
      for (const f of [...Array.from({ length: Math.ceil((s.f1 - s.f0) / 3) }, (_, k) => s.f0 + 3 * k), s.f1]) { const c = camAt(f / fps), bx = B.at(f); if (!c) continue;
        for (const id of s.hide || []) { const e = bx[id]; if (!e?.full) continue; const sb = screenBox(c, corners(e.full)); if (inFrame(sb) && sb.zmin < NEAR && (sb.y1 - sb.y0) / 2 > MIN_H) (seen[id] ||= []).push(f); }   // shortcut: walls between the camera and the hidden figure are ignored; upgrade if PRESENCE flags figures behind walls
        for (const [id, p] of Object.entries(props)) { const st = stageAt(p, f / fps); if (!(s.hide || []).includes(st?.parent?.char)) continue; const q = propPos(id, f / fps); if (!q) continue; const sb = screenBox(c, [q]); if (inFrame(sb) && sb.zmin < NEAR) (seen[`${id} (held by ${st.parent.char})`] ||= []).push(f); } }
      for (const [id, fr] of Object.entries(seen)) { m.presence++; W('PRESENCE', `${id} is hidden in this shot but stands inside the frame (frames ${fr[0]}-${fr.at(-1)}): on this angle they vanish. Name them in subjects or foreground, or set solo:false`, s.id, fr[0]); }
    }
    else m.skipped.push('PRESENCE: no solved camera or no rigs');
    // PROP_TELEPORT: frame to frame, a prop off any character moves more than 5 cm, or one on a character more than hand reach (flights along a path are motion, not jumps)
    const worldAt = t => (tl.worlds || []).find(w => t >= w.t0 - 1e-6 && t < w.t1)?.id;
    const tele = {}; if (B) for (const [id, p] of Object.entries(props)) { let prev = null; const runs = tele[id] = [];   // consecutive jump frames merge into one finding
      for (let f = 0; f < F; f++) { const t = f / fps, st = stageAt(p, t), q = propPos(id, t); if (!q) { prev = null; continue; }
        if (prev && !st?.path && !prev.st?.path && worldAt(t) === worldAt((f - 1) / fps)) { const d = Math.hypot(q[0] - prev.q[0], q[1] - prev.q[1], q[2] - prev.q[2]), on = !!(st?.parent?.char || prev.st?.parent?.char), lim = on ? REACH : STEP;   // a cut to another world moves everyone: not a jump
          if (d > lim) { const r = runs.at(-1); if (r && r.f1 === f - 1) Object.assign(r, { f1: f, d: Math.max(r.d, d), to: owner(st) }); else runs.push({ f0: f, f1: f, d, from: owner(prev.st), to: owner(st), lim, on }); } }
        prev = { q, st }; }
      for (const r of runs) { m.prop_teleport++; W('PROP_TELEPORT', `${id} jumps ${r.d.toFixed(2)} m in one frame (frames ${r.f0 - 1}-${r.f1}, ${r.from} -> ${r.to}; limit ${r.on ? REACH + ' m, hand reach' : '5 cm, not on a character'}): show the hand carry it (pickup, place) or cut away first`, shotAt(r.f0)?.id, r.f0); }
    }
    // PROP_TOUCH: every 0.1 s, a prop that moves over 15 cm or changes owner with no hand (anyone's handL/handR) within 35 cm of it in the 0.5 s before,
    // measured at the destination (at the source for a pickup). Carries in one hand, flights along a path and PROP_TELEPORT jumps are left out
    const hands = Object.keys(tl.characters || {}).flatMap(char => ['handL', 'handR'].map(socket => ({ char, socket }))), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const touched = (q, t) => { for (let u = Math.max(0, t - 0.5); u <= t + 1e-6; u += 0.1) for (const h of hands) { let w; try { w = B.resolveAt(h, u); } catch { continue; } if (dist(w, q) <= 0.35) return true; } return false; };
    if (B) for (const [id, p] of Object.entries(props)) { let last = -9;
      for (let k = 1; k * 0.1 <= F / fps + 1e-6; k++) { const ta = (k - 1) * 0.1, tb = k * 0.1, a = stageAt(p, ta), b = stageAt(p, tb), qa = propPos(id, ta), qb = propPos(id, tb), fa = Math.round(ta * fps), fb = Math.round(tb * fps);
        if (!qa || !qb || a?.path || b?.path || worldAt(ta) !== worldAt(tb)) continue; const oa = owner(a), ob = owner(b);
        if (oa === ob && (b?.parent?.char || dist(qa, qb) <= 0.15)) continue; if ((tele[id] || []).some(r => r.f1 > fa && r.f0 <= fb)) continue;
        if (touched(b?.parent?.char ? qa : qb, tb)) continue;
        if (last !== k - 1) { m.prop_touch++; W('PROP_TOUCH', `${id} moves ${dist(qa, qb).toFixed(2)} m (${oa} -> ${ob}) at ${tb.toFixed(1)} s with no hand within 0.35 m of it in the 0.5 s before: prop moved with no hand on it. Stage a reach (pickup, place) or cut away`, shotAt(fb)?.id, fb); }
        last = k; } }
    // PROP_STATE: a prop's owner or lit level changes between consecutive frames with no prop act (prop, pickup, crown_fly) whose span covers that time
    if (Array.isArray(tl.propActs)) for (const [id, p] of Object.entries(props)) { let last = -9;
      for (let f = 1; f < F; f++) { const t = f / fps, a = owner(stageAt(p, (f - 1) / fps)), b = owner(stageAt(p, t)), la = sampleTrack(p.lit, (f - 1) / fps) ?? 1, lb = sampleTrack(p.lit, t) ?? 1;
        if (a === b && Math.abs(la - lb) < 0.01) continue; if (tl.propActs.some(e => e.id === id && t >= e.t0 - 1.5 / fps && t <= e.t1 + 1.5 / fps)) continue;
        if (last !== f - 1) { m.prop_state++; W('PROP_STATE', `${id} ${a !== b ? `changes owner ${a} -> ${b}` : `light goes ${la.toFixed(2)} -> ${lb.toFixed(2)}`} at frame ${f} with no prop act behind it: add the act (prop, pickup) that does it`, shotAt(f)?.id, f); }
        last = f; } }
    else m.skipped.push('PROP_STATE: timeline has no propActs (compiled before C11)');
    // SIZE_DOWNGRADE: the written size is not the compiled size (compile turns face/medium without crop:true into full)
    if (S.some(s => s.intent?.sizeWritten)) for (const s of S) { const w = s.intent.sizeWritten, c = s.intent.size;
      if (w && w !== c) { m.size_downgrade++; W('SIZE_DOWNGRADE', `written size ${w} was compiled as ${c} (no crop:true): add crop:true to get the ${w} shot, or write ${c}`, s.id, s.f0); }
    }
    else m.skipped.push('SIZE_DOWNGRADE: shots carry no sizeWritten (compiled before C11)');
  } catch (e) { m.skipped.push('C11 stopped early: ' + e.message); }
  return { ok: !errors.length, errors, warns, metrics: m };
}
// Per-shot ledger at each shot's first frame: where everyone is and what they look like, every prop's owner, position and light, the lamps, and C11's flags.
export function ledgerMd(tl, r = { warns: [], errors: [] }, worldSets = {}, title = '') {
  const S = tl.shots || [], fps = tl.fps || 30, ids = Object.keys(tl.characters || {}); let B = null; try { B = makeBoxes(tl, worldSets, false); } catch { /* positions from the tracks only */ }
  const flags = s => [...new Set([...(r.errors || []), ...(r.warns || [])].filter(e => e.shot === s.id).map(e => e.rule))].join(' ') || '-', p2 = x => x.toFixed(2);
  const posture = (id, t) => { const w = (tl.walks || []).find(w => w.id === id && t >= w.t0 && t <= w.t1); return w ? (w.run ? 'run' : 'walk') : (tl.posture?.[id] || []).filter(e => e.t <= t).at(-1)?.pose || 'stand'; };
  const rows = S.map(s => { const t = s.f0 / fps;
    const who = ids.map(id => { let c; try { c = sampleCharacter(tl, id, t); } catch { return `${id} ?`; } return `${id} (${p2(c.pos[0])}, ${p2(c.pos[2])}) ${(s.hide || []).includes(id) ? 'hidden' : 'visible'} ${c.faceName} ${posture(id, t)}`; }).join('; ');
    const pr = Object.entries(tl.props || {}).map(([id, p]) => { let q = null; try { q = B?.propAt(id, t); } catch { /* landmark without its set */ } const lit = sampleTrack(p.lit, t); return `${id} ${owner(stageAt(p, t))} ${q ? `(${q.map(p2).join(', ')})` : '?'} lit ${lit === undefined ? '-' : p2(lit)}`; }).join('; ') || '-';
    return `| ${s.id} | ${s.f0} | ${s.intent?.size || '-'} | ${who} | ${pr} | ${p2(lampLevel(tl, 'all', t))} | ${flags(s)} |`; });
  return `# Continuity ledger${title ? ': ' + title : ''}\n\n| shot | frame | size | characters (x, z) visible face posture | props owner (x, y, z) lit | lamps | C11 flags |\n|---|---|---|---|---|---|---|\n${rows.join('\n')}\n`;
}
