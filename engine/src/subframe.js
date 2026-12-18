// Pure maths for optional sub-frame accumulation (player.html ?q=N): motion blur, thin-lens depth of field, AA jitter, soft sun.
// No THREE, no Math.random, no clock: every sample is a function of (frame, k, N) only, so a frame stays a pure function of its number.
// Recommended q under software GL: 4 preview, 8 stills, 24-48 final. lens is the aperture radius in metres (world units are metres).
export const SHUTTER = 0.5;   // fraction of a frame the shutter is open (180 degrees)
export const LENS = 0.006;    // metres: ~2.5-4 px background blur at F=5 m, H=1280, fov 35
export const SUN_JITTER = 0.01;   // sun offset as a fraction of its distance (softens shadow edges)

// Radical inverse of i in base b (i >= 1 gives a low-discrepancy sequence in (0,1)).
export function halton(i, b) { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }

// Time of sub-frame k of N for a frame at time t, shutter s (fraction of 1/fps) centred on t, clamped into [lo, hi] so the shutter never
// crosses a cut. u in [0, 1) places the sample inside stratum k (0.5 = its centre); jittering u per frame trades fixed ghosts for fine noise.
export function subTime(t, k, n, fps, lo = -Infinity, hi = Infinity, s = SHUTTER, u = 0.5) { const ts = t + ((k + u) / n - 0.5) * s / fps; return Math.min(hi, Math.max(lo, ts)); }

// Shutter (fraction of 1/fps) for N sub-frames when the fastest tracked point moves px pixels across the full 180-degree shutter:
// narrow it so sub-frame copies land about 6 px apart (read as blur, not ghosts), but never below 0.2 (72 degrees) or above 0.5.
export function shutterFor(px, n) { return Math.min(SHUTTER, Math.max(0.2, 3 * n / px)); }

// Uniform point on a disc of radius r from the Halton pair (bx, by) at index k+1.
export function disc(k, r, bx = 2, by = 3) { const u = halton(k + 1, bx), v = halton(k + 1, by), d = r * Math.sqrt(u), a = 2 * Math.PI * v; return [d * Math.cos(a), d * Math.sin(a)]; }

// Sub-pixel jitter in [-0.5, 0.5) px, bases independent of the lens disc.
export function jitter(k) { return [halton(k + 1, 5) - 0.5, halton(k + 1, 7) - 0.5]; }

// Equal accumulation weights; they sum to 1.
export function weights(n) { return Array.from({ length: n }, () => 1 / n); }

// Shear a column-major perspective matrix (array e) so the plane at distance F stays still while the eye sits at (lx, ly) on the lens,
// then shift by (jx, jy) pixels on a W x H image. Mutates and returns e.
export function shear(e, lx, ly, F, jx, jy, W, H) { e[8] += -e[0] * lx / F + 2 * jx / W; e[9] += -e[5] * ly / F + 2 * jy / H; return e; }
