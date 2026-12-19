"""Subtitle layout + rendering (PIL + numpy). Replaces the old SRT burn-in (fixed MarginV=120 on a 288-line PlayRes = captions at 41 % height, on top of faces).

cues(film, voice, word_times=None)  -> [dict(id, who, text, t0, t1, words[(w, t0, t1)], lines[[...]], emphasis{word idx})]
layout(cues, film, cams)            -> chooses a vertical lane per cue so the caption box never covers any character's head box (projected from the real cameras) for the cue's whole duration
render_overlay(cue, lane, active, size) -> RGBA PIL image (cached)
overlay_for_frame(...)              -> composite helper used by the encoder
check(cues, film, cams)             -> problems (overlap with faces, margins, line length, sync gaps)
Style (docs/REFERENCE_SUBTITLE_STYLE.md, measured from the four references): bold rounded sans, white with thick black outline, 2 lines max, ~24 chars/line, centred,
the word being spoken is highlighted in the accent colour, one emphasis word per cue is tinted, captions sit in the lower-middle band.
"""
import os, re, math, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import rbx_cam

FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'engine/assets/fonts/LilitaOne-Regular.ttf')
LANES = [.80, .74, .68, .62, .56, .86, .12, .18, .24]   # caption centre y (0 top .. 1 bottom); lowest first, top lanes as last resort
MAXCH = 20; SAFE = .07; FS_FRAC = .052; ACCENT = (255, 214, 64); EMPH = (255, 120, 150); WHITE = (255, 255, 255)
EMPH_WORDS = {'rocket', 'launch', 'grandpa', 'stop', 'please', 'back', 'catch', 'ten', 'three', 'two', 'one', 'toy', 'real', 'give', 'engine', 'together', 'safe'}

def _words(text): return re.findall(r"[\w'!?,.\-]+", text)

def wrap(words, maxch=MAXCH):
    lines, cur = [], []
    for w in words:
        if cur and len(' '.join(cur + [w])) > maxch: lines.append(cur); cur = [w]
        else: cur.append(w)
    if cur: lines.append(cur)
    if len(lines) > 2:   # rebalance to two lines
        flat = [w for l in lines for w in l]; best = min(range(1, len(flat)), key=lambda k: abs(len(' '.join(flat[:k])) - len(' '.join(flat[k:])))); lines = [flat[:best], flat[best:]]
    return lines

def cues(film, voice, word_times=None):
    out = []
    for s in film['speech']:
        v = voice[s['id']]; ws = _words(s['text']); t0 = s['t0']; dur = v['dur']
        if word_times and s['id'] in word_times: wt = word_times[s['id']]; words = [(w, t0 + a, t0 + b) for w, (a, b) in zip(ws, wt)]
        else:
            wts = [max(1., len(w.strip('!?,.')) + (2 if w[-1] in '!?,.' else 0)) for w in ws]; tot = sum(wts); acc = 0.; words = []
            for w, k in zip(ws, wts): a = t0 + .03 + (dur - .06) * acc / tot; acc += k; b = t0 + .03 + (dur - .06) * acc / tot; words.append((w, a, b))
        em = [i for i, (w, _, _) in enumerate(words) if w.strip("!?,.'").lower() in EMPH_WORDS][:1]
        out.append(dict(id=s['id'], who=s['who'], text=s['text'], t0=t0, t1=t0 + dur + .12, words=words, lines=wrap([w for w, _, _ in words]), emphasis=em))
    return out

def _font(size): return ImageFont.truetype(FONT, size)

def box_size(cue, W, H):
    fs = int(min(int(H * FS_FRAC), int(W * .075)) * cue.get('scale', 1.)); f = _font(fs); lh = int(fs * 1.12); w = max(f.getlength(' '.join(l)) for l in cue['lines']); return int(w + fs * .6), int(lh * len(cue['lines']) + fs * .3), fs

def head_boxes(film, cams, i, size):
    """Screen-space boxes (x0,y0,x1,y1 in 0..1, y down) covering each character's head+neck for frame i. Used to keep captions off faces."""
    W, H = size; out = []
    for c, ch in film['chars'].items():
        p = ch['pos'][i]; cam = cams[i]; cm = dict(pos=cam['pos'], target=cam['target'], lens=cam['lens'])
        top = rbx_cam.project(cm, [p[0], p[1], p[2] + 1.62]); bot = rbx_cam.project(cm, [p[0], p[1], p[2] + 1.05]); mid = rbx_cam.project(cm, [p[0], p[1], p[2] + 1.35])
        if not (top and bot and mid): continue
        h = abs(top[1] - bot[1]); w = h * 1.0 * (16 / 9) * .62; x0, x1 = mid[0] - w / 2, mid[0] + w / 2; y0, y1 = 1 - top[1] - h * .1, 1 - bot[1] + h * .1
        if x1 < 0 or x0 > 1 or y1 < 0 or y0 > 1: continue
        out.append((c, (x0, y0, x1, y1)))
    return out

