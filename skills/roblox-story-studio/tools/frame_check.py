#!/usr/bin/env python3
"""Storyboard frame analysis.

  frame_check.py <story.json> <stills dir> [--sheet out.jpg]

Stills are named beatNN-K.jpg (line NN, shot K). Checks that need no guessing about what is in the picture:
  jump      a still looks almost the same as the one before it (correlation > 0.86): the cut reads as a jump cut
  repeat    the same subject, camera side and frame three shots in a row
  flat      a still with almost no contrast (a wall of one colour: the camera is inside or against something)
  sameface  the same face on the same person in two consecutive shots (the plan should change it on the cut or a word)
--sheet writes a labelled contact sheet: every still with line.shot, the subject, camera and frame, each face, each gesture,
and the words spoken at the cut. Review it as the sound-off check: would someone who never read the script say the line?
Exit 1 on any FAIL (flat); WARN lines are advice. Needs numpy, opencv-python-headless, Pillow.
"""
import json, os, sys
import cv2
import numpy as np

out = []


def say(level, msg):
    out.append(level); print(f"{level:4} {msg}")


def corr(a, b):
    A = cv2.resize(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY), (27, 48)).astype(np.float32).ravel(); B = cv2.resize(cv2.cvtColor(b, cv2.COLOR_BGR2GRAY), (27, 48)).astype(np.float32).ravel()
    A -= A.mean(); B -= B.mean()
    return float(A @ B / (np.linalg.norm(A) * np.linalg.norm(B) + 1e-6))


def sheet(items, path, cols=6):
    from PIL import Image, ImageDraw
    cw, ch, tx = 200, 356, 74
    rows = (len(items) + cols - 1) // cols
    S = Image.new("RGB", (cols * cw, rows * (ch + tx)), "white"); d = ImageDraw.Draw(S)
    for i, (f, lab) in enumerate(items):
        x, y = (i % cols) * cw, (i // cols) * (ch + tx)
        S.paste(Image.open(f).convert("RGB").resize((cw, ch)), (x, y))
        for j, t in enumerate(lab):
            d.text((x + 3, y + ch + 2 + j * 11), t[:34], fill="black")
    S.save(path, quality=85)


def main():
    story = json.load(open(sys.argv[1])); dr = sys.argv[2]
    prev, run, last, lastface, items = None, 0, None, {}, []
    for n, b in enumerate(story["beats"], 1):
        for k, sh in enumerate(b["shots"], 1):
            f = os.path.join(dr, f"beat{n:02d}-{k}.jpg")
            if not os.path.exists(f):
                continue
            im = cv2.imread(f); tag = f"line {n} shot {k} ({sh.get('subject')}, {sh.get('frame')}, {sh.get('camera')})"
            g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
            if float(g.std()) < 18: say("FAIL", f"{tag}: the picture is nearly one flat colour (std {g.std():.0f}): the camera is inside or against something")
            if prev is not None and corr(prev, im) > 0.86: say("WARN", f"{tag}: looks {corr(prev, im):.2f} like the shot before: a jump cut. Change the camera side, the frame or the subject")
            key = (sh.get("subject"), sh.get("frame"), sh.get("camera")); run = run + 1 if key == last else 1; last = key
            if run >= 3: say("WARN", f"{tag}: the same subject, camera and frame {run} shots in a row")
            faces = sh.get("face") or {}
            same = [w for w, fc in faces.items() if lastface.get(w) == fc and w == sh.get("subject")]
            if same and not any("face" in a for a in (sh.get("act", {}).get(same[0], []))): say("WARN", f"{tag}: {same[0]} keeps the face '{faces[same[0]]}' from the shot before; change it on the cut")
            lastface.update(faces)
            acts = ",".join(f"{w}:{(a.get('pose') or a.get('seq') or a.get('loop') or a.get('face') or '?')}" for w, v in sh.get("act", {}).items() for a in v[:1])
            items.append((f, [f"{n}.{k} {sh.get('subject')} {sh.get('frame')}/{sh.get('camera')}", "face " + ",".join(f"{w[:3]}={fc}" for w, fc in faces.items()), "act " + acts, f"on '{sh.get('on')}'" + (" talk=" + str(sh['talk']) if sh.get("talk") else "")]))
            prev = im
    if not items: sys.exit("no stills matched the plan (expected beatNN-K.jpg)")
    if "--sheet" in sys.argv: sheet(items, sys.argv[sys.argv.index("--sheet") + 1]); print("wrote", sys.argv[sys.argv.index("--sheet") + 1])
    print("FRAME CHECK", "FAIL" if "FAIL" in out else (f"WARN {out.count('WARN')}" if out else "PASS"), f"({len(items)} shots)")
    sys.exit(1 if "FAIL" in out else 0)


if __name__ == "__main__":
    main()
