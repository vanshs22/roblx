#!/usr/bin/env python3
"""Compare a video (finished or draft) with reference videos and say in plain words what differs.

  compare_refs.py <video.mp4> --refs a.mp4 b.mp4 ... [--out dir] [--threshold 0.22]

Writes <out>/compare.md (table: yours vs each reference vs the reference range, then plain sentences for
metrics more than 15 percent outside that range, then an ending verdict) and <out>/compare.json.
Cuts come from analyze_video.py (same scene threshold), frames and loudness from video_audit.py.
Needs ffmpeg, numpy and Pillow (through those tools).
"""
import argparse, json, os, re, statistics, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from analyze_video import ffmpeg_exe, probe, cuts
from video_audit import frames, loudness, FPS

MARGIN = 0.15
# key, label, (sentence when lower, sentence when higher)
METRICS = [
    ("duration", "duration (s)", ("your video is shorter", "your video is longer")),
    ("shots", "shots", ("you have fewer shots", "you have more shots")),
    ("cuts_per_10s", "cuts per 10 s", ("you cut slower", "you cut faster")),
    ("mean_shot", "mean shot (s)", ("your shots are shorter on average", "your shots hold longer on average")),
    ("median_shot", "median shot (s)", ("your typical shot is shorter", "your typical shot is longer")),
    ("max_shot", "longest shot (s)", ("your longest shot is shorter", "your longest shot holds too long")),
    ("pct_under_1s", "% shots under 1 s", ("you use fewer quick shots", "you use more quick shots")),
    ("third_1", "mean shot, first third (s)", ("your opening cuts faster", "your opening cuts slower")),
    ("third_2", "mean shot, middle third (s)", ("your middle cuts faster", "your middle cuts slower")),
    ("third_3", "mean shot, last third (s)", ("your ending cuts faster", "your ending cuts slower")),
    ("motion_pct", "% shots with camera motion", ("your camera moves less", "your camera moves more")),
    ("lightness", "mean L* brightness", ("your picture is darker", "your picture is brighter")),
    ("chroma", "mean chroma", ("your colours are duller", "your colours are more saturated")),
    ("lufs", "loudness (LUFS)", ("your mix is quieter", "your mix is louder")),
]


def lab(rgb):
    """sRGB uint8 (..., 3) -> mean L* and mean chroma (CIELAB, D65)"""
    c = rgb.reshape(-1, 3).astype(np.float64) / 255
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    xyz = c @ np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]]).T
    xyz /= [0.95047, 1.0, 1.08883]
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    L = 116 * f[:, 1] - 16
    a, b = 500 * (f[:, 0] - f[:, 1]), 200 * (f[:, 1] - f[:, 2])
    return float(L.mean()), float(np.hypot(a, b).mean())


