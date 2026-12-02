#!/usr/bin/env python3
"""Motion audit: is the camera smooth, are the cuts natural, do people jitter?

  motion_audit.py <video.mp4> [more...] [--json out.json] [--shots]

Tracks features between consecutive frames (RANSAC similarity transform) to recover the camera path inside each shot:
  zoom      total zoom in the shot (%) and the fastest single-frame zoom (a "snap")
  wobble    direction reversals per second of the horizontal / vertical pan (the "left and right" wobble)
  jerk      RMS of the second difference of the path, in px per frame^2 (smooth eases are near 0)
  jitter    side-to-side reversals per second of things that move differently from the camera (characters)
  jump_cuts cuts where the last frame of one shot and the first of the next look almost the same (same framing)
  fps       a draft render at 15 fps looks choppy whatever else is true
Needs numpy, opencv-python-headless and ffmpeg. Thresholds live in data/profiles.json motion_gate (from the references).
"""
import json, os, re, shutil, subprocess, sys
import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))


def ffmpeg():
    for c in (os.environ.get("FFMPEG"), shutil.which("ffmpeg"), os.path.join(HERE, "..", "..", "tools", "bin", "ffmpeg")):
        if c and os.path.exists(c):
            return c
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


FF = ffmpeg()
W, H = 216, 384


def probe_fps(path):
    e = subprocess.run([FF, "-i", path], capture_output=True, text=True).stderr
    m = re.search(r"([\d.]+) fps", e)
    return float(m[1]) if m else 30.0


def read(path, fps):
    p = subprocess.run([FF, "-v", "error", "-i", path, "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"], capture_output=True)
    a = np.frombuffer(p.stdout, np.uint8)
    n = len(a) // (W * H)
    return a[: n * W * H].reshape(n, H, W)


def cut_times(path, dur):
    e = subprocess.run([FF, "-i", path, "-vf", "select='gt(scene,0.22)',showinfo", "-an", "-f", "null", "-"], capture_output=True, text=True).stderr
    return [t for t in map(float, re.findall(r"pts_time:([\d.]+)", e)) if 0.3 < t < dur - 0.3]


def reversals(v, amp):
    """sign changes of a smoothed velocity, ignoring wiggles smaller than amp"""
    if len(v) < 5:
        return 0
    k = np.ones(5) / 5
    s = np.convolve(v, k, mode="same")[2:-2]
    sg = np.sign(np.where(np.abs(s) < amp, 0, s))
    sg = sg[sg != 0]
    return int((np.diff(sg) != 0).sum()) if len(sg) > 1 else 0


