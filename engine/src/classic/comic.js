// Comic faces: big drawn eyes (white, iris, pupil, highlights, eyelids), thick tapered brows, mouths with teeth and tongue, blush, tears, sweat.
// Replaces the pixel-dot faces for procedural characters. Driven by the same numeric parameters as face.js (EXPR / faceParams), so every
// expression the timeline can ask for has a face, and blink / talk change the picture continuously instead of swapping 4 pixel mouths.
//
// Drawing space: STUDS, origin at the face centre, x right, y DOWN. The head canvas maps 2*pi*R of the circumference to w and the height to h,
// so one stud is w/(2*pi*R) px wide and h/H px tall. Drawing under that non-uniform scale (strokes included) makes shapes round on the head.
import { EXPR, FACE_OF, FACE_OF_V10, NEW_FACES } from '../face.js';
const HEAD_R = 0.62, HEAD_H = 1.2, INK = '#17110f', LIP = '#4a0f1c';

const NEUTRAL = { browY: 0, browAng: 0, eyeOpen: 1, eyeW: 1, pupil: 1, mCurve: 0.15, mOpen: 0, mW: 1, mShift: 0, blush: 0, tear: 0, sweat: 0 };
// classic face name -> parameters: every FACE_OF target gets its expression's numbers, then the names the pack knows that EXPR lacks
export const FACE_PARAMS = { neutral: { ...NEUTRAL } };
for (const [expr, face] of Object.entries(FACE_OF)) FACE_PARAMS[face] ??= { ...NEUTRAL, ...EXPR[expr] };
Object.assign(FACE_PARAMS, {
  oh: { ...NEUTRAL, mCurve: 0, mOpen: 0.7, mW: 0.6, browY: 0.9, eyeW: 1.2, pupil: 0.6 },
  scream: { ...NEUTRAL, mCurve: -0.2, mOpen: 1, mW: 1.25, browY: 1, browAng: 0.6, eyeW: 1.25, pupil: 0.5, sweat: 0.5 },
  shout: { ...NEUTRAL, mCurve: -0.3, mOpen: 0.9, mW: 1.2, browAng: -1, browY: -0.1, eyeOpen: 0.8, pupil: 0.8 },
  teeth: { ...NEUTRAL, mCurve: 0.9, mOpen: 0.35, mW: 1.25, browY: 0.2, teeth: 1 },
  grin: { ...NEUTRAL, mCurve: 1, mOpen: 0.45, mW: 1.3, eyeOpen: 0.85, browY: 0.3, teeth: 1 },
  laugh: { ...NEUTRAL, mCurve: 1, mOpen: 0.9, mW: 1.3, eyeOpen: 0.3, browY: 0.35, blush: 0.4, teeth: 1 },
  xd: { ...NEUTRAL, mCurve: 1, mOpen: 1, mW: 1.3, eyeOpen: 0.1, browY: 0.4, teeth: 1 },
  mad: { ...NEUTRAL, mCurve: -0.7, mOpen: 0.3, browAng: -1, browY: -0.4, eyeOpen: 0.7, pupil: 0.75, teeth: 1 },
  wink: { ...NEUTRAL, mCurve: 0.8, mShift: 0.2, browY: 0.15, wink: 1 },
  cute: { ...NEUTRAL, mCurve: 0.7, eyeW: 1.2, pupil: 1.3, browY: 0.3, blush: 0.6 },
  stare: { ...NEUTRAL, mCurve: 0, eyeW: 1.1, pupil: 0.45, browY: 0.1 },
  freezing: { ...NEUTRAL, mCurve: -0.3, mOpen: 0.35, browAng: 0.8, browY: 0.5, eyeW: 1.15, pupil: 0.55, sweat: 0.6 },
  tongue: { ...NEUTRAL, mCurve: 0.8, mOpen: 0.5, tongue: 1, browY: 0.3 },
  blank: { ...NEUTRAL, mCurve: 0 },
});
for (const n of NEW_FACES) FACE_PARAMS[FACE_OF_V10[n]] = { ...NEUTRAL, ...EXPR[n] };   // v10: every new face is its own entry (smirk no longer shares smug's numbers)
export const paramsFor = (name, talk, blink) => {
  const p = { ...(FACE_PARAMS[name] || FACE_PARAMS.neutral) };
  if (talk) { p.mOpen = [0, 0.25, 0.5, 0.85][talk.level] ?? 0.4; p.mW = talk.shape === 'wide' ? 1.3 : talk.shape === 'round' ? 0.6 : 1; p.mCurve = Math.min(p.mCurve, 0.3); }
  if (blink) p.eyeOpen = 0.04;
  return p;
};

