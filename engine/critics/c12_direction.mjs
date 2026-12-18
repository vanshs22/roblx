// C12 direction critic: every shot must be directed (a decided camera move, bodies, hands and faces that change, something next to do). Taste, not physics:
// every finding is a warning unless the caller passes strict (build_story --strict-direction). Reads the samplers of tools/direction_sheet.mjs, so the sheet and the critic agree.
// Move durations come from skills/roblox-story-studio/data/camera_moves.json. Each rule is one line holding its own constants.
import fs from 'node:fs'; import { charState, visibleIds, moveOf, shotSpan, voiceAt, DEFAULT_ARMS } from '../tools/direction_sheet.mjs'; import { sampleCharacter } from '../src/timeline.js';
const MOVES = JSON.parse(fs.readFileSync(new URL('../../skills/roblox-story-studio/data/camera_moves.json', import.meta.url))), DT = 0.25;   // run sampling step (s)
const STUCK_ARMS = new Set(['forward', 'out', 'point', 'up', 'reach_up', 'hold_out', 'stop', 'cheer', 'wave_up', 'fist_up', 'salute']);   // ARM_STUCK_OUT: poses that stick an arm out; legitimate for a moment, wrong for 3 s
const MOVE_WORDS = ['did not stop', 'kept walking', 'kept running', 'ran', 'walked', 'carried', 'rushed'];   // HOLD_ACTION: words that say a body is moving
export function c12(tl, opts = {}) {
  const errors = [], warns = [], m = { skipped: [], shots: 0, acts: (opts.acts || []).length }, acts = opts.acts || [], MV = opts.moves || MOVES, W = (rule, msg, shot, t) => (opts.strict ? errors : warns).push({ shot, rule, msg, t: t === undefined ? undefined : +t.toFixed(2) });
  try {
    const S = tl.shots || [], fps = tl.fps || 30, sfx = tl.sfx || [], hud = tl.hud || [];
    for (const s of S) { m.shots++; const [t0, t1] = shotSpan(tl, s), d = t1 - t0, mv = s.intent?.move, k = mv?.kind || 'static', row = MV.moves?.[MV.engine_kind?.[k]], md = moveOf(tl, s), mdur = md.to - md.from, tz = t0 + (mv?.delay || 0);
      if (d > 2.5 && (!mv || mv.auto) && !s.hold) W('MOVE_UNDECIDED', `${d.toFixed(1)} s shot with ${mv ? `an auto ${k}` : 'no move'} and no declared hold: decide the move (camera_moves.json) or write "hold": "<why>"`, s.id, t0);
      if (row && k !== 'static' && mdur > row.max_s) W('MOVE_TOO_LONG', `${k} runs ${mdur.toFixed(2)} s, over ${row.max_s} s for ${MV.engine_kind[k]}: cut sooner or split the move`, s.id, t0);
      if (row && k !== 'static' && mdur < row.min_s) W('MOVE_TOO_SHORT', `${k} runs ${mdur.toFixed(2)} s, under ${row.min_s} s for ${MV.engine_kind[k]}: it reads as a bump, not a move (hold it, or lengthen the shot)`, s.id, t0);
      if ((k === 'snap' || k === 'zoom') && !sfx.some(x => Math.abs(x.t - tz) <= 0.3 && !(x.kind === 'whoosh' && Math.abs(x.t - tz) < 0.02)) && !hud.some(h => h.kind === 'flash' && Math.abs(h.t0 - tz) <= 0.3) && !acts.some(a => a.body && Math.abs(a.t - tz) <= 0.3)) W('ZOOM_UNMOTIVATED', `snap zoom at ${tz.toFixed(2)} s with no sfx, flash or emote within 0.3 s (the compiler's own whoosh does not count): put it on a beat`, s.id, tz);
      if (acts.length) for (const id of visibleIds(tl, s)) { const mine = acts.filter(a => a.who === id), end = Math.max(-1, ...mine.map(a => a.end));
        if (end < t1 - 0.05 && !s.hold) W('NO_NEXT', `${id}'s act list ends at ${end < 0 ? 'the start (no acts)' : end.toFixed(2) + ' s'}, before the shot ends at ${t1.toFixed(2)} s, and no hold is declared: give ${id} a next act or write "hold"`, s.id, Math.max(t0, end));
      }
    }
    if (!acts.length) m.skipped.push('NO_NEXT: no resolved acts (no scene.json/timing, or an old story)');
    // runs over the whole film, sampled every DT: a run continues while its condition holds and its signature (pose, arms, face) stays the same
    const runs = {}, F = S.length ? (S.at(-1).f1 + 1) / fps : tl.duration || 0, shotAt = t => S.find(s => t >= s.f0 / fps && t < (s.f1 + 1) / fps);
    const run = (rule, id, on, sig, t, lim, msg) => { const key = rule + ' ' + id, r = runs[key]; if (r && (!on || r.sig !== sig)) { if (r.t1 - r.t0 + DT > r.lim) W(rule, r.msg(r), r.shot, r.t0); delete runs[key]; } if (on && !runs[key]) runs[key] = { t0: t, t1: t, sig, shot: shotAt(t)?.id, lim, msg }; else if (on) runs[key].t1 = t; };
    for (let t = 0; t < F; t += DT) { const s = shotAt(t); if (!s) continue; const close = ['face', 'medium'].includes(s.intent?.size), voice = voiceAt(tl, t);
      for (const id of Object.keys(tl.characters || {})) { const vis = visibleIds(tl, s).includes(id), c = vis ? charState(tl, id, t, acts) : null, ok = vis && !c.offstage && c.gesture === '-';
        run('BODY_FROZEN', id, ok && voice, c?.sig, t, 3, r => `${id} holds one pose (${r.sig}) with no gesture for ${(r.t1 - r.t0 + DT).toFixed(1)} s from ${r.t0.toFixed(2)} s while speaking or listening (limit 3 s): add an emote, a shift, a look`);
        run('HANDS_UNDIRECTED', id, ok && close && DEFAULT_ARMS.has(c.armL) && DEFAULT_ARMS.has(c.armR), 'arms', t, 4, r => `${id}'s arms hang at the sides for ${(r.t1 - r.t0 + DT).toFixed(1)} s from ${r.t0.toFixed(2)} s in face/medium shots (limit 4 s): give the hands something (gesture, prop, on_chin, hand_on_chest)`);
        for (const side of ['L', 'R']) run('ARM_STUCK_OUT', id + side, vis && !c.offstage && STUCK_ARMS.has(c['arm' + side]), c?.['arm' + side], t, 3, r => `${id}'s ${side} arm stays in the "${r.sig}" pose for ${(r.t1 - r.t0 + DT).toFixed(1)} s from ${r.t0.toFixed(2)} s (limit 3 s): a pointing or reaching arm that nothing is aimed at reads as a T-pose. Release it ({act:'arm', pose:'down'}) once the gesture is done`);
        run('FACE_UNDIRECTED', id, vis && !c.offstage && close, c?.face, t, 4, r => `${id} keeps the face ${r.sig} for ${(r.t1 - r.t0 + DT).toFixed(1)} s from ${r.t0.toFixed(2)} s in face/medium shots (limit 4 s): add a face change on a word`);
      } }
    for (const k of Object.keys(runs)) run(k.split(' ')[0], k.split(' ').slice(1).join(' '), false, null, F, 0, null);   // flush open runs
    // HOLD_ACTION: a voice line says a movement word, but in the shot under that word the speaker (speech.who, else every visible subject) stands still (root under 0.3 m/s) for 0.5 s or more
    const pos = (id, t) => sampleCharacter(tl, id, t, { idle: false }).pos;   // walks move the root, not only the pos track
    const still = (id, a, b) => { let r = 0; for (let t = a; t + 0.1 <= b + 1e-6; t += 0.1) { const p = pos(id, t), q = pos(id, t + 0.1); r = Math.hypot(q[0] - p[0], q[2] - p[2]) < 0.03 ? r + 0.1 : 0; if (r >= 0.5 - 1e-6) return t + 0.1 - r; } return null; };
    if (Array.isArray(opts.timing?.lines)) for (const l of opts.timing.lines) { const ws = (l.words || []).map(w => String(w.word).toLowerCase().replace(/[^a-z']/g, ''));
      for (const ph of MOVE_WORDS) { const pw = ph.split(' '), i = ws.findIndex((_, k) => pw.every((x, j) => ws[k + j] === x)); if (i < 0 && !new RegExp(`\\b${ph}\\b`, 'i').test(l.text || '')) continue;
        const tw = i >= 0 ? l.words[i].start : undefined, sp = (tl.speech || []).find(x => x.who && tw >= x.t0 && tw <= x.t1)?.who;
        for (const s of tw !== undefined ? [shotAt(tw)].filter(Boolean) : S.filter(s => s.f0 / fps < l.end && (s.f1 + 1) / fps > l.start)) { const who = sp ? [sp] : visibleIds(tl, s), [a, b] = shotSpan(tl, s), at = who.map(id => still(id, a, b));
          if (who.length && at.every(x => x !== null)) W('HOLD_ACTION', `"${l.text}" says ${ph} but ${who.join(', ')} stands still for 0.5 s or more from ${Math.max(...at).toFixed(2)} s in this shot: says ${ph} but stands still. Keep the body moving (walk, run) under the word`, s.id, tw ?? a); } } }
    else m.skipped.push('HOLD_ACTION: no voice timing');
  } catch (e) { m.skipped.push('C12 stopped early: ' + e.message); }
  return { ok: !errors.length, errors, warns, metrics: m };
}
