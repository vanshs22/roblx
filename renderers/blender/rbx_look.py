"""Look development: per-shot mood (light ratios, aperture, grade) + numpy post-grade + reference-driven metrics. No bpy import: usable by renderers, encode and QA.

mood_for(shot, tod, emotion)  -> mood dict       (render_film applies lights/aperture, stage_encode applies grade)
grade(rgb_uint8, mood)         -> graded uint8    (saturation, S-curve contrast, split-tone, vignette, bloom)
metrics(rgb_uint8)             -> dict            (contrast, saturation, hue spread, focus falloff, dark/bright fractions)
look_gate(metrics, ref)        -> [problems]      (flat / washed / no-dark-values frames fail)
Mimics the Roblox post stack the references use: ColorCorrection + Bloom + SunRays-lite + DepthOfField + Atmosphere."""
import numpy as np

MOODS = {   # key = sun scale, fill/rim scale, rim colour, aperture multiplier (<1 = shallower focus), grade
 'neutral': dict(key=1.0, fill=1.0, rim=1.0, rim_col=(1, .93, .8), fmul=.8, contrast=1.12, sat=1.45, shadow=(.93, 1.0, 1.06), high=(1.04, 1.0, .94), vig=.20, exp=0.0, gamma=1.5, bloom=.10),
 'joy':     dict(key=1.1, fill=1.1, rim=1.2, rim_col=(1, .9, .7), fmul=.8, contrast=1.10, sat=1.5, shadow=(.97, 1.0, 1.03), high=(1.06, 1.0, .9), vig=.14, exp=.1, gamma=1.4, bloom=.16),
 'tense':   dict(key=.7, fill=.55, rim=1.9, rim_col=(.7, .85, 1), fmul=.55, contrast=1.30, sat=1.25, shadow=(.82, .98, 1.14), high=(1.08, .98, .86), vig=.40, exp=-.3, gamma=1.75, bloom=.12),
 'angry':   dict(key=.75, fill=.5, rim=2.0, rim_col=(1, .55, .4), fmul=.55, contrast=1.32, sat=1.4, shadow=(1.04, .9, .9), high=(1.1, .96, .82), vig=.42, exp=-.25, gamma=1.75, bloom=.14),
 'sad':     dict(key=.7, fill=.8, rim=1.2, rim_col=(.75, .85, 1), fmul=.6, contrast=1.08, sat=1.0, shadow=(.9, .98, 1.1), high=(.96, 1.0, 1.04), vig=.32, exp=-.2, gamma=1.65, bloom=.08),
 'action':  dict(key=1.1, fill=.8, rim=1.6, rim_col=(1, .85, .6), fmul=.9, contrast=1.24, sat=1.45, shadow=(.88, .99, 1.1), high=(1.08, 1.0, .88), vig=.26, exp=0.0, gamma=1.55, bloom=.16),
 'dusk':    dict(key=.9, fill=.7, rim=2.2, rim_col=(1, .6, .35), fmul=.7, contrast=1.22, sat=1.5, shadow=(.82, .94, 1.16), high=(1.12, .98, .8), vig=.34, exp=-.1, gamma=1.6, bloom=.2),
 'night':   dict(key=1.0, fill=.9, rim=2.4, rim_col=(.55, .7, 1), fmul=.6, contrast=1.2, sat=1.2, shadow=(.8, .95, 1.2), high=(1.0, .98, 1.02), vig=.45, exp=.2, gamma=1.45, bloom=.22),
}
EMO = {'happy': 'joy', 'excited': 'joy', 'proud': 'joy', 'determined': 'action', 'scared': 'tense', 'afraid': 'tense', 'nervous': 'tense', 'worried': 'tense', 'angry': 'angry', 'furious': 'angry', 'sad': 'sad', 'surprised': 'tense'}
CLOSE = ('close', 'reaction', 'mcu', 'cu', 'ots', 'insert')   # tighter shots: stronger vignette, shallower focus

def mood_for(shot=None, tod='sunny', emotion=None):
    name = EMO.get((emotion or '').lower(), 'neutral')
    if tod in ('sunset', 'dusk', 'evening', 'golden_hour') and name == 'neutral': name = 'dusk'
    if tod == 'night': name = 'night'
    if shot and shot.get('type') in ('chase', 'fight', 'follow', 'run') and name == 'neutral': name = 'action'
    m = dict(MOODS[name]); m['name'] = name; t = (shot or {}).get('type', '')
    if t in CLOSE: m['vig'] = min(.5, m['vig'] + .08); m['fmul'] *= .75
    return m

