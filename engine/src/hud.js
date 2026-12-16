// 2D overlay: word captions and stat badges. Pure drawing from tl.hud items at time t (a canvas 2D context in; nothing else).
// Items: {kind:'caption', t0, t1, text, key?:wordIndex, color?, size?:font px / W (default 0.105), caps?:false keeps the text's case} | {kind:'badge', t0, t1, label, value, x, y (fractions)}
const pop = (t, t0, d = 0.14) => { const x = Math.min(1, Math.max(0, (t - t0) / d)); return x < 1 ? 0.6 + 0.4 * x + 0.22 * Math.sin(x * Math.PI) : 1; };
export const CAPTION_Y = 0.68;
export function drawHud(g, W, H, items, t, end = Infinity) {
  g.clearRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  for (const it of items) {   // screen effects first, so captions stay readable on top
    if (t < it.t0 || t > it.t1) continue; const u = (t - it.t0) / (it.t1 - it.t0 || 1);
    if (it.kind === 'flash') { g.save(); g.globalAlpha = (1 - u) ** 2 * (it.alpha ?? 0.85); g.fillStyle = it.color || '#fff'; g.fillRect(0, 0, W, H); g.restore(); }
    else if (it.kind === 'vignette') { const r = g.createRadialGradient(W / 2, H / 2, W * 0.3, W / 2, H / 2, Math.hypot(W, H) / 2); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, `rgba(${it.color || '0,0,0'},${(it.alpha ?? 0.65) * Math.sin(Math.PI * u)})`); g.fillStyle = r; g.fillRect(0, 0, W, H); }
    else if (it.kind === 'speedlines') {   // radial streaks that re-roll at 15 fps (hand-drawn look), seeded so every render is identical
      const n = 56, step = Math.floor(t * 15), cx = W / 2, cy = H * 0.45, R = Math.hypot(W, H) / 2; g.save(); g.fillStyle = `rgba(255,255,255,${0.55 * Math.sin(Math.PI * Math.min(1, u * 1.2))})`;
      for (let i = 0; i < n; i++) { const h = Math.abs(Math.sin((i + 1) * 12.9898 + step * 78.233) * 43758.5453) % 1, a = (i / n) * 2 * Math.PI + h * 0.08, r0 = R * (0.35 + 0.25 * h), w = 0.018 + 0.02 * h; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a - w) * R, cy + Math.sin(a - w) * R); g.lineTo(cx + Math.cos(a + w) * R, cy + Math.sin(a + w) * R); g.fill(); }
      g.restore(); }
    else if (it.kind === 'glitch') {   // time-jump: RGB-split bars and a REW/FF label; bars re-roll every frame (30 fps), seeded so every render is identical
      const step = Math.floor(t * 30 + 1e-6), hs = k => Math.abs(Math.sin((k + 1) * 12.9898 + step * 78.233 + (it.seed || 0) * 39.425) * 43758.5453) % 1, e = Math.sin(Math.PI * u), off = W * 0.025 * e; g.save();
      for (let i = 0; i < 9; i++) { const y = hs(i) * H, h = H * (0.012 + 0.06 * hs(i + 20)), dx = (hs(i + 40) - 0.5) * 2 * off;
        g.globalAlpha = 0.55 * e; g.fillStyle = '#ff1e3c'; g.fillRect(dx - off, y, W, h); g.fillStyle = '#00e5ff'; g.fillRect(dx + off, y + h * 0.3, W, h); g.globalAlpha = 0.35 * e; g.fillStyle = hs(i + 60) > 0.5 ? '#fff' : '#000'; g.fillRect(0, y + h * 0.45, W, h * 0.25); }
      const lab = it.label === 'REW' || it.label === 'FF' ? it.label : String(it.label).toUpperCase(), size = Math.round(W * 0.09), x = W * 0.08, y = H * 0.1, tri = (x0, dir) => { for (let k = 0; k < 2; k++) { const a = x0 + dir * k * size * 0.42; g.beginPath(); g.moveTo(a, y - size * 0.3); g.lineTo(a, y + size * 0.3); g.lineTo(a + dir * size * 0.42, y); g.closePath(); g.fill(); } };
      g.font = `${size}px Montserrat`; g.textAlign = 'left'; g.globalAlpha = Math.min(1, 3 * e);
      for (const [c, d] of [['#ff1e3c', -0.006], ['#00e5ff', 0.006], ['#fff', 0]]) { g.save(); g.translate(W * d * (1 + 3 * e), 0); g.fillStyle = c; if (lab === 'REW') { tri(x + size * 0.84, -1); g.fillText('REW', x + size * 1.0, y); } else if (lab === 'FF') { g.fillText('FF', x, y); tri(x + g.measureText('FF ').width, 1); } else g.fillText(lab, x, y); g.restore(); }
      g.restore(); }
  }
  for (const it of items) {
    if (t < it.t0 || t > it.t1) continue;
    if (it.kind === 'caption') {
      const words = (it.caps === false ? it.text : it.text.toUpperCase()).split(' '), size = Math.round(W * (it.size ?? 0.105)), s = pop(t, it.t0); g.save(); g.translate(W / 2, H * (it.y ?? CAPTION_Y)); g.scale(s, s);
      g.font = `${size}px Lilita`; const widths = words.map(w => g.measureText(w + ' ').width), total = widths.reduce((a, b) => a + b, 0); let x = -total / 2; const fit = Math.min(1, (W * 0.9) / total); g.scale(fit, fit); x = -total / 2;   // a long chunk shrinks to fit instead of running off the frame
      words.forEach((w, i) => { g.textAlign = 'left'; g.lineWidth = size * 0.24; g.strokeStyle = '#111'; g.strokeText(w, x, 0); g.fillStyle = i === it.key ? (it.color || '#ffd21f') : '#fff'; g.fillText(w, x, 0); x += widths[i]; });
      g.restore();
    } else if (it.kind === 'tag') {   // the series tag at the top of the first shots: "PART 3" (reference e7ebbb62)
      const fade = Math.min(1, (t - it.t0) / 0.2, (it.t1 - t) / 0.3), size = Math.round(W * 0.075); g.save(); g.globalAlpha = Math.max(0, fade); g.font = `${size}px Lilita`; g.textAlign = 'center'; g.lineWidth = size * 0.22; g.strokeStyle = '#111'; g.strokeText(it.text.toUpperCase(), W / 2, H * 0.1); g.fillStyle = '#fff'; g.fillText(it.text.toUpperCase(), W / 2, H * 0.1); g.restore();
    } else if (it.kind === 'endcard') {   // last seconds: dim the picture and ask for the next part
      const a = Math.min(1, (t - it.t0) / 0.4), size = Math.round(W * 0.12); g.save(); g.globalAlpha = 0.62 * a; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalAlpha = a; g.textAlign = 'center'; g.font = `${size}px Lilita`; g.lineWidth = size * 0.2; g.strokeStyle = '#111'; g.strokeText(it.text.toUpperCase(), W / 2, H * 0.44); g.fillStyle = it.color || '#ffd21f'; g.fillText(it.text.toUpperCase(), W / 2, H * 0.44);
      if (it.sub) { const s2 = Math.round(W * 0.06); g.font = `${s2}px Montserrat`; g.lineWidth = s2 * 0.2; g.strokeText(it.sub.toUpperCase(), W / 2, H * 0.53); g.fillStyle = '#fff'; g.fillText(it.sub.toUpperCase(), W / 2, H * 0.53); } g.restore();
    } else if (it.kind === 'badge') {
      const s = pop(t, it.t0, 0.2), fade = Math.min(1, (it.t1 - t) / 0.2), w = W * 0.44, h = W * 0.19, x = W * (it.x ?? 0.2), y = H * (it.y ?? 0.12); g.save(); g.globalAlpha = fade; g.translate(x, y); g.scale(s, s);
      g.fillStyle = '#16171c'; g.strokeStyle = '#ffcf33'; g.lineWidth = W * 0.008; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, W * 0.02); g.fill(); g.stroke();
      g.textAlign = 'center'; g.fillStyle = '#ffcf33'; g.font = `${Math.round(W * 0.04)}px Montserrat`; g.fillText(it.label.toUpperCase(), 0, -h * 0.26);
      let fs = Math.round(W * 0.085); g.font = `${fs}px Lilita`; const tw = g.measureText(it.value.toUpperCase()).width; if (tw > w * 0.9) { fs = Math.floor(fs * w * 0.9 / tw); g.font = `${fs}px Lilita`; } g.fillStyle = '#fff'; g.fillText(it.value.toUpperCase(), 0, h * 0.14); g.restore();
    }
  }
  for (const it of items) {   // fades last: they cover captions too; a fade that ends in the last 0.5 s holds black until the final frame
    if (it.kind !== 'fade') continue; const held = t > it.t1 && it.t1 >= end - 0.5; if (t < it.t0 || (t > it.t1 && !held)) continue;
    const u = held ? 1 : (t - it.t0) / (it.t1 - it.t0 || 1); g.save(); g.globalAlpha = Math.min(1, u * 1.15) ** 1.4; g.fillStyle = it.color || '#000'; g.fillRect(0, 0, W, H); g.restore();
  }
}
