#!/usr/bin/env python3
"""The scroll test: ten strangers watch a story second by second and say where they would leave. Before drawing (words + picture notes), and again on the finished video (add the picture sheet).
usage: panel.py <story.json> [engine_dir] [--sheet pictures.jpg]   prints the brief; give it to a FRESH agent that knows nothing else, on a cheap model.   panel.py --score answer.txt   exits 3 while the script is not good enough.   panel.py --selftest
Hooks: panel.py --hooks hooks.json   prints a blind battle, every hook against every other; panel.py --hooks hooks.json --score answer.txt   ranks them. hooks.json = {"name": {"say": first words, "shows": first picture}}; put the opening of one good reference among them, unmarked, as a yardstick.
Method: scroll-test by Scouty (github.com/tryscouty/scouty-skills, MIT). A rehearsal, not a forecast."""
import json, pathlib, re, statistics, sys

BRIEF = """You run a focus group for one vertical short video (blocky Roblox-style 3D characters, one narrator, big captions). You know nothing about who made it or what they hope for.
Cast ten different people who could be shown it in a feed: 3 it is made for (10-16, like story shorts), 3 nearby (17-25, play games or watch animation), 2 casual scrollers with no stake, 1 skeptic who has seen a hundred "In this town" videos, 1 easy-to-please fan. Each has just scrolled past something loud.
Each one watches alone, second by second, and is not kind. Do not change an earlier viewer after a later one. Most strangers leave most videos.
Then a moderator, who sees all ten, counts.

Answer in exactly this form and nothing else:
V1 | who, five words | LEFT <second> or STAYED | the exact words or picture then | why, one line in their own voice | what would have kept them
... to V10
CONFUSED: anything two or more did not understand, or "nothing"
HOLES: anything in the story that does not make sense or is never answered, or "nothing"
RETELL: how a viewer would tell it to a friend in one sentence
SHARE: how many of ten would send it to somebody
FIX1: finding (how many viewers) -> the line or picture, rewritten
FIX2: ...
FIX3: ...
FIRST5: the first five seconds, rewritten

THE VIDEO, second by second:
"""

BATTLE = """Ten strangers scroll a feed of vertical short videos (blocky Roblox-style 3D characters). Each knows nothing about who made them: 4 are 10-16 and like story shorts, 3 are 17-25 and play games, 2 are casual scrollers, 1 is a skeptic who has seen every trick.
For every pair below, each of them sees only the first three seconds of A and of B and says which one they would keep watching: A, B, or N for neither. Judge the idea and the picture, not the grammar. The order inside a pair means nothing. Do not try to be consistent with an earlier pair.

Answer with one line for each pair and nothing else before the last lines: the number, then ten letters, such as
1 AABNABBAAN
After all pairs, for each opening: its letter code, then in ten words what made people stay or leave.

THE OPENINGS:
"""

def battle(h):
    """[(first, second)] in a fixed mixed order, and the brief. Codes hide the names."""
    names = list(h); code = {n: f'O{i + 1}' for i, n in enumerate(names)}; pairs = [(a, b) if (i + j) % 2 else (b, a) for i, a in enumerate(names) for j, b in enumerate(names) if i < j]
    pairs = [pairs[(k * 7) % len(pairs)] for k in range(len(pairs))] if len(pairs) % 7 else pairs
    return pairs, BATTLE + '\n'.join(f'{code[n]}  SAID: {x["say"]}\n    SEEN: {x["shows"]}' for n, x in h.items()) + '\n\nTHE PAIRS:\n' + '\n'.join(f'{k}  A = {code[a]}, B = {code[b]}' for k, (a, b) in enumerate(pairs, 1)), code

def ranking(h, text):
    pairs, _, code = battle(h); got = {int(k): v for k, v in re.findall(r'^\W*(\d+)[^\w\n]+([ABN]{10})\b', text, re.M)}
    if len(got) != len(pairs): raise SystemExit(f'{len(got)} pairs answered, {len(pairs)} needed')
    votes, wins, seen = ({n: 0 for n in h} for _ in range(3))
    for k, (a, b) in enumerate(pairs, 1):
        x, y = got[k].count('A'), got[k].count('B'); votes[a] += x; votes[b] += y; seen[a] += 10; seen[b] += 10; wins[a] += x > y; wins[b] += y > x
    return sorted(((round(100 * votes[n] / seen[n]), wins[n], n, code[n]) for n in h), reverse=True)

