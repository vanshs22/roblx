"""Full-video QA (bpy-free; needs numpy + an ffmpeg binary, optional faster-whisper).
Everything here MEASURES a finished mp4/wav. A pass here is necessary but never sufficient: the QA report also carries a
`visual_inspection` block that a human/agent must fill after actually watching frames (see docs/FINAL_VIDEO_QA.md).

  probe(path)                     duration, fps, size, audio streams
  decode(path, fps, size)         -> uint8 array (N,H,W,3) via ffmpeg pipe
  motion_report(frames, fps)      duplicate-frame ratio, freeze runs, stepped-motion (judder) score, cut list, shot lengths
  audio_report(wav)               peak, clipping, integrated loudness (ebur128), silence gaps, speech coverage
  asr_report(wav, script_lines)   Whisper transcript vs script: word error rate per line + timing offset
  caption_report(...)             caption boxes vs projected face boxes (needs the baked world, see rbx_subs)
"""
import os, re, json, subprocess, shutil, wave
import numpy as np

FF = os.environ.get('RBX_FFMPEG') or shutil.which('ffmpeg') or '/projects/sandbox/_tools/ffmpeg'

def _run(cmd, **k): return subprocess.run(cmd, capture_output=True, **k)

def probe(path):
    r = _run([FF, '-hide_banner', '-i', path]).stderr.decode(errors='ignore'); out = dict(path=path)
    m = re.search(r'Duration: (\d+):(\d+):([\d.]+)', r); out['duration'] = int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3)) if m else None
    m = re.search(r'Video:.*?(\d{2,5})x(\d{2,5}).*?(\d+(?:\.\d+)?) fps', r); out['size'] = [int(m.group(1)), int(m.group(2))] if m else None; out['fps'] = float(m.group(3)) if m else None
    out['has_audio'] = 'Audio:' in r; return out