const shade = (hex, k) => { const n = parseInt(hex.replace('#', '').padEnd(6, '0').slice(0, 6), 16), c = i => Math.max(0, Math.min(255, Math.round(((n >> i) & 255) * k))); return `rgb(${c(16)},${c(8)},${c(0)})`; };
const path = (g, f) => { g.beginPath(); f(); };
const strokeP = (g, w, col, f) => { path(g, f); g.lineWidth = w; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };

function eye(g, x, y, side, p, o) {
  const rx = 0.122 * p.eyeW, ry = 0.158 * Math.min(1.25, p.eyeW), open = Math.max(0, Math.min(1, p.eyeOpen)), lidCol = shade(o.skin, 0.9), iris = o.eyeColor || '#4a3322';
  if (open < 0.09) { strokeP(g, 0.022, INK, () => { const up = p.shut > 0.5; g.moveTo(x - rx * 1.05, y + 0.02); g.quadraticCurveTo(x, y + (up ? -0.05 : 0.06), x + rx * 1.05, y + 0.02); }); if (o.lashes) for (const k of [0.6, 1]) strokeP(g, 0.012, INK, () => { g.moveTo(x + side * rx * k, y + 0.03); g.lineTo(x + side * rx * (k + 0.2), y + 0.07); }); return; }
  if (o.voidEyes || p.void) {   // the whole eyeball is black (sclera, iris and pupil), with one small cold highlight so it still reads as wet and round
    g.save(); path(g, () => g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)); g.fillStyle = '#030305'; g.fill(); g.clip();
    g.fillStyle = 'rgba(150,170,220,0.55)'; g.beginPath(); g.ellipse(x - rx * 0.32, y - ry * 0.38, rx * 0.16, ry * 0.12, 0, 0, Math.PI * 2); g.fill();
    if (open < 0.97) { const cover = (1 - open) * 2 * ry, yl = y - ry + cover; g.fillStyle = lidCol; g.fillRect(x - rx * 1.2, y - ry * 1.3, rx * 2.4, yl - (y - ry * 1.3)); strokeP(g, 0.02, INK, () => { g.moveTo(x - rx * 1.2, yl); g.lineTo(x + rx * 1.2, yl); }); }
    g.restore(); strokeP(g, 0.011, INK, () => g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)); return;
  }
  g.save(); path(g, () => g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)); g.fillStyle = '#fbfbfd'; g.fill(); g.clip();
  // soft shadow under the upper lid so the eyeball reads as round
  const sh = g.createLinearGradient(0, y - ry, 0, y + ry * 0.2); sh.addColorStop(0, 'rgba(120,120,150,0.55)'); sh.addColorStop(1, 'rgba(120,120,150,0)'); g.fillStyle = sh; g.fillRect(x - rx, y - ry, 2 * rx, ry * 1.3);
  const ir = Math.min(rx * 0.95, 0.09 * (0.75 + 0.35 * p.pupil)), ix = x + (p.gx || 0) * rx * 0.5 + side * -0.004, iy = y + (p.gy || 0) * ry * 0.4 + ry * 0.04;
  g.fillStyle = shade(iris, 0.55); g.beginPath(); g.arc(ix, iy, ir, 0, Math.PI * 2); g.fill();
  g.fillStyle = iris; g.beginPath(); g.arc(ix, iy + ir * 0.1, ir * 0.86, 0, Math.PI * 2); g.fill();
  g.fillStyle = shade(iris, 1.5); g.beginPath(); g.ellipse(ix, iy + ir * 0.5, ir * 0.55, ir * 0.3, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = INK; g.beginPath(); g.arc(ix, iy, ir * (0.34 + 0.2 * p.pupil), 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(ix - ir * 0.34, iy - ir * 0.36, ir * 0.3, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(ix + ir * 0.32, iy + ir * 0.34, ir * 0.13, 0, Math.PI * 2); g.fill();
  if (open < 0.97) { const cover = (1 - open) * 2 * ry, yl = y - ry + cover; g.fillStyle = lidCol; g.fillRect(x - rx * 1.2, y - ry * 1.3, rx * 2.4, yl - (y - ry * 1.3)); strokeP(g, 0.02, INK, () => { g.moveTo(x - rx * 1.2, yl + (side * 0.0)); g.lineTo(x + rx * 1.2, yl); }); }
  g.restore();
  strokeP(g, 0.011, INK, () => g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2));
  if (open >= 0.97) strokeP(g, 0.02, INK, () => g.ellipse(x, y - ry * 0.02, rx * 1.04, ry * 1.02, 0, Math.PI * 1.08, Math.PI * 1.92));   // heavy upper lash line
  if (o.lashes) for (const k of [0.55, 0.95]) strokeP(g, 0.011, INK, () => { g.moveTo(x + side * rx * k, y - ry * (1 - 0.2 * k)); g.lineTo(x + side * rx * (k + 0.3), y - ry * (1.35 - 0.3 * k)); });
}
function brow(g, x, y, side, p, col) {   // inner end at the nose: browAng>0 raises it (worried), <0 lowers it (angry)
  const half = 0.14, inner = y - p.browAng * 0.075 - p.browY * 0.05, outer = y + p.browAng * 0.05 - p.browY * 0.08;
  const xi = x - side * half, xo = x + side * half, thick = 0.058;
  g.save(); path(g, () => { g.moveTo(xi, inner - thick * 0.5); g.quadraticCurveTo(x, Math.min(inner, outer) - thick * 0.9, xo, outer - thick * 0.2); g.lineTo(xo, outer + thick * 0.25); g.quadraticCurveTo(x, Math.min(inner, outer) + thick * 0.2, xi, inner + thick * 0.55); g.closePath(); }); g.fillStyle = col; g.fill(); g.restore();
}
function mouth(g, p, o) {
  if (p.round > 0.5) { const rx = 0.06 * p.mW * 1.6, ry = 0.05 + 0.05 * p.mOpen, cy = 0.3 + ry * 0.6; path(g, () => g.ellipse(0, cy, rx, ry, 0, 0, Math.PI * 2)); g.fillStyle = LIP; g.fill(); g.fillStyle = '#e2606e'; g.beginPath(); g.ellipse(0, cy + ry * 0.45, rx * 0.6, ry * 0.4, 0, 0, Math.PI * 2); g.fill(); path(g, () => g.ellipse(0, cy, rx, ry, 0, 0, Math.PI * 2)); g.lineWidth = 0.02; g.strokeStyle = INK; g.stroke(); return }
  const cx = p.mShift * 0.09, y = 0.3, w = 0.135 * p.mW, c = p.mCurve, open = p.mOpen, yEnd = y - c * 0.035, ctrl = y + c * 0.095;
  if (open < 0.08) { strokeP(g, 0.022, INK, () => { g.moveTo(cx - w, yEnd); g.quadraticCurveTo(cx, ctrl, cx + w, yEnd); }); if (c > 0.55) { strokeP(g, 0.014, INK, () => { g.moveTo(cx - w, yEnd); g.lineTo(cx - w - 0.012, yEnd - 0.022); }); strokeP(g, 0.014, INK, () => { g.moveTo(cx + w, yEnd); g.lineTo(cx + w + 0.012, yEnd - 0.022); }); } return; }
  const drop = open * 0.3, bottom = y + drop + Math.max(0, c) * 0.02;
  const shape = () => { g.moveTo(cx - w, yEnd); g.quadraticCurveTo(cx, ctrl - 0.01, cx + w, yEnd); g.quadraticCurveTo(cx + w * 0.9, bottom, cx, bottom + 0.02); g.quadraticCurveTo(cx - w * 0.9, bottom, cx - w, yEnd); g.closePath(); };
  g.save(); path(g, shape); g.fillStyle = LIP; g.fill(); g.clip();
  if (p.tongue || open > 0.35) { g.fillStyle = '#e2606e'; g.beginPath(); g.ellipse(cx, bottom + 0.005, w * 0.62, drop * 0.55 + 0.01, 0, 0, Math.PI * 2); g.fill(); }
  if (p.teeth || (c > 0.5 && open > 0.25)) { g.fillStyle = '#fafafa'; g.fillRect(cx - w, yEnd - 0.03, 2 * w, 0.065 + open * 0.02); g.fillStyle = 'rgba(0,0,0,0.12)'; for (let k = -2; k <= 2; k++) g.fillRect(cx + k * w * 0.36, yEnd - 0.03, 0.006, 0.07); }
  g.restore(); path(g, shape); g.lineWidth = 0.02; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
}

/** Paint one face onto a head canvas (w x h). o: { skin, eyeColor, voidEyes, brow, freckles, lashes, stubble }. */
export function drawComicFace(g, w, h, p, o = {}) {
  o = { skin: '#f0c9a0', brow: '#241810', ...o };
  g.fillStyle = o.skin; g.fillRect(0, 0, w, h);
  g.save(); g.translate(w / 2, h / 2); g.scale(w / (2 * Math.PI * HEAD_R), h / HEAD_H);
  const E = 0.21, EY = -0.02;
  if (p.blush) for (const s of [-1, 1]) { const gr = g.createRadialGradient(s * 0.3, 0.13, 0, s * 0.3, 0.13, 0.11); gr.addColorStop(0, `rgba(240,100,110,${0.55 * Math.min(1, p.blush)})`); gr.addColorStop(1, 'rgba(240,100,110,0)'); g.fillStyle = gr; g.fillRect(s * 0.3 - 0.12, 0.13 - 0.12, 0.24, 0.24); }
  if (o.freckles) { let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; g.fillStyle = 'rgba(150,92,60,0.8)'; for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(s * (0.16 + rnd() * 0.15), 0.1 + rnd() * 0.07, 0.008, 0, Math.PI * 2); g.fill(); } }
  if (o.stubble) { let r = 11; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 1800; i++) { const x = (rnd() - 0.5) * 0.7, y = 0.1 + rnd() * 0.42; if (Math.abs(x) > 0.34 - (y - 0.1) * 0.25) continue; g.fillStyle = `rgba(30,22,18,${0.18 + rnd() * 0.25})`; g.fillRect(x, y, 0.006, 0.006); } }
  const left = { ...p }, right = p.wink ? { ...p, eyeOpen: 0.04 } : p;
  eye(g, -E, EY, -1, left, o); eye(g, E, EY, 1, right, o);
  brow(g, -E, EY - 0.215, -1, p, o.brow); brow(g, E, EY - 0.215, 1, p.skew ? { ...p, browY: p.browY + p.skew * 1.6, browAng: p.browAng - p.skew * 0.3 } : p, o.brow);
  if (p.tear) for (const s of [-1, 1]) for (const k of [0, 1]) { g.fillStyle = `rgba(140,200,255,${0.9 - k * 0.2})`; g.beginPath(); g.ellipse(s * (E + 0.03 + k * 0.03), EY + 0.17 + k * 0.1 * p.tear, 0.017, 0.028, 0, 0, Math.PI * 2); g.fill(); }
  if (p.sweat) for (const k of [0, 1, 2]) { g.fillStyle = 'rgba(120,170,235,0.85)'; g.beginPath(); g.ellipse(0.33 + k * 0.03, -0.26 + k * 0.07, 0.014, 0.027, 0, 0, Math.PI * 2); g.fill(); }
  mouth(g, p, o);
  g.restore();
}
