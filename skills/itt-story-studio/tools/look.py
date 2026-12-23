#!/usr/bin/env python3
"""Two stills of every picture on one sheet, before any video is drawn. usage: look.py <engine_dir> <project_name> [out.jpg] [--only 05,06] [--words: one big picture a shot with its sentence, from the stills already drawn; tell.py clears them, so draw all pictures first]   (about 6 s a picture)"""
import json, pathlib, shutil, subprocess, sys, textwrap
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFont

def main(engine, name, out, only):
    E = pathlib.Path(engine).resolve(); D = E / name / 'look'; bench = pathlib.Path(__file__).parent / 'bench.mjs'; shots = [f.stem for f in sorted((E / name / 'shots').glob('*.json'))]
    def draw(x):
        shutil.rmtree(D / x, ignore_errors=True); r = subprocess.run(['node', str(bench), str(E), str(E / name), '--shot', x, '--frames', '2', '--set', 'width=270', '--set', 'height=480', '--save', str(D / x)], capture_output=True, text=True, timeout=170)
        return None if (D / x / '1.jpg').exists() else f'{x}: {(r.stderr or r.stdout)[-300:]}'
    with ThreadPoolExecutor(4) as pool: bad = [b for b in pool.map(draw, [x for x in shots if not only or x[:2] in only]) if b]
    done = [x for x in shots if (D / x / '1.jpg').exists()]; sheet = Image.new('RGB', (5 * 386, -(-len(done) // 5) * 358)); pen = ImageDraw.Draw(sheet)
    for i, x in enumerate(done):
        for k in (0, 1): sheet.paste(Image.open(D / x / f'{k}.jpg').resize((191, 340)), (i % 5 * 386 + k * 192, i // 5 * 358 + 16))
        pen.text((i % 5 * 386 + 3, i // 5 * 358 + 2), x, fill='white')
    if done: sheet.save(out)
    print('\n'.join(bad[:3]) or f'{len(done)} pictures on {out}'); return 3 if bad else 0

def words_sheet(engine, name, out):
    P = pathlib.Path(engine) / name; board = json.loads((P / 'storyboard.json').read_text()); names = [f.stem for f in sorted((P / 'shots').glob('*.json'))]; W, H, T, n = 250, 444, 46, 7
    font = ImageFont.load_default(15); sheet = Image.new('RGB', (n * (W + 8), -(-len(names) // n) * (H + T)), '#15161a'); pen = ImageDraw.Draw(sheet); last = None
    for i, (x, b) in enumerate(zip(names, board)):
        at = (i % n * (W + 8), i // n * (H + T)); sheet.paste(Image.open(P / 'look' / x / '1.jpg').resize((W, H)), (at[0], at[1] + T)); say = f"{b['n']}. " + (b['say'] if b['say'] != last else '...'); last = b['say']; line = textwrap.wrap(say, 32)[:2]
        pen.text((at[0] + 4, at[1] + 6), '\n'.join(line), fill='white', font=font)
    sheet.save(out, quality=90)

if __name__ == '__main__':
    if '--words' in sys.argv: a = [x for x in sys.argv[1:] if x != '--words']; words_sheet(*a); sys.exit(0)
    a = sys.argv[1:]; only = a.pop(a.index('--only') + 1).split(',') if '--only' in a else []; a = [x for x in a if x != '--only']
    sys.exit(main(a[0], a[1], a[2] if len(a) > 2 else f'{a[1]}_look.jpg', only))
