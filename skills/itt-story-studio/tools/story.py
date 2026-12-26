"""Is it a story? Lint of a story sheet, before anything is drawn.   selftest: python3 story.py"""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from play import FACE, LIB
G = json.load(open(LIB / 'grammar.json')); GENRES = {k: v for k, v in json.load(open(LIB / 'genres.json')).items() if k[0] != '_'}
WHERE = json.load(open(LIB / 'where.json')); SHAPES = {k: v for k, v in json.load(open(LIB / 'story_shapes.json')).items() if k[0] != '_'}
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

def logic(s):
    """Could this have happened? Who is where and why, how they got there, and where every thing came from."""
    out, scenes, cast = [], s.get('scenes', {}), s['cast']; look = lambda w: cast[w]['look']; W, P = WHERE['worlds'], WHERE['places']
    world_of = lambda l: next((w for w, ls in W.items() if l in ls), 'any')
    worlds = {P[z['place']]['world']: z['place'] for z in scenes.values() if z['place'] in P} | {world_of(c['look']): w for w, c in cast.items()}; worlds.pop('any', None)
    if len(worlds) > 1 and not s.get('two_worlds'): out.append(f'logic: this story mixes two worlds: {", ".join(f"{who} is from {w}" for w, who in worlds.items())}. Take people and places of one world (library/where.json), or say why in "two_worlds"')
    out += [f'logic: scene "{n}": nobody knows what "{z["place"]}" is; add it to library/where.json' for n, z in scenes.items() if z['place'] not in P]
    for n, z in scenes.items():   # nobody stands in a wall
        x0, x1, z0, z1 = P.get(z['place'], {}).get('stand', (-99, 99, -99, 99))
        out += [f'logic: scene "{n}": {w} stands at {xy}, outside the {z["place"]}: x {x0} to {x1}, z {z0} to {z1}' for w, xy in z.get('spots', {}).items() if not (x0 - 0.3 <= xy[0] <= x1 + 0.3 and z0 - 0.3 <= xy[1] <= z1 + 0.6)]
    been, holder, before, walked, told = {}, {}, None, set(), set()
    for i, b in enumerate(s['beats'], 1):
        n = b['scene']; z = scenes[n]; here = P.get(z['place'], {}); people = list(dict.fromkeys(w for w in [b['on'], *b.get('with', []), *[w for w, _ in orders(b)]] if w in cast))
        home = set(here.get('home', [])); home |= set(W['any']) if 'any' in home or here.get('public') else set(); home |= set(W.get(here.get('world'), [])) if here.get('public') and here.get('world') != 'castle' else set()
        for w in people:
            if look(w) not in home and w not in z.get('guests', {}) and (n, w) not in told: told.add((n, w)); out.append(f'logic: beat {i}: what is {w} ({look(w)}) doing in the {z["place"]}? It belongs to {", ".join(here.get("home", [])) or "nobody"}. Move the scene, or say why {w} is there: "guests": {{"{w}": "..."}} in scene "{n}"')
        if before and before['scene'] != n and scenes[before['scene']]['place'] != z['place']:
            if len(str(b.get('how', '')).split()) < 4: out.append(f'logic: beat {i}: the story jumps from the {scenes[before["scene"]]["place"]} to the {z["place"]}. Say how and why in "how" (four words or more)')
            came = {w for w, o in orders(b) if o.split()[0] in ('walk', 'run', 'sprint', 'sneak') and len(o.split()) > 1}
            for w in people:   # somebody we have just seen elsewhere has to go and has to arrive
                if w in {x for x in been if been[x] == before['scene']} and w not in walked and w not in came and b.get('cut') != 'dip': out.append(f'logic: beat {i}: {w} was in the {scenes[before["scene"]]["place"]} a moment ago and now stands in the {z["place"]}. Show {w} leave ("walk away_right") or arrive ("walk in"), or let time pass ("cut": "dip")')
            walked = set()
        props = s.get('props', {})
        for p, w in (b.get('prop') or {}).items():
            box = props.get(p, {}).get('inside')
            if w is None: holder.pop(p, None) if not any(q.get('inside') == p for q in props.values()) else None; continue
            if p in holder and holder[p] != w: out.append(f'logic: beat {i}: the {p} jumps from {holder[p]} to {w}. Let {holder[p]} give, throw or drop it')
            elif p not in holder and box: out += [f'logic: beat {i}: the {p} is inside the {box}, and the {box} is with {holder.get(box, "nobody")}, not with {w}'] if holder.get(box) != w else []
            elif p not in holder and i > 1 and b['part'] in ('turn', 'climax', 'payoff') and not props.get(p, {}).get('from'): out.append(f'logic: beat {i}: where did {w} get the {p}? Show it earlier, put it "inside" another thing, or say "from": "..." at the thing')
            holder[p] = w
        for w, o in orders(b):
            q = o.split()
            if q[0] in ('give', 'throw') and len(q) > 1 and q[1] in cast:
                mine = [p for p, h in holder.items() if h == w]
                if not mine: out.append(f'logic: beat {i}: {w} gives {q[1]} something, but holds nothing')
                else: holder[mine[-1]] = q[1]
            elif q[0] in ('throw', 'drop', 'put_down', 'place'): [holder.pop(p) for p in [p for p, h in holder.items() if h == w][-1:]]
            elif q[0] in ('pick_up', 'grab') and len(q) > 1: holder[q[1]] = w
            if q[0] in ('walk', 'run', 'sprint', 'sneak') and any('away' in x or x in ('left', 'right', 'back') for x in q[1:]): walked.add(w)
        been.update({w: n for w in people}); before = b
    hero = s.get('hero') or next(iter(cast)); said = [w for b in s['beats'] for w, *_ in lines(b)]
    if said.count('narrator') > len(said) * (0.45 if s.get('question') else 0.4): out.append(f'logic: the narrator says {said.count("narrator")} of {len(said)} lines. A story is played, not told: let the people say it to each other (4 in 10 at most)')
    if not any(b['part'] in ('turn', 'climax') and any(w == hero for w, _ in orders(b)) for b in s['beats']): out.append(f'logic: {hero} does nothing in the turn or the climax. The hero makes it happen')
    return out

