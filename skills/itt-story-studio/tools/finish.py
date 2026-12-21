#!/usr/bin/env python3
"""The edit the engine cannot do: slow motion and transitions. usage: python3 -I finish.py <project> <render name> <out.mp4>   selftest: --selftest
Reads edit.json: cuts [[t, cut|whip|flash|dip|zoom]], slow [[from, to, speed]]. Sound is stretched with the picture (pitch kept); direct.py keeps voices out of the slow parts."""
import json, pathlib, subprocess, sys
import numpy as np, cv2

def timeline(n, fps, slow):
    """Output frame -> source frame (float)."""
    out, f = [], 0.0
    while f < n - 1e-6:
        out.append(f); t = f / fps
        f += next((s for a, b, s in slow if a <= t < b), 1.0)
    return np.array(out)

def look(img, kind, u):
    """u: -1..0 before the cut, 0..1 after it."""
    h, w = img.shape[:2]; k = 1 - abs(u)
    if kind == 'whip':
        n = max(3, int(w * 0.35 * k)) | 1
        blur = cv2.blur(cv2.copyMakeBorder(img, 0, 0, n, n, cv2.BORDER_REFLECT), (n, 1)); s = int(-u * 0 + n + np.sign(u) * n * 0.6)
        return blur[:, s:s + w]
    if kind == 'flash': return cv2.addWeighted(img, 1 - 0.8 * k, np.full_like(img, 255), 0.8 * k, 0) if u >= 0 else img
    if kind == 'dip': return (img * (1 - k)).astype(np.uint8)
    if kind == 'zoom':
        z = 1 + 0.25 * k; cw, ch = int(w / z), int(h / z); x, y = (w - cw) // 2, (h - ch) // 2
        return cv2.resize(img[y:y + ch, x:x + cw], (w, h), interpolation=cv2.INTER_LINEAR)
    return img
SPAN = {'whip': 0.13, 'flash': 0.2, 'dip': 0.22, 'zoom': 0.16}

if __name__ == '__main__':
    if sys.argv[1] == '--selftest':
        t = timeline(30, 30, [[0.2, 0.4, 0.5]]); assert abs(len(t) - 36) <= 1 and (np.diff(t) > 0).all()
        g = np.full((40, 30, 3), 90, np.uint8)
        for k in SPAN: assert look(g, k, -0.3).shape == g.shape == look(g, k, 0.0).shape
        print('selftest ok'); sys.exit(0)
    P = pathlib.Path(sys.argv[1]); src = str(P / 'renders' / f'{sys.argv[2]}.mp4'); edit = json.load(open(P / 'edit.json'))
    cap = cv2.VideoCapture(src); fps = cap.get(5); n = int(cap.get(7)); w, h = int(cap.get(3)), int(cap.get(4))
    tl = timeline(n, fps, edit['slow'])
    # sound: cut into straight and slow pieces, stretch each
    marks = sorted({0.0, n / fps, *[x for a, b, _ in edit['slow'] for x in (a, b)]}); parts = []
    for i, (a, b) in enumerate(zip(marks, marks[1:])):
        sp = next((s for x, y, s in edit['slow'] if x <= a < y), 1.0); tempo = f'atempo={max(sp, 0.5)},atempo={sp / max(sp, 0.5):.4f}' if sp < 1 else 'anull'
        parts.append(f'[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,{tempo}[p{i}]')
    graph = ';'.join(parts) + ';' + ''.join(f'[p{i}]' for i in range(len(parts))) + f'concat=n={len(parts)}:v=0:a=1,loudnorm=I=-14:TP=-1.5:LRA=11[a]'
    enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{w}x{h}', '-r', str(fps), '-i', '-', '-filter_complex', graph, '-map', '1:v', '-map', '[a]', '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', sys.argv[3]], stdin=subprocess.PIPE)
    cutf = [(round(t * fps), k) for t, k in edit['cuts'] if k != 'cut']; hard = {round(t * fps) for t, _ in edit['cuts']}
    pos = -1; now = nxt = None
    def read():
        ok, f = cap.read(); return f if ok else None
    nxt = read(); pos = 0; now = nxt; nxt = read()
    for f in tl:
        i = int(f)
        while pos < i: now, nxt, pos = nxt if nxt is not None else now, read(), pos + 1
        img = now
        if f - i > 0.05 and nxt is not None and i + 1 not in hard: img = cv2.addWeighted(now, 1 - (f - i), nxt, f - i, 0)
        for c, k in cutf:
            u = (f - c) / (SPAN[k] * fps)
            if -1 < u < 1: img = look(img, k, u)
        enc.stdin.write(img.tobytes())
    enc.stdin.close(); sys.exit(enc.wait())
