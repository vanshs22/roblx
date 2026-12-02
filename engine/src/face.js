// Face parameters (pure) and the canvas drawing of them (browser only).
// Params: browY -1..1 (raise), browAng -1..1 (+ inner ends up = worried, - = angry), eyeOpen 0..1, eyeW scale, pupil scale,
// mCurve -1..1 (frown..smile), mOpen 0..1, mW scale, mShift -1..1 (smirk), blush/tear/sweat 0..1.
export const NEUTRAL = { browY: 0, browAng: 0, eyeOpen: 1, eyeW: 1, pupil: 1, mCurve: 0.15, mOpen: 0, mW: 1, mShift: 0, blush: 0, tear: 0, sweat: 0 };
export const EXPR = {
  neutral: {},
  happy: { mCurve: 0.8, eyeOpen: 0.85, browY: 0.2, blush: 0.2 },
  smile: { mCurve: 0.6, browY: 0.1 },
  grin: { mCurve: 1, mOpen: 0.4, mW: 1.3, eyeOpen: 0.8, browY: 0.3 },
  laugh: { mCurve: 1, mOpen: 0.85, mW: 1.3, eyeOpen: 0.35, browY: 0.3, blush: 0.3 },
  sad: { mCurve: -0.7, browAng: 0.8, browY: -0.1, eyeOpen: 0.8 },
  cry: { mCurve: -0.9, mOpen: 0.5, browAng: 1, eyeOpen: 0.55, tear: 1 },
  worried: { mCurve: -0.35, browAng: 0.7, browY: 0.2, pupil: 0.85, sweat: 0.4 },
  scared: { mCurve: -0.4, mOpen: 0.55, mW: 0.8, browAng: 0.8, browY: 0.6, eyeW: 1.2, pupil: 0.6, sweat: 0.7 },
  shock: { mCurve: 0, mOpen: 0.8, mW: 0.6, browY: 0.9, eyeW: 1.25, pupil: 0.55 },
  surprise: { mCurve: 0.1, mOpen: 0.5, mW: 0.65, browY: 0.7, eyeW: 1.15, pupil: 0.8 },
  angry: { mCurve: -0.6, mOpen: 0.25, browAng: -1, browY: -0.3, eyeOpen: 0.7, pupil: 0.8 },
  annoyed: { mCurve: -0.25, browAng: -0.5, browY: -0.1, eyeOpen: 0.6 },
  smug: { mCurve: 0.5, mShift: 0.7, browY: 0.2, browAng: -0.3, eyeOpen: 0.7 },
  proud: { mCurve: 0.55, browY: 0.35, eyeOpen: 0.75, blush: 0.15 },
  embarrassed: { mCurve: 0.1, mShift: -0.4, blush: 1, eyeOpen: 0.75, browAng: 0.4, sweat: 0.3 },
  confused: { mCurve: -0.1, mShift: 0.4, browAng: 0.4, browY: 0.3, mW: 0.8 },
  thinking: { mCurve: 0, mShift: -0.3, browY: 0.25, browAng: 0.2, eyeOpen: 0.85, mW: 0.7 },
  sleepy: { mCurve: 0, eyeOpen: 0.3, browY: -0.1 },
  bored: { mCurve: -0.15, eyeOpen: 0.5, browY: -0.1 },
  disgust: { mCurve: -0.7, mW: 0.8, browAng: -0.6, browY: -0.1, eyeOpen: 0.6 },
  sly: { mCurve: 0.5, mShift: 0.5, browAng: -0.7, eyeOpen: 0.55 },
  determined: { mCurve: -0.05, browAng: -0.6, browY: -0.1, eyeOpen: 0.9, pupil: 0.9 },
  love: { mCurve: 0.8, eyeOpen: 0.7, blush: 0.9, browY: 0.3, pupil: 1.2 },
};
export const EXPRESSIONS = Object.keys(EXPR);
export const VIS = { rest: { mOpen: 0 }, A: { mOpen: 0.85, mW: 1, mCurve: 0 }, E: { mOpen: 0.35, mW: 1.35, mCurve: 0.2 }, O: { mOpen: 0.7, mW: 0.55, mCurve: 0 }, M: { mOpen: 0, mW: 0.9, mCurve: -0.05 } };
const MOUTH = ['mOpen', 'mW', 'mCurve'];

export function faceParams(weights, { mouth = null, blink = 0, gaze = [0, 0] } = {}) {
  const p = { ...NEUTRAL };
  for (const [name, w] of weights) { const e = EXPR[name]; if (!e) throw new Error(`unknown expression "${name}"`); for (const k in e) p[k] += w * (e[k] - NEUTRAL[k]); }
  if (mouth) for (const k of MOUTH) p[k] = mouth[k] ?? p[k];     // speech overrides the mouth only; brows and eyes keep the emotion
  p.eyeOpen *= 1 - blink; p.gx = gaze[0]; p.gy = gaze[1];
  return p;
}