def tell(s):
    """The story in plain words, to be read aloud. If a child would ask "but why?", the sheet is not ready."""
    out, at = [], None
    for i, b in enumerate(s['beats'], 1):
        z = s['scenes'][b['scene']]
        if b['scene'] != at: out.append(f"\n[{z['place']}, {b.get('time', z['time'])}] {b.get('how', '')} " + ' '.join(f'({w}: {y})' for w, y in z.get('guests', {}).items())); at = b['scene']
        out.append(f"{i:2} {b['part']}: " + '; '.join(f'{w} {a}' for w, a in orders(b)) + (' | ' + ' / '.join(f'{w}: "{l}"' for w, l, *_ in lines(b)) if lines(b) else '') + ' | ' + ', '.join(f'{w} is {f}' for w, f in b.get('feel', {}).items()) + f"  <- {b['why']}")
    return '\n'.join(out) + '\n\nRead it once more and ask at every line: Does this follow from the line before? How does this person know that? Why are they here? Where did the thing come from? Would a person say that, to this person, now? Is it clear with the sound off?'

def brief(s):
    """A 20-25 second story has room for one question, one danger, one choice. These are what the first short ones lacked."""
    out, beats = [], s['beats']; first = next((l for b in beats for l in lines(b)), None); words = sum(len(l[1].split()) for b in beats for l in lines(b)); hero = s.get('hero') or next(iter(s['cast']))
    if not first: out.append('short: nobody speaks')
    elif len(first[1].split()) > 9: out.append(f'short: the first line has {len(first[1].split())} words; 9 at most, and it says what is wrong')
    if not 40 <= words <= 78: out.append(f'short: {words} words; 40 to 78 fill 20-25 seconds')
    if len({b['scene'] for b in beats}) > 3 or len({s['scenes'][b['scene']]['place'] for b in beats}) > 3: out.append('short: more than three places; stay, and let something happen')
    turn = next((i for i, b in enumerate(beats) if b['part'] == 'turn'), len(beats))
    if not any(b.get('danger') and lines(b) for b in beats[:turn]): out.append('short: nobody says what will happen if it goes wrong. Give one beat before the turn "danger": true and a line that says it')
    late = [b for b in beats if b['part'] in ('turn', 'climax')]; cost = [b for b in late if b.get('costs')]
    if not cost: out.append('short: nobody pays for anything. A beat in the turn or climax needs "costs": what this person gives up or risks by doing it')
    if not any(hero in b['who'] if 'who' in b else hero in [b['on'], *b.get('with', [])] for b in cost or late): out.append(f'short: {hero} is not there when the choice is made')
    alone = [b for b in beats if len(lines(b)) == 0]
    if len(alone) > 2: out.append('short: more than two beats without a word')
    return out

