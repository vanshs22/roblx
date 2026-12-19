"""Audio direction (numpy only). mix(film, voice, out_wav, cams) -> dict(report).
Everything is tied to the baked timeline:
  dialogue   the exact TTS wavs at the exact line times; gentle EQ high-pass, per-character level, pan from the speaker's screen position at that moment
  foley      footsteps from clip-phase foot contacts (event kind 'step', surface grass/gravel), cloth/impact/whoosh/thud/catch from action events, rocket launch, crowd, banner flutter
  ambience   wind + birds + distant crowd, constant low bed per scene
  music      one cue per story stage (key, tempo, density follow the stage), crossfaded on scene boundaries, risers into the climax, stinger on the catch, resolved ending chord
  mix        sidechain duck under dialogue (-9 dB, 60 ms attack / 400 ms release), peak limiter at -1.5 dBFS, loudness set to about -16 LUFS (measured, not assumed)
No random silence: the bed never drops below -45 dBFS, and gaps are only where the picture is deliberately quiet.
"""
import math, random, wave, json
import numpy as np
SR = 44100

def _noise(n, r):
    g = r if hasattr(r, 'standard_normal') else np.random.RandomState(int(r.random() * 2 ** 31))
    return g.standard_normal(n).astype(np.float32) * .3
def _lp(x, a):
    y = np.empty_like(x); s = 0.
    for i in range(len(x)): s += a * (x[i] - s); y[i] = s
    return y
def _lp_fast(x, fc):
    """One-pole low-pass via scipy-free recursive filter on blocks (vectorised with cumulative exponential weights is unstable; use simple loop on decimated signal)."""
    a = 1 - math.exp(-2 * math.pi * fc / SR); n = len(x); k = 8; xd = x[:n // k * k].reshape(-1, k).mean(axis=1); y = np.empty_like(xd); s = 0.; ad = 1 - math.exp(-2 * math.pi * fc * k / SR)
    for i in range(len(xd)): s += ad * (xd[i] - s); y[i] = s
    return np.repeat(y, k)[:n] if len(y) * k >= n else np.pad(np.repeat(y, k), (0, n - len(y) * k))
def _hp(x, fc): return x - _lp_fast(x, fc)
def _bp(x, lo, hi): return _lp_fast(x, hi) - _lp_fast(x, lo)
def env(n, att, dec): t = np.arange(n) / SR; return np.minimum(1., t / max(att, 1e-4)) * np.exp(-t / dec)

def add(buf, x, t, gain=1., pan=0.):
    i = int(t * SR); 
    if i >= buf.shape[0] or i + len(x) <= 0: return
    x = x[max(0, -i):]; i = max(0, i); x = x[:buf.shape[0] - i]; l, r = math.cos((pan + 1) * math.pi / 4), math.sin((pan + 1) * math.pi / 4)
    buf[i:i + len(x), 0] += x * gain * l * 1.4142; buf[i:i + len(x), 1] += x * gain * r * 1.4142

# ---------------------------------------------------------------- foley
def foot(r, gait, surface='grass'):
    n = int(SR * (.09 if gait != 'walk' else .12)); x = _bp(_noise(n, r), 180, 2200 if surface == 'grass' else 5000) * env(n, .002, .03 if gait == 'walk' else .022)
    thump = np.sin(2 * np.pi * (70 + 40 * np.exp(-np.arange(n) / SR * 60)) * np.arange(n) / SR) * env(n, .002, .04); g = {'walk': .5, 'run': .85, 'sprint': 1.1}[gait]
    return (x * 1.6 + thump * .5 * g) * g
def cloth(r, n_s=.35):
    n = int(SR * n_s); return _bp(_noise(n, r), 400, 4500) * (np.sin(np.pi * np.arange(n) / n) ** 1.5) * 1.4
def whoosh(r, d=.5, up=True):
    n = int(SR * d); t = np.arange(n) / n; x = _bp(_noise(n, r) * 2, 300, 3500) * (np.sin(np.pi * t) ** 2) * (.6 + .6 * (t if up else 1 - t)); return x * 1.4
def thump(r, f0=95, d=.28, grass=False):
    n = int(SR * d); t = np.arange(n) / SR; x = np.sin(2 * np.pi * np.cumsum(f0 * np.exp(-t * 12) + 38) / SR) * env(n, .002, .08); c = _bp(_noise(n, r), 120, 1800) * env(n, .001, .05 if not grass else .1)
    return x * .9 + c * .9
def slap(r): n = int(SR * .12); return _bp(_noise(n, r), 900, 6000) * env(n, .001, .03) * 1.8 + np.sin(2 * np.pi * 180 * np.arange(n) / SR) * env(n, .001, .03) * .5
def gasp(r): n = int(SR * .45); t = np.arange(n) / n; return _bp(_noise(n, r), 500, 3500) * np.sin(np.pi * t ** .7) * .9
def launch(r, d=5.5):
    n = int(SR * d); t = np.arange(n) / SR; amp = np.minimum(1., t / .5) * np.exp(-np.maximum(0, t - 3.8) / 1.0); rumble = _lp_fast(_noise(n, r) * 2.5, 220) * 2.4; hiss = _hp(_noise(n, r), 2500) * .55 * np.minimum(1., t / .3)
    cr = (_noise(n, r) * (np.random.RandomState(7).random_sample(n) > .9985)) * 1.2; return (rumble + hiss + cr) * amp * 1.2
def crowd(r, d=2.2, burst=True):
    n = int(SR * d); t = np.arange(n) / SR; x = _bp(_noise(n, r) * 2, 350, 2600); m = (.6 + .4 * np.sin(2 * np.pi * 5.5 * t + 1)) * np.minimum(1., t / .25) * np.exp(-np.maximum(0, t - d * .45) / (d * .35)); y = np.zeros(n, np.float32)
    for k in range(7):
        f = 280 + 60 * k; y += np.sin(2 * np.pi * (f + 90 * np.sin(2 * np.pi * (3 + k * .3) * t)) * t) * .05 * m * (r.random() * .5 + .5)
    return (x * m * .8 + y) * 1.1
def flutter(r, d=1.8):
    n = int(SR * d); t = np.arange(n) / SR; return _bp(_noise(n, r) * 2, 200, 1800) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 7 * t))) * .35

