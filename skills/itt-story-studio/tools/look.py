#!/usr/bin/env python3
"""Two stills of every picture on one sheet, before any video is drawn. usage: look.py <engine_dir> <project_name> [out.jpg] [--only 05,06]   (about 6 s a picture)"""
import pathlib, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw

def main(engine, name, out, only):
    E = pathlib.Path(engine).resolve(); D = E / name / 'look'; bench = pathlib.Path(__file__).parent / 'bench.mjs'; shots = [f.stem for f in sorted((E / name / 'shots').glob('*.json'))]
    def draw(x):
        shutil.rmtree(D / x, ignore_errors=True); r = subprocess.run(['node', str(bench), str(E), str(E / name), '--shot', x, '--frames', '2', '--set', 'width=360', '--set', 'height=640', '--save', str(D / x)], capture_output=True, text=True, timeout=170)
        return None if (D / x / '1.jpg').exists() else f'{x}: {(r.stderr or r.stdout)[-300:]}'
    with ThreadPoolExecutor(4) as pool: bad = [b for b in pool.map(draw, [x for x in shots if not only or x[:2] in only]) if b]
    done = [x for x in shots if (D / x / '1.jpg').exists()]; sheet = Image.new('RGB', (5 * 386, -(-len(done) // 5) * 358)); pen = ImageDraw.Draw(sheet)
    for i, x in enumerate(done):
        for k in (0, 1): sheet.paste(Image.open(D / x / f'{k}.jpg').resize((191, 340)), (i % 5 * 386 + k * 192, i // 5 * 358 + 16))
        pen.text((i % 5 * 386 + 3, i // 5 * 358 + 2), x, fill='white')
    if done: sheet.save(out)
    print('\n'.join(bad) or f'{len(done)} pictures on {out}'); return 3 if bad else 0

if __name__ == '__main__':
    a = sys.argv[1:]; only = a.pop(a.index('--only') + 1).split(',') if '--only' in a else []; a = [x for x in a if x != '--only']
    sys.exit(main(a[0], a[1], a[2] if len(a) > 2 else f'{a[1]}_look.jpg', only))
