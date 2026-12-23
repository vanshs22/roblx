#!/usr/bin/env python3
"""The film crew: writer, producer, director, light, animator, sound, editor, analyst, critic. Nobody films before all have signed.
  crew.py stories/<n>.json                who is next, their job, their questions, the numbers they need
  crew.py stories/<n>.json --sign critic  checks what you wrote under "critic" in stories/crew/<n>.json, then signs
  crew.py stories/<n>.json --gate paper   exits 3 while somebody of that stage has not signed (paper: before the pictures; stills: before the video)
A signature falls when somebody changes what that role owns: a new sentence sends the script back to the writer. selftest: --selftest"""
import hashlib, json, pathlib, re, sys
ROLES = json.loads((pathlib.Path(__file__).resolve().parent.parent / 'library/crew.json').read_text())['roles']
words = lambda x: re.findall(r"[\w@'.:-]+", x if isinstance(x, str) else json.dumps(x, ensure_ascii=False))
plain = lambda x: ' '.join(re.findall(r"[\w@:.<-]+", str(x).lower().replace("'", '').replace('’', ''))).replace('. ', ' ').strip('. ')

def owned(d, keys):
    """Everything in the story that stands under one of these names."""
    if isinstance(d, list): return [x for x in (owned(v, keys) for v in d) if x]
    if not isinstance(d, dict): return None
    return [x for x in ([k, v] if k in keys else owned(v, keys) for k, v in d.items() if k != 'cast' or 'who' in keys) if x]

lights = lambda story: list(dict.fromkeys(x for l in story.get('lines', []) for p in (l, *l.get('pictures', [])) if 'in' in p for x in [p['in'] + (' lamps off' if p.get('lamps') == 0 else '')]))   # 'place time' in the order of the film

mark = lambda story, role: hashlib.sha256(json.dumps(owned(story, ROLES[role]['owns']), sort_keys=True).encode()).hexdigest()[:16]

def texts(d): return [t for v in (d.values() if isinstance(d, dict) else d) for t in texts(v)] if isinstance(d, (dict, list)) else [plain(d)]

def faults(story, role, given):
    """What is wrong with the answers of one role: [] when they can be signed."""
    lines = story.get('lines', []); counts = {'lines': len(lines), 'lines-1': len(lines) - 1, 'places': len({x.split()[0] for x in lights(story)}), 'lights': len(lights(story))}; held = texts(story); out = []; seen = {}
    has = lambda x: any(re.search(rf'(?<!\w){re.escape(plain(x))}(?!\w)', t) for t in held)
    for k, a in ROLES[role]['asks'].items():
        v = given.get(k)
        if 'marks' in a:
            v = v if isinstance(v, dict) else {}; out += [f'{k}: {m} needs a mark from 1 to 10' for m in a['marks'] if not isinstance(v.get(m), (int, float)) or not 1 <= v[m] <= 10]; out += [f'{k}: {m} has {v[m]}, {a["least"]} is the least. Change the film, not the mark' for m in a['marks'] if isinstance(v.get(m), (int, float)) and v[m] < a['least']]; continue
        n = counts.get(a.get('n'), a.get('n'))
        if n is None: v = [v] if v else []
        elif not isinstance(v, list) or len(v) < n: out.append(f'{k}: {n} answers needed, {len(v) if isinstance(v, list) else 0} given'); continue
        if not v: out.append(f'{k}: not answered'); continue
        for i, x in enumerate(v, 1):
            here = f'{k} {i}' if n else k
            if len(words(x)) < a.get('words', 1): out.append(f'{here}: too short, {a["words"]} words at least')
            if 'starts' in a and plain(x).split(' ')[0] not in a['starts']: out.append(f'{here}: begins with {" or ".join(a["starts"])}; if neither fits, the line does not follow from the one before')
            if a.get('in_story') and not has(x): out.append(f'{here}: "{x}" does not stand in the story')
            m = re.match(r'line (\d+): (.+)', x) if isinstance(x, str) else None   # 'line 3: over kai' is looked for in line 3 alone
            if a.get('not_in_story') and (plain(m[2]) in plain(json.dumps(story['lines'][int(m[1]) - 1:int(m[1])], ensure_ascii=False)) if m and 0 < int(m[1]) <= len(story['lines']) else has(x)): out.append(f'{here}: "{x}" still stands in the story')
            if (role, plain(x)) in seen: out.append(f'{here}: the same answer as {seen[role, plain(x)]}')
            seen[role, plain(x)] = here
    return out

def state(story, book):
    """[(role, 'signed' | 'open' | 'changed')] in order."""
    return [(r, 'open' if 'signed' not in book.get(r, {}) else 'signed' if book[r]['signed'] == mark(story, r) and not faults(story, r, book[r]) else 'changed') for r in ROLES]