// ---- visemes from word timings (no audio analysis: vowels in the word spread over its duration)
export function wordsToVisemes(words = []) {
  const segs = [];
  for (const w of words) {
    const text = w.text.toLowerCase().replace(/[^a-z]/g, ''); if (!text) continue;
    const vs = [...text].filter(c => 'aeiou'.includes(c)).map(c => (c === 'a' ? 'A' : c === 'o' || c === 'u' ? 'O' : 'E'));
    const d = w.t1 - w.t0; let t = w.t0;
    if ('mbp'.includes(text[0])) { segs.push({ t0: t, t1: t + 0.06, v: 'M' }); t += 0.06; }
    const list = vs.length ? vs : ['E'], slice = (w.t1 - t) / list.length;
    for (const v of list) { segs.push({ t0: t, t1: t + slice * 0.75, v }); t += slice; }
  }
  return segs;
}
// Mouth params at time t (null when no segment is near). Smooth: eases between neighbouring visemes over 0.05 s.
export function mouthAt(segs, t) {
  const R = 0.05;
  const target = v => ({ ...{ mOpen: 0, mW: 1, mCurve: 0.15 }, ...VIS[v] });
  const s = segs.find(x => t >= x.t0 && t <= x.t1);
  if (s) { const k = Math.min(1, (t - s.t0) / R); return mixM(target('rest'), target(s.v), 0.35 + 0.65 * k); }
  const nxt = segs.find(x => x.t0 > t && x.t0 - t <= R);
  if (nxt) return mixM(target('rest'), target(nxt.v), 0.35 * (1 - (nxt.t0 - t) / R));
  return null;
}
const mixM = (a, b, k) => Object.fromEntries(MOUTH.map(m => [m, a[m] + (b[m] - a[m]) * k]));

// ---- blinks: seeded, 2.5-5 s apart, 0.2 s long (close 2 frames, open 4 frames at 30 fps)
const blinkTimes = new Map();
function timesFor(seed, until) {
  let s = blinkTimes.get(seed); if (!s) blinkTimes.set(seed, s = { list: [], t: 0, x: seed || 1 });
  while (s.t < until) { s.x = (Math.imul(s.x, 1664525) + 1013904223) >>> 0; s.t += 2.5 + 2.5 * (s.x / 4294967296); s.list.push(s.t); }
  return s.list;
}
export function blinkAt(seed, t) {
  for (const b of timesFor(seed, t + 5)) {
    const d = t - b; if (d < 0 || d > 0.2) continue;
    return d < 0.067 ? d / 0.067 : 1 - (d - 0.067) / 0.133;
  }
  return 0;
}

// ---- drawing (browser only). Transparent canvas: only features are drawn, skin shows through from the head material.
export function drawFace(ctx, p, eye = '#2b1d14') {
  const S = ctx.canvas.width, c = S / 2; ctx.clearRect(0, 0, S, S);
  const line = (w, col) => { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
  for (const sx of [-1, 1]) {
    const ex = c + sx * S * 0.22, ey = c - S * 0.05, rw = S * 0.125 * p.eyeW, rh = S * 0.14 * Math.max(0.04, p.eyeOpen);
    // brows
    ctx.save(); ctx.translate(ex, ey - S * 0.2 - p.browY * S * 0.05); ctx.rotate(-sx * p.browAng * 0.45); line(S * 0.05, '#3a2a20'); ctx.beginPath(); ctx.moveTo(-rw * 0.9, 0); ctx.lineTo(rw * 0.9, 0); ctx.stroke(); ctx.restore();
    // eye
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(ex, ey, rw, rh, 0, 0, 7); ctx.fill(); line(S * 0.012, '#1a1a1a'); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, rw, rh, 0, 0, 7); ctx.clip();
    const pr = rw * 0.62 * p.pupil, px = ex + p.gx * rw * 0.35, py = ey + p.gy * rh * 0.35;
    ctx.fillStyle = eye; ctx.beginPath(); ctx.ellipse(px, py, pr, pr * Math.min(1.2, 0.5 + p.eyeOpen), 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px - pr * 0.3, py - pr * 0.35, pr * 0.28, 0, 7); ctx.fill(); ctx.restore();
    if (p.blush > 0.01) { ctx.fillStyle = `rgba(255,105,120,${0.55 * p.blush})`; ctx.beginPath(); ctx.ellipse(ex + sx * S * 0.03, ey + S * 0.2, S * 0.07, S * 0.04, 0, 0, 7); ctx.fill(); }
    if (p.tear > 0.01) { ctx.fillStyle = `rgba(110,180,255,${0.85 * p.tear})`; ctx.beginPath(); ctx.ellipse(ex, ey + rh + S * 0.07, S * 0.025, S * 0.05, 0, 0, 7); ctx.fill(); }
  }
  // mouth
  const my = c + S * 0.22, mw = S * 0.2 * p.mW, mx = c + p.mShift * S * 0.04, cu = p.mCurve * S * 0.07, op = p.mOpen * S * 0.24;
  if (op > 2) {
    ctx.fillStyle = '#4a1c1c'; ctx.beginPath(); ctx.moveTo(mx - mw, my - cu * 0.3);
    ctx.quadraticCurveTo(mx, my - cu * 0.3 - op * 0.55 + cu * 0.6, mx + mw, my - cu * 0.3); ctx.quadraticCurveTo(mx, my + op * 1.5 + cu * 0.4, mx - mw, my - cu * 0.3); ctx.fill();
    line(S * 0.014, '#1a1a1a'); ctx.stroke();
  } else { line(S * 0.025, '#2a1a1a'); ctx.beginPath(); ctx.moveTo(mx - mw, my - cu * 0.4 + p.mShift * S * 0.01); ctx.quadraticCurveTo(mx, my + cu * 1.3, mx + mw, my - cu * 0.4 - p.mShift * S * 0.01); ctx.stroke(); }
  if (p.sweat > 0.01) { ctx.fillStyle = `rgba(150,210,255,${0.9 * p.sweat})`; ctx.beginPath(); ctx.moveTo(c + S * 0.32, c - S * 0.28); ctx.quadraticCurveTo(c + S * 0.37, c - S * 0.2, c + S * 0.32, c - S * 0.15); ctx.quadraticCurveTo(c + S * 0.27, c - S * 0.2, c + S * 0.32, c - S * 0.28); ctx.fill(); }
}
