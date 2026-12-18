"""Audio for a scene JSON (pure python + numpy): TTS voices (piper, offline) per character, synthesized SFX, ambience and mood music, ducked under voice.
mix(scene, out_wav, voices_dir) -> writes 44.1 kHz stereo wav the length of the film. Dialogue timing comes from scene['audio']['voice'] (t = start seconds)."""
import os, wave, math, random, hashlib
import numpy as np
SR = 44100
VOICES = ['en_US-ryan-medium', 'en_US-amy-medium', 'en_US-lessac-medium', 'en_GB-alan-medium']

def _noise(n, rnd): return np.frombuffer(rnd.randbytes(n * 2), dtype=np.int16).astype(np.float32) / 32768.
def _lp(x, a): 
    y = np.empty_like(x); s = 0.
    for i in range(len(x)): s += a * (x[i] - s); y[i] = s
    return y
def _env(n, att=.005, dec=.2):
    t = np.arange(n) / SR; return np.minimum(1, t / max(att, 1e-4)) * np.exp(-t / dec)

def sfx(kind, dur, rnd):
    n = int(SR * max(dur, .05)); w = _noise(n, rnd)
    if kind in ('punch', 'hit'):
        n = int(SR * .35); t = np.arange(n) / SR; f = 110 * np.exp(-t * 14) + 45; thump = np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(n, .002, .09); crack = _lp(_noise(n, rnd), .5) * _env(n, .001, .03)
        return (thump * .9 + crack * .5) * (1 if kind == 'punch' else .7)
    if kind == 'whoosh':
        n = int(SR * .7); t = np.arange(n) / SR; x = _noise(n, rnd); a = .05 + .5 * np.sin(np.pi * t / .7) ** 2; y = np.empty(n, np.float32); s = 0.
        for i in range(n): s += a[i] * (x[i] - s); y[i] = s
        return y * np.sin(np.pi * t / .7) * 1.6
    if kind.startswith('footsteps'):
        run = 'run' in kind; step = .27 if run else .55; out = np.zeros(n, np.float32); k = 0.
        while k < dur:
            i = int(k * SR); m = int(SR * .09); thud = _lp(_noise(m, rnd), .25) * _env(m, .002, .03) * (.9 if run else .6) * (1 + rnd.uniform(-.2, .2)); out[i:i + m] += thud[:max(0, min(m, n - i))] if i < n else 0; k += step * (1 + rnd.uniform(-.06, .06))
        return out
    return w * 0

def ambience(preset, dur, rnd):
    n = int(SR * dur); x = _noise(n, rnd)
    if any(k in preset for k in ('street', 'intersection', 'alley', 'parking')): y = _lp(x, .03) * 1.8 + _lp(_noise(n, rnd), .004) * 3 * (1 + .3 * np.sin(np.arange(n) / SR * .4))  # traffic rumble
    elif any(k in preset for k in ('court', 'ground', 'stadium', 'arena', 'courtyard')): y = _lp(x, .06) * 1.2 + _lp(_noise(n, rnd), .01) * 1.5
    elif any(k in preset for k in ('forest', 'garden', 'park', 'mountain', 'castle', 'village')): y = _lp(x, .1) * .7 + _lp(_noise(n, rnd), .002) * 3
    else: y = _lp(x, .02) * 1.3  # room tone
    return y * .22

