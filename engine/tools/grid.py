# Labelled contact sheet: python3 tools/grid.py <out.png> <cols> <cellW> <cellH> <pairEvery> < JSON [[png, label], ...]
# Each cell gets its label (up to 3 wrapped lines) under it; pairEvery > 0 puts a wide gap after every pairEvery columns (cut pairs).
import json, os, sys, textwrap
from PIL import Image, ImageDraw, ImageFont
out, cols, w, h, every = sys.argv[1], *map(int, sys.argv[2:6])
cells = json.load(sys.stdin); font = ImageFont.truetype(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../assets/fonts/Montserrat-Bold.ttf'), 14)
LH, G = 58, 28; rows = -(-len(cells) // cols); gx = lambda c: c * w + (c // every) * G if every else c * w
sheet = Image.new('RGB', (gx(cols - 1) + w, rows * (h + LH)), (20, 20, 20)); d = ImageDraw.Draw(sheet)
for i, (f, label) in enumerate(cells):
    x, y = gx(i % cols), (i // cols) * (h + LH)
    sheet.paste(Image.open(f).convert('RGB').resize((w, h)), (x, y))
    d.multiline_text((x + 5, y + h + 3), '\n'.join(textwrap.wrap(label, w // 9)[:3]), font=font, fill=(255, 255, 255), spacing=2)
sheet.save(out)
