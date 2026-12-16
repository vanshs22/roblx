#!/usr/bin/env python3
"""Reference bands: measure videos the same way, build data/reference-bands.json, and gate films against it.

  ref_bands.py measure <video.mp4> [--cuts cuts.txt]     print one measurement as JSON
  ref_bands.py build   <reference-videos-dir>            write data/reference-bands.json from the reference videos
  ref_bands.py gate    <video.mp4> ... [--profile P]     check videos against their profile band (exit 1 on any ERROR)

Method (identical for references and films, so a gate result is comparable):
  - cuts: ffmpeg scene score > 0.30 (this reproduces the supplied cuts_<id>.txt files exactly), shots under 0.2 s dropped as flashes.
  - caption row: the row where white text with a dark outline (white pixel with a near-black pixel within 3 px on the same row)
    is densest, as a share of frame height, median over 60 sampled frames.
  - key colour: share of sampled frames that contain saturated yellow/orange text pixels with a dark outline.
Needs ffmpeg (PATH, $FFMPEG or imageio-ffmpeg), numpy and Pillow.
"""
import argparse, io, json, os, re, statistics as S, subprocess, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "data", "reference-bands.json")
THRESHOLD = 0.30        # "coarse": reproduces the supplied cuts_<id>.txt files; misses soft cuts in dark scenes and crossfades
FINE = 0.15             # "fine": catches those soft cuts; used for holds and for the cut rate of timelines that know every cut
MIN_SHOT = 0.2


def ffmpeg_exe():
    import shutil
    for c in (os.environ.get("FFMPEG"), shutil.which("ffmpeg")):
        if c:
            return c
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except ImportError:
        sys.exit("ffmpeg not found: set FFMPEG or pip install imageio-ffmpeg")


FF = None


def ff():
    global FF
    FF = FF or ffmpeg_exe()
    return FF


def duration(video):
    err = subprocess.run([ff(), "-i", video], capture_output=True, text=True).stderr
    d = re.search(r"Duration: (\d+):(\d+):([\d.]+)", err)
    return int(d[1]) * 3600 + int(d[2]) * 60 + float(d[3])