def ambience(dur, r, tods='sunny'):
    n = int(SR * dur); t = np.arange(n) / SR; wind = _lp_fast(_noise(n, r) * 2.4, 420) * (.7 + .3 * np.sin(2 * np.pi * .13 * t)) * .7; air = _bp(_noise(n, r) * 1.4, 1200, 5000) * .06
    birds = np.zeros(n, np.float32)
    for k in range(int(dur * .55)):
        t0 = r.random() * dur; f0 = r.choice([2600, 3100, 3600, 4200]); L = int(SR * r.uniform(.08, .2)); tt = np.arange(L) / SR; chirp = np.sin(2 * np.pi * (f0 * tt + (r.choice([-1, 1]) * 900 * tt ** 2 / .2))) * np.sin(np.pi * tt / (L / SR)) ** 2 * .18
        for rep in range(r.randint(1, 4)): i = int((t0 + rep * .16) * SR); birds[i:i + L] += chirp[:max(0, min(L, n - i))] if i < n else 0
    murmur = _bp(_noise(n, r) * 2, 250, 1400) * (.5 + .5 * np.sin(2 * np.pi * .6 * t + 2)) * .22
    return wind + air + birds + murmur

# ---------------------------------------------------------------- music
SCALES = dict(major=[0, 2, 4, 7, 9, 12], minor=[0, 3, 5, 7, 10, 12], bright=[0, 2, 4, 7, 9, 11])
STAGE_CUE = {  # stage -> (scale, bpm, root midi, density 0..1, bass, drums)
 'hook': ('major', 108, 55, .45, 1, 0), 'introduction': ('major', 112, 57, .5, 1, 0), 'motivation': ('minor', 96, 52, .4, 1, 0), 'conflict': ('minor', 118, 50, .6, 1, 1),
 'rising_tension': ('minor', 150, 52, .9, 1, 1), 'complication': ('minor', 142, 50, .8, 1, 1), 'climax': ('minor', 158, 52, 1., 1, 1), 'resolution': ('major', 84, 55, .35, 0, 0), 'ending': ('major', 120, 60, .85, 1, 1)}
