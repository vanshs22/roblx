#!/usr/bin/env python3
"""contact_sheet.py DIR OUT.jpg [--cols 6] [--w 270] [--pattern 's*.png'] [--label] [--from N --count M]
Tile frames into one image with the file stem printed on each tile (used for visual inspection of stills/frames; the agent views the sheet)."""
import sys, glob, os, argparse
from PIL import Image, ImageDraw
ap = argparse.ArgumentParser(); ap.add_argument('dir'); ap.add_argument('out'); ap.add_argument('--cols', type=int, default=6); ap.add_argument('--w', type=int, default=270); ap.add_argument('--pattern', default='*.png')
ap.add_argument('--start', type=int, default=0); ap.add_argument('--count', type=int, default=0); a = ap.parse_args()
fs = sorted(glob.glob(os.path.join(a.dir, a.pattern)))[a.start:]; fs = fs[:a.count] if a.count else fs
im0 = Image.open(fs[0]); w = a.w; h = int(im0.height * w / im0.width); rows = (len(fs) + a.cols - 1) // a.cols; S = Image.new('RGB', (a.cols * w, rows * h), (12, 12, 12))
for k, f in enumerate(fs):
    t = Image.open(f).convert('RGB').resize((w, h)); d = ImageDraw.Draw(t); d.rectangle([0, 0, 90, 14], fill=(0, 0, 0)); d.text((3, 2), os.path.splitext(os.path.basename(f))[0], fill=(255, 230, 80)); S.paste(t, ((k % a.cols) * w, (k // a.cols) * h))
S.save(a.out, quality=88); print(a.out, S.size, len(fs))