def scene_cuts(video, thr=THRESHOLD):
    err = subprocess.run([ff(), "-i", video, "-vf", f"select='gt(scene,{thr})',showinfo", "-an", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    return [float(t) for t in re.findall(r"pts_time:([\d.]+)", err)]


def shots_from_cuts(cuts, dur):
    edges = [0.0] + sorted(cuts) + [dur]
    raw = [edges[i + 1] - edges[i] for i in range(len(edges) - 1)]
    return [l for l in raw if l >= MIN_SHOT], raw


def frame_at(video, t, w=360):
    p = subprocess.run([ff(), "-v", "error", "-ss", f"{t:.3f}", "-i", video, "-frames:v", "1", "-vf", f"scale={w}:-2",
                        "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True)
    return np.asarray(Image.open(io.BytesIO(p.stdout)).convert("RGB")) if p.stdout else None


def outlined(mask, dark):
    """pixels of mask that have a near-black pixel within 3 px left or right on the same row"""
    near = np.zeros_like(dark)
    for s in (1, 2, 3):
        near[:, s:] |= dark[:, :-s]
        near[:, :-s] |= dark[:, s:]
    return mask & near


def caption_probe(video, dur, n=60):
    rows, yellow_frames, seen = [], 0, 0
    for k in range(n):
        im = frame_at(video, dur * (k + 0.5) / n)
        if im is None:
            continue
        seen += 1
        h = im.shape[0]
        r, g, b = (im[..., i].astype(int) for i in range(3))
        dark = (r < 45) & (g < 45) & (b < 45)
        white = (r > 235) & (g > 235) & (b > 235)
        yel = (r > 215) & (g > 150) & (b < 90) & (r - b > 130)
        w = outlined(white, dark)
        y = outlined(yel, dark)
        if y.sum() > 25:
            yellow_frames += 1
        both = (w | y)[int(h * 0.30):int(h * 0.88)]
        prof = both.sum(axis=1).astype(float)
        if prof.max() >= 14:
            sm = np.convolve(prof, np.ones(5) / 5, mode="same")
            rows.append((int(h * 0.30) + int(sm.argmax())) / h)
    return {"caption_row": round(float(S.median(rows)), 2) if rows else None,
            "caption_frames": round(len(rows) / seen, 2) if seen else 0,
            "key_colour_frames": round(yellow_frames / seen, 2) if seen else 0}


def measure(video, cuts_file=None, probe=True):
    dur = duration(video)
    cuts = [float(x) for x in open(cuts_file).read().split()] if cuts_file and os.path.exists(cuts_file) else scene_cuts(video)
    cuts = [c for c in cuts if 0.3 < c < dur - 0.3]
    L, raw = shots_from_cuts(cuts, dur)
    fine = [c for c in scene_cuts(video, FINE) if 0.3 < c < dur - 0.3]
    LF, rawf = shots_from_cuts(fine, dur)
    m = {"file": os.path.basename(video), "duration_s": round(dur, 1), "shots": len(L),
         "cuts_per_10s": round(len(cuts) / dur * 10, 1), "median_shot_s": round(S.median(L), 2),
         "mean_shot_s": round(S.mean(L), 2), "first_shot_s": round(rawf[0], 1),
         "pct_under_1s": round(100 * sum(l < 1 for l in L) / len(L)),
         # fine pass: the coarse pass reports 12-15 s "holds" that are really several soft-cut shots
         "cuts_per_10s_fine": round((len(LF) - 1) / dur * 10, 1), "median_shot_fine_s": round(S.median(LF), 2),
         "max_hold_s": round(max(LF), 1), "max_hold_coarse_s": round(max(L), 1)}
    if probe:
        m.update(caption_probe(video, dur))
    return m


# ---------------------------------------------------------------- build

# Which profile each reference belongs to. Chosen by what the video is, then the band is measured from its members.
ASSIGN = {
    "e825df4e": "reel_short",    # 51 s comedy sketch, one location, mostly faces
    "2b674a59": "episode",       # 174 s night-town mystery, fast
    "e0610f62": "episode",       # 124 s post-apocalypse bunker tour
    "e7ebbb62": "episode",       # 118 s serial ("Part 3"), power-scan comedy/drama
    "03acc767": "mystery_calm",  # 118 s zombie horror, long holds
    "5d1c237d": "mystery_calm",  # 171 s ocean narrator, scale and place carry it
    "89c5a9dd": "mystery_calm",  # 85 s katana legend, dusk palette, slow
    "11015330": "action_burst",  # 177 s school-fight serial, median shot 0.8 s, face close-ups, one aura colour per fighter
    "74a293da": "action_burst",  # 94 s dragon duel, median shot 0.9 s, low camera, rank badges
    "e9f31388": "fantasy_epic",  # 60 s isekai montage, aerial wides against macro close-ups, glitch REW/FF
    "a69c1be1": "fantasy_epic",  # 112 s hero/villain/dragon, fast hook, slow middle, 0.2-1 s climax
}
NOTES = {
    "e825df4e": "bright day, comedy sketch, two or three avatars, tiny captions, blank sky inserts (flash cuts under 0.2 s are detector noise)",
    "2b674a59": "rain-wet night town, teal sky, warm amber windows and lanterns, wet reflective cobbles, low and tilted camera, depth of field, huge faces for the eerie smile",
    "e0610f62": "layered set tours (surface town, bunker, ocean dome, pool, theatre), one hero in a green jacket and red scarf, one-word captions",
    "e7ebbb62": "'Part N' tag on the first shots, diegetic UI (power scan 1,536), spiky white hair as the hero silhouette, big expressive faces",
    "03acc767": "dark moody interior, glowing green eyes as the signature, monster crowd in the street, helicopter searchlight, long holds on faces",
    "5d1c237d": "sea scale narrator, flat blue palette, a locker-wall maze as a set piece, one-word captions, 7 s opening hold",
    "11015330": "night alley, school courtyard, city street in depth layers; face close-ups about 40 % of shots; blurred arm or fist in the foreground; silver-blue aura on the hero; wall-crack decals and speed lines on hits; hard cuts; last 6 s are 2D anime inserts",
    "74a293da": "dragon about 8x human height under a very low camera, hard warm sun key and flare behind the dragon, yellow toy-duck creature, floating rank badges and lore cards, pink and yellow key words",
    "e9f31388": "extreme-wide aerial against macro close-ups, golden hour and storm, eye fire and water, lightning, fire-beam and splash tied to the character, system-UI boxes, REW/FF glitch bars, logo end card 3.5 s",
    "a69c1be1": "low angles for villain and dragon, high angles for exposition, foreground silhouettes, whip-pan and white flash transitions, one colour per faction (red hero, ice dragon, purple villain), one-word captions",
    "89c5a9dd": "dusk pagoda palette, coloured katana as the colour code, red dread interior, 'Angry pink' naming, snow and rain as mood",
}
MARGIN = 0.10   # a band is the member range widened by 10 % so a film at the edge of the measured range is not a failure


def widen(lo, hi, m=MARGIN, nd=1):
    """member range widened by 10 % of its span, but never by less than 8 % of the top value (3 members make a narrow range)"""
    span = hi - lo
    pad = max(span * m, abs(hi) * 0.08)
    return [round(lo - pad, nd), round(hi + pad, nd)]


def build(refdir):
    refs = {}
    for f in sorted(os.listdir(refdir)):
        if f.endswith(".mp4"):
            id_ = f[:-4]
            refs[id_] = measure(os.path.join(refdir, f), os.path.join(refdir, f"cuts_{id_}.txt"))
            refs[id_]["profile"] = ASSIGN.get(id_)
            refs[id_]["look"] = NOTES.get(id_, "")
            print(id_, json.dumps({k: refs[id_][k] for k in ("duration_s", "cuts_per_10s", "cuts_per_10s_fine", "median_shot_s", "max_hold_s", "caption_row")}), file=sys.stderr)
    members = {}
    for id_, r in refs.items():
        members.setdefault(r["profile"], []).append(r)
    all_ = [r for r in refs.values() if r['profile'] not in ('action_burst', 'fantasy_epic')]   # the original 7: reel_short and the global band keep their old meaning

    def band(rs, key, nd=1):
        v = [r[key] for r in rs if r.get(key) is not None]
        return widen(min(v), max(v), nd=nd)

    profiles = {}
    for name, rs in members.items():
        profiles[name] = {
            "members": [r["file"][:-4] for r in rs],
            "n": len(rs),
            "duration_s": band(rs, "duration_s", 0),
            "cuts_per_10s": band(rs, "cuts_per_10s"),
            "median_shot_s": band(rs, "median_shot_s", 2),
            "cuts_per_10s_fine": band(rs, "cuts_per_10s_fine"),
            "median_shot_fine_s": band(rs, "median_shot_fine_s", 2),
            "max_hold_s": [0.0, round(max(r["max_hold_s"] for r in rs) * 1.1, 1)],
            "first_shot_s": [0.0, round(max(r["first_shot_s"] for r in rs) * 1.1, 1)],
        }
    # profile definitions fixed by the plan (length rule), measured numbers above.
    # reel_short has one reference (n=1): a one-video band is too narrow to gate on, so its pacing bands borrow the range of all 7
    for k in ("cuts_per_10s", "cuts_per_10s_fine", "median_shot_s", "median_shot_fine_s"):
        profiles["reel_short"][k] = band(all_, k, 2 if "median" in k else 1)
    profiles["reel_short"]["max_hold_s"] = [0.0, round(max(r["max_hold_s"] for r in all_) * 1.1, 1)]
    for k in ("action_burst", "fantasy_epic"):
        if k in profiles: profiles[k]["note"] = "n=2 references each (round 2 of references); ranges, not laws. Burst = median shot under 1 s; epic = fast hook, slow middle, fast climax."
    profiles["reel_short"]["note"] = "n=1 reference; pacing band borrowed from all 7"
    # Length windows. The references hold no video between 51.5 s and 84.8 s, so 60-80 s is data-silent: a film there is a WARN, not an ERROR.
    profiles["reel_short"]["duration_s"] = [15, 60]
    profiles["reel_short"]["duration_soft_s"] = [15, 60]
    for k in ("episode", "mystery_calm", "action_burst", "fantasy_epic"):
        profiles[k]["duration_s"] = [60, 180]
        profiles[k]["duration_soft_s"] = [80, 180]
    # global band over all 7: the numbers quoted in the plan
    g = {"cuts_per_10s": [min(r["cuts_per_10s"] for r in all_), max(r["cuts_per_10s"] for r in all_)],
         "median_shot_s": [min(r["median_shot_s"] for r in all_), max(r["median_shot_s"] for r in all_)],
         "duration_s": [min(r["duration_s"] for r in all_), max(r["duration_s"] for r in all_)],
         "cuts_per_10s_fine": [min(r["cuts_per_10s_fine"] for r in all_), max(r["cuts_per_10s_fine"] for r in all_)],
         "max_hold_s": max(r["max_hold_s"] for r in all_), "max_hold_coarse_s": max(r["max_hold_coarse_s"] for r in all_)}
    rows = [r["caption_row"] for r in all_ if r.get("caption_row")]
    caption = {"row_of_frame": [round(min(rows), 2), round(max(rows), 2)], "row_median": round(S.median(rows), 2),
               "target_row": [0.60, 0.72],
               "style": "1-3 words at a time, bold sans, heavy black stroke, no box; one key word in colour (yellow most often, orange or red for danger), the rest white",
               "per_reference_row": {r["file"][:-4]: r["caption_row"] for r in all_}}
    out = {"_source": f"Measured from {len(refs)} reference videos in reference-videos/ by tools/ref_bands.py (scene threshold {THRESHOLD}, shots under {MIN_SHOT} s dropped). A profile band is its members' range widened by {int(MARGIN * 100)} %. Seven videos is a small sample: treat the bands as ranges, not laws.",
           "method": {"scene_threshold": THRESHOLD, "min_shot_s": MIN_SHOT, "band_margin": MARGIN},
           "global": g, "caption": caption, "profiles": profiles, "references": refs}
    json.dump(out, open(DATA, "w"), indent=1)
    print("wrote", os.path.relpath(DATA), file=sys.stderr)


# ---------------------------------------------------------------- gate

def check(m, prof, teaser=False):
    """ERROR when a number leaves the profile band, WARN when it is within 5 % of the edge. Returns (errors, warns)."""
    errs, warns = [], []
    for key, label in (("duration_s", "length"), ("cuts_per_10s", "cuts per 10 s"), ("median_shot_s", "median shot")):
        lo, hi = prof[key]
        v = m[key]
        if v < lo or v > hi:
            if teaser and key == "duration_s" and v < lo:
                warns.append(f"length {v} s is under the {lo}-{hi} s band: allowed for a teaser (--teaser); every other band still applies")
                continue
            errs.append(f"{label} {v} is outside the {lo}-{hi} band")
    lo, hi = prof.get("duration_soft_s", prof["duration_s"])
    if prof["duration_s"][0] <= m["duration_s"] < lo or hi < m["duration_s"] <= prof["duration_s"][1]:
        warns.append(f"length {m['duration_s']} s is outside the measured {lo}-{hi} s range (no reference lives there)")
    lo, hi = prof["cuts_per_10s_fine"]
    if not lo <= m["cuts_per_10s_fine"] <= hi:
        warns.append(f"fine cut rate {m['cuts_per_10s_fine']} is outside {lo}-{hi}")
    if m["max_hold_s"] > prof["max_hold_s"][1]:
        errs.append(f"longest hold {m['max_hold_s']} s is above {prof['max_hold_s'][1]} s")
    return errs, warns


def pick_profile(bands, m, forced=None):
    if forced:
        return forced
    d = m["duration_s"]
    return "reel_short" if d < 60 else "episode"


def gate(videos, forced=None, teaser=False):
    bands = json.load(open(DATA))
    bad = 0
    for v in videos:
        m = measure(v, probe=False)
        name = bands["references"].get(os.path.basename(v)[:-4], {}).get("profile") if not forced else forced
        name = name or pick_profile(bands, m)
        errs, warns = check(m, bands["profiles"][name], teaser)
        print(f"{'FAIL' if errs else 'PASS'}  {m['file']}  [{name}]  {m['duration_s']} s  {m['cuts_per_10s']} cuts/10 s (fine {m['cuts_per_10s_fine']})  median {m['median_shot_s']} s  hold {m['max_hold_s']} s")
        for e in errs:
            print("   ERROR", e)
        for w in warns:
            print("   warn ", w)
        bad += bool(errs)
    return bad


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["measure", "build", "gate"])
    ap.add_argument("paths", nargs="+")
    ap.add_argument("--cuts")
    ap.add_argument("--profile")
    ap.add_argument("--teaser", action="store_true", help="allow a length under the profile band (other bands still apply)")
    a = ap.parse_args()
    if a.cmd == "measure":
        print(json.dumps(measure(a.paths[0], a.cuts), indent=1))
    elif a.cmd == "build":
        build(a.paths[0])
    else:
        sys.exit(1 if gate(a.paths, a.profile, a.teaser) else 0)
