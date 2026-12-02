#!/usr/bin/env python3
"""Studio patch for the installed v3.8 engine: the camera moves only when the plan says so, and never tilts.

  patch_engine.py <workspace>            apply (idempotent; keeps *.orig next to each file)
  patch_engine.py <workspace> --check    report whether it is applied

What the stock engine does: every shot gets a random zoom (3-24%), a sideways slide, a lift and, on 40% of shots, a 4-8 degree
Dutch tilt (lib/blocky/direct.js, the "OG camera" block). A planned film cannot be directed with that: the camera moves in every
cut and the picture rolls. After the patch a shot moves according to its "dolly" field and never rolls:

  "dolly": "still" | "hold" | "push_slow" | "push" | "push_fast" | "pull_slow" | "pull" | "slide_left" | "slide_right" | "rise"
  "dolly": { "zoom": 0.03, "slide": 0.0, "lift": 0.0 }      zoom = fraction of the view per second (+ in, - out);
                                                           slide / lift = fraction of the camera distance per second
No "dolly" = a barely visible 1.2%/s push so a frame is never frozen dead. The engine's own checks (people kept whole in frame,
nothing between camera and subject) still run after the move.
"""
import os, re, shutil, sys

DOLLY = ("const DOLLY = { still: { zoom: 0 }, hold: { zoom: 0.008 }, push_slow: { zoom: 0.018 }, push: { zoom: 0.03 }, push_fast: { zoom: 0.06 }, "
         "pull_slow: { zoom: -0.018 }, pull: { zoom: -0.03 }, slide_left: { zoom: 0.008, slide: -0.03 }, slide_right: { zoom: 0.008, slide: 0.03 }, "
         "rise: { zoom: 0.008, lift: 0.03 } }   // studio patch: planned camera moves\n")

NEW_DRIFT = """if (d.drift !== false && !state.insert) {   // studio patch: the camera moves only as the plan's "dolly" says, and never rolls
        const MS = d.moveSpec ?? {}, u = Math.max(0, d.u), e = u < 0.6 ? u * u / 1.2 : u - 0.3   // eases in over 0.6 s, then a steady glide
        const dx = pos[0] - look[0], dz = pos[2] - look[2], dist = Math.hypot(dx, dz) || 1
        fov = fov / (1 + (MS.zoom ?? 0.012) * e)
        const tr = (MS.slide ?? 0) * dist * e, px = dz / dist, pz = -dx / dist, lift = (MS.lift ?? 0) * dist * e
        pos = [pos[0] + px * tr, pos[1] + lift, pos[2] + pz * tr]; look = [look[0] + px * tr * 0.6, look[1], look[2] + pz * tr * 0.6]
        roll = 0 }"""


def edit(path, fn):
    s = open(path, encoding="utf-8").read(); t = fn(s)
    if t != s:
        if not os.path.exists(path + ".orig"): shutil.copy(path, path + ".orig")
        open(path, "w", encoding="utf-8").write(t)
    return t != s


def main():
    ws = sys.argv[1]; check = "--check" in sys.argv
    f_plan, f_dir, f_dd = (os.path.join(ws, p) for p in ("plan-scene.mjs", "lib/blocky/director.js", "lib/blocky/direct.js"))
    for f in (f_plan, f_dir, f_dd):
        if not os.path.exists(f): sys.exit(f"not a v3.8 workspace: {f} missing")
    state = {
        "plan-scene.mjs": "dolly: ((p) =>" in open(f_plan, encoding="utf-8").read(),
        "director.js": "d.moveSpec = cam?.dolly" in open(f_dir, encoding="utf-8").read(),
        "direct.js": "studio patch: the camera moves only" in open(f_dd, encoding="utf-8").read()}
    if check:
        print(state); sys.exit(0 if all(state.values()) else 1)

    def p1(s):
        if "const DOLLY = {" not in s:
            s = s.replace("const DIRECTED = story.directed === true", "const DIRECTED = story.directed === true\n" + DOLLY, 1)
        if "dolly: ((p) =>" not in s:
            a = "camera: s.camera ?? 'front', frame: s.frame ?? 'medium', over: s.over ?? null }"
            if a not in s: sys.exit("plan-scene.mjs: anchor for S.cam not found (engine version differs)")
            s = s.replace(a, a[:-2] + ", dolly: ((p) => (typeof p === 'string' ? (DOLLY[p] ?? (() => { throw new Error(`shot \"dolly\": \"${p}\" is not one of ${Object.keys(DOLLY).join(', ')}`) })()) : p ?? null))(s.dolly) }", 1)
        return s

    def p2(s):
        a = "        const cam = sh.cam\n"
        if "d.moveSpec = cam?.dolly" not in s:
            if a not in s: sys.exit("director.js: anchor 'const cam = sh.cam' not found")
            s = s.replace(a, a + "        d.moveSpec = cam?.dolly ?? null   // studio patch: this shot's planned camera move\n", 1)
        return s

    def p3(s):
        if "studio patch: the camera moves only" in s: return s
        m = re.search(r"if \(d\.drift !== false && !state\.insert\) \{.*?roll = \(dutch \+ flip \* \(1 \+ 2\.5 \* h\(7\)\) \* e\) \* Math\.PI / 180 \}", s, re.S)
        if not m: sys.exit("direct.js: the drift block was not found (engine version differs)")
        return s[:m.start()] + NEW_DRIFT + s[m.end():]

    ch = [edit(f_plan, p1), edit(f_dir, p2), edit(f_dd, p3)]
    print("patched" if any(ch) else "already patched", "(dolly presets: " + ", ".join(re.findall(r"(\w+): \{ zoom", DOLLY)) + ")")


if __name__ == "__main__":
    main()
