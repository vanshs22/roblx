"""Roman numerals on the clock tower's dial, as thin parts: python3 generators/clock_face.py"""
import json, math, pathlib
F = pathlib.Path(__file__).resolve().parents[1] / 'library/builds/clock_tower.json'
HUB, RING, TALL, THIN, INK = (0, 10.7), 0.76, 0.24, 0.036, '#2a2119'
STROKES = {'I': (0.075, [(0, 0, TALL)]), 'V': (0.13, [(-0.03, 17, TALL * 1.04), (0.03, -17, TALL * 1.04)]), 'X': (0.13, [(0, 25, TALL * 1.1), (0, -25, TALL * 1.1)])}

def numerals():
    out = []
    for h, word in enumerate('XII I II III IV V VI VII VIII IX X XI'.split()):
        a = math.radians(h * 30); cx, cy = HUB[0] + math.sin(a) * RING, HUB[1] + math.cos(a) * RING
        x = cx - sum(STROKES[c][0] for c in word) / 2
        for i, c in enumerate(word):
            wide, strokes = STROKES[c]
            for j, (dx, turn, long) in enumerate(strokes):
                out.append({'name': f'num{h}_{i}{j}', 'size': [THIN, round(long, 3), 0.04], 'at': [round(x + wide / 2 + dx, 3), round(cy, 3), 3.29], 'turn': [0, 0, turn], 'colour': INK, 'shadow': False})
            x += wide
    return out

def ticks():   # pushed out to the rim, so the numerals have the ring inside them
    return [{'name': f'tick{h}', 'size': [0.05 if h % 3 else 0.08, 0.1, 0.05], 'at': [round(HUB[0] + math.sin(math.radians(h * 30)) * 1.0, 3), round(HUB[1] + math.cos(math.radians(h * 30)) * 1.0, 3), 3.28], 'turn': [0, 0, -h * 30], 'colour': INK} for h in range(12)]

if __name__ == '__main__':
    d = json.loads(F.read_text()); rest = [p for p in d['parts'] if not p['name'].startswith(('tick', 'num'))]
    k = next(i for i, p in enumerate(rest) if p['name'] == 'hour'); d['parts'] = rest[:k] + ticks() + numerals() + rest[k:]
    assert len(numerals()) == 35 and len({p['name'] for p in d['parts']}) == len(d['parts'])
    F.write_text(json.dumps(d, indent=1) + '\n'); print(len(d['parts']), 'parts')