def audit(path, per_shot=False):
    fps = probe_fps(path)
    g = read(path, fps)
    n = len(g); dur = n / fps
    cuts = cut_times(path, dur)
    cutf = {int(round(t * fps)) + o for t in cuts for o in (-1, 0, 1)}
    edges = [0] + [int(round(t * fps)) for t in cuts] + [n]
    shots = [(edges[i], edges[i + 1]) for i in range(len(edges) - 1) if edges[i + 1] - edges[i] >= 6]
    feat = dict(maxCorners=140, qualityLevel=0.01, minDistance=7, blockSize=7)
    rows = []
    for a, b in shots:
        dx = []; dy = []; dz = []; rot = []; jit = []; Ts = {}
        for i in range(a, b - 1):
            if i in cutf or i + 1 in cutf:
                continue
            p0 = cv2.goodFeaturesToTrack(g[i], mask=None, **feat)
            if p0 is None or len(p0) < 12:
                continue
            p1, st, _ = cv2.calcOpticalFlowPyrLK(g[i], g[i + 1], p0, None, winSize=(17, 17), maxLevel=2)
            ok = st.ravel() == 1
            if ok.sum() < 12:
                continue
            M, inl = cv2.estimateAffinePartial2D(p0[ok], p1[ok], method=cv2.RANSAC, ransacReprojThreshold=1.5)
            if M is None:
                continue
            s = float(np.hypot(M[0, 0], M[1, 0])); r = float(np.arctan2(M[1, 0], M[0, 0]))
            Ts[i] = M
            dx.append(float(M[0, 2])); dy.append(float(M[1, 2])); dz.append(np.log(max(s, 1e-3))); rot.append(r)
            q0 = p0[ok].reshape(-1, 2); q1 = p1[ok].reshape(-1, 2); inl = inl.ravel().astype(bool)
            pred = q0 @ M[:, :2].T + M[:, 2]
            res = (q1 - pred)[~inl]                              # things that do not move with the camera
            jit.append(float(res[:, 0].mean()) if len(res) >= 4 else 0.0)
        if len(dx) < 6:
            continue
        sec = (b - a) / fps
        dx, dy, dz, rot, jit = map(np.array, (dx, dy, dz, rot, jit))
        cam = np.stack([np.cumsum(dx), np.cumsum(dy)])
        jerk = float(np.sqrt((np.diff(cam, 2, axis=1) ** 2).mean())) if cam.shape[1] > 3 else 0.0
        zoom_pct = float((np.exp(dz.sum()) - 1) * 100)
        # drift: cancel the camera's own motion over one second, then see how much the picture still changed
        # (a character that collapses, a camera that swings round, a post that wipes across the frame)
        wsz = max(4, int(fps * 0.8)); dmax = 0.0; dat = a
        for i0 in range(a, b - wsz, max(1, wsz // 3)):
            if any((j not in Ts) for j in range(i0, i0 + wsz)):
                continue
            T = np.eye(3)
            for j in range(i0, i0 + wsz):
                T = np.vstack([Ts[j], [0, 0, 1]]) @ T
            warped = cv2.warpAffine(g[i0], T[:2], (W, H), flags=cv2.INTER_LINEAR, borderValue=0)
            valid = cv2.warpAffine(np.ones((H, W), np.uint8) * 255, T[:2], (W, H)) > 250
            valid = cv2.erode(valid.astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool)
            if valid.mean() < 0.35:
                continue
            u = warped[valid].astype(np.float32); v = g[i0 + wsz][valid].astype(np.float32)
            u -= u.mean(); v -= v.mean()
            ncc = float(u @ v / (np.linalg.norm(u) * np.linalg.norm(v) + 1e-6))
            if 1 - ncc > dmax: dmax, dat = 1 - ncc, i0
        rows.append({
            "drift": round(dmax, 3), "drift_at": round(dat / fps, 1),
            "start": round(a / fps, 2), "sec": round(sec, 2), "zoom_pct": round(zoom_pct, 1), "zoom_rate": round(zoom_pct / sec, 1),
            "zoom_snap": round(float(np.abs(dz).max()) * 100, 2),
            "pan_px": round(float(np.hypot(dx.sum(), dy.sum())), 1), "wobble_x": round(reversals(dx, 0.25) / sec, 2), "wobble_y": round(reversals(dy, 0.25) / sec, 2),
            "jerk": round(jerk, 3), "rot_deg": round(float(np.degrees(rot.sum())), 1),
            "char_jitter": round(reversals(jit, 0.18) / sec, 2), "char_motion": round(float(np.abs(jit).mean()), 3),
        })
    # jump cuts: last frame before a cut vs first frame after it, tiny and normalised
    jc = 0; sims = []
    for t in cuts:
        i = int(round(t * fps))
        if 2 <= i < n - 2:
            A = cv2.resize(g[i - 2], (24, 42)).astype(np.float32).ravel(); B = cv2.resize(g[i + 1], (24, 42)).astype(np.float32).ravel()
            A -= A.mean(); B -= B.mean(); c = float(A @ B / (np.linalg.norm(A) * np.linalg.norm(B) + 1e-6)); sims.append(c)
            jc += c > 0.82
    def med(k): return round(float(np.median([r[k] for r in rows])), 2) if rows else None
    def p90(k): return round(float(np.percentile([r[k] for r in rows], 90)), 2) if rows else None
    out = {"file": os.path.basename(path), "fps": fps, "sec": round(dur, 1), "shots": len(shots), "tracked": len(rows),
           "zoom_rate_med": med("zoom_rate"), "zoom_snap_p90": p90("zoom_snap"), "wobble_x_p90": p90("wobble_x"), "wobble_y_p90": p90("wobble_y"),
           "jerk_med": med("jerk"), "jerk_p90": p90("jerk"), "char_jitter_p90": p90("char_jitter"), "drift_p90": p90("drift"), "drift_max": round(float(max([r["drift"] for r in rows] or [0])), 3), "jump_cuts": int(jc), "cuts": len(cuts),
           "shots_zoom_out_pct": round(100 * float(np.mean([r["zoom_pct"] < -1 for r in rows])), 0) if rows else None}
    if per_shot:
        out["rows"] = rows
    return out


if __name__ == "__main__":
    argv = sys.argv[1:]; jp = argv[argv.index("--json") + 1] if "--json" in argv else None
    paths = [a for a in argv if not a.startswith("--") and a != jp]
    res = [audit(p, "--shots" in argv) for p in paths]
    keys = ["file", "fps", "sec", "shots", "zoom_rate_med", "zoom_snap_p90", "wobble_x_p90", "wobble_y_p90", "jerk_med", "jerk_p90", "char_jitter_p90", "drift_p90", "drift_max", "jump_cuts", "cuts"]
    print(" | ".join(keys))
    for r in res:
        print(" | ".join(str(r[k]) for k in keys))
        if "--shots" in argv:
            for x in r["rows"]:
                print("   ", x)
    if "--gate" in argv:
        gp = os.path.join(HERE, "..", "data", "profiles.json")
        G = json.load(open(gp)).get("motion_gate")
        if not G:
            sys.exit("no motion_gate in profiles.json yet: calibrate on the references first")
        bad = []
        for r in res:
            if r["fps"] < G["fps_min"]: bad.append(f"{r['file']}: {r['fps']} fps < {G['fps_min']} (a --draft render is choppy; render full frame rate)")
            for k in ("zoom_snap_p90", "wobble_x_p90", "wobble_y_p90", "jerk_p90", "char_jitter_p90", "drift_p90"):
                if r[k] is not None and r[k] > G[k]: bad.append(f"{r['file']}: {k} {r[k]} > {G[k]}")
            if r["cuts"] and r["jump_cuts"] / r["cuts"] > G["jump_cut_share_max"]: bad.append(f"{r['file']}: {r['jump_cuts']} of {r['cuts']} cuts are jump cuts (same framing on both sides)")
        print("MOTION GATE FAIL\n  " + "\n  ".join(bad) if bad else "MOTION GATE PASS")
        if bad: sys.exit(1)
    if jp:
        json.dump(res, open(jp, "w"), indent=1)