def measure(ff, path, thr):
    dur, _, _ = probe(ff, path)
    # same shot arithmetic as analyze_video.main()
    cs = [c for c in cuts(ff, path, thr) if 0.3 < c < dur - 0.3]
    edges = [0.0] + cs + [dur]
    shots = [(edges[i], edges[i + 1] - edges[i]) for i in range(len(edges) - 1)]
    lens = [l for _, l in shots]
    m = {"file": os.path.basename(path), "duration": round(dur, 2), "shots": len(shots),
         "cuts_per_10s": round(len(cs) / dur * 10, 1), "mean_shot": round(statistics.mean(lens), 2),
         "median_shot": round(statistics.median(lens), 2), "max_shot": round(max(lens), 2),
         "pct_under_1s": round(100 * sum(l < 1 for l in lens) / len(lens))}
    thirds = [[], [], []]
    for s, l in shots:
        thirds[min(2, int(s / dur * 3))].append(l)
    for k, t in enumerate(thirds):
        m[f"third_{k + 1}"] = round(statistics.mean(t), 2) if t else None
    early = [x for x in (m["third_1"], m["third_2"]) if x]
    if m["third_3"] and early:
        r = m["third_3"] / statistics.mean(early)
        m["ending"] = "accelerate" if r < 0.95 else "hold" if r > 1.05 else "steady"
    else:
        m["ending"] = "one shot"
    f = frames(path)
    # camera motion: mean grey change between frames at FPS inside each shot, cut frames skipped; static below 1.0 (video_audit)
    d = np.abs(np.diff(f.mean(axis=3, dtype=np.float32), axis=0)).mean(axis=(1, 2))
    cutidx = {int(t * FPS) + o for t in cs for o in (-1, 0, 1)}
    mot = []
    for s, l in shots:
        idx = [i for i in range(int(s * FPS), min(int((s + l) * FPS) - 1, len(d))) if i not in cutidx]
        if l >= 0.25 and idx:
            mot.append(float(np.mean(d[idx])))
    m["motion_pct"] = round(100 * float(np.mean([x >= 1.0 for x in mot]))) if mot else None
    m["lightness"], m["chroma"] = (round(v, 1) for v in lab(f[::5]))
    has_audio = "Audio:" in subprocess.run([ff, "-i", path], capture_output=True, text=True).stderr
    m["lufs"] = loudness(path)[0] if has_audio else None
    return m


def outside(v, lo, hi):
    """-1 below, +1 above, 0 inside the reference range widened by MARGIN"""
    return -1 if v < lo - MARGIN * abs(lo) else 1 if v > hi + MARGIN * abs(hi) else 0


def report(mine, refs):
    rng, says = {}, []
    for key, label, words in METRICS:
        vals = [r[key] for r in refs if r[key] is not None]
        if not vals or mine[key] is None:
            continue
        lo, hi = min(vals), max(vals)
        rng[key] = [lo, hi]
        side = outside(mine[key], lo, hi)
        if side:
            says.append(f"Your {label} is {mine[key]}, the references run {lo} to {hi}: {words[side > 0]}.")
    n = len(refs)
    md = ["# Compare with references", "",
          f"The {n} references are {n} different styles, so the range is a guide, not a target. "
          f"A sentence appears only where your number is more than {int(MARGIN * 100)} percent outside the range.", "",
          "| metric | " + mine["file"] + " | " + " | ".join(r["file"] for r in refs) + " | range |",
          "|---" * (n + 3) + "|"]
    fmt = lambda v: "-" if v is None else str(v)
    for key, label, _ in METRICS:
        lr = rng.get(key)
        md.append(f"| {label} | {fmt(mine[key])} | " + " | ".join(fmt(r[key]) for r in refs) + f" | {f'{lr[0]} to {lr[1]}' if lr else '-'} |")
    md.append(f"| ending | {mine['ending']} | " + " | ".join(r["ending"] for r in refs) + " | |")
    md += ["", "## What differs", ""] + ([f"- {s}" for s in says] or ["- Nothing is more than 15 percent outside the reference range."])
    ref_end = ", ".join(f"{r['file']} {r['ending']}" for r in refs)
    md += ["", f"Ending: yours is {mine['ending']} (last-third mean shot vs the first two thirds); references: {ref_end}."]
    return "\n".join(md) + "\n", says, rng


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video"); ap.add_argument("--refs", nargs="+", required=True)
    ap.add_argument("--out", default="compare"); ap.add_argument("--threshold", type=float, default=0.22)
    a = ap.parse_args()
    ff = ffmpeg_exe()
    os.makedirs(a.out, exist_ok=True)
    mine = measure(ff, a.video, a.threshold)
    refs = [measure(ff, p, a.threshold) for p in a.refs]
    md, says, rng = report(mine, refs)
    open(os.path.join(a.out, "compare.md"), "w").write(md)
    json.dump({"video": mine, "refs": refs, "range": rng, "differences": says, "margin": MARGIN},
              open(os.path.join(a.out, "compare.json"), "w"), indent=1)
    print(md)


if __name__ == "__main__":
    main()
