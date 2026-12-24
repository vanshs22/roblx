"""Music that follows the story. compose(moods, seconds, kind) -> stereo float at 48 kHz.   selftest: python3 music.py
moods = [{'at', 'to', 'part', 'tension'}]. One theme; what changes with tension is who plays: bass, pulse, melody, drums. It holds its breath before the turn."""
import numpy as np
SR = 48000
# scale steps of the chords, tempo at rest, minor?, theme in scale steps per beat (None = rest)
KINDS = {
 'bouncy': dict(bpm=112, minor=False, root=48, chords=[0, 3, 4, 0], theme=[4, None, 2, 4, 5, None, 4, None, 2, None, 0, 2, 1, None, None, None], voice='pluck'),
 'royal': dict(bpm=100, minor=False, root=50, chords=[0, 4, 5, 3], theme=[0, None, 4, 4, 5, None, 4, None, 3, None, 2, 1, 2, None, None, None], voice='pluck'),
 'heroic': dict(bpm=118, minor=False, root=50, chords=[0, 5, 3, 4], theme=[0, None, None, 4, 7, None, 5, 4, 3, None, None, 2, 4, None, None, None], voice='reed'),
 'drive': dict(bpm=128, minor=True, root=45, chords=[0, 5, 3, 4], theme=[0, 0, None, 2, None, 4, None, 2, 3, 3, None, 2, None, 1, None, None], voice='pluck'),
 'wonder': dict(bpm=92, minor=False, root=52, chords=[0, 2, 3, 4], theme=[4, None, None, 6, 7, None, None, 4, 5, None, None, 4, 2, None, None, None], voice='bell'),
 'tender': dict(bpm=78, minor=False, root=48, chords=[0, 5, 3, 4], theme=[2, None, 4, None, 7, None, None, 6, 5, None, 4, None, 2, None, None, None], voice='keys'),
 'curious': dict(bpm=104, minor=True, root=50, chords=[0, 0, 3, 4], theme=[0, None, 2, None, 4, None, 3, 2, None, None, 1, None, 0, None, None, None], voice='pluck'),
 'dread': dict(bpm=70, minor=True, root=43, chords=[0, 0, 5, 0], theme=[7, None, None, None, None, None, 5, None, None, None, None, None, 4, None, None, None], voice='bell')}
# one score per kind of beat; time_stop_void is a single low breath, nothing that keeps time
KINDS.update({
 'hook_tension': dict(bpm=76, minor=True, root=45, chords=[0, 0, 5, 4], theme=[7, None, None, 6, None, None, 4, None, None, None, 7, None, None, None, None, None], voice='bell'),
 'humiliation': dict(bpm=96, minor=True, root=48, chords=[0, 3, 0, 4], theme=[4, None, 3, None, 2, None, 1, None, 0, None, None, None, 0, None, None, None], voice='reed'),
 'danger_pulse': dict(bpm=132, minor=True, root=41, chords=[0, 0, 1, 0], theme=[0, None, 0, None, 1, None, 0, None, 0, None, 0, None, 3, None, 1, None], voice='pluck'),
 'time_stop_void': dict(bpm=40, minor=True, root=33, chords=[0, 0, 0, 0], theme=[None] * 16, voice='bell'),
 'horror_reveal': dict(bpm=58, minor=True, root=38, chords=[0, 1, 0, 1], theme=[8, None, None, None, None, None, None, None, 7, None, None, None, None, None, None, None], voice='bell')})

