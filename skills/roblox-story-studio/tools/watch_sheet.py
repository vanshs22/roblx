#!/usr/bin/env python3
"""Watch a video like an editor: one frame per shot with the words spoken during that shot, plus a 0-10 s hook microscope.

  watch_sheet.py <video.mp4> <captions.srt> <out_dir> [--threshold 0.22]

Writes <out_dir>/shots-N.jpg (12 shots per sheet, each labelled: shot number, start, length, spoken words),
<out_dir>/hook.jpg (the first 10 s at 3 frames per second) and <out_dir>/shots.json (start, length, words per shot).
Method from the "claude-watch" skills (scene-change frames + timestamped transcript + hook microscope).
Needs ffmpeg (PATH, $FFMPEG or imageio-ffmpeg) and Pillow.
"""
import json, os, re, subprocess, sys, tempfile
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from analyze_video import ffmpeg_exe, probe, cuts


def srt_cues(path):
    """(start, end, text) per cue, with the repeated rolling lines of auto-captions removed."""
    out, seen = [], set()
    for b in re.split(r"\n\s*\n", open(path, encoding="utf-8", errors="ignore").read()):
        m = re.search(r"(\d+):(\d+):([\d.,]+)\s*-->\s*(\d+):(\d+):([\d.,]+)", b)
        if not m: continue
        t = lambda h, mi, s: int(h) * 3600 + int(mi) * 60 + float(s.replace(",", "."))
        a, e = t(*m.group(1, 2, 3)), t(*m.group(4, 5, 6))
        lines = [re.sub(r"<[^>]+>|\[[^\]]*\]|>>", "", l).strip() for l in b.split("\n")[2:]]
        new = [l for l in lines if l and l not in seen]
        seen.update(new)
        if new: out.append((a, e, " ".join(new)))
    return out


def words_between(cues, a, b):
    """words whose cue overlaps [a, b), spread evenly across the cue"""
    got = []
    for s, e, txt in cues:
        ws = txt.split()
        if not ws or e <= a or s >= b: continue
        for i, w in enumerate(ws):
            tw = s + (e - s) * (i + 0.5) / len(ws)
            if a <= tw < b: got.append(w)
    return " ".join(got)


def wrap(t, n=26):
    out, line = [], ""
    for w in t.split():
        if len(line) + len(w) + 1 > n: out.append(line); line = w
        else: line = (line + " " + w).strip()
    if line: out.append(line)
    return out[:4]


def main():
    vid, srt, od = sys.argv[1:4]
    thr = float(sys.argv[sys.argv.index("--threshold") + 1]) if "--threshold" in sys.argv else 0.22
    ff = ffmpeg_exe(); os.makedirs(od, exist_ok=True)
    dur, fps, (w, h) = probe(ff, vid)
    cs = [c for c in cuts(ff, vid, thr) if 0.3 < c < dur - 0.3]
    edges = [0.0] + cs + [dur]
    shots = [dict(i=i, start=round(edges[i], 2), len=round(edges[i + 1] - edges[i], 2)) for i in range(len(edges) - 1) if edges[i + 1] - edges[i] >= 0.2]
    cues = srt_cues(srt) if os.path.exists(srt) else []
    for s in shots: s["words"] = words_between(cues, s["start"], s["start"] + s["len"])
    tmp = tempfile.mkdtemp(); cw = 200; ch = int(cw * h / w) if w else 356; th = 58
    def grab(t, name, width=cw):
        p = os.path.join(tmp, name); subprocess.run([ff, "-y", "-ss", f"{t:.3f}", "-i", vid, "-frames:v", "1", "-vf", f"scale={width}:-2", p], capture_output=True)
        return Image.open(p).convert("RGB") if os.path.exists(p) else None
    per, cols = 12, 6
    for n in range(0, len(shots), per):
        chunk = shots[n:n + per]; rows = (len(chunk) + cols - 1) // cols
        S = Image.new("RGB", (cols * cw, rows * (ch + th)), "white"); d = ImageDraw.Draw(S)
        for k, s in enumerate(chunk):
            im = grab(s["start"] + s["len"] / 2, f"s{s['i']:03d}.jpg")
            x, y = (k % cols) * cw, (k // cols) * (ch + th)
            if im: S.paste(im.resize((cw, ch)), (x, y))
            d.text((x + 3, y + ch + 2), f"#{s['i']} {s['start']:.1f}s +{s['len']:.1f}s", fill="black")
            for j, l in enumerate(wrap(s["words"])): d.text((x + 3, y + ch + 14 + j * 11), l, fill="#333")
        S.save(os.path.join(od, f"shots-{n // per + 1}.jpg"), quality=82)
    # hook microscope: 0-10 s at 3 fps
    hk = [grab(t / 3, f"h{t:03d}.jpg", 120) for t in range(0, int(min(10, dur) * 3))]
    hk = [x for x in hk if x]
    if hk:
        hw, hh = 120, hk[0].height; cols = 10; rows = (len(hk) + cols - 1) // cols
        H = Image.new("RGB", (cols * hw, rows * (hh + 12)), "white"); d = ImageDraw.Draw(H)
        for k, im in enumerate(hk):
            x, y = (k % cols) * hw, (k // cols) * (hh + 12); H.paste(im, (x, y + 12)); d.text((x + 2, y), f"{k / 3:.1f}s", fill="black")
        H.save(os.path.join(od, "hook.jpg"), quality=80)
    json.dump(shots, open(os.path.join(od, "shots.json"), "w"), indent=1)
    print(f"{len(shots)} shots, {len(cues)} caption cues -> {od}")


if __name__ == "__main__":
    main()