def decode(path, fps=None, size=(135, 240), start=None, dur=None):
    cmd = [FF, '-loglevel', 'error', '-nostdin']
    if start is not None: cmd += ['-ss', str(start)]
    if dur is not None: cmd += ['-t', str(dur)]
    vf = ([f'fps={fps}'] if fps else []) + [f'scale={size[0]}:{size[1]}']
    cmd += ['-i', path, '-vf', ','.join(vf), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']
    raw = _run(cmd).stdout; n = len(raw) // (size[0] * size[1] * 3)
    return np.frombuffer(raw[:n * size[0] * size[1] * 3], np.uint8).reshape(n, size[1], size[0], 3)

def motion_report(frames, fps, dup_eps=0.6, cut_thr=28.):
    """Per-frame mean abs difference. Duplicates (< dup_eps) reveal low-rate animation held over several frames;
    `judder` = fraction of frames that are duplicates while neighbours move (stepped motion); cuts = spikes above cut_thr."""
    f = frames.astype(np.float32); d = np.abs(f[1:] - f[:-1]).mean(axis=(1, 2, 3)) if len(f) > 1 else np.zeros(0)
    dup = d < dup_eps; cuts = [int(i + 1) for i in np.where(d > cut_thr)[0]]
    freeze, run = [], 0
    for i, x in enumerate(dup):
        run = run + 1 if x else 0
        if run == int(fps * 0.8): freeze.append(round((i - run + 1) / fps, 2))
    # stepped motion: pattern dup/non-dup alternating while motion is present
    moving = ~dup; step = 0
    for i in range(1, len(d) - 1):
        if dup[i] and not dup[i - 1] and not dup[i + 1] and d[i - 1] > 1.5 and d[i + 1] > 1.5: step += 1
    bounds = [0] + cuts + [len(f)]; shots = [round((b - a) / fps, 2) for a, b in zip(bounds, bounds[1:])]
    return dict(frames=len(f), dup_ratio=round(float(dup.mean()), 3) if len(dup) else 0., judder_frames=int(step), judder_ratio=round(step / max(1, len(d)), 3),
                cuts=[round(c / fps, 2) for c in cuts], shot_lengths=shots, freeze_starts=freeze, mean_motion=round(float(d.mean()), 3) if len(d) else 0.,
                diff=[round(float(x), 2) for x in d])

def read_wav(path):
    with wave.open(path) as w:
        ch, sr, n = w.getnchannels(), w.getframerate(), w.getnframes(); x = np.frombuffer(w.readframes(n), np.int16).astype(np.float32) / 32768.
    return (x.reshape(-1, ch).mean(axis=1) if ch > 1 else x), sr

def extract_audio(video, wav, sr=16000, ch=1):
    _run([FF, '-loglevel', 'error', '-y', '-nostdin', '-i', video, '-vn', '-ac', str(ch), '-ar', str(sr), wav]); return wav

def loudness(path):
    r = _run([FF, '-hide_banner', '-nostdin', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr.decode(errors='ignore')
    i = re.findall(r'I:\s+(-?[\d.]+) LUFS', r); p = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r)
    return dict(lufs=float(i[-1]) if i else None, true_peak_db=float(p[-1]) if p else None)

def audio_report(path, silence_db=-45., min_gap=1.0):
    x, sr = read_wav(path) if path.endswith('.wav') else read_wav(extract_audio(path, path + '.tmp.wav', 44100, 1))
    hop = int(sr * .05); n = len(x) // hop; rms = np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(axis=1) + 1e-12); db = 20 * np.log10(rms + 1e-9)
    quiet = db < silence_db; gaps, run = [], 0
    for i, q in enumerate(quiet):
        run = run + 1 if q else 0
        if (not q or i == len(quiet) - 1) and run * .05 >= min_gap: gaps.append((round((i - run + (0 if q else 0)) * .05, 2), round(run * .05, 2)))
        if not q: run = 0
    peak = float(np.abs(x).max()); clip = int((np.abs(x) > .999).sum())
    L = loudness(path)
    return dict(duration=round(len(x) / sr, 2), peak_dbfs=round(20 * np.log10(peak + 1e-9), 2), clipped_samples=clip, silence_gaps=gaps, active_ratio=round(float((~quiet).mean()), 3), **L)

def _norm(s): return re.sub(r'[^a-z0-9 ]', '', s.lower().replace("'", '')).split()
def wer(ref, hyp):
    r, h = _norm(ref), _norm(hyp); d = np.zeros((len(r) + 1, len(h) + 1), int); d[:, 0] = range(len(r) + 1); d[0, :] = range(len(h) + 1)
    for i in range(1, len(r) + 1):
        for j in range(1, len(h) + 1): d[i, j] = min(d[i - 1, j] + 1, d[i, j - 1] + 1, d[i - 1, j - 1] + (r[i - 1] != h[j - 1]))
    return d[len(r), len(h)] / max(1, len(r))

def transcribe(wav, model='small.en'):
    from faster_whisper import WhisperModel
    m = WhisperModel(model, device='cpu', compute_type='int8'); segs, _ = m.transcribe(wav, word_timestamps=True, vad_filter=False)
    return [dict(t0=round(s.start, 2), t1=round(s.end, 2), text=s.text.strip(), words=[(round(w.start, 2), round(w.end, 2), w.word.strip()) for w in s.words]) for s in segs]

def asr_report(wav, script, tol=.25, model='small.en', transcript=None, max_offset=.35):
    """Global alignment of the full Whisper transcript against the full script (difflib on normalised words), then per-line results:
    WER = unmatched script words / script words; heard_t = timestamp of the first matched word of the line; offset = heard_t - planned t."""
    import difflib
    segs = transcript or transcribe(wav, model); hyp = [(a, b, w) for s in segs for (a, b, w) in s['words'] if _norm(w)]; hn = [_norm(w)[0] for _, _, w in hyp]
    ref = []; owner = []
    for li, line in enumerate(script):
        for w in _norm(line['text']): ref.append(w); owner.append(li)
    sm = difflib.SequenceMatcher(a=ref, b=hn, autojunk=False); matched = {}
    for blk in sm.get_matching_blocks():
        for k in range(blk.size): matched[blk.a + k] = blk.b + k
    out = []
    for li, line in enumerate(script):
        idx = [i for i, o in enumerate(owner) if o == li]; hit = [matched[i] for i in idx if i in matched]
        heard = hyp[min(hit)][0] if hit else None; e = 1 - len(hit) / max(1, len(idx))
        out.append(dict(who=line.get('who'), text=line['text'], planned_t=round(line['t'], 2), heard_t=heard, offset=round(heard - line['t'], 2) if heard is not None else None, wer=round(float(e), 2), heard=' '.join(hyp[j][2] for j in sorted(hit))))
    tot = sum(len(_norm(l['text'])) for l in script); wrong = sum(o['wer'] * len(_norm(o['text'])) for o in out)
    return dict(lines=out, mean_wer=round(float(wrong / max(1, tot)), 3), max_offset=max([abs(o['offset']) for o in out if o['offset'] is not None] or [0]), transcript=[s['text'] for s in segs],
                pass_=all(o['wer'] <= tol and o['offset'] is not None and abs(o['offset']) <= max_offset for o in out))

def line_sync(mix_wav, lines, search=1.0, sr_=16000):
    """Matched-filter timing: for each line (wav path + planned t) cross-correlate the line's own wav against the muxed audio within +-search s. Returns measured offsets (s).
    This measures where the dialogue really is in the final file (container delay, resampling, mux errors), independent of ASR word timestamps."""
    x, sr = read_wav(mix_wav); out = []
    if sr != sr_: x = np.interp(np.arange(int(len(x) * sr_ / sr)) * sr / sr_, np.arange(len(x)), x); sr = sr_
    for ln in lines:
        v, vs = read_wav(ln['wav']); v = np.interp(np.arange(int(len(v) * sr / vs)) * vs / sr, np.arange(len(v)), v).astype(np.float32); i0 = int((ln['t'] - search) * sr); seg = x[max(0, i0):int((ln['t'] + search) * sr) + len(v)]
        if len(seg) < len(v): out.append(dict(id=ln['id'], offset=None, score=0.)); continue
        n = 1 << int(np.ceil(np.log2(len(seg) + len(v)))); c = np.fft.irfft(np.fft.rfft(seg, n) * np.conj(np.fft.rfft(v, n)), n)[:len(seg) - len(v) + 1]
        k = int(np.argmax(c)); en = np.sqrt((seg[k:k + len(v)] ** 2).sum() * (v ** 2).sum()) + 1e-9; out.append(dict(id=ln['id'], offset=round((max(0, i0) + k) / sr - ln['t'], 3), score=round(float(c[k] / en), 2)))
    return out

def color_variety(frames):
    """Per-frame colour entropy: very low = flat/empty frame; also reports the share of frames dominated (>45%) by one hue bucket (e.g. all-blue ground)."""
    f = frames.reshape(len(frames), -1, 3).astype(np.int32); q = (f[..., 0] // 64) * 16 + (f[..., 1] // 64) * 4 + (f[..., 2] // 64); ent, dom = [], []
    for row in q:
        h = np.bincount(row, minlength=64) / row.size; p = h[h > 0]; ent.append(float(-(p * np.log2(p)).sum())); dom.append(float(h.max()))
    return dict(mean_entropy=round(float(np.mean(ent)), 2), dominant_share_mean=round(float(np.mean(dom)), 3), flat_frames=int(sum(e < 1.6 for e in ent)))

def _runs(idx):
    out, s0, p0 = [], None, None
    for i in idx:
        if s0 is None: s0 = p0 = i
        elif i == p0 + 1: p0 = i
        else: out.append((s0, p0)); s0 = p0 = i
    if s0 is not None: out.append((s0, p0))
    return out

def blocked_frames(frames, edge=12):
    """Every-frame scan for a lens blocked by scenery: more than 85 % of the pixels are locally flat (gradient < 3 grey levels), i.e. a pillar, wall or black cutaway fills the frame.
    The first and last `edge` frames are skipped (fades). Calibrated on Rocket Day: real blocks scored 0.90-0.97 flat; bare-pavement wides 0.67-0.74 and sky/grass wides 0.6-0.7, so a lower threshold flags 700 ordinary frames and cannot detect 'empty' compositions.
    The scan only catches fully covered frames; the half-covered frames next to a block (0.66) are missed.
    Run it on the encoded video so captions are included (caption pixels are not flat)."""
    blocked = []
    for i, f in enumerate(frames):
        if i < edge or i >= len(frames) - edge: continue
        l = f.astype(np.float32).mean(2); g = np.abs(np.diff(l, axis=0))[:, :-1] + np.abs(np.diff(l, axis=1))[:-1, :]
        if float((g < 3).mean()) > .85: blocked.append(i)
    return dict(blocked_frames=len(blocked), blocked_runs=_runs(blocked))

def video_report(path, script=None, fps=None, with_asr=True):
    p = probe(path); fr = decode(path, fps=fps or p['fps'], size=(135, 240)); rep = dict(probe=p, motion=motion_report(fr, fps or p['fps']), color=color_variety(fr[::6]))
    rep['motion'].pop('diff', None)
    rep['blocked'] = blocked_frames(fr)
    if p['has_audio']:
        rep['audio'] = audio_report(path)
        if script is not None and with_asr:
            w = extract_audio(path, path + '.16k.wav'); rep['asr'] = asr_report(w, script)
    return rep

if __name__ == '__main__':
    import sys
    r = video_report(sys.argv[1], json.load(open(sys.argv[2])) if len(sys.argv) > 2 else None); print(json.dumps(r, indent=1)[:6000])
