// Tone of a rendered frame in CIE L* (D65), the units of profiles.json look_targets: mean and 95th percentile over a 90x160 downscale.
import { spawnSync } from 'node:child_process';
const FF = process.env.FFMPEG || 'ffmpeg', lin = c => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4), f = y => (y > 216 / 24389 ? Math.cbrt(y) : (24389 / 27 * y + 16) / 116);
// the frame as top-down rgb24 at w x h (review.mjs reads it at the object-ID pass size so pixels line up with the mask)
export function raw(png, w, h) {
  const r = spawnSync(FF, ['-v', 'error', '-i', 'pipe:0', '-vf', `scale=${w}:${h}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { input: png, maxBuffer: 1 << 26 }), d = r.stdout;
  if (r.status || !d?.length) throw new Error('tone: ffmpeg could not read the frame: ' + r.stderr);
  return d;
}
// sRGB 0..255 -> CIE L*a*b* (D65)
export function lab(r, g, b) {
  const R = lin(r), G = lin(g), B = lin(b), x = f((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047), y = f(0.2126 * R + 0.7152 * G + 0.0722 * B), z = f((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
export function tone(png) {
  const d = raw(png, 90, 160);
  const L = []; for (let i = 0; i + 2 < d.length; i += 3) L.push(116 * f(0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2])) - 16);
  L.sort((a, b) => a - b); return { mean: L.reduce((a, b) => a + b, 0) / L.length, p95: L[Math.floor(L.length * 0.95)] };
}
