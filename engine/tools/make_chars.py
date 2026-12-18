#!/usr/bin/env python3
"""Generate the original character pack into engine/assets/chars/ (git-ignored): three outfits (shirt/pants
templates + outfit.json), an empty hair index (hair is drawn in code) and a face pack (eyes/mouth/over layers).
All art is original flat-colour PIL drawing. Run: python3 engine/tools/make_chars.py"""
import json, math, os
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'chars')

# ---- clothing templates: the regions classic.js TPL reads (x, y, w, h)
TPL = {'torso': {'front': (231, 74, 128, 128), 'back': (427, 74, 128, 128), 'right': (165, 74, 64, 128), 'left': (361, 74, 64, 128), 'up': (231, 8, 128, 64)},
       'armR': {'front': (217, 355, 64, 128), 'back': (85, 355, 64, 128), 'left': (151, 355, 64, 128), 'right': (19, 355, 64, 128), 'up': (217, 289, 64, 64)},
       'armL': {'front': (308, 355, 64, 128), 'back': (440, 355, 64, 128), 'left': (506, 355, 64, 128), 'right': (374, 355, 64, 128), 'up': (308, 289, 64, 64)}}
W, H = 585, 559


def hexc(h, a=255):
    h = h.lstrip('#'); return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


def shade(h, k):
    r, g, b, a = hexc(h); return (min(255, int(r * k)), min(255, int(g * k)), min(255, int(b * k)), a)


def box(r, x0, y0, x1, y1):  # sub-rect in region-local pixels -> absolute
    return (r[0] + x0, r[1] + y0, r[0] + x1 - 1, r[1] + y1 - 1)