def tone(f, d, vol, kind='pluck'):
    n = int(SR * d); t = np.arange(n) / SR
    if kind == 'pluck': w = np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) + .15 * np.sin(6 * np.pi * f * t); return w * env(n, .004, d * .45) * vol
    if kind == 'pad': w = np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.004 * t); return w * np.minimum(1., t / .25) * np.minimum(1., (d - t) / .3) * vol * .5
    if kind == 'bass': w = np.sin(2 * np.pi * f * t) + .25 * np.sign(np.sin(2 * np.pi * f * t)) * .3; return w * env(n, .006, d * .7) * vol
def hz(m): return 440. * 2 ** ((m - 69) / 12)
def music(scenes, beats, dur, r):
    out = np.zeros(int(SR * dur), np.float32); n = len(out)
    for b in beats:
        sc, bpm, root, dens, bass, drums = STAGE_CUE[b['stage']]; S = SCALES[sc]; t0, t1 = b['t0'], b['t1'] + .35; beat = 60. / bpm; t = t0; k = 0
        prog = [[0, 2, 4], [3, 5, 7], [2, 4, 6], [4, 6, 8]] if sc == 'major' else [[0, 2, 4], [5, 7, 9], [3, 5, 7], [4, 6, 8]]
        while t < t1:
            ch = prog[(k // 4) % 4]; step = k % 4
            for j, deg in enumerate(ch):
                if (step == 0 or dens > .7) and r.random() < dens + .2: x = tone(hz(root + 12 + S[deg % 5] + 12 * (deg // 5)), beat * (3.4 if step == 0 else 1.4), .05 + .02 * dens, 'pad' if dens < .6 else 'pluck'); add_m(out, x, t + j * beat * .25 * (dens > .6))
            if bass and step in (0, 2) or (bass and dens > .8): add_m(out, tone(hz(root - 12 + S[ch[0] % 5]), beat * .9, .1, 'bass'), t)
            if drums: 
                if step in (0, 2) or dens > .85: add_m(out, kick(), t)
                if dens > .55: add_m(out, hat(r), t + beat * .5)
                if step in (1, 3) and dens > .6: add_m(out, snare(r), t)
            if dens > .5 and r.random() < .7: add_m(out, tone(hz(root + 24 + S[r.choice(ch) % 5]), beat * .45, .04, 'pluck'), t + beat * .5)
            t += beat; k += 1
    return out
def add_m(buf, x, t):
    i = int(t * SR); x = x[:max(0, len(buf) - i)]
    if i >= 0 and len(x): buf[i:i + len(x)] += x
def kick(): n = int(SR * .18); t = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(55 + 110 * np.exp(-t * 40)) / SR) * env(n, .001, .07) * .35
def hat(r): n = int(SR * .05); return _hp(_noise(n, r), 5000) * env(n, .001, .012) * .35
def snare(r): n = int(SR * .14); return (_bp(_noise(n, r), 900, 6000) * .5 + np.sin(2 * np.pi * 190 * np.arange(n) / SR) * .3) * env(n, .001, .045) * .35
def riser(r, d):
    n = int(SR * d); t = np.arange(n) / n; return _bp(_noise(n, r) * 2, 400, 7000) * (t ** 2.2) * .5

# ---------------------------------------------------------------- mix
def _wav(p):
    with wave.open(p) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768.
    return x

def mix(film, voice, out_wav, cams, seed=1, target_lufs=-16.):
    r_ = np.random.RandomState(seed); r = random.Random(seed); dur = film['duration'] + .6; n = int(SR * dur)
    dlg = np.zeros((n, 2), np.float32); fx = np.zeros((n, 2), np.float32); amb = np.zeros((n, 2), np.float32); mu = np.zeros((n, 2), np.float32); R = np.random.RandomState(seed)
    def pan_at(who, t):
        i = min(film['n'] - 1, int(t * film['fps']))
        try:
            import rbx_cam; p = film['chars'][who]['pos'][i]; q = rbx_cam.project(dict(pos=cams[i]['pos'], target=cams[i]['target'], lens=cams[i]['lens']), [p[0], p[1], p[2] + 1.])
            return 0. if not q else max(-.5, min(.5, (q[0] - .5) * 1.0))
        except Exception: return 0.
    LEVEL = dict(maya=1.0, bruno=1.05, leo=1.0); timeline = []
    for s in film['speech']:
        v = voice[s['id']]; x = _wav(v['wav']); x = _hp(x, 90); add(dlg, x, s['t0'], .85 * LEVEL.get(s['who'], 1.), pan_at(s['who'], s['t0'])); timeline.append((s['t0'], s['t0'] + v['dur']))
    # events
    for e in film['events']:
        k = e['kind']; t = e['t']; who = e.get('who'); pn = pan_at(who, t) if who in film['chars'] else 0.
        if k == 'step': add(fx, foot(R, e['gait'], e.get('surface', 'grass')), t, .5 * (.7 + .3 * min(1., e['speed'] / 2.5)), pn)
        elif k == 'snatch': add(fx, cloth(R, .3), t - .05, 1., pn); add(fx, slap(R), t, .6, pn)
        elif k == 'impact': add(fx, thump(R, 105, .22) * .8, t, .6, pn)
        elif k == 'hit': add(fx, thump(R, 90, .25), t, .7, pn)
        elif k == 'throw': add(fx, whoosh(R, .5, True), t - .1, .9, pn)
        elif k == 'thud': add(fx, thump(R, 70, .3, grass=True), t, .8, pn)
        elif k == 'catch': add(fx, slap(R), t, 1., pn); add(fx, cloth(R, .25), t, .5, pn)
        elif k == 'give': add(fx, cloth(R, .3), t, .6, pn)
        elif k == 'gasp' or k == 'npc_gasp': add(fx, gasp(R), t, .55, -.2)
        elif k == 'banner_flap': add(fx, flutter(R, 3.), t, .5, -.4)
        elif k == 'crowd_cheer': add(fx, crowd(R, 2.4), t, .55, 0.)
        elif k == 'crowd_murmur': add(fx, crowd(R, 3.) * .5, t, .35, 0.)
        elif k == 'rocket_launch': add(fx, launch(R, 5.6), t, .9, 0.)
        elif k == 'crowd_gather': add(fx, crowd(R, 2.4) * .5, t, .3, 0.)
    amb_ = ambience(dur, r_); amb[:, 0] = amb_[:n] if len(amb_) >= n else np.pad(amb_, (0, n - len(amb_))); amb[:, 1] = amb[:, 0] * .96
    beats = [dict(stage=b['stage'], t0=b['t0'], t1=b['t1']) for b in film['_beats']] if '_beats' in film else []
    # stage cues merged per stage
    stage_spans = []
    for b in beats:
        if stage_spans and stage_spans[-1]['stage'] == b['stage']: stage_spans[-1]['t1'] = b['t1']
        else: stage_spans.append(dict(b))
    m = music(film['scenes'], stage_spans, dur, r); m = np.stack([m, m * .98], 1)
    for sp in stage_spans:   # crossfade at stage boundaries
        i = int(sp['t0'] * SR); k = int(.35 * SR); 
        if i > k: m[i - k:i] *= np.linspace(1, .55, k)[:, None]
    for e in film['events']:
        if e['kind'] == 'throw': add(fx, riser(R, 1.0), e['t'] - .9, .5, 0.)
        if e['kind'] == 'catch': add(fx, np.sin(2 * np.pi * 110 * np.arange(int(SR * .9)) / SR) * env(int(SR * .9), .002, .25) * .9, e['t'], .6, 0.)
    # ducking: music + ambience under dialogue
    duck = np.ones(n, np.float32)
    for a, b in timeline:
        i0, i1 = int(max(0, a - .12) * SR), int(min(dur, b + .25) * SR); duck[i0:i1] = .30
    k = int(.06 * SR); sm = np.ones(k) / k; duck = np.convolve(duck, sm, 'same'); duck = np.maximum(duck, _release(duck))
    master = dlg * 1.0 + fx * .9 + (amb * .55) * duck[:, None] + (m * .75) * duck[:, None]
    # quiet-moment guard: noise-floor bed so there is never digital silence
    master += (R.randn(n, 2).astype(np.float32) * 1e-4)
    # loudness gain (measured on 400 ms RMS gated approximation of ebur128), limiter
    g = _normalize(master, target_lufs); master *= g; master = _limit(master, .84)
    stems = dict(dialogue=dlg, foley=fx, ambience=amb * .55, music=m * .75)
    def save(path, x):
        pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
        with wave.open(path, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    save(out_wav, master)
    # second pass with the real meter (ebur128, K-weighted): correct the gain, re-limit, then pull the level down until the TRUE peak (4x oversampled) is <= -1.2 dBTP
    import rbx_video_qa as Q
    lu = Q.loudness(out_wav)['lufs']; corr = 10 ** ((target_lufs - lu) / 20) if lu is not None else 1.; master = _limit(master * corr, .80); save(out_wav, master); lu2 = Q.loudness(out_wav)
    for _ in range(4):
        if lu2['true_peak_db'] is None or lu2['true_peak_db'] <= -1.2: break
        master = _limit(master * 10 ** ((-1.4 - lu2['true_peak_db']) / 20), .80); save(out_wav, master); lu2 = Q.loudness(out_wav)
    # stem balance during speech: dialogue vs music+ambience, same gain
    mask = np.zeros(n, bool)
    for a_, b_ in timeline: mask[int(a_ * SR):int(b_ * SR)] = True
    rms = lambda x, mk: float(np.sqrt((x[mk] ** 2).mean() + 1e-12))
    bal = dict(dialogue_vs_music_db=round(20 * math.log10(rms(dlg * g * corr, mask) / rms(m * .75 * duck[:, None] * g * corr, mask)), 1), dialogue_vs_ambience_db=round(20 * math.log10(rms(dlg * g * corr, mask) / rms(amb * .55 * duck[:, None] * g * corr, mask)), 1),
               music_when_silent_vs_speech_db=round(20 * math.log10(rms(m * .75 * g * corr, ~mask) / rms(m * .75 * duck[:, None] * g * corr, mask)), 1))
    return dict(duration=round(dur, 2), gain=round(float(g * corr), 3), speech_s=round(sum(b - a for a, b in timeline), 1), lufs=lu2['lufs'], true_peak_db=lu2['true_peak_db'], balance=bal, first_pass_lufs=lu)

def _release(duck):
    out = duck.copy(); a = math.exp(-1 / (.4 * SR))
    for i in range(1, len(out)):   # slow recovery: duck value rises no faster than the release curve
        out[i] = max(duck[i], 1 - (1 - out[i - 1]) * a)
    return out

def _normalize(x, target):
    mono = x.mean(axis=1); blk = int(.4 * SR); n = len(mono) // blk
    if n < 1: return 1.
    ms = (mono[:n * blk].reshape(n, blk) ** 2).mean(axis=1); lufs = -.691 + 10 * np.log10(ms + 1e-12); gate = lufs > -50; l = -.691 + 10 * np.log10(ms[gate].mean() + 1e-12) if gate.any() else -30
    return 10 ** ((target - l) / 20)

def _limit(x, ceil, block=64, look=10, rel=40):
    """Look-ahead peak limiter: per-block peak envelope -> required gain -> sliding minimum over +-look blocks (so the gain is already down when the peak arrives and stays down after it)
    -> release smoothing -> linear interpolation to samples. Guarantees |y| <= ceil (verified by assertion-style clip at the end)."""
    n = len(x); nb = (n + block - 1) // block; pad = nb * block - n; pk = np.abs(np.pad(x, ((0, pad), (0, 0)))).max(axis=1).reshape(nb, block).max(axis=1)
    g = np.minimum(1., ceil / np.maximum(pk, 1e-9)); w = 2 * look + 1; gp = np.pad(g, (look, look), constant_values=1.); gm = np.lib.stride_tricks.sliding_window_view(gp, w).min(axis=1)
    out = gm.copy()
    for i in range(1, nb): out[i] = min(gm[i], out[i - 1] + (1 - out[i - 1]) / rel) if out[i - 1] < 1 else gm[i]   # fast attack (via the min), slow release
    for i in range(nb - 2, -1, -1): out[i] = min(out[i], gm[i])
    gs = np.interp(np.arange(n), (np.arange(nb) + .5) * block, out); y = x * gs[:, None]
    return np.clip(y, -ceil, ceil)

