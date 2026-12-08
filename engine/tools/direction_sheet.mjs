// Direction sheet: every shot directed in 0.5 s keyframes. Per visible character: stance/body pose, left arm, right arm, legs/gait, head look target, face,
// gesture/emote, held prop, DOING NOW and NEXT (from the scene's act list). Per keyframe: camera move, its progress window, amount, ease, framing and why; props.
// Each shot ends with the cut to the next one (size class, side of the axis, motive). C12 (critics/c12_direction.mjs) reads the same samplers.
// Usage: node tools/direction_sheet.mjs <storyDir | timeline.json> [out.md]   (scene.json and voice/timing.json next to the timeline resolve act times; default out: <storyDir>/critique/direction.md)
import fs from 'node:fs'; import path from 'node:path'; import { sampleTrack, sampleCharacter, sampleCamera, exprWeights } from '../src/timeline.js'; import { c12 } from '../critics/c12_direction.mjs';   // cycle is safe: each module uses the other only inside functions
const POSES = JSON.parse(fs.readFileSync(new URL('../anim/poses.json', import.meta.url)));
export const STEP = 0.5;
const strip = w => String(w).toLowerCase().replace(/[^a-z0-9']/g, ''), f1 = x => (Number.isFinite(x) ? x.toFixed(1) : '?'), f2 = x => (Number.isFinite(x) ? x.toFixed(2) : '?');
// acts that move the body (a gesture or emote is "active" while one runs); face, look, turn, speak and walk are reported in their own columns
const BODY_ACTS = new Set(['emote', 'gesture', 'pose', 'arm', 'pickup', 'prop', 'knock', 'open_door', 'rattle', 'peek', 'jump', 'crown_fly', 'grow', 'stance', 'fall', 'event']);
export const shotSpan = (tl, s) => [s.f0 / (tl.fps || 30), (s.f1 + 1) / (tl.fps || 30)];

// Scene acts with real times: the same time references compile.js resolves (start, end, word index, t:seconds, w:word#n), from voice/timing.json. Unresolvable -> beat start.
export function resolveActs(tl, scene, timing) {
  const out = [], L = timing?.lines || [];
  for (const b of scene?.beats || []) {
    const bt = (tl.beats || []).find(x => x.i === b.beat), t0 = bt?.t0 ?? L[b.beat]?.start ?? 0, t1 = bt?.t1 ?? t0, W = L[b.beat]?.words || [];
    const at = ref => { if (ref === undefined || ref === 'start') return t0; if (ref === 'end') return t1; if (typeof ref === 'number') return W[ref]?.start ?? t0;
      if (String(ref).startsWith('t:')) return t0 + parseFloat(ref.slice(2)); if (String(ref).startsWith('w:')) { const [x, n = 1] = ref.slice(2).split('#'), hit = W.filter(w => strip(w.word) === strip(x)); return hit[+n - 1]?.start ?? t0; } return t0; };
    for (const a of b.do || []) { if (!a.who) continue; const ref = a.at_t !== undefined ? a.at_t : typeof a.at === 'string' || typeof a.at === 'number' ? a.at : undefined, t = at(ref) + (a.after || 0);
      const walk = ['walk', 'run', 'hide'].includes(a.act) && (tl.walks || []).find(w => w.id === a.who && Math.abs(w.t0 - t) < 0.6);
      out.push({ who: a.who, act: a.act, t, end: walk ? walk.t1 : t + (a.dur ?? 0.9), label: [a.act, a.kind || a.v || a.pose || a.prop || a.id || (typeof a.to === 'string' ? a.to : '')].filter(Boolean).join(' '), body: BODY_ACTS.has(a.act) }); }
  }
  return out.sort((a, b) => a.t - b.t);
}

const near = (lib, v, mirror) => { let best = ['?', 9]; for (const [n, p] of Object.entries(lib)) { const q = Array.isArray(p) ? p : null; if (!q) continue; const d = Math.hypot(v[0] - q[0], v[1] - q[1], v[2] - (mirror ? -q[2] : q[2])); if (d < best[1]) best = [n, d]; } return best; };
const bodyName = j => { let best = ['stand', 9]; for (const [n, p] of Object.entries(POSES.body)) { const d = [0, 1, 2].reduce((s, k) => s + Math.abs((j.chest?.[k] || 0) - (p.chest?.[k] || 0)) + Math.abs((j.neck?.[k] || 0) - (p.neck?.[k] || 0)), 0); if (d < best[1]) best = [n, d]; } return best[1] < 0.2 ? best[0] : `between (near ${best[0]})`; };
const stageAt = (p, t) => { let st = p.stages?.[0]; for (const s of p.stages || []) if (s.t0 <= t) st = s; return st; };
const offstage = p => !p || Math.abs(p[0]) > 4000 || Math.abs(p[2]) > 4000;
export const DEFAULT_ARMS = new Set(['down', 'relaxed']);

// One character at time t: everything a director writes on the sheet. Never throws: a timeline without the data gets '?' in that column.
export function charState(tl, id, t, acts = []) {
  let c; try { c = sampleCharacter(tl, id, t, { idle: false }); } catch { return { id, offstage: true, body: '?', armL: '?', armR: '?', legs: '?', look: '?', face: '?', gesture: '-', prop: '-', doing: '?', next: '?', sig: '?' }; }
  const T = tl.tracks || {}, j = c.joints || {}, walk = (tl.walks || []).find(w => w.id === id && t >= w.t0 && t <= w.t1), stance = (tl.posture?.[id] || []).filter(e => e.t <= t).at(-1)?.pose || 'stand';
  const arm = s => { if (walk) return 'swing (walk)'; if ((sampleTrack(T[`${id}.ikwt.hand${s}`], t) ?? 0) > 0.5) return 'reach (IK target)'; const [n, d] = near(POSES.arm, j['shoulder' + s] || [0, 0, 0], s === 'R'); return d < 0.35 ? n : `moving (near ${n})`; };
  const lift = sampleTrack(T[`${id}.lift`], t) ?? 0, legs = walk ? `${walk.run ? 'running' : 'walking'} ${f1((walk.n || 0) / Math.max(0.01, walk.t1 - walk.t0))} steps/s` : lift > 0.03 ? 'airborne' : ({ stand: 'standing', sit: 'sitting', crouch: 'crouching', deep_crouch: 'crouching low', kneel: 'kneeling' })[stance] || stance;
  // look: head yaw = body rotY + neck yaw; the nearest character, prop or the camera within 35 deg is the target
  const yaw = c.rotY + (j.neck?.[1] || 0), pitch = j.neck?.[0] || 0, P = c.pos, cands = [];
  for (const o of Object.keys(tl.characters || {})) if (o !== id) { try { const q = sampleCharacter(tl, o, t, { idle: false }).pos; if (!offstage(q)) cands.push([o, q]); } catch { /* skip */ } }
  for (const [pid, p] of Object.entries(tl.props || {})) { const st = stageAt(p, t); if (st?.world) cands.push([pid, st.world]); }
  const cam = sampleCamera(tl, t); if (cam.pos) cands.push(['camera', cam.pos]);
  let look = ['ahead', 35 * Math.PI / 180]; for (const [n, q] of cands) { const dx = q[0] - P[0], dz = q[2] - P[2]; if (Math.hypot(dx, dz) < 0.05) continue; const a = Math.abs(Math.atan2(Math.sin(Math.atan2(dx, dz) - yaw), Math.cos(Math.atan2(dx, dz) - yaw))); if (a < look[1]) look = [n, a]; }
  const mine = acts.filter(a => a.who === id), now = mine.filter(a => a.t <= t + 1e-6 && a.end >= t), nx = mine.find(a => a.t > t + 1e-6), last = mine.filter(a => a.t <= t).at(-1);
  const keyed = ['shoulderL', 'shoulderR', 'chest', 'neck'].some(n => { const a = sampleTrack(T[`${id}.j.${n}`], t - 0.2), b = sampleTrack(T[`${id}.j.${n}`], t + 0.2); return a && b && Math.hypot(...a.map((x, k) => x - b[k])) > 0.05; });
  const gest = now.filter(a => a.body).map(a => a.label).join(', ') || (keyed && !walk ? 'keyed arm/body motion' : '-');
  const top = exprWeights(T[`${id}.face`], t).reduce((a, b) => (b[1] > a[1] ? b : a))[0];
  const st = { id, offstage: offstage(P), pos: P, body: `${stance}${bodyName(j) === 'stand' ? '' : ' / ' + bodyName(j)}`, armL: arm('L'), armR: arm('R'), legs, look: look[0] + (pitch > 0.25 ? ' (down)' : pitch < -0.25 ? ' (up)' : ''), face: top, gesture: gest,
    prop: Object.entries(tl.props || {}).filter(([, p]) => stageAt(p, t)?.parent?.char === id).map(([pid, p]) => `${pid} (${stageAt(p, t).parent.socket})`).join(', ') || '-',
    doing: walk ? (walk.run ? 'run' : 'walk') + ` to (${f1(walk.to[0])}, ${f1(walk.to[1])})` : now.map(a => a.label).join(', ') || (last ? `settled after ${last.label}` : 'idle'), next: nx ? `${nx.label} @${f1(nx.t)} s` : 'hold' };
  st.sig = [st.body, st.armL, st.armR, st.legs].join('|'); return st;
}
// Characters on screen in a shot: subjects and foreground characters, minus the shot's hidden ones
export const visibleIds = (tl, s) => [...new Set([...(s.intent?.subjects || []), ...(s.intent?.foreground || [])])].filter(id => tl.characters?.[id] && !(s.hide || []).includes(id));
// Planned camera move of a shot as the solver runs it (engine/src/camera.js finish): window in shot seconds, amount after the solver caps, ease
export function moveOf(tl, s) {
  const [t0, t1] = shotSpan(tl, s), d = t1 - t0, mv = s.intent?.move || {}, k = mv.kind || 'static';
  if (k === 'snap') { const a = mv.delay || 0; return { kind: 'snap zoom', raw: k, from: a, to: Math.min(d, a + (mv.dur ?? 0.35)), amount: `${Math.round(Math.min(mv.amount ?? 0.22, 0.4) * 100)} %`, ease: 'outCubic', auto: !!mv.auto }; }
  if (k === 'push' || k === 'pull') return { kind: k, raw: k, from: 0, to: d, amount: `${f1(Math.min(mv.amount ?? 0.08, 0.06 * d) * 100)} %`, ease: 'smootherstep', auto: !!mv.auto };
  if (k === 'arc') return { kind: 'arc', raw: k, from: 0, to: d, amount: `${f1(Math.min(Math.abs(mv.amount ?? 8), 5 * d, 12))} deg`, ease: 'smootherstep', auto: !!mv.auto };
  if (k === 'slide' || k === 'rise') return { kind: k === 'slide' ? 'pan' : 'rise', raw: k, from: 0, to: d, amount: `${f2(Math.abs(mv.amount ?? (k === 'slide' ? 0.05 : 0.25)))} ${k === 'slide' ? 'x dist' : 'm'}`, ease: 'smootherstep', auto: !!mv.auto };
  if (k === 'follow' || k === 'grow') return { kind: 'follow', raw: k, from: 0, to: d, amount: 'tracks subject', ease: 'tracks subject', auto: !!mv.auto };
  return { kind: 'hold', raw: k, from: 0, to: d, amount: '0 %', ease: '-', auto: !!mv.auto };
}
const voiceAt = (tl, t) => (tl.speech || []).some(l => t >= l.t0 && t <= l.t1) || (tl.hud || []).some(h => h.kind === 'caption' && !h.sound && t >= h.t0 && t <= h.t1);
export { voiceAt };
const cell = x => String(x).replace(/\|/g, '/');

// The cut from shot s to shot n: same size class, same side of the axis (line between two characters both shots see), motive (act, sfx, flash, beat change, walk within 0.3 s)
export function cutReason(tl, s, n, acts = []) {
  if (!n) return 'end of film';
  const fps = tl.fps || 30, tc = n.f0 / fps, a = s.intent?.size, b = n.intent?.size, pair = visibleIds(tl, s).filter(id => visibleIds(tl, n).includes(id));
  let axis = 'n/a (no two characters in both shots)';
  if (pair.length >= 2) { const side = t => { const c = sampleCamera(tl, t).pos; if (!c) return 0; try { const A = sampleCharacter(tl, pair[0], t, { idle: false }).pos, B = sampleCharacter(tl, pair[1], t, { idle: false }).pos; return Math.sign((B[0] - A[0]) * (c[2] - A[2]) - (B[2] - A[2]) * (c[0] - A[0])); } catch { return 0; } };
    const p = side(s.f1 / fps), q = side(tc); axis = !p || !q ? 'n/a (no camera)' : p === q ? `same side of the ${pair[0]}-${pair[1]} line` : `CROSSES the ${pair[0]}-${pair[1]} line`; }
  const m = [...acts.filter(x => Math.abs(x.t - tc) <= 0.3).map(x => `${x.who} ${x.label}`), ...(tl.sfx || []).filter(x => Math.abs(x.t - tc) <= 0.3 && x.kind !== 'whoosh').map(x => `sfx ${x.kind}`), ...(tl.hud || []).filter(h => h.kind === 'flash' && Math.abs(h.t0 - tc) <= 0.3).map(() => 'flash'),
    ...(tl.walks || []).filter(w => tc > w.t0 && tc < w.t1).map(w => `cut on ${w.id}'s walk`), ...(s.beat !== n.beat ? ['new beat (new line)'] : [])];
  return `cut to ${n.id}: ${a === b ? `same size class (${a}): jump-cut risk unless the angle changes` : `${a} -> ${b}`}; ${axis}; ${m.length ? 'motivated by ' + [...new Set(m)].join(', ') : 'UNMOTIVATED'}`;
}

export function directionMd(tl, acts = [], findings = [], title = '') {
  const S = tl.shots || [], fps = tl.fps || 30, out = [`# Direction sheet${title ? ': ' + title : ''}`, '', `${S.length} shots, keyframes every ${STEP} s. Acts resolved: ${acts.length}. Columns: body = stance / body pose; arms by nearest named pose (anim/poses.json); look = head target within 35 deg.`, ''];
  S.forEach((s, i) => { const [t0, t1] = shotSpan(tl, s), mv = moveOf(tl, s), it = s.intent || {}, ids = visibleIds(tl, s), why = cell(it.why || s.purpose || '-');
    out.push(`## ${s.id}: ${f2(t0)}-${f2(t1)} s, frames ${s.f0}-${s.f1}, ${it.size || '?'} / ${it.angle || 'eye'} / ${it.lensKind || 'normal'} lens`, '', `Purpose: ${cell(s.purpose || '-')}. Why: ${why}. Move: ${mv.kind}${mv.auto ? ' (auto, not directed)' : ''}${s.hold ? `; hold: ${cell(s.hold)}` : ''}.`, '');
    const ts = []; for (let t = t0; t < t1 - 1e-6; t += STEP) ts.push(+t.toFixed(3));
    out.push('| t | who | body | arm L | arm R | legs | look | face | gesture | prop | DOING NOW | NEXT |', '|---|---|---|---|---|---|---|---|---|---|---|---|');
    for (const t of ts) for (const id of ids) { const c = charState(tl, id, t, acts); out.push(`| ${f2(t)} | ${id} | ${[c.body, c.armL, c.armR, c.legs, c.look, c.face, c.gesture, c.prop, c.doing, c.next].map(cell).join(' | ')} |`); }
    if (!ids.length) out.push(`| ${f2(t0)} | (no character) | - | - | - | - | - | - | - | - | - | - |`);
    out.push('', '| t | move | window (s into shot) | amount | ease | progress | framing | why | props |', '|---|---|---|---|---|---|---|---|---|');
    for (const t of ts) { const u = t - t0, pr = mv.to > mv.from ? Math.round(100 * Math.min(1, Math.max(0, (u - mv.from) / (mv.to - mv.from)))) : 0;
      const props = Object.entries(tl.props || {}).map(([pid, p]) => { const st = stageAt(p, t), lit = sampleTrack(p.lit, t); let where = '?';
        if (st?.parent?.char) { try { const q = sampleCharacter(tl, st.parent.char, t, { idle: false }).pos; where = `held by ${st.parent.char} (${f1(q[0])}, ${f1(q[2])})`; } catch { where = `held by ${st.parent.char}`; } }
        else if (st?.world) where = `placed (${f1(st.world[0])}, ${f1(st.world[1])}, ${f1(st.world[2])})`; else if (st?.parent?.landmark) where = `on ${st.parent.landmark}`; else if (st?.path) where = 'in flight';
        return `${pid} ${where}${lit === undefined ? '' : lit > 0.5 ? ' lit' : ' unlit'}`; }).join('; ') || '-';
      out.push(`| ${f2(t)} | ${mv.kind} | ${f2(mv.from)}-${f2(mv.to)} | ${mv.amount} | ${mv.ease} | ${pr} % | ${it.size || '?'} | ${why.slice(0, 80)} | ${cell(props)} |`); }
    const fl = findings.filter(f => f.shot === s.id); if (fl.length) out.push('', ...fl.map(f => `- C12 ${f.rule}: ${cell(f.msg)}`));
    out.push('', `**${cutReason(tl, s, S[i + 1], acts)}**`, ''); });
  return out.join('\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  const arg = path.resolve(process.argv[2] || '.'), isDir = fs.statSync(arg).isDirectory(), dir = isDir ? arg : path.dirname(arg), rd = f => (fs.existsSync(path.join(dir, f)) ? JSON.parse(fs.readFileSync(path.join(dir, f))) : null);
  const tl = JSON.parse(fs.readFileSync(isDir ? path.join(dir, 'timeline.json') : arg)), acts = resolveActs(tl, rd('scene.json'), rd('voice/timing.json'));
  const r = c12(tl, { acts }), out = process.argv[3] || (isDir ? path.join(dir, 'critique/direction.md') : path.join(dir, 'direction.md'));
  fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, directionMd(tl, acts, [...r.errors, ...r.warns], rd('bible.json')?.title || ''));
  console.log(`direction sheet: ${out} (${(tl.shots || []).length} shots, ${acts.length} acts); C12 ${r.ok ? 'PASS' : 'FAIL'} ${r.warns.length} warnings`, JSON.stringify(r.metrics));
}