SCALES = dict(bright=[0, 2, 4, 7, 9], soft=[0, 3, 5, 7, 10], tense=[0, 1, 5, 7, 8], epic=[0, 2, 3, 7, 8], sneaky=[0, 3, 5, 6, 10], calm=[0, 2, 4, 7, 9])
def music(mood, bpm, dur, seed):
    rnd = random.Random(seed); n = int(SR * dur); out = np.zeros(n, np.float32); beat = 60. / bpm; sc = SCALES.get(mood, SCALES['calm']); root = 48 + (seed % 5)
    hz = lambda m: 440. * 2 ** ((m - 69) / 12)
    def tone(f, d, vol, sq=False):
        m = int(SR * d); t = np.arange(m) / SR; w = np.sin(2 * np.pi * f * t) + (.3 * np.sin(4 * np.pi * f * t) if not sq else .4 * np.sign(np.sin(2 * np.pi * f * t))); return w * _env(m, .01, d * .6) * vol
    t = 0.; bar = 0
    chords = [[0, 2, 4], [3, 5, 7], [2, 4, 6], [4, 6, 8]] if mood in ('bright', 'epic') else [[0, 2, 4], [5, 7, 9], [3, 5, 7], [4, 6, 8]]
    while t < dur:
        ch = chords[bar % 4]
        for k, deg in enumerate(ch):
            f = hz(root + sc[deg % 5] + 12 * (deg // 5)); s = tone(f, beat * 3.6, .05); i = int(t * SR); out[i:i + len(s)] += s[:max(0, n - i)]
        for b in range(4):
            i = int((t + b * beat) * SR); s = tone(hz(root - 12 + sc[ch[0] % 5]), beat * .8, .12); out[i:i + len(s)] += s[:max(0, n - i)]
            if mood != 'soft' and b % 2 == 0: m = int(SR * .08); kick = np.sin(2 * np.pi * (60 + 90 * np.exp(-np.arange(m) / SR * 60)) * np.arange(m) / SR) * _env(m, .001, .05) * .12; out[i:i + m] += kick[:max(0, n - i)]
            for h in range(2):
                a = rnd.choice(ch); s = tone(hz(root + 12 + sc[a % 5]), beat * .45, .035, True); j = int((t + b * beat + h * beat / 2) * SR); out[j:j + len(s)] += s[:max(0, n - j)]
        t += 4 * beat; bar += 1
    return out

def tts(text, voice, vdir, path, speed=1.0):
    from piper import PiperVoice
    v = PiperVoice.load(os.path.join(vdir, voice + '.onnx'))
    with wave.open(path, 'wb') as w: v.synthesize_wav(text, w)
    with wave.open(path) as w: x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.; sr = w.getframerate()
    if sr != SR: x = np.interp(np.arange(int(len(x) * SR / sr)) / SR * sr, np.arange(len(x)), x).astype(np.float32)
    if speed != 1: x = np.interp(np.arange(int(len(x) / speed)) * speed, np.arange(len(x)), x).astype(np.float32)
    return x

def mix(scene, out_wav, vdir, cache=None):
    fps = scene['meta']['fps']; last = scene['shots'][-1]; dur = (last['start'] + last['dur']) / fps + .5; n = int(SR * dur); a = scene['audio']; rnd = random.Random(a['music'].get('seed', 1))
    vo = np.zeros(n, np.float32); fx = np.zeros(n, np.float32); amb = np.zeros(n, np.float32); chars = [c['id'] for c in scene['characters']]; timeline = []
    for v in a['voice']:
        who = v['who']; voice = VOICES[chars.index(who) % len(VOICES)] if who in chars else VOICES[0]; pitch = 1 + .04 * (chars.index(who) % 3 - 1) if who in chars else 1
        key = hashlib.sha1((voice + v['text']).encode()).hexdigest()[:10]; p = os.path.join(cache or os.path.dirname(out_wav), f'tts_{key}.wav'); x = tts(v['text'], voice, vdir, p, speed=1.04 * pitch)
        i = int(v['t'] * SR); vo[i:i + len(x)] += x[:max(0, n - i)]; timeline.append((v['t'], len(x) / SR))
    for e in a['sfx']:
        if e['kind'] == 'ambience': continue
        x = sfx(e['kind'], e.get('dur', .6), rnd); i = int(e['t'] * SR); fx[i:i + len(x)] += x[:max(0, n - i)]
    for loc in scene['locations']:  # ambience bed for the span of each location's shots
        sh = [s for s in scene['shots'] if s['location'] == loc['id']]; t0 = sh[0]['start'] / fps; t1 = (sh[-1]['start'] + sh[-1]['dur']) / fps; x = ambience(loc['preset'], t1 - t0, rnd); i = int(t0 * SR)
        fade = np.minimum(1, np.minimum(np.arange(len(x)), np.arange(len(x))[::-1]) / (SR * .4)); amb[i:i + len(x)] += (x * fade)[:max(0, n - i)]
    mu = music(a['music']['mood'], a['music']['bpm'], dur, a['music'].get('seed', 1))[:n]
    duck = np.ones(n, np.float32)
    for t0, d in timeline: duck[int(max(0, t0 - .1) * SR):int((t0 + d + .2) * SR)] = .35
    duck = _lp(duck, .002); mu = mu * duck * .9
    m = vo * 1.0 + fx * .8 + amb + mu; pk = np.abs(m).max() or 1; m = m / pk * .85
    st = np.stack([m, m], 1); st = (np.clip(st, -1, 1) * 32767).astype(np.int16)
    with wave.open(out_wav, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
    return dur

def write_srt(scene, path):
    f = lambda t: '%02d:%02d:%02d,%03d' % (int(t // 3600), int(t % 3600 // 60), int(t % 60), int(t % 1 * 1000))
    with open(path, 'w') as o:
        for i, s in enumerate(scene['subtitles'], 1): o.write(f'{i}\n{f(s["t0"])} --> {f(s["t1"])}\n{s["text"]}\n\n')
