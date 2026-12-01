#!/usr/bin/env python3
"""Numbers for a storyboard: is the picture bright, colourful and contrasty enough, and is the hero's colour on screen?

  frame_metrics.py <stills dir or video-frame dir> [--hero '#e63946'] [--json out.json]

Targets measured on the 6 reference videos (mean chroma 21-40, mean L* 39-60; bright toy looks 31-40, dusk/horror 21): mean chroma >= 24 for --look bright,
p95-p5 L* spread >= 45. Flags: GREY (chroma < 20), WASHED (mean L* > 78), DARK (mean L* < 28), FLAT (spread < 38).
Needs numpy and Pillow. Exit code 1 if more than 25% of stills carry a flag or the hero colour is missing from most stills.
"""
import argparse, glob, json, os, sys
import numpy as np
from PIL import Image


def lab(rgb):
    c = rgb / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    m = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = c @ m.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return 116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])


def hexrgb(h):
    h = h.lstrip("#")
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("dir"); ap.add_argument("--hero"); ap.add_argument("--json"); ap.add_argument("--look", choices=["bright", "moody"], default="bright")
    a = ap.parse_args()
    files = sorted(f for f in glob.glob(os.path.join(a.dir, "*.jpg")) + glob.glob(os.path.join(a.dir, "*.png"))
                   if "sheet" not in os.path.basename(f))
    if not files:
        sys.exit(f"no stills in {a.dir}")
    hero_lab = None
    if a.hero:
        hl = lab(hexrgb(a.hero)[None, None, :]); hero_lab = np.array([hl[0][0, 0], hl[1][0, 0], hl[2][0, 0]])
    rows, flagged, hero_hits = [], 0, 0
    for f in files:
        im = Image.open(f).convert("RGB"); im.thumbnail((270, 480))
        L, A, B = lab(np.asarray(im, float))
        C = np.hypot(A, B)
        mean_l, chroma = float(L.mean()), float(C.mean())
        spread = float(np.percentile(L, 95) - np.percentile(L, 5))
        flags = []
        grey, dark = (20, 28) if a.look == "bright" else (14, 18)   # moody (dusk, night, horror) allows less chroma and a darker picture
        if chroma < grey: flags.append("GREY")
        if mean_l > 78: flags.append("WASHED")
        if mean_l < dark: flags.append("DARK")
        if spread < 38: flags.append("FLAT")
        hero = None
        if hero_lab is not None:
            d = np.sqrt((L - hero_lab[0]) ** 2 + (A - hero_lab[1]) ** 2 + (B - hero_lab[2]) ** 2)
            hero = float((d < 18).mean())
            hero_hits += hero >= 0.004
        flagged += bool(flags)
        rows.append({"file": os.path.basename(f), "L": round(mean_l, 1), "chroma": round(chroma, 1), "spread": round(spread, 1),
                     "hero_share": None if hero is None else round(hero, 4), "flags": flags})
        print(f"{os.path.basename(f):22} L {mean_l:5.1f}  chroma {chroma:5.1f}  spread {spread:5.1f}"
              + ("" if hero is None else f"  hero {hero*100:4.1f}%") + ("  " + ",".join(flags) if flags else ""))
    n = len(rows)
    summ = {"stills": n, "mean_L": round(np.mean([r["L"] for r in rows]), 1), "mean_chroma": round(np.mean([r["chroma"] for r in rows]), 1),
            "flagged": flagged, "hero_in": hero_hits if a.hero else None}
    print("SUMMARY", json.dumps(summ))
    bad = flagged / n > 0.25 or (a.hero and hero_hits / n < 0.3)
    if a.json:
        json.dump({"summary": summ, "rows": rows}, open(a.json, "w"), indent=1)
    if bad:
        print("FAIL: too many flagged stills or the hero colour is missing from most of them")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