def fstop(dist, lens, mood=None):
    """Aperture. The old table (f/5.6-f/11) is nearly deep focus at 540x960; references show clear bokeh behind faces."""
    base = 2.0 if (dist < 3 and lens >= 50) else 2.8 if dist < 4.5 else 4.0 if dist < 9 else 8.0
    return max(1.4, base * (mood['fmul'] if mood else 1.0))

def _smooth(x): return x * x * (3 - 2 * x)
_W = np.array([.2126, .7152, .0722], np.float32)

def _blur(a, k):
    """cheap separable box blur via cumulative sums (no scipy)"""
    for ax in (0, 1):
        c = np.cumsum(np.pad(a, [(k + 1, k) if i == ax else (0, 0) for i in range(a.ndim)], mode='edge'), axis=ax)
        a = (np.take(c, range(2 * k + 1, c.shape[ax]), axis=ax) - np.take(c, range(0, c.shape[ax] - 2 * k - 1), axis=ax)) / (2 * k + 1)
    return a

def grade(rgb, mood):
    a = rgb.astype(np.float32) / 255.; h, w = a.shape[:2]
    a = np.clip(a, 0, 1) ** mood['gamma'] * 2 ** (mood['exp'] * .5)   # gamma > 1 deepens midtones/shadows: references average ~0.33 luminance, flat daylight ~0.6
    lum = (a * _W).sum(2, keepdims=True); a = lum + (a - lum) * mood['sat']
    s = _smooth(np.clip(a, 0, 1)); a = a + (s - a) * min(1., (mood['contrast'] - 1) * 3.2)
    lum = (a * _W).sum(2, keepdims=True); sh = np.array(mood['shadow'], np.float32); hi = np.array(mood['high'], np.float32)
    a = a * (1 + (sh - 1) * (1 - lum) ** 2 * .6) * (1 + (hi - 1) * lum ** 2 * .6)
    if mood.get('bloom'):   # bright areas glow (Roblox BloomEffect)
        hl = np.clip(a - .72, 0, 1); a = a + _blur(hl, max(2, w // 60)) * mood['bloom'] * 3.0
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); d = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h * .45) / (h / 2)) ** 2)
    a = a * (1 - mood['vig'] * np.clip(d - .45, 0, 1) ** 1.6)[..., None]
    return (np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)

def metrics(rgb):
    a = rgb.astype(np.float32) / 255.; L = (a * _W).sum(2); mx = a.max(2); mn = a.min(2); sat = np.where(mx > .02, (mx - mn) / np.maximum(mx, 1e-3), 0)
    hue = np.arctan2(np.sqrt(3) * (a[..., 1] - a[..., 2]), 2 * a[..., 0] - a[..., 1] - a[..., 2]); hb = np.histogram(hue[sat > .15], bins=12, range=(-np.pi, np.pi))[0].astype(np.float32)
    p = hb / max(1, hb.sum()); ent = float(-(p[p > 0] * np.log2(p[p > 0])).sum() / np.log2(12))
    lap = np.abs(4 * L[1:-1, 1:-1] - L[:-2, 1:-1] - L[2:, 1:-1] - L[1:-1, :-2] - L[1:-1, 2:]); H = lap.shape[0]
    centre = float(lap[H // 4:3 * H // 4].mean()); edge = float(np.concatenate([lap[:H // 5], lap[-H // 5:]]).mean())
    return dict(contrast=float(np.percentile(L, 95) - np.percentile(L, 5)), sat=float(sat.mean()), hue_entropy=ent, dark=float((L < .12).mean()), bright=float((L > .85).mean()), std=float(L.std()), sharp_ratio=float(centre / max(edge, 1e-4)), mean=float(L.mean()))

def summarize(ms): return {k: float(np.mean([m[k] for m in ms])) for k in ms[0]}

def look_gate(m, ref):
    bad = []
    if m['contrast'] < ref['contrast'] * .8: bad.append('flat: contrast %.2f < %.2f' % (m['contrast'], ref['contrast'] * .8))
    if m['std'] < ref['std'] * .75: bad.append('flat: luminance std %.3f < %.3f' % (m['std'], ref['std'] * .75))
    if m['dark'] < ref['dark'] * .35: bad.append('no dark values (%.3f vs ref %.3f): no depth/mood' % (m['dark'], ref['dark']))
    if m['bright'] > .55: bad.append('washed out: %.0f%% near-white' % (m['bright'] * 100))
    return bad
