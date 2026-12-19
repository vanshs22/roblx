"""Dialogue voice synthesis (needs numpy + piper-tts). Each screenplay line -> wav (44.1 kHz mono) + duration + 100 Hz amplitude envelope.
The envelope later drives the mouth (lip sync from the real audio, not from frame parity) and the durations drive the timeline, so picture and sound cannot drift.
Character voices come from the story bible (rbx_story.VOICES): distinct piper model + pitch per character. Delivery follows the line's emotion (speed / pitch / gain)."""
import os, wave, json, hashlib
import numpy as np
import rbx_story as ST
SR = 44100
DELIVERY = {  # emotion -> (speed factor, pitch factor, gain)
 'neutral': (1., 1., 1.), 'happy': (1.06, 1.04, 1.05), 'excited': (1.12, 1.07, 1.15), 'sad': (.95, .95, .85), 'angry': (1.08, .97, 1.25), 'scared': (1.14, 1.09, 1.0),
 'worried': (1.0, 1.03, .95), 'determined': (.98, .98, 1.1), 'smirk': (.96, .98, 1.), 'shocked': (1.05, 1.06, 1.15), 'smile': (1., 1.02, 1.), 'confident': (.97, .98, 1.05),
 'surprised': (1.05, 1.06, 1.1), 'laugh': (1.05, 1.05, 1.0), 'cry': (.9, 1.0, .85), 'scream': (1.1, 1.1, 1.3), 'oh': (1., 1.04, 1.),
}
_voices = {}

def _wavread(p):
    with wave.open(p) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768.; sr = w.getframerate()
    return x, sr

def synth(text, model, vdir, speed=1., pitch=1., gain=1.):
    from piper import PiperVoice
    if model not in _voices: _voices[model] = PiperVoice.load(os.path.join(vdir, model + '.onnx'))
    import tempfile; tmp = tempfile.mktemp(suffix='.wav')
    with wave.open(tmp, 'wb') as w: _voices[model].synthesize_wav(text, w)
    x, sr = _wavread(tmp); os.remove(tmp)
    # resample: pitch factor shifts pitch+speed together; extra tempo via speed/pitch so that speech rate = speed
    f = pitch * 1.0; n = int(len(x) / f * SR / sr); x = np.interp(np.arange(n) * f * sr / SR, np.arange(len(x)), x).astype(np.float32)
    tempo = speed / pitch
    if abs(tempo - 1) > .01: x = np.interp(np.arange(int(len(x) / tempo)) * tempo, np.arange(len(x)), x).astype(np.float32)
    # trim leading/trailing silence, add 40 ms fades
    a = np.abs(x); idx = np.where(a > .01)[0]
    if len(idx): x = x[max(0, idx[0] - int(.03 * SR)): idx[-1] + int(.06 * SR)]
    k = int(.02 * SR); x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k)
    return x * gain

def envelope(x, hz=100):
    """RMS envelope at `hz`, normalised to 0..1 by the 95th percentile (so quiet and loud voices both drive the mouth fully)."""
    hop = SR // hz; n = len(x) // hop; r = np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(axis=1)); p = np.percentile(r, 95) or 1.
    return np.clip(r / p, 0, 1.2)

def build(sp, vdir, out_dir, fps_envelope=100):
    """Synthesize every line of the screenplay. Returns {line_id: dict(who, text, wav, dur, env)} and writes voice.json."""
    os.makedirs(out_dir, exist_ok=True); cmap = {c['id']: c for c in sp['characters']}; out = {}
    for sc in sp['scenes']:
        for b in sc['beats']:
            for l in b.get('lines', []):
                c = cmap[l['who']]; v = ST.VOICES[c['voice']]; sp_, pi_, ga_ = DELIVERY.get(l['emotion'], DELIVERY['neutral'])
                key = hashlib.sha1(json.dumps([l['text'], v, l['emotion']]).encode()).hexdigest()[:10]; wav = os.path.join(out_dir, f"line_{l['id']}_{key}.wav")
                if not os.path.exists(wav):
                    x = synth(l['text'], v['model'], vdir, v['speed'] * sp_, v['pitch'] * pi_, ga_)
                    with wave.open(wav, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
                x, _ = _wavread(wav); out[l['id']] = dict(who=l['who'], text=l['text'], wav=wav, dur=round(len(x) / SR, 3), env=[round(float(e), 3) for e in envelope(x, fps_envelope)], env_hz=fps_envelope, emotion=l['emotion'])
    json.dump(out, open(os.path.join(out_dir, 'voice.json'), 'w'))
    return out

def mouth_open(env, env_hz, t):
    """Mouth openness 0..1 at time t (seconds from line start), smoothed over 3 envelope samples."""
    i = int(t * env_hz)
    if i < 0 or i >= len(env): return 0.
    w = env[max(0, i - 1): i + 2]; return float(sum(w) / len(w))
