#!/usr/bin/env python3
"""End-to-end test for compare_refs.py on synthetic colour clips: a slow-cutting clip must be flagged, a ref-like one not."""
import json, os, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from analyze_video import ffmpeg_exe

FF = ffmpeg_exe()
COLOURS = ["red", "blue", "yellow", "black", "white", "green", "magenta", "navy"]


def clip(path, shot, total=10.0, audio=True):
    """solid colour shots of `shot` seconds, joined with the concat filter; optional sine tone"""
    n = int(round(total / shot))
    ins = []
    for i in range(n):
        ins += ["-f", "lavfi", "-i", f"color=c={COLOURS[i % len(COLOURS)]}:s=180x320:r=30:d={shot}"]
    fc = "".join(f"[{i}:v]" for i in range(n)) + f"concat=n={n}:v=1:a=0[v]"
    aud = ["-f", "lavfi", "-i", f"sine=f=440:d={n * shot}"] if audio else []
    maps = ["-map", "[v]"] + (["-map", f"{n}:a", "-c:a", "aac"] if audio else [])
    subprocess.run([FF, "-y", "-v", "error"] + ins + aud + ["-filter_complex", fc] + maps
                   + ["-c:v", "libx264", "-pix_fmt", "yuv420p", path], check=True)


def run(tmp, video, refs, name):
    out = os.path.join(tmp, name)
    subprocess.run([sys.executable, os.path.join(HERE, "compare_refs.py"), video, "--refs", *refs, "--out", out],
                   check=True, capture_output=True)
    return json.load(open(os.path.join(out, "compare.json"))), open(os.path.join(out, "compare.md")).read()


def main():
    tmp = tempfile.mkdtemp(prefix="cmpref-")
    p = lambda n: os.path.join(tmp, n)
    clip(p("ref_a.mp4"), 1.0); clip(p("ref_b.mp4"), 1.25); clip(p("ref_c.mp4"), 1.6)
    clip(p("slow.mp4"), 3.3, audio=False)                   # also covers the no-audio path
    clip(p("like.mp4"), 1.25)
    refs = [p("ref_a.mp4"), p("ref_b.mp4"), p("ref_c.mp4")]

    j, md = run(tmp, p("slow.mp4"), refs, "slow")
    assert j["video"]["lufs"] is None, "silent clip should skip loudness"
    assert any("cuts per 10 s" in s and "you cut slower" in s for s in j["differences"]), j["differences"]
    assert "| cuts per 10 s |" in md and "guide, not a target" in md and "you cut slower" in md, md

    j, md = run(tmp, p("like.mp4"), refs, "like")
    assert not any("cuts per 10 s" in s for s in j["differences"]), j["differences"]
    print("pass: compare_refs flags the slow-cutting clip and not the ref-like one")
    subprocess.run(["rm", "-rf", tmp])


if __name__ == "__main__":
    main()