def problems(s):
    out = [f'story: "{k}" is empty' for k in ('logline', 'want', 'obstacle', 'stakes', 'twist', 'payoff') if not s.get(k)]
    kinds = [g for g in (s.get('genre') or 'drama').split('+')]; out += [f'story: genre "{g}" is not one of {", ".join(GENRES)}' for g in kinds if g not in GENRES]
    beats = s['beats']; seen = [b.get('part') for b in beats]
    short = not s.get('long') and bool(s.get('question'))
    out += [f'story: no beat has "part": "{p}"' for p in PARTS if p not in seen and not (short and p in ('setup', 'try'))]
    if s.get('genre') and not s.get('long') and not short: out.append('story: "question" is empty: what does the viewer want to know after two seconds?')
    if short: out += brief(s)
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
        out += logic(s) if s.get('scenes') else []
    return out

def craft(need):
    book = json.load(open(LIB / 'craft.json')); return [f'{field}: {word} - {v[0]} -> {v[1]}' for field, words in book.items() if field[0] != '_' for word, v in words.items() if need.lower() in f'{field} {word} {v[0]} {v[1]}'.lower()]

if __name__ == '__main__':
    if '--craft' in sys.argv: print('\n'.join(craft(sys.argv[-1])) or 'nothing by that word'); sys.exit(0)
    if '--tell' in sys.argv: print(tell(json.load(open(sys.argv[-1])))); sys.exit(0)
    if '--places' in sys.argv: print('\n'.join(f"{k} [{v['world']}] {v['for']}. Belongs: {', '.join(v['home']) or 'nobody'}{' + anybody passing' if v['public'] else ''}. Stand x {v['stand'][0]} to {v['stand'][1]}, z {v['stand'][2]} to {v['stand'][3]}. {v.get('note', '')}" for k, v in WHERE['places'].items())); print('looks:', WHERE['worlds']); sys.exit(0)
    if '--shape' in sys.argv: print(json.dumps(SHAPES.get(sys.argv[-1]) or {k: f"{v['say']} ({v['good_for']})" for k, v in SHAPES.items()}, indent=1)); sys.exit(0)
    b = lambda p, i, **k: {'part': p, 'on': 'a', 'do': {'a': ['nod']}, 'feel': {'a': ['happy', 'sad', 'brave', 'cry'][i % 4]}, 'why': 'x', **({'because': i} if i else {}), **k}
    good = {'genre': 'drama', 'long': True, 'logline': 'x', 'want': 'x', 'obstacle': 'x', 'stakes': 'x', 'twist': 'x', 'payoff': 'x', 'cast': {'a': {'look': 'king', 'want': 'x', 'trait': 'x'}}, 'beats': [b(p, i) for i, p in enumerate(PARTS)]}
    assert problems(good) == [], problems(good)
    bad = lambda say, **k: any(say in x for x in problems({**good, **k})) or sys.exit(f'lint misses: {say}')
    bad('want', want=''); bad('payoff', beats=good['beats'][:-1]); bad('share the look', cast={'a': {'look': 'king'}, 'b': {'look': 'king'}})
    bad('because', beats=[*good['beats'][:3], {k: v for k, v in good['beats'][3].items() if k != 'because'}, *good['beats'][4:]])
    bad('leads to nothing', beats=[*good['beats'][:4], {**good['beats'][4], 'because': 3}, *good['beats'][5:]]); bad('three feelings', beats=[{**x, 'feel': {'a': 'sad'}} for x in good['beats']]); bad('not one of', genre='opera')
    small = {**good, 'long': False, 'question': 'x', 'beats': [{**x, 'scene': 'h', 'say': ['a', 'one two three four five six seven'], **({'danger': True} if x['part'] == 'problem' else {}), **({'costs': 'x'} if x['part'] == 'climax' else {})} for x in good['beats']], 'scenes': {'h': {'place': 'throne_room', 'time': 'noon'}}}
    assert brief(small) == [], brief(small); assert any('danger' in x for x in brief({**small, 'beats': [{k: v for k, v in x.items() if k != 'danger'} for x in small['beats']]})) and any('pays' in x for x in brief({**small, 'beats': [{k: v for k, v in x.items() if k != 'costs'} for x in small['beats']]}))
    import re; from finish import SPAN
    for line in craft(''):   # every recipe in the craft book is something the tools can do
        assert all(x in G for x in re.findall(r'shots? "(\w+)"', line)) and all(x in SPAN or x == 'cut' for x in re.findall(r'"cut": "(\w+)"', line)), line
    scene = {'props': {'key': {'thing': 'key'}}}; bad('comes from nowhere', **scene, beats=[*good['beats'][:5], {**good['beats'][5], 'prop': {'key': 'a'}}, *good['beats'][6:]])
    hall = {'cast': {'a': {'look': 'king', 'want': 'x', 'trait': 'x'}, 'm': {'look': 'hero_girl', 'want': 'x', 'trait': 'x'}}, 'props': {'duck': {'thing': 'rubber_duck'}}, 'scenes': {'h': {'place': 'throne_room', 'time': 'noon', 'guests': {'m': 'brings the duck'}}, 'g': {'place': 'castle_gate', 'time': 'noon', 'guests': {'a': 'greets her himself'}}}}
    run = [{**x, 'scene': 'h'} for x in good['beats']]; run[1]['prop'] = {'duck': 'a'}; assert problems({**good, **hall, 'beats': run}) == [], problems({**good, **hall, 'beats': run})
    def odd(miss, i=3, scenes=hall['scenes'], **k): bad(miss, **{**hall, 'scenes': scenes, 'beats': [*run[:i], {**run[i], **k}, *run[i + 1:]]})
    odd('doing in the castle_gate', scenes={**hall['scenes'], 'g': {'place': 'castle_gate', 'time': 'noon'}}, scene='g', how='he goes down himself'); odd('mixes two worlds', scenes={**hall['scenes'], 'g': {'place': 'living_room', 'time': 'noon'}}, scene='g')
    odd('outside the castle_gate', scenes={**hall['scenes'], 'g': {'place': 'castle_gate', 'time': 'noon', 'spots': {'a': [9, 0]}}}); odd('Say how and why', scene='g'); odd('a moment ago', scene='g', how='he goes down himself now'); odd('jumps from a to m', prop={'duck': 'm'}); odd('holds nothing', do={'m': ['give a']}); odd('narrator says', say=['narrator', 'x'])
    bad('does nothing in the turn', **{**hall, 'hero': 'm', 'beats': run}); bad('where did', **{**hall, 'beats': [{k: v for k, v in x.items() if k != 'prop'} for x in run[:4]] + [{**run[4], 'prop': {'duck': 'a'}}] + run[5:]})
    ARCS = {'rank_reversal', 'chaos_first', 'lose_learn_rematch'}   # arcs with their own step names
    assert all([x['part'] for x in v['steps']] == PARTS for k, v in SHAPES.items() if k not in ARCS)
    assert all(len(v['steps']) >= 5 and all({'part', 'where', 'shows', 'asks'} <= set(x) for x in v['steps']) for v in SHAPES.values()); assert len(GENRES) == 17 and max(tension(good)) == tension(good)[5]; print('selftest ok')