def caption_rect(cue, lane, W, H):
    bw, bh, fs = box_size(cue, W, H); cx = W / 2; cy = lane * H; return (cx - bw / 2) / W, (cy - bh / 2) / H, (cx + bw / 2) / W, (cy + bh / 2) / H

def _hit(a, b): return not (a[2] <= b[0] or b[2] <= a[0] or a[3] <= b[1] or b[3] <= a[1])

def layout(cues_, film, cams, size=(540, 960)):
    W, H = size; fps = film['fps']; res = []
    for c in cues_:
        f0, f1 = int(c['t0'] * fps), min(film['n'] - 1, int(c['t1'] * fps)); chosen = None; worst = {}
        for sc_, lane in [(1., l_) for l_ in LANES] + [(.82, l_) for l_ in LANES]:   # full size first; a smaller caption is the last resort before overlapping a face
            c['scale'] = sc_; r = caption_rect(c, lane, W, H); ok = True; bad = []
            if r[0] < SAFE * .5 or r[2] > 1 - SAFE * .5 or r[1] < .04 or r[3] > .96: ok = False
            for i in range(f0, f1 + 1, 3):
                for cid, hb in head_boxes(film, cams, i, size):
                    if _hit(r, hb): ok = False; bad.append(cid); break
                if not ok: break
            if ok: chosen = lane; break
            worst[lane] = bad[:1]
        if chosen is None: c['scale'] = 1.
        c['lane'] = chosen if chosen is not None else LANES[0]; c['lane_ok'] = chosen is not None; c['lane_tried'] = worst; res.append(c)
    return res

_cache = {}
def render_overlay(cue, active, size=(540, 960)):
    """RGBA overlay for the cue with word index `active` highlighted (-1 = none yet, len = all spoken)."""
    key = (cue['id'], active, size)
    if key in _cache: return _cache[key]
    W, H = size; bw, bh, fs = box_size(cue, W, H); f = _font(fs); lh = int(fs * 1.12); im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); cy = cue['lane'] * H; y = cy - bh / 2 + fs * .12; k = 0
    for line in cue['lines']:
        lw = f.getlength(' '.join(line)); x = W / 2 - lw / 2
        for w in line:
            col = ACCENT if k == active else (EMPH if k in cue['emphasis'] and k < active else WHITE)
            if k > active and active >= 0 or active < 0: col = WHITE if k not in cue['emphasis'] else EMPH
            if k == active: col = ACCENT
            d.text((x, y), w, font=f, fill=col + (255,), stroke_width=max(3, int(fs * .11)), stroke_fill=(10, 10, 14, 255)); x += f.getlength(w + ' '); k += 1
        y += lh
    _cache[key] = im; return im

def active_at(cue, t):
    a = -1
    for k, (w, t0, t1) in enumerate(cue['words']):
        if t >= t0: a = k
    return a

def overlay_for(cues_, t, size=(540, 960)):
    for c in cues_:
        if c['t0'] - .02 <= t <= c['t1']: return render_overlay(c, active_at(c, t), size)
    return None

def check(cues_, film, cams, size=(540, 960)):
    W, H = size; fps = film['fps']; bad = []
    for c in cues_:
        if not c.get('lane_ok'): bad.append(f"{c['id']}: no caption lane avoids every face for the whole cue")
        for l in c['lines']:
            if len(' '.join(l)) > MAXCH + 2: bad.append(f"{c['id']}: line longer than {MAXCH} chars")
        if len(c['lines']) > 2: bad.append(f"{c['id']}: more than 2 lines")
        r = caption_rect(c, c['lane'], W, H)
        if r[0] < SAFE * .5 or r[2] > 1 - SAFE * .5: bad.append(f"{c['id']}: outside safe side margins")
        f0, f1 = int(c['t0'] * fps), min(film['n'] - 1, int(c['t1'] * fps))
        for i in range(f0, f1 + 1):
            for cid, hb in head_boxes(film, cams, i, size):
                if _hit(r, hb): bad.append(f"{c['id']}: caption covers {cid}'s face at {i / fps:.2f}s (lane {c['lane']})"); break
            else: continue
            break
    for a, b in zip(cues_, cues_[1:]):
        if b['t0'] < a['t1'] - .02: bad.append(f"{a['id']}/{b['id']}: overlapping cues")
    return bad

def write_srt(cues_, path):
    f = lambda t: '%02d:%02d:%02d,%03d' % (int(t // 3600), int(t % 3600 // 60), int(t % 60), int(t % 1 * 1000))
    with open(path, 'w') as o:
        for i, c in enumerate(cues_, 1): o.write(f"{i}\n{f(c['t0'])} --> {f(c['t1'])}\n{chr(10).join(' '.join(l) for l in c['lines'])}\n\n")
