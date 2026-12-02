#!/usr/bin/env python3
"""Measure a finished video the same way for ours and the references.

  video_audit.py <video.mp4> [more videos...] [--json out.json]

Prints one row per video: cuts/10s, mean shot, camera-motion index (median per-shot change between frames at 10 fps),
static-shot share, caption coverage (white text with dark outline in the 60-72% height band), silence share,
audio activity (loud onsets per second: SFX and music hits), integrated loudness and range.
Needs numpy and ffmpeg (PATH, $FFMPEG, workspace tools/bin, or imageio-ffmpeg).
"""
import json, os, re, shutil, subprocess, sys
import numpy as np


def ffmpeg():
    here = os.path.dirname(os.path.abspath(__file__))
    for c in (os.environ.get("FFMPEG"), shutil.which("ffmpeg"), os.path.join(here, "..", "..", "tools", "bin", "ffmpeg")):
        if c and os.path.exists(c):
            return c
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


FF = ffmpeg()
W, H, FPS = 108, 192, 10


def frames(path):
    p = subprocess.run([FF, "-v", "error", "-i", path, "-vf", f"fps={FPS},scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True)
    a = np.frombuffer(p.stdout, np.uint8)
    n = len(a) // (W * H * 3)
    return a[: n * W * H * 3].reshape(n, H, W, 3)


def audio(path):
    p = subprocess.run([FF, "-v", "error", "-i", path, "-vn", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True)
    return np.frombuffer(p.stdout, np.float32)


def loudness(path):
    e = subprocess.run([FF, "-hide_banner", "-i", path, "-af", "ebur128=peak=true", "-vn", "-f", "null", "-"], capture_output=True, text=True).stderr
    i = re.findall(r"I:\s+(-?[\d.]+) LUFS", e); r = re.findall(r"LRA:\s+(-?[\d.]+) LU", e)
    return (float(i[-1]) if i else None, float(r[-1]) if r else None)


def audit(path):
    f = frames(path).astype(np.float32)
    if len(f) < 5:
        sys.exit(f"no frames decoded from {path}")
    g = f.mean(axis=3)
    d = np.abs(np.diff(g, axis=0)).mean(axis=(1, 2))            # change between consecutive frames
    dur = len(f) / FPS
    err = subprocess.run([FF, "-i", path, "-vf", "select='gt(scene,0.22)',showinfo", "-an", "-f", "null", "-"], capture_output=True, text=True).stderr
    ct = [t for t in map(float, re.findall(r"pts_time:([\d.]+)", err)) if 0.3 < t < dur - 0.3]
    edges = [0.0] + ct + [dur]
    shots = [(int(edges[k] * FPS), int(edges[k + 1] * FPS)) for k in range(len(edges) - 1) if edges[k + 1] - edges[k] >= 0.25]
    cutidx = {int(t * FPS) + o for t in ct for o in (-1, 0, 1)}
    motion = [float(np.mean([d[i] for i in range(x, min(y - 1, len(d))) if i not in cutidx] or [0])) for x, y in shots]
    band = f[:, int(H * 0.58):int(H * 0.74)]
    lum = band.mean(axis=3)
    cap = ((lum > 215).mean(axis=(1, 2)) > 0.006) & ((lum < 60).mean(axis=(1, 2)) > 0.02)
    a = audio(path)
    win = 800                                                   # 50 ms at 16 kHz
    rms = np.sqrt((a[: len(a) // win * win].reshape(-1, win) ** 2).mean(axis=1) + 1e-12)
    db = 20 * np.log10(rms)
    sil = float((db < -45).mean())
    flux = np.maximum(np.diff(db), 0)
    on = int(((flux > 8) & (db[1:] > -30)).sum())               # sudden rises above -30 dB: hits, pops, whooshes
    li, lra = loudness(path)
    return {
        "file": os.path.basename(path), "sec": round(dur, 1), "shots": len(shots), "cuts_per_10s": round(len(shots) / dur * 10, 1),
        "mean_shot": round(dur / len(shots), 2), "motion_median": round(float(np.median(motion)), 2),
        "static_shots_pct": round(100 * float(np.mean([m < 1.0 for m in motion]))), "captions_pct": round(100 * float(cap.mean())),
        "silence_pct": round(100 * sil), "onsets_per_s": round(on / dur, 2), "lufs": li, "lra": lra,
    }


if __name__ == "__main__":
    argv = sys.argv[1:]; jp = argv[argv.index("--json") + 1] if "--json" in argv else None
    args = [a for a in argv if not a.startswith("--") and a != jp]
    out = [audit(p) for p in args]
    keys = ["file", "sec", "shots", "cuts_per_10s", "mean_shot", "motion_median", "static_shots_pct", "captions_pct", "silence_pct", "onsets_per_s", "lufs", "lra"]
    print(" | ".join(keys))
    for r in out:
        print(" | ".join(str(r[k]) for k in keys))
    if "--gate" in argv:
        G = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "profiles.json")))["audit_gate"]; bad = []
        for r in out:
            if r["cuts_per_10s"] < G["cuts_per_10s_min"]: bad.append(f"{r['file']}: cuts/10s {r['cuts_per_10s']} < {G['cuts_per_10s_min']}")
            if r["motion_median"] < G["motion_median_min"]: bad.append(f"{r['file']}: camera motion {r['motion_median']} < {G['motion_median_min']} (too static)")
            if r["static_shots_pct"] > G["static_shots_pct_max"]: bad.append(f"{r['file']}: {r['static_shots_pct']}% static shots")
            if r["captions_pct"] < G["captions_pct_min"]: bad.append(f"{r['file']}: captions on {r['captions_pct']}% of frames")
            if not G["onsets_per_s"][0] <= r["onsets_per_s"] <= G["onsets_per_s"][1]: bad.append(f"{r['file']}: audio hits {r['onsets_per_s']}/s outside {G['onsets_per_s']}")
            if r["lufs"] is None or not G["lufs"][0] <= r["lufs"] <= G["lufs"][1]: bad.append(f"{r['file']}: loudness {r['lufs']} LUFS outside {G['lufs']}")
            if r["lra"] is not None and r["lra"] > G["lra_max"]: bad.append(f"{r['file']}: loudness range {r['lra']} > {G['lra_max']}")
        print("GATE FAIL\n  " + "\n  ".join(bad) if bad else "GATE PASS")
        if bad: sys.exit(1)
    if jp:
        json.dump(out, open(jp, "w"), indent=1)