def scored(moods, seconds):
    """Each run of one score is its own piece; the runs cross-fade over 0.15 s."""
    runs = []
    for m in moods:
        if runs and runs[-1][0] == m['score']: runs[-1][2] = m['to']
        else: runs.append([m['score'], m['at'], m['to']])
    out = np.zeros((int(SR * seconds), 2)); fade = int(SR * 0.15)
    for i, (kind, a, b) in enumerate(runs):
        a = 0 if i == 0 else a; b = seconds if i == len(runs) - 1 else b
        inside = [{**m, 'at': m['at'] - a, 'to': m['to'] - a, 'part': 'rise'} for m in moods if m['at'] < b and m['to'] > a]
        x = compose(inside, b - a + 0.6, kind)[:len(out) - int(a * SR)][:int((b - a) * SR) + fade]
        if len(x) > 2 * fade: x[:fade] *= np.linspace(0, 1, fade)[:, None]; x[-fade:] *= np.linspace(1, 0, fade)[:, None]
        out[int(a * SR):int(a * SR) + len(x)] += x * (0.45 if kind == 'time_stop_void' else 1)
    return out

MAJOR, MINOR = [0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10]
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def note(kind, f, long, rng):
    n = int(SR * long); t = np.arange(n) / SR
    if kind == 'pluck':   # a plucked string: noise in a loop that loses its brightness
        p = int(SR / f); buf = rng.uniform(-1, 1, p); buf = np.convolve(np.r_[buf[-2:], buf], np.ones(3) / 3, 'valid'); out = np.empty(n)
        for i in range(0, n, p): k = min(p, n - i); out[i:i + k] = buf[:k]; buf = 0.4975 * (buf + np.roll(buf, 1))
        return out * np.exp(-t * 2.2) * 0.9
    if kind == 'bell': return sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * d) for m, a, d in ((1, 0.6, 1.6), (2.76, 0.25, 3.2), (5.4, 0.1, 6), (2, 0.2, 2.2))) * np.minimum(1, t / 0.003)
    if kind == 'keys': return sum(a * np.sin(2 * np.pi * f * m * t * (1 + 0.0002 * m)) * np.exp(-t * (1.2 + 0.7 * m)) for m, a in ((1, 0.7), (2, 0.28), (3, 0.14), (4, 0.06), (5, 0.03))) * np.minimum(1, t / 0.006)
    if kind == 'reed': return np.tanh(1.4 * sum(np.sin(2 * np.pi * f * m * t + 0.02 * np.sin(2 * np.pi * 5 * t) * m) / m ** 1.6 for m in range(1, 7))) * 0.5 * np.minimum(1, t / 0.05) * np.minimum(1, (long - t) / 0.08)
    if kind == 'pad':  # slow strings: a few players who do not quite agree
        return sum(np.sin(2 * np.pi * f * c * m * t + rng.uniform(0, 6)) / m ** 1.8 for c in (0.996, 1, 1.0045) for m in range(1, 6)) * 0.16 * np.minimum(1, t / 0.45) * np.clip((long - t) / 0.5, 0, 1)
    if kind == 'bass': return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 3) * np.minimum(1, t / 0.006) * 0.8
    if kind == 'drum': return np.sin(2 * np.pi * (52 * t + 26 * (1 - np.exp(-t * 28)) / 28 * 3)) * np.exp(-t * 7)
    if kind == 'tick': x = rng.uniform(-1, 1, n); return np.diff(x, prepend=0) * np.exp(-t * 55) * 0.3
    raise ValueError(kind)

