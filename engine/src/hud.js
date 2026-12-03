// 2D overlay: word captions and stat badges. Pure drawing from tl.hud items at time t (a canvas 2D context in; nothing else).
// Items: {kind:'caption', t0, t1, text, key?:wordIndex, color?} | {kind:'badge', t0, t1, label, value, x, y (fractions)}
const pop = (t, t0, d = 0.14) => { const x = Math.min(1, Math.max(0, (t - t0) / d)); return x < 1 ? 0.6 + 0.4 * x + 0.22 * Math.sin(x * Math.PI) : 1; };
export const CAPTION_Y = 0.70;
export function drawHud(g, W, H, items, t) {
  g.clearRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  for (const it of items) {
    if (t < it.t0 || t > it.t1) continue;
    if (it.kind === 'caption') {
      const words = it.text.toUpperCase().split(' '), size = Math.round(W * 0.085), s = pop(t, it.t0); g.save(); g.translate(W / 2, H * (it.y ?? CAPTION_Y)); g.scale(s, s);
      g.font = `${size}px Montserrat`; const widths = words.map(w => g.measureText(w + ' ').width), total = widths.reduce((a, b) => a + b, 0); let x = -total / 2;
      words.forEach((w, i) => { g.textAlign = 'left'; g.lineWidth = size * 0.2; g.strokeStyle = '#111'; g.strokeText(w, x, 0); g.fillStyle = i === it.key ? (it.color || '#ffd21f') : '#fff'; g.fillText(w, x, 0); x += widths[i]; });
      g.restore();
    } else if (it.kind === 'badge') {
      const s = pop(t, it.t0, 0.2), fade = Math.min(1, (it.t1 - t) / 0.2), w = W * 0.34, h = W * 0.14, x = W * (it.x ?? 0.2), y = H * (it.y ?? 0.12); g.save(); g.globalAlpha = fade; g.translate(x, y); g.scale(s, s);
      g.fillStyle = '#16171c'; g.strokeStyle = '#ffcf33'; g.lineWidth = W * 0.008; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, W * 0.02); g.fill(); g.stroke();
      g.textAlign = 'center'; g.fillStyle = '#ffcf33'; g.font = `${Math.round(W * 0.028)}px Montserrat`; g.fillText(it.label.toUpperCase(), 0, -h * 0.26);
      let fs = Math.round(W * 0.06); g.font = `${fs}px Lilita`; const tw = g.measureText(it.value.toUpperCase()).width; if (tw > w * 0.9) { fs = Math.floor(fs * w * 0.9 / tw); g.font = `${fs}px Lilita`; } g.fillStyle = '#fff'; g.fillText(it.value.toUpperCase(), 0, h * 0.14); g.restore();
    }
  }
}
