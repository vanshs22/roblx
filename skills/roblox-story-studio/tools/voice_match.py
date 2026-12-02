#!/usr/bin/env python3
"""Match a reference narrator: identify the background music and compare voice pitch.

  voice_match.py music <video.mp4> [more...]          Shazam-identify the music at 2 s, 20 s and 45 s of each video
  voice_match.py pitch <audio or video> [more...]      median speaking pitch in Hz (YIN, 70-500 Hz, voiced frames only)

Music identification uses the unofficial Shazam client `shazamio` (pip install shazamio) and needs internet.
Identifying a track does not give the right to use it: commercial tracks are added in the platform's own music picker or
supplied by the owner, never downloaded by the studio.
Measured 2026-12-01 on the six references: "Numbers" by TEMPOREX (or a remix of it) in 4 of 6; narrator pitch median 176-229 Hz.
Free Edge voices at rate +15%: Ava 198 Hz, Aria 203, Jenny 182, Emma 178, Ana (child) 296, Guy 151, Brian 125.
"""
import asyncio, os, shutil, subprocess, sys, tempfile
import numpy as np


def ff():
    c = os.environ.get("FFMPEG") or shutil.which("ffmpeg")
    if c: return c
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


def pitch(path, ss=0, t=25):
    a = np.frombuffer(subprocess.run([ff(), "-v", "error", "-ss", str(ss), "-t", str(t), "-i", path, "-vn", "-ac", "1", "-ar", "16000",
                                      "-af", "highpass=f=80,lowpass=f=1200", "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
    sr, win, hop, out = 16000, 1024, 320, []
    for i in range(0, len(a) - win, hop):
        x = a[i:i + win]; x = x - x.mean()
        if float((x * x).mean()) < 1e-4: continue
        d = np.array([np.sum((x[:-k] - x[k:]) ** 2) for k in range(1, 300)])
        c = d * np.arange(1, 300) / (np.cumsum(d) + 1e-9)
        lo, hi = sr // 500, sr // 70; k = lo + int(np.argmin(c[lo:hi]))
        if c[k] < 0.25: out.append(sr / (k + 1))
    return round(float(np.median(out))) if out else None


async def music(paths):
    from shazamio import Shazam
    sz, tmp = Shazam(), tempfile.mkdtemp()
    for p in paths:
        found = []
        for s in (2, 20, 45):
            w = os.path.join(tmp, f"{s}.wav")
            subprocess.run([ff(), "-v", "error", "-y", "-ss", str(s), "-t", "12", "-i", p, "-vn", "-ac", "1", "-ar", "44100", w], capture_output=True)
            if not os.path.exists(w) or os.path.getsize(w) < 50000: continue
            try:
                t = (await sz.recognize(w)).get("track") or {}
                if t.get("title"): found.append(f"{t['title']} | {t.get('subtitle')}")
            except Exception as e:
                found.append(f"error {str(e)[:60]}")
        print(os.path.basename(p), "->", "; ".join(sorted(set(found))) or "not identified")
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    cmd, paths = sys.argv[1], sys.argv[2:]
    if cmd == "pitch":
        for p in paths: print(os.path.basename(p), pitch(p), "Hz")
    elif cmd == "music":
        asyncio.run(music(paths))
    else:
        sys.exit(__doc__)
