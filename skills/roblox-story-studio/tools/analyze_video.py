#!/usr/bin/env python3
"""Reference-video analyser: cuts, shot lengths, contact sheets, caption word stats.

  python analyze_video.py <video.mp4> <out_dir> [--threshold 0.22] [--srt file.srt]

Writes <out_dir>/analysis.json and sheet-N.jpg (one frame per shot, labelled with start time and length).
Needs ffmpeg (PATH, $FFMPEG, or the imageio-ffmpeg wheel) and Pillow.
"""
import argparse, json, os, re, shutil, subprocess, statistics, sys, tempfile
from PIL import Image, ImageDraw


def ffmpeg_exe():
    ws = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "tools", "bin", "ffmpeg")   # workspace link made by setup_workspace.sh
    for c in (os.environ.get("FFMPEG"), shutil.which("ffmpeg"), ws if os.path.exists(ws) else None):
        if c:
            return c
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except ImportError:
        sys.exit("ffmpeg not found: set FFMPEG, or pip install imageio-ffmpeg")


def probe(ff, video):
    err = subprocess.run([ff, "-i", video], capture_output=True, text=True).stderr
    d = re.search(r"Duration: (\d+):(\d+):([\d.]+)", err)
    dur = int(d[1]) * 3600 + int(d[2]) * 60 + float(d[3])
    fps = re.search(r"([\d.]+) fps", err)
    size = re.search(r"Video:.*?(\d{3,5})x(\d{3,5})", err)
    return dur, float(fps[1]) if fps else 30.0, (int(size[1]), int(size[2])) if size else (0, 0)


def cuts(ff, video, thr):
    err = subprocess.run([ff, "-i", video, "-vf", f"select='gt(scene,{thr})',showinfo", "-an", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    return [float(t) for t in re.findall(r"pts_time:([\d.]+)", err)]


def srt_words(path):
    """Words and words/min from an SRT; auto-caption SRTs repeat lines, so consecutive duplicates are dropped."""
    txt = open(path, encoding="utf-8", errors="ignore").read()
    blocks = [b.strip().split("\n") for b in re.split(r"\n\s*\n", txt) if b.strip()]
    lines, last, end = [], None, 0.0
    for b in blocks:
        m = re.search(r"-->\s*(\d+):(\d+):([\d.,]+)", "\n".join(b))
        if m:
            end = max(end, int(m[1]) * 3600 + int(m[2]) * 60 + float(m[3].replace(",", ".")))
        for ln in b:
            if "-->" in ln or ln.strip().isdigit() or not ln.strip():
                continue
            ln = re.sub(r"<[^>]+>", "", ln).strip()
            if ln and ln != last:
                lines.append(ln)
                last = ln
    words = " ".join(lines).split()
    return {"words": len(words), "wpm": round(len(words) / (end / 60), 1) if end else None, "text": " ".join(lines)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video"); ap.add_argument("out")
    ap.add_argument("--threshold", type=float, default=0.22)
    ap.add_argument("--srt")
    a = ap.parse_args()
    ff = ffmpeg_exe()
    os.makedirs(a.out, exist_ok=True)
    dur, fps, (w, h) = probe(ff, a.video)
    cs = [c for c in cuts(ff, a.video, a.threshold) if 0.3 < c < dur - 0.3]
    edges = [0.0] + cs + [dur]
    shots = [{"i": i, "start": round(edges[i], 2), "len": round(edges[i + 1] - edges[i], 2)} for i in range(len(edges) - 1)]
    lens = [s["len"] for s in shots]
    stats = {"duration": round(dur, 2), "fps": fps, "size": [w, h], "shots": len(shots),
             "cuts_per_10s": round(len(cs) / dur * 10, 1), "mean_shot": round(statistics.mean(lens), 2),
             "median_shot": round(statistics.median(lens), 2), "max_shot": max(lens), "min_shot": min(lens),
             "pct_under_1s": round(100 * sum(l < 1 for l in lens) / len(lens)),
             "threshold": a.threshold}
    if a.srt and os.path.exists(a.srt):
        stats["captions"] = srt_words(a.srt)
    # one frame per shot (middle), contact sheets of up to 24
    tmp = tempfile.mkdtemp()
    cell_w = 180; cell_h = int(cell_w * h / w) if w else 320
    thumbs = []
    for s in shots:
        t = s["start"] + s["len"] / 2
        p = os.path.join(tmp, f"{s['i']:03d}.jpg")
        subprocess.run([ff, "-y", "-ss", f"{t:.3f}", "-i", a.video, "-frames:v", "1", "-vf", f"scale={cell_w}:-2", p],
                       capture_output=True)
        if os.path.exists(p):
            thumbs.append((s, Image.open(p).convert("RGB")))
    per, cols = 24, 8
    for n in range(0, len(thumbs), per):
        chunk = thumbs[n:n + per]
        rows = (len(chunk) + cols - 1) // cols
        sheet = Image.new("RGB", (cols * cell_w, rows * (cell_h + 14)), "white")
        d = ImageDraw.Draw(sheet)
        for k, (s, im) in enumerate(chunk):
            x, y = (k % cols) * cell_w, (k // cols) * (cell_h + 14)
            sheet.paste(im, (x, y + 14))
            d.text((x + 3, y + 1), f"#{s['i']} {s['start']:.1f}s +{s['len']:.1f}", fill="black")
        sheet.save(os.path.join(a.out, f"sheet-{n // per + 1}.jpg"), quality=80)
    shutil.rmtree(tmp, ignore_errors=True)
    json.dump({"stats": stats, "shots": shots}, open(os.path.join(a.out, "analysis.json"), "w"), indent=1)
    print(json.dumps(stats))


if __name__ == "__main__":
    main()
