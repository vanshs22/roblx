"""Is it a story? Lint of a story sheet, before anything is drawn.   selftest: python3 story.py"""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from play import FACE, LIB
G = json.load(open(LIB / 'grammar.json')); GENRES = {k: v for k, v in json.load(open(LIB / 'genres.json')).items() if k[0] != '_'}
PARTS = ['hook', 'setup', 'problem', 'try', 'turn', 'climax', 'payoff']

def lines(b):
    say = b.get('say') or []
    return [say] if say and isinstance(say[0], str) else say

def orders(b):
    """Acts of a beat as [(who, 'verb arg')], whichever way they were written."""
    do = b.get('do') or {}
    return [(w, a) for w, acts in do.items() for a in acts] if isinstance(do, dict) else [tuple(o.lstrip('& ').split(' ', 1)) for o in do]

def tension(s):
    """0-1 for every beat: rises to the climax, falls after it. Music, cutting speed and light follow it."""
    base = {'hook': 0.55, 'setup': 0.2, 'problem': 0.45, 'try': 0.6, 'turn': 0.75, 'climax': 1.0, 'payoff': 0.3}; hot = {'terror': 0.15, 'fear': 0.1, 'anger': 0.1, 'shock': 0.1}
    return [b['tension'] if 'tension' in b else round(min(1, base[b['part']] + max([hot.get(f, 0) for f in b.get('feel', {}).values()] + [0])), 2) for b in s['beats']]

def problems(s):
    out = [f'story: "{k}" is empty' for k in ('logline', 'want', 'obstacle', 'stakes', 'twist', 'payoff') if not s.get(k)]
    kinds = [g for g in (s.get('genre') or 'drama').split('+')]; out += [f'story: genre "{g}" is not one of {", ".join(GENRES)}' for g in kinds if g not in GENRES]
    beats = s['beats']; seen = [b.get('part') for b in beats]
    out += [f'story: no beat has "part": "{p}"' for p in PARTS if p not in seen]
    order = [PARTS.index(p) for p in seen if p in PARTS]
    if order != sorted(order): out.append('story: parts are out of order: ' + ' > '.join(map(str, seen)))
    used = {}
    for name, c in s['cast'].items():
        if c['look'] in used: out.append(f'cast: {name} and {used[c["look"]]} share the look "{c["look"]}"; give each person their own')
        used[c['look']] = name
        if s.get('genre') and not (c.get('want') and c.get('trait')): out.append(f'cast: {name} needs a "want" (what they are after) and a "trait" (how they go about it)')
    ids = {}
    for i, b in enumerate(beats, 1):
        w = f'beat {i}'; ids[b.get('id', i)] = i
        if b.get('shot') and b['shot'] not in G: out.append(f'{w}: shot "{b["shot"]}" is not one of {", ".join(k for k in G if k[0] != "_")}')
        if not b.get('do') and not b.get('prop'): out.append(f'{w}: nothing happens ("do" is empty); a viewer without sound sees a still')
        if not b.get('feel'): out.append(f'{w}: nobody feels anything ("feel" is empty)')
        out += [f'{w}: feeling "{f}" is not one of {", ".join(FACE)}' for f in [*b.get('feel', {}).values(), *b.get('from', {}).values()] if f not in FACE]
        if not b.get('why'): out.append(f'{w}: "why" is empty; a beat without a reason is cut')
        out += [f'{w}: {len(l.split())} words is too long for one line (12 at most)' for _, l, *_ in lines(b) if len(l.split()) > 12]
        if s.get('genre') and i > 1 and 'because' not in b: out.append(f'{w}: "because" is empty: which earlier beat made this happen? (a number, or a list). "And then" is not a story')
        for c in [b.get('because')] if not isinstance(b.get('because'), list) else b['because']:
            if c is not None and (c not in ids or ids[c] >= i): out.append(f'{w}: "because": {c} is not an earlier beat')
    if s.get('genre'):
        felt = {f for b in beats for f in b.get('feel', {}).values()}; need = GENRES.get(kinds[0], {}).get('feel', [])
        out += [f'story: a {kinds[0]} story makes somebody feel {f}; no beat does' for f in need if f not in felt]
        led = {c for b in beats for c in ([b.get('because')] if not isinstance(b.get('because'), list) else b['because'])}
        out += [f'beat {i}: leads to nothing; no later beat happens "because" of it. Cut it, or use it' for i, b in enumerate(beats, 1) if i < len(beats) and b.get('id', i) not in led and b['part'] not in ('hook', 'payoff')]
        hero = s.get('hero') or next(iter(s['cast'])); arc = [b['feel'][hero] for b in beats if hero in b.get('feel', {})]
        if len(set(arc)) < 3: out.append(f'story: {hero} feels only {", ".join(dict.fromkeys(arc))}; a hero goes through at least three feelings')
        shown = {p for b in beats for p in (b.get('prop') or {})} | {p for b in beats for _, o in orders(b) for p in o.split()[1:] if p in s.get('props', {})}
        out += [f'props: the {p} is never used' for p in s.get('props', {}) if p not in shown]
        for i, b in enumerate(beats, 1):   # a secret nobody could have seen coming is a cheat
            if b['part'] != 'climax': continue
            used = {p for _, o in orders(b) for p in o.split()[1:] if p in s.get('props', {})} | set(b.get('prop') or {}); early = {p for e in beats[:i - 1] for p in {*(e.get('prop') or {}), *[w for _, o in orders(e) for w in o.split()[1:]]}} | {p for z in s.get('scenes', {}).values() for p in z.get('things', {})}
            out += [f'beat {i}: the {p} comes from nowhere; show it once earlier (foreshadowing)' for p in used - early]
        if not any(b['part'] == 'payoff' and set(o.split()[-1] for _, o in orders(b)) | set(b.get('prop') or {}) for b in beats): out.append('story: the payoff shows nothing coming back')
    return out