def compose(moods, seconds, kind='bouncy', seed=1):
    k = KINDS[kind]; rng = np.random.default_rng(seed); scale = MINOR if k['minor'] else MAJOR; out = np.zeros((int(SR * (seconds + 2)), 2)); beat = 60 / k['bpm']
    pitch = lambda step, up=0: k['root'] + 12 * (step // 7) + scale[step % 7] + up
    heat = lambda t: next((m['tension'] for m in moods if m['at'] <= t < m['to']), moods[-1]['tension'] if moods else 0.4); part = lambda t: next((m['part'] for m in moods if m['at'] <= t < m['to']), 'payoff')
    turn = next((m['at'] for m in moods if m['part'] == 'turn'), None); shut = next((m['at'] for m in moods if m['part'] == 'climax'), None)
    quiet = lambda t: turn is not None and turn - 0.15 <= t < turn + min(2.4, max(0.8, (shut or turn + 3) - turn - 0.4))
    def put(name, m, t, long, level, pan=0.0):
        a = note(name, hz(m), long, rng) if name not in ('drum', 'tick') else note(name, 0, long, rng); i = int(t * SR); a = a[:len(out) - i] * level
        out[i:i + len(a), 0] += a * np.cos((pan + 1) * np.pi / 4); out[i:i + len(a), 1] += a * np.sin((pan + 1) * np.pi / 4)
    t, i = 0.0, 0
    while t < seconds - 0.2:
        h = heat(t); bar, spot = i // 8, i % 8; chord = k['chords'][bar % 4]; last = t > seconds - 2.2
        if quiet(t):   # one held note, and nothing else
            if spot % 4 == 0: put('pad', pitch(chord, 12), t, beat * 2.2, 0.10, 0.2)
        elif last:
            for s in (0, 2, 4, 7): put('keys' if k['voice'] != 'bell' else 'bell', pitch(s, 12), t, 2.0, 0.22, 0.12 * (s - 3))
            put('bass', pitch(0, -12), t, 1.6, 0.5); break
        else:
            if spot == 0:
                for s in (0, 2, 4): put('pad', pitch(chord + s, 12), t, beat * 4.3, 0.10 + 0.10 * h, -0.5 + 0.5 * s / 2)
            if spot in ((0, 4) if h < 0.5 else (0, 3, 4, 6)): put('bass', pitch(chord, -12 if chord < 4 else -24), t, beat * 0.9, 0.34 + 0.2 * h)
            step = k['theme'][(i // 1) % 16]
            if step is not None and (h > 0.15): put(k['voice'], pitch(step + (chord if h > 0.85 else 0) % 7, 24 if part(t) in ('climax', 'payoff') else 12), t, 1.3, 0.26 + 0.12 * h, 0.25)
            if h > 0.4 and i % 2: put(k['voice'] if k['voice'] == 'pluck' else 'pluck', pitch(chord + (0, 2, 4, 2)[(i // 2) % 4], 12), t, 0.6, 0.14 + 0.08 * h, -0.4)
            if h > 0.55 and spot in (0, 4): put('drum', 0, t, 0.5, 0.35 * h)
            if h > 0.5: put('tick', 0, t, 0.12, 0.25 * h, 0.35 if i % 2 else -0.35)
            if h > 0.9 and spot in (3, 7): put('drum', 0, t + beat / 4, 0.4, 0.3)
        t += beat / 2 * (1.0 if h < 0.8 else 0.94); i += 1
    room = np.exp(-np.arange(int(SR * 0.9)) / SR * 6)[:, None] * rng.normal(0, 1, (int(SR * 0.9), 2)); n = len(out) + len(room)   # one small hall for the whole band
    wet = np.fft.irfft(np.fft.rfft(out, n, 0) * np.fft.rfft(room, n, 0), n, 0)[:len(out)]; out = out + wet * 0.10 / (np.abs(wet).max() + 1e-9) * np.abs(out).max() * 2.2
    out = out[:int(SR * seconds)]; fade = int(SR * 0.5); out[-fade:] *= np.linspace(1, 0, fade)[:, None]; return out / (np.abs(out).max() + 1e-9) * 0.7

if __name__ == '__main__':
    m = [{'at': 0, 'to': 4, 'part': 'setup', 'tension': 0.2}, {'at': 4, 'to': 8, 'part': 'try', 'tension': 0.6}, {'at': 8, 'to': 11, 'part': 'turn', 'tension': 0.75}, {'at': 11, 'to': 15, 'part': 'climax', 'tension': 1.0}]
    loud = lambda a, b: float(np.sqrt((x[int(a * SR):int(b * SR)] ** 2).mean()))
    for kind in KINDS: x = compose(m, 16, kind); assert np.isfinite(x).all() and loud(12, 14.5) > loud(1, 3.5) * 1.15 and loud(8.6, 10) < loud(12, 14.5) * 0.6, (kind, loud(1, 3.5), loud(8.6, 10), loud(12, 14.5))
    print('selftest ok')
