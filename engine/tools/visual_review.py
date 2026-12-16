#!/usr/bin/env python3
"""Visual review of a RENDERED film (not of the plan).

  visual_review.py review  <storydir> <film.mp4> [--out DIR]     key-moment stills, labelled sheets, objective metrics, empty rubric
  visual_review.py compare <film.mp4> <reference.mp4> <outdir> [--n 12]   side-by-side sheet for an independent reviewer

Key moments come from <storydir>/timeline.json: each shot's first and middle frame, contact/event times, caption changes,
effect peaks, shakes. Metrics are pixel/timeline code only. Subjective categories are NEVER scored here: the rubric
(data/visual_rubric.json) is copied out empty for an independent reviewer who sees only the images
(references/visual-reviewer-prompt.md). Anything not computed says why in `not_computed`.
"""
import json, os, shutil, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
RUBRIC = os.path.join(HERE, "..", "..", "skills", "roblox-story-studio", "data", "visual_rubric.json")
FF = os.environ.get("FFMPEG") or shutil.which("ffmpeg") or "ffmpeg"
FP = os.environ.get("FFPROBE") or shutil.which("ffprobe") or "ffprobe"
CLIP_MIN, DUP_HAMMING, FROZEN_S = 245, 6, 1.0


def probe(video):
    r = subprocess.run([FP, "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate,nb_frames:format=duration",
                        "-of", "json", video], capture_output=True, text=True, check=True)
    j = json.loads(r.stdout); s = j["streams"][0]; n, d = map(float, s["r_frame_rate"].split("/"))
    return {"w": s["width"], "h": s["height"], "fps": n / d, "duration": float(j["format"]["duration"])}


def key_moments(tl, fps, nframes):
    m = {}   # frame -> label
    def add(f, why):
        f = max(0, min(nframes - 1, int(round(f))))
        m[f] = (m[f] + " | " + why) if f in m and why not in m[f] else m.get(f, why)
    for s in tl.get("shots", []):
        add(s["f0"] + 1, f"{s['id']} start"); add((s["f0"] + s["f1"]) / 2, f"{s['id']} mid")
    for c in tl.get("contacts", []): add(c["t"] * fps, f"contact {c.get('who', '')} {c.get('door', '')}".strip())
    for e in tl.get("events", []): add(e.get("t0", 0) * fps, f"event {e.get('kind', '')}")
    for e in tl.get("effects", []): add((e["t0"] + e["t1"]) / 2 * fps, f"effect peak {e.get('kind', '')}")
    for e in tl.get("shakes", []): add((e["t0"] + e["t1"]) / 2 * fps, "shake")
    for i in tl.get("hud", []):
        if i.get("kind") == "caption": add((i["t0"] + 0.15) * fps, f"caption: {i.get('text', '')}")
        elif i.get("kind") in ("speedlines", "flash", "glitch"): add((i["t0"] + i["t1"]) / 2 * fps, i["kind"])
    for tname, keys in tl.get("tracks", {}).items() if isinstance(tl.get("tracks"), dict) else []:
        if ".ikwt." in tname:
            for k in keys:
                if k.get("v", 0) >= 1: add(k["t"] * fps, f"reach {tname}"); break
    return dict(sorted(m.items()))


def extract(video, frames, outdir, prefix):
    os.makedirs(outdir, exist_ok=True)
    sel = "+".join(f"eq(n\\,{f})" for f in frames)
    pat = os.path.join(outdir, f"{prefix}_%04d.png")
    subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-y", "-i", video, "-vf", f"select='{sel}'", "-fps_mode", "passthrough", pat], check=True)
    return [os.path.join(outdir, f"{prefix}_{i + 1:04d}.png") for i in range(len(frames))]


def dhash(img):
    a = np.asarray(img.convert("L").resize((9, 8), Image.LANCZOS), dtype=np.int16)
    return (a[:, 1:] > a[:, :-1]).flatten()


