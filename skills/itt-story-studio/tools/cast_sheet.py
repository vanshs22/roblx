#!/usr/bin/env python3
"""A character sheet: one full-length portrait of each character in a roster, drawn by the engine, five to a row.

    python3 tools/cast_sheet.py <engine> <out.jpg> [library/cast10.json]
"""
import json, pathlib, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont

SKILL = pathlib.Path(__file__).resolve().parent.parent
engine, out = pathlib.Path(sys.argv[1]).resolve(), sys.argv[2]
source = pathlib.Path(sys.argv[3] if len(sys.argv) > 3 else SKILL / 'library/cast10.json')
roster = {k: v for k, v in json.loads(source.read_text()).items() if not k.startswith('_')}
tiles = []
with tempfile.TemporaryDirectory(dir=engine, prefix='sheet_') as folder:
    P = pathlib.Path(folder)
    (P / 'scenes').mkdir()
    (P / 'shots').mkdir()
    (P / 'places').mkdir()
    place = json.loads((SKILL / 'library/places/square.json').read_text())
    place = {k: v for k, v in place.items() if k in ('base', 'ground', 'far', 'backdrop', 'ambience', 'indoors', 'ceiling', 'sunset_over', 'about')}   # only the backdrop
    (P / 'places/square.json').write_text(json.dumps(place))

    def dump(data, name):
        (P / name).write_text(json.dumps(data))

    dump({n: e['cast'] for n, e in roster.items()}, 'cast.json')
    dump({'voice_seconds': 1.0, 'words': [['.', 0.1]], 'measured': False, 'caption_words': 3}, 'words.json')
    dump({'cuts': [[0, 'cut']], 'slow': []}, 'edit.json')
    dump({'name': 'sheet', 'words': 'words.json', 'cast': 'cast.json', 'hold_after': 0.2, 'fps': 30, 'cut_lead': 0, 'shots': [{'name': '01', 'file': 'shots/01.json', 'starts_at': 0}]}, 'short.json')
    for name, entry in roster.items():
        tall = entry['cast'].get('height', 1)
        dump({'place': '../places/square.json', 'time': 'golden', 'figures': [{'who': name, 'at': [0, 1], 'facing': 18, 'moves': [{'at': 0, 'move': 'stand'}], 'faces': [[0, entry['face']]]}],
              'things': [], 'builds': [], 'effects': [], 'events': [{'at': 0, 'what': 'story'}]}, 'scenes/a.json')
        key = lambda at: {'at': at, 'from': [0, 1.25 * tall, 1 + 5.3 * tall], 'look': [0, 1.0 * tall, 1], 'fov': 30, 'focus': name}
        dump({'scene': 'scenes/a.json', 'scene_from': 0, 'camera': {'blur': 2.0, 'keys': [key(0), key('end')]}}, 'shots/01.json')
        frames = P / f'f_{name}'
        run = subprocess.run(['node', str(SKILL / 'tools/bench.mjs'), str(engine), str(P), '--shot', '01', '--frames', '1',
                              '--set', 'width=720', '--set', 'height=1280', '--save', str(frames)], capture_output=True, text=True)
        if run.returncode:
            sys.exit(f'{name}: {chr(10).join(l for l in (run.stderr or run.stdout).splitlines() if "Error" in l or "field" in l)[:600]}')
        tiles.append((name, Image.open(frames / '0.jpg').convert('RGB').resize((432, 768))))
sheet = Image.new('RGB', (432 * 5, 808 * ((len(tiles) + 4) // 5)), '#14131a')
pen = ImageDraw.Draw(sheet)
for i, (name, image) in enumerate(tiles):
    x, y = 432 * (i % 5), 808 * (i // 5)
    sheet.paste(image, (x, y))
    pen.text((x + 216, y + 788), name.upper(), fill='#f3dfae', anchor='mm', font=ImageFont.load_default(size=26))
sheet.save(out, quality=90)
print(out)
