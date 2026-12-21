#!/usr/bin/env python3
"""Storyboard sheet from the gate stills. usage: python3 -I sheet.py <project> <stills name> [out.jpg]"""
import json, pathlib, sys, textwrap
from PIL import Image, ImageDraw, ImageFont
P = pathlib.Path(sys.argv[1]); board = json.load(open(P / 'storyboard.json')); story = json.load(open(P / 'story.json'))
out = sys.argv[3] if len(sys.argv) > 3 else str(P / 'storyboard.jpg')
W, H, T, C = 330, 587, 215, 6; rows = -(-len(board) // C)
font = lambda n, b='': ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{b}.ttf', n)
im = Image.new('RGB', (W * C, 70 + rows * (H + T)), '#14161b'); d = ImageDraw.Draw(im)
d.text((14, 10), story['title'], fill='#ffd24a', font=font(26, '-Bold')); d.text((14, 44), story['logline'], fill='#c9ced8', font=font(15))
for i, r in enumerate(board):
    x, y = i % C * W, 70 + i // C * (H + T)
    im.paste(Image.open(P / 'renders' / f"{sys.argv[2]}-{r['peak']:.2f}s.png").convert('RGB').resize((W - 8, H)), (x + 4, y))
    say = ' / '.join(f'{w}: "{l}"' for w, l in r['say']); do = '; '.join(f"{w} {', '.join(a)}" for w, a in r['do'].items())
    yy = y + H + 6
    for text, col, f in [(f"{r['n']}. {r['part'].upper()}  {r['start']}s +{r['seconds']}s", '#ffd24a', font(14, '-Bold')), (f"{r['shot']}: {r['camera']}; cut {r['cut']}", '#8fd0f2', font(12)), (say, '#ffffff', font(13)), (f"DO {do}", '#a9e5a0', font(12)), (f"WHY {r['why']}", '#c9ced8', font(12))]:
        for line in textwrap.wrap(text, 43): d.text((x + 8, yy), line, fill=col, font=f); yy += 17
im.save(out, quality=88); print(out)