def sheet(cells, out, cols=4, w=180, h=320):
    LH = 44; rows = -(-len(cells) // cols); font = ImageFont.load_default()
    S = Image.new("RGB", (cols * w, rows * (h + LH)), (20, 20, 20)); d = ImageDraw.Draw(S)
    for i, (p, label) in enumerate(cells):
        x, y = (i % cols) * w, (i // cols) * (h + LH)
        S.paste(Image.open(p).convert("RGB").resize((w, h)), (x, y))
        words, line, lines = label.split(), "", []
        for wd in words:
            if len(line) + len(wd) > w // 6: lines.append(line); line = ""
            line += wd + " "
        lines.append(line); d.multiline_text((x + 3, y + h + 2), "\n".join(lines[:3]), fill=(255, 255, 255), font=font)
    S.save(out)


def review(story, film, out):
    tl = json.load(open(os.path.join(story, "timeline.json"))); info = probe(film); fps = info["fps"]; nframes = int(info["duration"] * fps)
    mom = key_moments(tl, tl.get("fps", fps), nframes); frames = list(mom)
    still_dir = os.path.join(out, "stills"); paths = extract(film, frames, still_dir, "k")
    not_computed = {"caption_over_face": "the timeline carries no head screen position (it exists only in telemetry); needs a telemetry pass",
                    "face_visible_fraction": "same reason: needs the telemetry ID pass"}
    clip, hashes = {}, {}
    for f, p in zip(frames, paths):
        im = Image.open(p).convert("RGB"); a = np.asarray(im)
        clip[f] = round(float((a.min(axis=2) >= CLIP_MIN).mean()), 4); hashes[f] = dhash(im)
    shots = [(s["id"], int((s["f0"] + s["f1"]) / 2)) for s in tl.get("shots", [])]
    mids = [(sid, min(frames, key=lambda f: abs(f - fm))) for sid, fm in shots]
    dups = []
    for i, (sa, fa) in enumerate(mids):
        for sb, fb in mids[i + 1:i + 3]:
            hd = int((hashes[fa] != hashes[fb]).sum())
            if hd <= DUP_HAMMING: dups.append({"shots": [sa, sb], "hamming": hd})
    # frozen runs: 3 fps samples with ~zero change while the timeline says something moves
    frozen = []
    tmp = os.path.join(out, "_t3fps"); os.makedirs(tmp, exist_ok=True)
    subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-y", "-i", film, "-vf", "fps=3,scale=90:160", os.path.join(tmp, "s_%05d.png")], check=True)
    sm = sorted(os.listdir(tmp)); prev, run0 = None, None
    for i, name in enumerate(sm):
        cur = np.asarray(Image.open(os.path.join(tmp, name)).convert("L"), dtype=np.float32)
        same = prev is not None and float(np.abs(cur - prev).mean()) < 0.25
        if same and run0 is None: run0 = i - 1
        if not same and run0 is not None:
            if (i - 1 - run0) / 3 >= FROZEN_S: frozen.append({"t0": round(run0 / 3, 2), "t1": round((i - 1) / 3, 2)})
            run0 = None
        prev = cur
    if run0 is not None and (len(sm) - 1 - run0) / 3 >= FROZEN_S: frozen.append({"t0": round(run0 / 3, 2), "t1": round((len(sm) - 1) / 3, 2)})
    shutil.rmtree(tmp)
    cells = [(p, f"{f / fps:.1f}s f{f} {mom[f]}") for f, p in zip(frames, paths)]
    for i in range(0, len(cells), 16): sheet(cells[i:i + 16], os.path.join(out, f"sheet_{i // 16 + 1}.png"))
    rub = json.load(open(RUBRIC)) if os.path.exists(RUBRIC) else {"missing": RUBRIC}
    res = {"film": film, "frames": nframes, "fps": fps, "key_moments": len(frames),
           "metrics": {"clipping_share_max": max(clip.values()) if clip else 0, "clipping_over_5pct": [f for f, v in clip.items() if v > 0.05],
                       "near_duplicate_shots": dups, "frozen_runs": frozen},
           "not_computed": not_computed, "moments": {str(f): mom[f] for f in frames}, "rubric": rub,
           "note": "Objective metrics only. Fill the rubric with an independent reviewer that sees the stills and sheets."}
    json.dump(res, open(os.path.join(out, "visual_review.json"), "w"), indent=1)
    return res


def compare(film, ref, out, n=12):
    os.makedirs(out, exist_ok=True); cells = []
    for tag, v in (("film", film), ("ref", ref)):
        info = probe(v); fps = info["fps"]; total = int(info["duration"] * fps)
        fr = [int(total * (i + 0.5) / n) for i in range(n)]
        for f, p in zip(fr, extract(v, fr, os.path.join(out, tag), tag)): cells.append((p, f"{tag} {f / fps:.1f}s"))
    film_c, ref_c = cells[:n], cells[n:]
    sheet([c for pair in zip(film_c, ref_c) for c in pair], os.path.join(out, "compare.png"), cols=4)
    return os.path.join(out, "compare.png")


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or a[0] not in ("review", "compare"): sys.exit(__doc__)
    if a[0] == "review":
        story, film = a[1], a[2]; out = a[a.index("--out") + 1] if "--out" in a else os.path.join(story, "review", "visual")
        r = review(story, film, out); print(json.dumps({k: r[k] for k in ("key_moments", "metrics", "not_computed")}, indent=1))
    else:
        print(compare(a[1], a[2], a[3], int(a[a.index("--n") + 1]) if "--n" in a else 12))