def craft(need):
    book = json.load(open(LIB / 'craft.json')); return [f'{field}: {word} - {v[0]} -> {v[1]}' for field, words in book.items() if field[0] != '_' for word, v in words.items() if need.lower() in f'{field} {word} {v[0]} {v[1]}'.lower()]

if __name__ == '__main__':
    if '--craft' in sys.argv: print('\n'.join(craft(sys.argv[-1])) or 'nothing by that word'); sys.exit(0)
    b = lambda p, i, **k: {'part': p, 'on': 'a', 'do': {'a': ['nod']}, 'feel': {'a': ['happy', 'sad', 'brave', 'cry'][i % 4]}, 'why': 'x', **({'because': i} if i else {}), **k}
    good = {'genre': 'drama', 'logline': 'x', 'want': 'x', 'obstacle': 'x', 'stakes': 'x', 'twist': 'x', 'payoff': 'x', 'cast': {'a': {'look': 'king', 'want': 'x', 'trait': 'x'}}, 'beats': [b(p, i) for i, p in enumerate(PARTS)]}
    assert problems(good) == [], problems(good)
    bad = lambda say, **k: any(say in x for x in problems({**good, **k})) or sys.exit(f'lint misses: {say}')
    bad('want', want=''); bad('payoff', beats=good['beats'][:-1]); bad('share the look', cast={'a': {'look': 'king'}, 'b': {'look': 'king'}})
    bad('because', beats=[*good['beats'][:3], {k: v for k, v in good['beats'][3].items() if k != 'because'}, *good['beats'][4:]])
    bad('leads to nothing', beats=[*good['beats'][:4], {**good['beats'][4], 'because': 3}, *good['beats'][5:]]); bad('three feelings', beats=[{**x, 'feel': {'a': 'sad'}} for x in good['beats']]); bad('not one of', genre='opera')
    import re; from finish import SPAN
    for line in craft(''):   # every recipe in the craft book is something the tools can do
        assert all(x in G for x in re.findall(r'shots? "(\w+)"', line)) and all(x in SPAN or x == 'cut' for x in re.findall(r'"cut": "(\w+)"', line)), line
    scene = {'props': {'key': {'thing': 'key'}}}; bad('comes from nowhere', **scene, beats=[*good['beats'][:5], {**good['beats'][5], 'prop': {'key': 'a'}}, *good['beats'][6:]])
    assert len(GENRES) == 17 and max(tension(good)) == tension(good)[5]; print('selftest ok')