def numbers(story):
    L = story.get('lines', []); say = [l.get('say', '') for l in L]; cams = [a.get('see', '') for l in L for a in (l.get('angles') or [l]) if a.get('see')]; kinds = {}
    for c in cams: kinds[c.split()[0]] = kinds.get(c.split()[0], 0) + 1
    return [f'{len(L)} lines, {sum(len(s.split()) for s in say)} words, longest sentence {max((len(x.split()) for s in say for x in re.split(r"[.?!]+", s)), default=0)} words', 'cameras: ' + ', '.join(f'{k} {v}' for k, v in sorted(kinds.items(), key=lambda q: -q[1])), 'lights: ' + ', '.join(lights(story)), *[f'{i}. [{l.get("step", "")}] {l.get("say", "")}{" {" + l["action"]["play"] + "}" if "action" in l else ""}  <- {", ".join(a.get("see", "") for a in (l.get("angles") or [l]) if a.get("see"))}' for i, l in enumerate(L, 1)]]

def selftest():
    s = {'form': 'comeback', 'lines': [{'say': 'I lost my lunch.', 'in': 'gym noon', 'see': 'face kai'}, {'say': 'He laughed.', 'see': 'side bruno'}]}
    good = {k: ['but he takes it from the hero' if k == 'links' else f'number {i} is a full sentence about {k} with quite enough different words to count' for i in range(a['n'] if isinstance(a['n'], int) else 1)] if 'n' in a else f'a full sentence about {k} with quite enough different words to count as an answer here' for k, a in ROLES['writer']['asks'].items()}
    good.update(opening='I lost my lunch', cut='it was sad'); assert faults(s, 'writer', good) == [], faults(s, 'writer', good)
    assert any('does not stand' in f for f in faults(s, 'writer', {**good, 'opening': 'I found my lunch'})); assert any('still stands' in f for f in faults(s, 'writer', {**good, 'cut': 'He laughed'})); assert any('begins with' in f for f in faults(s, 'writer', {**good, 'links': ['and then he laughed very loud']}))
    cut = lambda x: any('still stands' in f for f in faults(s, 'writer', {**good, 'cut': x})); assert not cut('line 2: face kai') and cut('line 1: face kai') and cut('face kai')
    book = {'writer': {**good, 'signed': mark(s, 'writer')}}; assert state(s, book)[0] == ('writer', 'signed'); t = json.loads(json.dumps(s)); t['lines'][1]['see'] = 'over kai'; assert state(t, book)[0][1] == 'signed', 'a camera is not the business of the writer'
    t['lines'][1]['say'] = 'He cried.'; assert state(t, book)[0][1] == 'changed'; low = {'scores': {m: 6 for m in ROLES['critic']['asks']['scores']['marks']}}; assert sum('the least' in f for f in faults(s, 'critic', low)) == 6; print('selftest ok')

def main(a):
    if '--selftest' in a: return selftest()
    if not a or a[0].startswith('-'): print(__doc__); return 2
    path = pathlib.Path(a[0]); story = json.loads(path.read_text()); file = path.parent / 'crew' / path.name; book = json.loads(file.read_text()) if file.exists() else {}
    if '--sign' in a:
        role = a[a.index('--sign') + 1]; assert role in ROLES, f'roles: {" ".join(ROLES)}'; before = [r for r, s in state(story, book)[:list(ROLES).index(role)] if s != 'signed']; bad = faults(story, role, book.get(role, {}))
        if before: print(f'{role} waits for: {", ".join(before)}'); return 3
        if bad: print(f'NOT SIGNED, {len(bad)} to do:', *bad, sep='\n  '); return 3
        book[role]['signed'] = mark(story, role); file.write_text(json.dumps(book, indent=1, ensure_ascii=False)); print(f'{role}: signed')
    now = state(story, book); stage = a[a.index('--gate') + 1] if '--gate' in a else 'stills'; left = [r for r, s in now if s != 'signed' and (stage == 'stills' or ROLES[r]['when'] == 'paper')]
    print('crew: ' + '  '.join(f'{r} {dict(signed="ok", open="-", changed="AGAIN")[s]}' for r, s in now))
    if '--gate' in a: print(f'waiting for {", ".join(left)}: python3 tools/crew.py {path}' if left else f'all signed ({stage})'); return 3 if left else 0
    if not left: print('everybody has signed: make.py --video'); return 0
    r = left[0]; q = ROLES[r]; print(f'\nYou are now the {r.upper()}, and nobody else. {q["job"]}' + (f'\nLook first at {q["look"]}.' if 'look' in q else ''), *numbers(story), sep='\n')
    if book.get(r, {}).get('signed'): print(f'\nYour part was changed after you signed. Go through your answers again.')
    print(f'\nChange the story file wherever an answer is weak. Then write in {file} under "{r}":'); [print(f'  "{k}"' + (f' [{a["n"]}]' if 'n' in a else '') + f': {a["ask"]}') for k, a in q['asks'].items()]; print(f'Then: python3 tools/crew.py {path} --sign {r}'); return 0

if __name__ == '__main__': sys.exit(main(sys.argv[1:]))