def shirt(path, body, sleeve, front_fn=None, stripes=None):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for face, r in TPL['torso'].items():
        d.rectangle(box(r, 0, 0, r[2], r[3]), fill=hexc(body))
        if stripes and face != 'up':
            for y in range(8, r[3], 24): d.rectangle(box(r, 0, y, r[2], y + 12), fill=hexc(stripes))
        if face == 'up':  # neckline seen from above
            d.ellipse(box(r, r[2] // 2 - 22, r[3] // 2 - 14, r[2] // 2 + 22, r[3] // 2 + 14), fill=shade(body, 0.75))
    if front_fn: front_fn(d, TPL['torso']['front'])
    for arm in ('armR', 'armL'):
        for face, r in TPL[arm].items():
            if face == 'up':
                d.rectangle(box(r, 0, 0, r[2], r[3]), fill=hexc(sleeve)); continue
            d.rectangle(box(r, 0, 0, r[2], 112), fill=hexc(sleeve))  # bottom 16 px left clear: the hand shows skin
            if stripes:
                for y in range(8, 104, 24): d.rectangle(box(r, 0, y, r[2], y + 12), fill=hexc(stripes))
            d.rectangle(box(r, 0, 100, r[2], 112), fill=shade(sleeve, 0.72))  # cuff
    im.save(path)


def pants(path, leg, belt, shoe):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for face, r in TPL['torso'].items():
        if face == 'up': continue
        d.rectangle(box(r, 0, r[3] - 26, r[2], r[3]), fill=hexc(leg))
        d.rectangle(box(r, 0, r[3] - 22, r[2], r[3] - 10), fill=hexc(belt))
        if face == 'front':  # buckle
            cx = r[2] // 2; d.rectangle(box(r, cx - 9, r[3] - 25, cx + 9, r[3] - 7), fill=hexc('#c9a24a'))
            d.rectangle(box(r, cx - 5, r[3] - 21, cx + 5, r[3] - 11), fill=hexc(belt))
    for arm in ('armR', 'armL'):  # legs read armR.front / armR.right; fill all for safety
        for face, r in TPL[arm].items():
            d.rectangle(box(r, 0, 0, r[2], r[3]), fill=hexc(leg))
            if face == 'up': continue
            d.rectangle(box(r, 0, 0, r[2], 10), fill=hexc(belt))
            if face == 'front': d.line(box(r, r[2] // 2, 14, r[2] // 2 + 1, 104), fill=shade(leg, 0.8), width=2)  # crease
            d.rectangle(box(r, 0, 108, r[2], r[3]), fill=hexc(shoe))
            d.rectangle(box(r, 0, 108, r[2], 112), fill=shade(shoe, 1.6))
    im.save(path)


def tess_front(d, r):  # open orange jacket over a cream top, zip edges and two pockets
    d.rectangle(box(r, 44, 0, 84, 128), fill=hexc('#f3e6c8'))
    d.polygon([(r[0] + 44, r[1]), (r[0] + 64, r[1] + 22), (r[0] + 84, r[1])], fill=shade('#e8772e', 0.8))
    for x in (40, 84): d.rectangle(box(r, x, 0, x + 4, 128), fill=shade('#e8772e', 0.7))
    for x in (8, 92): d.rectangle(box(r, x, 78, x + 28, 104), outline=shade('#e8772e', 0.7), width=3)


def keeper_front(d, r):  # olive coat: collar, button line, pockets
    d.polygon([(r[0] + 40, r[1]), (r[0] + 64, r[1] + 30), (r[0] + 88, r[1])], fill=hexc('#e9e2cf'))
    d.polygon([(r[0] + 34, r[1]), (r[0] + 64, r[1] + 34), (r[0] + 50, r[1])], fill=shade('#6b7a3a', 0.75))
    d.polygon([(r[0] + 94, r[1]), (r[0] + 64, r[1] + 34), (r[0] + 78, r[1])], fill=shade('#6b7a3a', 0.75))
    d.rectangle(box(r, 62, 34, 66, 128), fill=shade('#6b7a3a', 0.65))
    for y in (46, 70, 94, 116): d.ellipse(box(r, 70, y - 5, 80, y + 5), fill=hexc('#c9a24a'))
    for x in (10, 84): d.rectangle(box(r, x, 84, x + 34, 112), outline=shade('#6b7a3a', 0.65), width=3)


OUTFITS = [
    dict(id='3xnp5p8svd', name='tess', part='girl', skin='#e8b98f', hair='brown', hairColor='#6a3f22', face='smile',
         shirt=lambda p: shirt(p, '#e8772e', '#e8772e', tess_front), pants=lambda p: pants(p, '#33303a', '#1e1c22', '#2a1f1a')),
    dict(id='qd84s3gh36', name='ottie', part='boy', skin='#f0c6a0', hair='bedhead', hairColor='#2e2420', face='smile',
         shirt=lambda p: shirt(p, '#3f6fc4', '#3f6fc4', None, stripes='#f3e6c8'), pants=lambda p: pants(p, '#7d7f86', '#4a4b50', '#2a2a30')),
    dict(id='bk6hbfjth5', name='keeper', part='man', skin='#dba882', hair='brown', hairColor='#dedede', face='smile',
         shirt=lambda p: shirt(p, '#6b7a3a', '#6b7a3a', keeper_front), pants=lambda p: pants(p, '#2f2d2a', '#4a3322', '#1c1612')),
]

# ---- face pack: 256 px square transparent layers, drawn 4x and downsampled
S = 4; N = 256 * S
INK = (28, 20, 18, 255); WHITE = (255, 255, 255, 255); RED = (150, 40, 45, 255); TONGUE = (226, 110, 128, 255)
PINK = (236, 120, 140, 150); BLUE = (110, 185, 240, 255); GOLD = (250, 200, 60, 255)
EY, MY = 0.43 * N, 0.70 * N; LX, RX = 0.32 * N, 0.68 * N


def P(v): return v * S


def layer(): im = Image.new('RGBA', (N, N), (0, 0, 0, 0)); return im, ImageDraw.Draw(im)


def bar(d, x0, y0, x1, y1, w, c=INK):  # thick line with round caps
    d.line([(x0, y0), (x1, y1)], fill=c, width=int(w))
    for x, y in ((x0, y0), (x1, y1)): d.ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill=c)


def arc(d, cx, cy, rx, ry, a0, a1, w, c=INK):
    pts = [(cx + rx * math.cos(math.radians(a)), cy + ry * math.sin(math.radians(a))) for a in range(a0, a1 + 1, 4)]
    for p, q in zip(pts, pts[1:]): bar(d, p[0], p[1], q[0], q[1], w, c)


def eye(d, cx, cy, rx=P(25), ry=P(34), hi=True):  # big: the head is small on a phone
    d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=INK)
    if hi:
        d.ellipse((cx - rx * 0.55, cy - ry * 0.62, cx - rx * 0.55 + P(15), cy - ry * 0.62 + P(15)), fill=WHITE)
        d.ellipse((cx + rx * 0.2, cy + ry * 0.3, cx + rx * 0.2 + P(6), cy + ry * 0.3 + P(6)), fill=WHITE)


def brows(d, inner, outer, y=EY - P(54), w=P(16)):  # inner/outer: y offsets (negative = higher); thick so brows read at phone size
    bar(d, LX - P(26), y + outer, LX + P(20), y + inner, w)
    bar(d, RX + P(26), y + outer, RX - P(20), y + inner, w)


def star(d, cx, cy, r, c):
    pts = [(cx + (r if i % 2 == 0 else r * 0.45) * math.cos(math.radians(-90 + i * 36)), cy + (r if i % 2 == 0 else r * 0.45) * math.sin(math.radians(-90 + i * 36))) for i in range(10)]
    d.polygon(pts, fill=c)


def heart(d, cx, cy, r, c):
    d.ellipse((cx - r, cy - r * 0.8, cx, cy + r * 0.2), fill=c); d.ellipse((cx, cy - r * 0.8, cx + r, cy + r * 0.2), fill=c)
    d.polygon([(cx - r * 0.97, cy - r * 0.15), (cx + r * 0.97, cy - r * 0.15), (cx, cy + r)], fill=c)


def eyes(kind):
    im, d = layer()
    if kind == 'Normal': eye(d, LX, EY); eye(d, RX, EY); brows(d, 0, P(2))
    elif kind == 'Happy':
        for x in (LX, RX): arc(d, x, EY + P(12), P(24), P(24), 200, 340, P(13))
        brows(d, -P(6), -P(2))
    elif kind == 'Worried': eye(d, LX, EY + P(2)); eye(d, RX, EY + P(2)); brows(d, -P(10), P(8))
    elif kind == 'Sad':
        eye(d, LX, EY + P(6), P(22), P(29)); eye(d, RX, EY + P(6), P(22), P(29)); brows(d, -P(8), P(10))
    elif kind == 'Angry':
        eye(d, LX, EY + P(4)); eye(d, RX, EY + P(4))
        d.polygon([(LX - P(30), EY - P(40)), (LX + P(26), EY - P(16)), (LX + P(26), EY - P(60)), (LX - P(30), EY - P(60))], fill=(0, 0, 0, 0))
        d.polygon([(RX + P(30), EY - P(40)), (RX - P(26), EY - P(16)), (RX - P(26), EY - P(60)), (RX + P(30), EY - P(60))], fill=(0, 0, 0, 0))
        bar(d, LX - P(26), EY - P(42), LX + P(22), EY - P(22), P(12)); bar(d, RX + P(26), EY - P(42), RX - P(22), EY - P(22), P(12))
    elif kind == 'Determined': eye(d, LX, EY + P(2)); eye(d, RX, EY + P(2)); brows(d, P(16), -P(4))
    elif kind == 'ClosedEyes':
        for x in (LX, RX): arc(d, x, EY - P(4), P(24), P(16), 20, 160, P(12))
        brows(d, 0, P(2))
    elif kind == 'Wide':
        for x in (LX, RX): eye(d, x, EY, P(29), P(38))
        brows(d, -P(26), -P(20))  # shock: brows jump well clear of the eyes
    elif kind == 'Scared':
        for x in (LX, RX):
            d.ellipse((x - P(28), EY - P(36), x + P(28), EY + P(36)), fill=INK); d.ellipse((x - P(18), EY - P(26), x + P(18), EY + P(26)), fill=WHITE)
            d.ellipse((x - P(10), EY - P(10), x + P(10), EY + P(10)), fill=INK)
        brows(d, -P(16), P(2))
    elif kind == 'Wink': eye(d, LX, EY); arc(d, RX, EY + P(6), P(20), P(16), 200, 340, P(10)); brows(d, 0, P(2))
    elif kind == 'Lash':
        eye(d, LX, EY); eye(d, RX, EY)
        for x, s in ((LX, -1), (RX, 1)):
            bar(d, x + s * P(14), EY - P(20), x + s * P(28), EY - P(30), P(6)); bar(d, x + s * P(19), EY - P(10), x + s * P(32), EY - P(16), P(6))
        brows(d, -P(4), 0, w=P(8))
    elif kind == 'Cool':
        d.rounded_rectangle((LX - P(34), EY - P(22), LX + P(30), EY + P(20)), P(12), fill=INK)
        d.rounded_rectangle((RX - P(30), EY - P(22), RX + P(34), EY + P(20)), P(12), fill=INK)
        bar(d, LX + P(28), EY - P(14), RX - P(28), EY - P(14), P(8))
        for x in (LX, RX): bar(d, x - P(18), EY - P(10), x - P(6), EY - P(14), P(5), (230, 230, 240, 255))
        brows(d, P(4), 0)
    elif kind == 'Squint':
        for x in (LX, RX): bar(d, x - P(18), EY, x + P(18), EY, P(10))
        brows(d, P(4), 0)
    elif kind == 'Bored':
        for x in (LX, RX):
            d.pieslice((x - P(19), EY - P(27), x + P(19), EY + P(27)), 0, 180, fill=INK); bar(d, x - P(21), EY, x + P(21), EY, P(7))
        brows(d, P(2), P(2))
    elif kind == 'Spiral':
        for x in (LX, RX):
            pts = [(x + P(2 + t * 0.9) * math.cos(t * 0.5), EY + P(2 + t * 0.9) * math.sin(t * 0.5)) for t in range(0, 26)]
            for p, q in zip(pts, pts[1:]): bar(d, p[0], p[1], q[0], q[1], P(6))
    elif kind == 'Star':
        for x in (LX, RX): star(d, x, EY, P(28), INK); star(d, x, EY, P(12), GOLD)
        brows(d, -P(6), -P(2))
    elif kind == 'Heart':
        for x in (LX, RX): heart(d, x, EY, P(24), (210, 40, 70, 255))
        brows(d, -P(6), -P(2))
    elif kind == 'X':
        for x in (LX, RX): bar(d, x - P(16), EY - P(16), x + P(16), EY + P(16), P(9)); bar(d, x - P(16), EY + P(16), x + P(16), EY - P(16), P(9))
    elif kind == 'Cute':
        for x in (LX, RX):
            eye(d, x, EY, P(22), P(29)); d.ellipse((x + P(6), EY - P(4), x + P(14), EY + P(4)), fill=WHITE)
        brows(d, -P(6), -P(4), w=P(8))
    return im


def mouth(kind):
    im, d = layer(); cx, cy = N / 2, MY
    if kind == 'Smile': arc(d, cx, cy - P(16), P(34), P(24), 25, 155, P(13))
    elif kind == 'Flat': bar(d, cx - P(24), cy, cx + P(24), cy, P(13))
    elif kind == 'Frown': arc(d, cx, cy + P(16), P(30), P(20), 205, 335, P(13))
    elif kind == 'Smirk': arc(d, cx + P(6), cy - P(14), P(26), P(18), 20, 120, P(10)); bar(d, cx - P(16), cy + P(2), cx - P(2), cy + P(4), P(10))
    elif kind == 'Wavy':
        pts = [(cx - P(28) + i * P(4), cy + P(5) * math.sin(i * 0.9)) for i in range(15)]
        for p, q in zip(pts, pts[1:]): bar(d, p[0], p[1], q[0], q[1], P(11))
    elif kind == 'O': d.ellipse((cx - P(11), cy - P(13), cx + P(11), cy + P(13)), fill=INK)
    elif kind in ('Grin', 'Laugh', 'Teeth'):
        r = P(34) if kind == 'Laugh' else P(30)
        d.pieslice((cx - r, cy - r * 0.95, cx + r, cy + r * 0.95), 0, 180, fill=INK)
        if kind == 'Laugh': d.pieslice((cx - r * 0.55, cy + r * 0.35, cx + r * 0.55, cy + r * 1.05), 180, 360, fill=TONGUE)
        if kind in ('Grin', 'Teeth'): d.rectangle((cx - r * 0.7, cy + P(4), cx + r * 0.7, cy + P(11)), fill=WHITE)
    elif kind == 'SadOpen':
        d.pieslice((cx - P(24), cy - P(4), cx + P(24), cy + P(40)), 180, 360, fill=INK)
    elif kind == 'Shout':
        d.ellipse((cx - P(26), cy - P(20), cx + P(26), cy + P(26)), fill=INK); d.ellipse((cx - P(14), cy + P(8), cx + P(14), cy + P(24)), fill=TONGUE)
    elif kind == 'Tongue':
        arc(d, cx, cy - P(14), P(30), P(22), 25, 155, P(10)); d.pieslice((cx - P(10), cy - P(6), cx + P(14), cy + P(22)), 0, 180, fill=TONGUE)
    elif kind == 'Fang':
        arc(d, cx, cy - P(14), P(30), P(22), 25, 155, P(10)); d.polygon([(cx + P(6), cy + P(6)), (cx + P(16), cy + P(4)), (cx + P(11), cy + P(16))], fill=WHITE)
        d.line([(cx + P(6), cy + P(6)), (cx + P(11), cy + P(16)), (cx + P(16), cy + P(4))], fill=INK, width=P(2))
    elif kind == 'Cat':
        arc(d, cx - P(11), cy - P(6), P(11), P(10), 20, 160, P(8)); arc(d, cx + P(11), cy - P(6), P(11), P(10), 20, 160, P(8))
    elif kind == 'TalkOpen': d.ellipse((cx - P(22), cy - P(10), cx + P(22), cy + P(22)), fill=INK); d.ellipse((cx - P(12), cy + P(8), cx + P(12), cy + P(20)), fill=TONGUE)
    elif kind == 'TalkWide': d.rounded_rectangle((cx - P(28), cy - P(6), cx + P(28), cy + P(10)), P(8), fill=INK)
    elif kind == 'TalkRound': d.ellipse((cx - P(14), cy - P(15), cx + P(14), cy + P(17)), fill=INK)
    elif kind == 'TalkHappy': d.pieslice((cx - P(28), cy - P(22), cx + P(28), cy + P(24)), 0, 180, fill=INK); d.pieslice((cx - P(14), cy + P(10), cx + P(14), cy + P(30)), 180, 360, fill=TONGUE)
    elif kind == 'TalkSad': d.pieslice((cx - P(24), cy - P(4), cx + P(24), cy + P(32)), 180, 360, fill=INK)
    return im


def over(kind):
    im, d = layer()
    if kind == 'Blush':
        for x in (LX - P(10), RX + P(10)): d.ellipse((x - P(18), MY - P(30), x + P(18), MY - P(18)), fill=PINK)
    elif kind in ('Tear', 'Sweat'):
        x, y = (LX - P(6), EY + P(34)) if kind == 'Tear' else (RX + P(34), EY - P(40))
        d.ellipse((x - P(9), y, x + P(9), y + P(18)), fill=BLUE); d.polygon([(x - P(8), y + P(7)), (x + P(8), y + P(7)), (x, y - P(10))], fill=BLUE)
    elif kind == 'Shine':
        for x, y, r in ((LX - P(34), EY - P(40), P(10)), (RX + P(36), EY - P(30), P(7))): star(d, x, y, r, GOLD)
    return im


FACES = {  # name: (eyes, mouth, over)
    'neutral': ('Normal', 'Flat', None), 'smile': ('Normal', 'Smile', None), 'smirk': ('Normal', 'Smirk', None), 'frown': ('Normal', 'Frown', None),
    'sad': ('Sad', 'Frown', None), 'angry': ('Angry', 'Frown', None), 'determined': ('Determined', 'Flat', None), 'oh': ('Wide', 'O', None),
    'talk': ('Normal', 'TalkOpen', None), 'scream': ('Scared', 'Shout', None), 'shout': ('Angry', 'Shout', None), 'scared': ('Scared', 'Wavy', None),
    'freezing': ('Worried', 'Wavy', None), 'cry': ('Sad', 'SadOpen', 'Tear'), 'glasses': ('Cool', 'Smile', None), 'happy': ('Happy', 'Grin', None),
    'sleep': ('ClosedEyes', 'Flat', None), 'grin': ('Normal', 'Grin', None), 'cute': ('Cute', 'Smile', 'Blush'), 'wink': ('Wink', 'Smile', None),
    'love': ('Heart', 'Smile', 'Blush'), 'cool': ('Cool', 'Smirk', None), 'worried': ('Worried', 'Wavy', None), 'teeth': ('Normal', 'Teeth', None),
    'dizzy': ('Spiral', 'Wavy', None), 'epic': ('Determined', 'Grin', 'Shine'), 'laugh': ('Happy', 'Laugh', None), 'squint': ('Squint', 'Smile', None),
    'bored': ('Bored', 'Flat', None), 'cat': ('Happy', 'Cat', None), 'tongue': ('Wink', 'Tongue', None), 'stare': ('Wide', 'Flat', None),
    'star': ('Star', 'Grin', None), 'spiral': ('Spiral', 'O', None), 'fang': ('Normal', 'Fang', None), 'lash': ('Lash', 'Smile', None),
    'buck': ('Normal', 'Teeth', None), 'shy': ('Happy', 'Smile', 'Blush'), 'sharp': ('Angry', 'Smirk', None), 'fangs': ('Determined', 'Fang', None),
    'xd': ('X', 'Laugh', None), 'shock': ('Wide', 'O', None), 'sweat': ('Normal', 'Wavy', 'Sweat'), 'tear': ('Sad', 'Frown', 'Tear'),
    'shine': ('Cute', 'Grin', 'Shine'), 'mad': ('Angry', 'Flat', None), 'blank': ('Normal', 'Flat', None),
}
TALK = {'happy': ['Smile', 'TalkHappy', 'TalkWide', 'TalkRound'], 'sad': ['Frown', 'TalkSad', 'TalkWide', 'TalkRound'], 'neutral': ['Flat', 'TalkOpen', 'TalkWide', 'TalkRound']}


def white_frac(im):
    px = [p for p in getattr(im, 'get_flattened_data', im.getdata)() if p[3] > 128]
    return sum(1 for p in px if min(p[:3]) > 220) / max(1, len(px)), len(px)


def save_piece(im, fdir, name):
    im = im.resize((256, 256), Image.LANCZOS)
    wf, n = white_frac(im)
    assert n > 50, f'{name}: empty piece'
    assert wf < 0.6, f'{name}: {wf:.0%} near-white (inked() would redraw it solid dark)'
    im.save(os.path.join(fdir, name))


def main():
    for o in OUTFITS:
        d = os.path.join(ROOT, 'outfits', o['id']); os.makedirs(d, exist_ok=True)
        o['shirt'](os.path.join(d, 'shirt.png')); o['pants'](os.path.join(d, 'pants.png'))
        skin = o['skin']
        rec = {'id': o['id'], 'name': o['name'],
               'body': {'parts': ['torso', o['part']], 'colors': ['head', skin, 'torso', skin, 'leftArm', skin, 'rightArm', skin, 'leftLeg', skin, 'rightLeg', skin],
                        'hair': o['hair'], 'hairColor': o['hairColor'], 'face': o['face']},
               'files': {'shirt': 'shirt.png', 'pants': 'pants.png'}}
        json.dump(rec, open(os.path.join(d, 'outfit.json'), 'w'), indent=1)
    os.makedirs(os.path.join(ROOT, 'hair'), exist_ok=True)
    json.dump({}, open(os.path.join(ROOT, 'hair', 'index.json'), 'w'))
    fdir = os.path.join(ROOT, 'faces'); os.makedirs(fdir, exist_ok=True)
    E = sorted({f[0] for f in FACES.values()}); M = sorted({f[1] for f in FACES.values()} | {m for t in TALK.values() for m in t}); O = sorted({f[2] for f in FACES.values() if f[2]})
    for k in E: save_piece(eyes(k), fdir, f'eyes-{k}.png')
    for k in M: save_piece(mouth(k), fdir, f'mouth-{k}.png')
    for k in O: save_piece(over(k), fdir, f'over-{k}.png')
    pack = {'faces': {n: [f'eyes-{e}.png', f'mouth-{m}.png', f'over-{v}.png' if v else None] for n, (e, m, v) in FACES.items()},
            'talk': {k: [f'mouth-{m}.png' for m in v] for k, v in TALK.items()}}
    json.dump(pack, open(os.path.join(fdir, 'pack.json'), 'w'), indent=1)
    print(f'wrote 3 outfits, {len(E) + len(M) + len(O)} face pieces, {len(FACES)} faces -> {os.path.normpath(ROOT)}')


if __name__ == '__main__':
    main()