def timeline(s, board=None):
    t, out = 0.0, []
    for i, l in enumerate(s['lines']):
        t += l.get('pause', 0); ps = l.get('pictures') or [l]; long = len(l['say'].split()) / 3.3 + 0.15 + l.get('rest', 0)
        if board: t = next(b['start'] for b in board if b['beat'] == i + 1)
        out.append(f'{t:4.1f}s  SAID: {l["say"]}\n       SEEN: ' + ' THEN '.join(p.get('shows') or p.get('why') or '' for p in ps)); t += long
    return '\n'.join(out) + f'\n{t:4.1f}s  end'

def score(text):
    """[what is wrong]. The bar is what the same panel gave the opening of a real viral reference: 4 of 10 stayed, 2 would share. One panel is noisy: read the reasons, not only the numbers."""
    v = re.findall(r'^\W*V(\d+)\b[^|]*\|[^|]*\|\W*(LEFT|STAYED)\W*([\d.]*)', text, re.M); share = re.search(r'SHARE\W+(\d+)', text)
    if len(v) != 10 or not share: return [f'{len(v)} viewers read, 10 needed, and a SHARE line']
    left = [float(x or 0) for _, k, x in v if k == 'LEFT']; stay = 10 - len(left); early = sum(x <= 3 for x in left)
    print(f'{early} of 10 gone by second 3, {sum(x <= 10 for x in left)} by second 10, {stay} stayed to the end, {share[1]} would share; those who left: median second {statistics.median(left) if left else "-"}')
    return [m for bad, m in ((early > 2, 'the first three seconds lose too many: rewrite the hook'), (stay < 4, 'fewer than 4 of 10 stay: fix the moment most of them name'), (int(share[1]) < 3, 'fewer than 3 of 10 would share: the end needs a stronger feeling or turn')) if bad]

if __name__ == '__main__':
    a = sys.argv[1:]
    if '--selftest' in a:
        good = '\n'.join(f'V{i} | kid | {"LEFT 7" if i < 4 else "STAYED"} | x | y | z' for i in range(1, 11)) + '\nSHARE: 5'
        assert score(good) == [] and len(score(good.replace('LEFT 7', 'LEFT 2').replace('SHARE: 5', 'SHARE: 1'))) == 2 and score('V1 | a')
        assert '0.0s  SAID: Hi there.' in timeline({'lines': [{'say': 'Hi there.', 'shows': 'a dog'}]}); h = {n: {'say': n, 'shows': 'x'} for n in 'abcd'}; pairs, _, _ = battle(h); assert len({frozenset(p) for p in pairs}) == 6 and ranking(h, '\n'.join(f'{k} ' + ('A' if 'c' == p[0] else 'B' if 'c' == p[1] else 'N') * 10 for k, p in enumerate(pairs, 1)))[0][:3] == (100, 3, 'c')
        print('selftest ok'); sys.exit(0)
    if not a: sys.exit(__doc__)
    if '--hooks' in a:
        h = json.loads(pathlib.Path(a[a.index('--hooks') + 1]).read_text())
        if '--score' in a: print('\n'.join(f'{v:3}% of votes, {w} battles won  {n} ({c}): {h[n]["say"]}' for v, w, n, c in ranking(h, pathlib.Path(a[a.index('--score') + 1]).read_text())))
        else: print(battle(h)[1])
        sys.exit(0)
    if a[0] == '--score':
        bad = score(pathlib.Path(a[1]).read_text()); print('\n'.join('BLOCK ' + b for b in bad) or 'panel: good enough to draw'); sys.exit(3 if bad else 0)
    sheet = a.pop(a.index('--sheet') + 1) if '--sheet' in a else None; a = [x for x in a if x != '--sheet']
    s = json.loads(pathlib.Path(a[0]).read_text()); b = pathlib.Path(a[1]) / pathlib.Path(a[0]).stem / 'storyboard.json' if len(a) > 1 else None
    b = json.loads(b.read_text()) if b and b.exists() else None; b = b.get('board', b.get('pictures')) if isinstance(b, dict) else b
    print(BRIEF + timeline(s, b) + (f'\n\nThe real pictures, two for each second, left to right, top to bottom: read the image {sheet} first. Judge what you SEE there, not the notes above.' if sheet else ''))
