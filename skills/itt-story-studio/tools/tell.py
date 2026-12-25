#!/usr/bin/env python3
"""A told story -> voice, timing, one picture per sentence, a ready engine project. The way to make a video: see STORY_SHEET.md.
usage: tell.py <story.json> <engine_dir> [--voices <dir>] [--check]      selftest: tell.py --selftest"""
import json, math, pathlib, re, shutil, subprocess, sys, tempfile
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from angles import ACTIONS, ANGLES, act, camera, clock, empty, warp, whole
from direct import LIB, RATE, dump, load, r2, save, speak

FORMS = {k: v for k, v in load(LIB / 'forms.json').items() if k[0] != '_'}   # what each kind of story needs; a step's number is how hard the music pushes
SIZES = {'extreme': 'chest_up', 'close': 'waist_up', 'mid': 'knees_up', 'full': 'whole_body', 'wide': 'wide'}   # the user finds nearer than this too zoomed in
NEARER = {'wide': 'whole_body', 'whole_body': 'knees_up', 'knees_up': 'waist_up', 'waist_up': 'chest_up', 'chest_up': 'chest_up'}
MOVES = ('push_in', 'pull_out', 'orbit', 'slide', 'static')
clean = lambda w: re.sub(r"[^\w']", '', w).lower()

def dressed(where, engine):
    """The place with the scanned things of library/dressing.json; {} when the engine's own file is used as it is."""
    own, theirs, more = LIB / 'places' / f'{where}.json', pathlib.Path(engine or '') / 'library/places' / f'{where}.json', load(LIB / 'dressing.json').get(where)
    place = load(own) if own.exists() else load(theirs) if theirs.exists() and (more or where in OLD) else {}
    if where in OLD and place:   # the old world has no party flags, shop signs or lettering, whichever file brought them
        if base := place.pop('base', None):
            under = load(pathlib.Path(engine or '') / f'library/places/{base}.json')
            place = {**under, **place, **{k: under.get(k, []) + place.get(k, []) for k in ('ground', 'backdrop', 'things', 'scatter') if k in under or k in place}}
        place['things'] = [{k: v for k, v in x.items() if k != 'text'} for x in place.get('things', []) if x.get('thing') not in ('bunting', 'post_box', 'sign', 'balloon', 'traffic_cone') and x.get('thing') not in place.get('leave_out', [])]
    return {**place, **{k: place.get(k, []) + v for k, v in (more or {}).items()}} if place else {}

def pictures(line): return line.get('pictures') or [line]

# A director's names for shots, as the first word of "see"; the words after it stay ("ots_combat_clear a to=b" is "over a to=b").
PRESETS = {'cold_open_macro': ('close', ''), 'hero_bokeh_mcu': ('mid', ''), 'ots_combat_clear': ('over', ''), 'macro_verb_insert': ('close', ''), 'scale_tilt_reveal': ('low', ''), 'dutch_tension_push': ('dutch', ' push_in'), 'rapid_reaction_cut': ('face', ''), 'front_orbit_arc': ('full', ' orbit'), 'crowd_frozen_wide': ('wide', ''), 'cliffhanger_push_to_black': ('eye', ' push_in')}

def presets(s):
    for p in (x for l in s['lines'] for p in pictures(l) for x in (p.get('angles') or [p])):
        first, _, rest = str(p.get('see', '')).partition(' ')
        if first in PRESETS: p['see'] = f'{PRESETS[first][0]} {rest}{PRESETS[first][1]}'.strip()

def block(s, places):
    """Whoever has no "at" gets one: inside the place's "stand" box, apart from the others, turned to them; and the same spot again the next time we are there."""
    seen = {}
    reach = {p['in'].split()[0] for l in s['lines'] for p in pictures(l) if 'in' in p and any(str(d).split(' ')[0] in ('point', 'push', 'shove', 'beg', 'clap', 'catch', 'dodge') for q in p.get('who', {}).values() for d in q.get('do', []))}   # an arm held out needs more room
    for p in (p for l in s['lines'] for p in pictures(l) if 'in' in p):
        where, people = p['in'].split()[0], p.get('who', {})
        x0, x1, z0, z1 = places.get(where, {}).get('stand', [-2, 2, -1.5, 2])
        x, z = (x0 + x1) / 2, min(max(0.4, z0), z1); taken = [q['at'] for q in people.values() if 'at' in q]
        free = [w for w, q in people.items() if 'at' not in q]
        for w in free:
            spots = ([[x, z]] if len(people) == 1 else []) + [[x + dx, z + dz] for dz in (0, -0.9, 0.9, -1.8) for dx in ((-0.95, 0.95, -1.9, 1.9) if where in reach else (-0.7, 0.7, -1.6, 1.6))]
            spots = ([seen[where, w]] if (where, w) in seen else []) + [[min(max(a, x0), x1), min(max(b, z0), z1)] for a, b in spots]
            people[w]['at'] = next(([round(a, 2), round(b, 2)] for a, b in spots if all(math.dist((a, b), t) >= 0.9 for t in taken)), [round(x, 2), round(z, 2)])
            taken.append(people[w]['at'])
        for w in free:
            others = [q['at'][0] for o, q in people.items() if o != w]
            if others and 'turn' not in people[w]: people[w]['turn'] = 35 if people[w]['at'][0] < sum(others) / len(others) else -35
        seen.update({(where, w): q['at'] for w, q in people.items()})

STRIKES = ('punch', 'kick', 'slap', 'headbutt', 'shove')

ARM, NOSE, HIGH, SHOULDER = 0.94, 0.3, 1.47, 0.34   # metres, measured: puncher to who is hit; hit to where the fist stops (5 cm off the face); how high (a blocky arm is 0.52 long: chin, not brow); shoulder beside the spine

def square_up(scene, sizes):
    """A punch at a person: the puncher stands at arm's length, turned to them, and the fist stops at their nose. A written point, not a name, so that a held pose never moves.
    Returns that point for the camera, or None."""
    point = None
    for f in scene['figures']:
        for m in f['moves']:
            if m['move'] != 'punch' or 'target' in m: continue
            named = m.pop('thing', None) if any(g['who'] == m.get('thing') for g in scene['figures']) else None
            others = [g for g in scene['figures'] if g is not f and (not named or g['who'] == named)]
            if not others: continue
            g = min(others, key=lambda g: math.dist(g['at'], f['at'])); d = math.dist(g['at'], f['at']) or 1; u = ((g['at'][0] - f['at'][0]) / d, (g['at'][1] - f['at'][1]) / d)
            if not any('to' in x and x['move'] in ('walk', 'run', 'back_off') for x in f['moves']):
                m.setdefault('hand', 'right' if (u[0], -u[1]) > (0, 0) else 'left')   # the arm on the lens's side of two people, never the far one
                side = SHOULDER if m['hand'] == 'right' else -SHOULDER; lens = 1 if m['hand'] == 'right' else -1
                g['facing'] = round(math.degrees(math.atan2(-u[0] * 0.94 - u[1] * lens * 0.34, -u[1] * 0.94 + u[0] * lens * 0.34)))   # the one hit turns 20 degrees to the lens (30 swings their far shoulder into the puncher): the face and the fist in one picture
                f['at'] = [r2(g['at'][0] - u[0] * ARM + u[1] * side), r2(g['at'][1] - u[1] * ARM - u[0] * side)]; f['facing'] = round(math.degrees(math.atan2(u[0], u[1])))
            point = m['target'] = [r2(g['at'][0] - u[0] * NOSE), r2(HIGH * sizes(g['who'])), r2(g['at'][1] - u[1] * NOSE)]
    return point

def carry_blow(scene, blow):
    """A punch written once is still in the air when time stops in a later picture of the same place."""
    stop = next((e for e in scene['effects'] if e['effect'] == 'time_stop'), None)
    f = next((f for f in scene['figures'] if blow and f['who'] == blow['by']['who']), None)
    if not stop or not f or blow['place'] != scene['place'] or any(m['move'] in STRIKES for g in scene['figures'] for m in g['moves']): return
    f.update(at=blow['by']['at'], facing=blow['by']['facing'], moves=[{'at': 0, 'move': 'stand'}, {**blow['move'], 'at': 0}]); stop['on'] = f['who']
    hit = blow['hit']; g = next((g for g in scene['figures'] if g['who'] == hit['who']), None)
    if g: g.update(at=hit['at'], facing=hit['facing'])
    else: scene['figures'].append({**hit, 'moves': [{'at': 0, 'move': 'stand'}]})

def thrown(scene):
    """The punch in this picture, to remember: who threw it, at whom, from where."""
    for f in scene['figures']:
        for m in f['moves']:
            if m['move'] == 'punch' and isinstance(m.get('target'), list) and len(scene['figures']) > 1:
                hit = min((g for g in scene['figures'] if g is not f), key=lambda g: math.dist(g['at'], (m['target'][0], m['target'][2])))
                return {'place': scene['place'], 'by': dict(f), 'move': dict(m), 'hit': dict(hit)}

def punch_view(see, nose, bodies):
    """"fist rook to=kael" with a punch in it: film the one who is hit, from the puncher's side, both heads and the gap between them. None when it does not apply."""
    w = see.split()
    hit = next((x[3:] for x in w if x.startswith('to=')), None)
    if not nose or w[0] != 'fist' or hit not in bodies or w[1] not in bodies: return None
    a, b = bodies[w[1]]['at'], bodies[hit]['at']
    return f'fist {hit} to={w[1]} near:1.7 level', [0.25 * a[0] + 0.75 * b[0], nose[1] - 0.25, 0.25 * a[1] + 0.75 * b[1]]   # nearer the one hit: the face and all the hair stay in

def walk_round(scene, still):
    """A walker after the freeze steps round the arm that hangs in the air, not through it."""
    held = next((f for f in scene['figures'] if still.get('pose') and f['who'] == still['who']), None)
    if not held: return
    point = next((m['target'] for m in held['moves'] if isinstance(m.get('target'), list)), None)
    arm = [held['at'], [point[0], point[2]] if point else held['at']]
    for f in scene['figures']:
        m = next((m for m in f['moves'] if f is not held and m['move'] in ('walk', 'run') and isinstance(m.get('to'), list)), None)
        if not m: continue
        a, b = f['at'], m['to']; steps = [(a[0] + (b[0] - a[0]) * k / 20, a[1] + (b[1] - a[1]) * k / 20) for k in range(4, 21)]   # the start is beside the arm: not counted
        if min(math.dist(p, (arm[0][0] + (arm[1][0] - arm[0][0]) * k / 4, arm[0][1] + (arm[1][1] - arm[0][1]) * k / 4)) for p in steps for k in range(5)) >= 0.75: continue
        by = [r2(a[0] - 0.2), r2(max(arm[0][1], arm[1][1]) + 0.9)]   # first straight out from under the fist, then past on the near side, where the lens sees it
        end = m.get('at', 0) + math.dist(a, by) / (1.35 if m['move'] == 'walk' else 3.7)
        f['moves'].insert(f['moves'].index(m) + 1, {**m, 'at': r2(end)}); m['to'] = by

def hold_time(scene, still):
    """Once time stops it stays stopped, in every later picture: grey, dust, a still crowd, and the one caught mid-deed in the same pose, on the same spot.
    Returns what is held, None while time runs. A picture with "resume" lets it run again."""
    stop = next((e for e in scene['effects'] if e['effect'] == 'time_stop'), None)
    if not stop and not still: return None
    rest = [e for e in scene['effects'] if e['effect'] not in ('time_stop', 'drain')]
    if still:
        T, who = 0, still['who']
        for f in scene['figures']:
            if f['who'] == who and 'pose' in still: f.update(still['pose'], frozen=[0, 0.4], still=True)
        scene['stopped'] = still['T']
        if still.get('crowds') and 'crowds' not in scene: scene['crowds'] = still['crowds']
    else:
        T, who = stop.get('from', 0), stop.get('on'); still = {'who': who, 'size': stop.get('size', 1.2)}
        for f in scene['figures']:
            m = next((m for m in f['moves'] if f['who'] == who and m['move'] in STRIKES), None)
            if m:
                T = max(T, 0.4); m['at'] = r2(T - 0.4); f['frozen'] = [T, T]; f['still'] = True   # 0.4 s in, the arm is fully out
                still['pose'] = {'at': f['at'], 'facing': f['facing'], 'moves': [{'at': 0, 'move': 'stand'}, {**m, 'at': 0}]}
                if isinstance(m.get('target'), list) and len(scene['figures']) > 1:   # the one about to be hit is kept too: a stopped fist never hangs at nobody
                    g = min((g for g in scene['figures'] if g is not f), key=lambda g: math.dist(g['at'], (m['target'][0], m['target'][2]))); still['hit'] = g
        scene['stopped'] = T; still['T'] = T; still['crowds'] = scene.get('crowds')
    if still.get('hit') and any(f['who'] == who for f in scene['figures']) and not any(f['who'] == still['hit']['who'] for f in scene['figures']):
        scene['figures'].append({**still['hit'], 'moves': [{'at': 0, 'move': 'stand'}]})
    on = who if any(f['who'] == who for f in scene['figures']) else next((f['who'] for f in scene['figures']), None)
    scene['effects'] = rest + ([{'effect': 'time_stop', 'on': on, 'from': T, 'to': stop['to'] if stop else 60, 'size': still['size']}] if on else []) + [{'effect': 'drain', 'from': T, 'to': 60, 'amount': 0.65}]
    walk_round(scene, still)
    return still

def shots_of(L):
    """[(line, picture)] as the viewer gets them: every angle is one, with the scene it looks at. A picture without "in" goes on with the scene before it."""
    out, base = [], {}
    for i, l in enumerate(L, 1):
        for p in pictures(l):
            base = p if 'in' in p else base
            out += [(i, {**base, **p, **x, 'angle': True}) for x in p.get('angles') or ([{'see': s} for _, s in act(p['action'], {p['action'][k]: 1 for k in 'ab'}, 9)['angles']] if 'action' in p and 'see' not in p else [{}])] if p.get('angles') or 'action' in p or 'in' not in p else [(i, p)]
    return out

def spoken(text, quote):
    """[(who, words)]: what stands in quotation marks is said by the one who says it, when the line names them."""
    out = []
    for i, part in enumerate(text.split('"')):
        out += [(quote if i % 2 and quote else 'narrator', p.strip()) for p in re.findall(r'[^.!?]+[.!?,]*', part) if re.search(r'\w', p)]
    return out

def when(t, words, end):
    """'boots', 'boots+0.3', 'boots#2', 'end-0.5' or a number -> seconds after the cut."""
    if isinstance(t, (int, float)) or re.fullmatch(r'\d*\.?\d+', t): return float(t)
    m = re.fullmatch(r"([\w']+?)(?:#(\d))?([+-][\d.]+)?", t.strip()); name, nth, more = m[1].lower(), int(m[2] or 1), float(m[3] or 0)
    if name == 'end': return max(0, r2(end + more))
    hits = [a for w, a in words if clean(w) == name]
    if len(hits) < nth: raise SystemExit(f'"@{t}": the word "{name}" is not said in this picture; it has: {" ".join(w for w, _ in words)}')
    return max(0, r2(hits[nth - 1] + more))

def acting(orders, at, spot=(0, 0.5), turn=0):
    """'float 3 @up for 1.2' -> an engine move."""
    out = []
    for o in orders:
        if isinstance(o, dict): out.append({**o, 'at': at(o.get('at', 0))}); continue
        m = re.fullmatch(r'(\w+)(.*?)(?:\s*@(\S+))?(?:\s+for\s+([\d.]+))?', o.strip()); verb, rest, t, long = m[1], m[2].split(), at(m[3] or 0), m[4]
        d = {'at': t, 'move': verb}
        for a in rest:
            if a in ('left', 'right'): d['hand'] = a
            elif verb == 'launched' or verb == 'stagger': d['to'] = [float(x) for x in a.split(',')]
            elif verb in ('float', 'fly'): d['height'] = float(a)
            elif verb in ('walk', 'run', 'back_off'): d['to'] = [float(x) for x in a.split(',')]
            elif verb == 'turn': d['facing'] = float(a)
            elif verb in ('look', 'point') and a == 'down': d['target'] = [r2(spot[0] + math.sin(math.radians(turn)) * 1.2), 0.2, r2(spot[1] + math.cos(math.radians(turn)) * 1.2)]
            elif verb in ('look', 'point'): d.update({'target': [0, 9, -8], 'high': True} if a == 'up' else {'target': [float(x) for x in a.split(',')] if ',' in a else a})
            elif verb in ('sit', 'sleep'): d['seat'] = float(a)
            elif verb == 'grab': d['rope'] = a
            else: d['thing'] = a
        if verb in ('look', 'point'): d.setdefault('target', 'camera')
        if long: d['for'] = float(long)
        out.append(d)
    return out if any(m['at'] == 0 and m['move'] not in ('look', 'talk', 'turn') for m in out) else [{'at': 0, 'move': 'stand'}, *out]

MOODS = {'smirk': 'smug', 'stoic': 'flat', 'curious': 'thinking', 'humiliated': 'sad', 'bracing': 'determined', 'glint': 'sideeye'}   # a director's words for the engine's faces

def feelings(f, at):
    out = []
    for x in [f] if isinstance(f, str) else f:
        m = re.fullmatch(r'([\w~-]+)(?:\s*@(\S+))?(?:\s+for\s+([\d.]+))?', x.strip()); t, (word, _, mood) = at(m[2] or 0), m[1].partition('~')
        word, mood = MOODS.get(word, word), MOODS.get(mood, mood)
        if mood: out.append([max(0, r2(t - 0.02)), mood])   # talk~annoyed: the feeling first, then the mouth on top of it
        out.append([t if not mood else max(0.02, t), word, *([float(m[3])] if m[3] else [])])
    return out

def looked_at(see, place, people, at, builds=(), things=(), held=()):
    """'close mia push_in low side:20' -> camera. A name of the place's views, a person, or a thing."""
    t = see.split(); size, about = t[0], t[1] if len(t) > 1 and t[1] not in (*MOVES, 'low', 'high') and ':' not in t[1] else None; move = next((x for x in t if x in MOVES), 'push_in'); num = {k: float(v) for k, v in (x.split(':') for x in t if ':' in x)}
    if size == 'view':
        a = place['views'][about]; b = a if move == 'static' else None; go = {'push_in': 0.12, 'pull_out': -0.16, 'orbit': 0.06, 'slide': 0.0}.get(move, 0)
        end = [r2(p + (q - p) * go) for p, q in zip(a['from'], a['look'])]
        if move == 'slide': end[0] = r2(end[0] + 0.7)
        if move == 'static': end = [r2(p + (q - p) * 0.02) for p, q in zip(a['from'], a['look'])]
        focus = next(iter(people), None); return {'keys': [{'at': 0, 'from': a['from'], 'look': a['look'], 'fov': a.get('fov', 42), **({'focus': focus} if focus else {})}, {'at': 'end', 'from': end, 'look': a['look'], 'fov': a.get('fov', 42), **({'focus': focus} if focus else {})}]}
    rise = -0.55 if 'low' in t else 0.9 if 'high' in t else None; person = about in people
    f0 = SIZES[size] if person else {'close': 'chest_up', 'extreme': 'face', 'mid': 'waist_up'}.get(size, 'whole_body'); f1 = {'push_in': NEARER[f0], 'pull_out': next((k for k, v in NEARER.items() if v == f0 and k != v), f0)}.get(move, f0)
    if about in builds: f0 = {'close': 'waist_up', 'extreme': 'chest_up'}.get(size, 'whole_body'); f1 = {'push_in': f0, 'pull_out': 'whole_body'}.get(move, f0)   # a build is small: whole in the picture
    if held and person and size in ('mid', 'full'): f0 = f1 = 'wide'   # what is held up stands above the head: without room the face slides under the caption
    side = num.get('side', 0); turn = people[about].get('turn', 0) if person else 0
    seen = [x for x in people if x != about] if person and size in ('wide', 'full') else []; seen += [x for x in things if person and size in ('wide', 'full', 'mid') and any(isinstance(o, str) and re.search(rf'\b(look|point|give|grab) {re.escape(x)}\b', o) for o in people[about].get('do', []))]; seen += [x for x in held if person and size in ('wide', 'full', 'mid') and x not in seen]   # what they look at or hold stays in the picture
    swing = num.get('arc', 28) / 2
    if person and size == 'close': seen += [x for x in held if x not in seen]   # what is in the hand stays in the picture
    key = lambda f, s: {'on': about, 'framing': f, 'yaw': r2(turn * 0.35 + s), **({'rise': rise} if rise is not None else {}), **({'include': seen} if seen else {})}
    return {'keys': [{'at': 0, **key(f0, side - (5 if move in ('static', 'push_in', 'pull_out') else swing))}, {'at': 'end', **key(f1, side + (-2 if move in ('static', 'push_in', 'pull_out') else swing))}]}

SAID = load(LIB / 'said.json')
def unshown(i, l, P):
    """A thing or a deed that the sentence names and no picture of it shows."""
    text = re.sub(r"[^\w' ]", ' ', l['say'].lower()); ps = [p for n, p in P if n == i]; skip = {w for w in l.get('unseen', [])}; out = []; has = set(); do = set()
    for p in ps:
        a = p.get('action', {}); has |= {a.get('thing')} | {n for n, _ in ACTIONS.get(a.get('play'), {}).get('extra', [])} | {x.get(k) for k in ('thing', 'build', 'name') for x in (*p.get('things', []), *p.get('builds', []))} | {x['thing'] for x in p.get('piles', []) if 'thing' in x}
        has |= {x.get('name') for x in p.get('crowds', [])} | set(p.get('who', {})) | ({'crowd'} if p.get('crowds') or len(p.get('who', {})) >= 5 or crowd_of(l['say']) else set())
        do |= {a.get('play')} | {m[1] for m in ACTIONS.get(a.get('play'), {}).get('a', [])} | {(o['move'] if isinstance(o, dict) else o.split()[0]) for w in (*p.get('who', {}).values(), *p.get('builds', []), *p.get('crowds', [])) for o in w.get('do', w.get('moves', []))}
        do |= {'laugh'} if any('laugh' in str(w.get('feel', w.get('faces', ''))) for w in (*p.get('who', {}).values(), *p.get('builds', []), *p.get('crowds', []))) else set()
    for w, things in SAID['things'].items():
        if re.search(rf'\b{w}(e?s)?\b', text) and w not in skip and not has & set(things) and not (w == 'box' and 'lunch box' in text): out.append(f'line {i}: "{w}" is said and not shown. Put it in the picture: {{"thing" or "build": "{things[0]}", "name": "{things[0]}", "at": [x, z] or "held_by": who}}, or say something else')
    for ws, moves in SAID['acts'].items():
        m = re.search(rf'\b({ws})\b', text)
        if m and m[1] not in skip and not do & set(moves): out.append(f'line {i}: "{m[1]}" is said and nobody does it. Use one of: {", ".join(moves[:4])} ("action" with "play", or "do")')
    seen = has | do
    for p in ps:
        for w in (*p.get('who', {}).values(), *p.get('builds', []), *p.get('crowds', [])): seen |= {re.split(r'[@~ ]', str(f))[0] for f in ([w.get('feel')] if isinstance(w.get('feel'), str) else w.get('feel', []))}
        seen |= {e['effect'] for e in p.get('fx', [])}
    for ws, signs in SAID.get('states', {}).items():
        m = re.search(rf'\b({ws})\b', text)
        if m and m[1] not in skip and not seen & set(signs): out.append(f'line {i}: "{m[1]}" is said and nothing shows it. A stranger needs a sign: {", ".join(signs[:5])}')
    return out

OLD = ('castle_gate', 'keep', 'broken_hall', 'throne_room', 'market', 'square', 'cottage', 'lane')
NEW = ('gym', 'school_front', 'school_hall', 'high_street')
MODERN = {'track', 'jeans', 'hoodie', 'tee', 'jacket', 'jersey', 'sneakers', 'stripes'}

def era(s, looks):
    """In an old-world story nobody wears today's clothes or white sneakers."""
    places = {p['in'].split()[0] for l in s['lines'] for p in pictures(l) if isinstance(p.get('in'), str)}
    if not places & set(OLD) or s.get('mixed_worlds'): return []
    out = []
    for w, c in s.get('cast', {}).items():
        worn = {**looks.get(c.get('look'), {}), **c.get('change', {})}
        kinds = {v.get('kind') for k, v in worn.items() if k in ('top', 'legs', 'feet') and isinstance(v, dict)}
        if kinds & MODERN: out.append(f'{w}: {", ".join(sorted(kinds & MODERN))} is modern clothing in an old-world story')
        elif not (worn.get('feet') or worn.get('shoes') and worn.get('soles')): out.append(f'{w}: default shoes are white sneakers; give a dark "shoes" and "soles" colour in "change"')
    return out
def worlds(s):
    """One story, one world; and the tape only runs back when the story goes back."""
    places = {p['in'].split()[0] for l in s['lines'] for p in pictures(l) if isinstance(p.get('in'), str)}
    out = []
    if places & set(OLD) and places & set(NEW) and not s.get('mixed_worlds'):
        out.append(f'old-world places ({", ".join(sorted(places & set(OLD)))}) and modern ones ({", ".join(sorted(places & set(NEW)))}) in one story. Keep one world, or say why in "mixed_worlds"')
    for i, l in enumerate(s['lines'], 1):
        if any(p.get('cut') == 'rew' for p in pictures(l)) and not re.search(r'\b(earlier|ago|before|rewind|back|yesterday|morning)\b', l['say'].lower()):
            out.append(f'line {i}: "rew" is for going back in time, and the line does not say we go back ("One hour earlier, ...")')
    return out

CROWDED = r'\b(whole (town|school|street|village|square)|everyone|everybody|crowd)\b'
_FOLK = [('#e0ac87', 'mop', '#3b2418', 'doublet', '#6b4a32', None), ('#8d5a3c', 'long', '#1b1620', 'robe', '#2f4a3a', '#24352c'), ('#f0c6a0', 'swept', '#a4461f', 'coat', '#5a2f3c', None),
         ('#c98e68', 'bun', '#2a1a12', 'robe', '#35456b', None), ('#f0c6a0', 'curls', '#6d4a2a', 'doublet', '#7a5a2c', '#4a3a24'), ('#6e4530', 'buzz', '#141014', 'longcoat', '#3f4450', None),
         ('#e8b998', 'ponytail', '#c9a060', 'coat', '#314f57', '#1e3138'), ('#b07c5c', 'afro', '#1b1410', 'robe', '#6a3560', None)]
FOLK = {f'folk{i}': {'skin': skin, 'hair': {'style': hair, 'colour': c}, 'top': {'kind': kind, 'colour': top, 'trim': '#c9a45c'}, 'legs': {'kind': 'trousers', 'colour': '#3f3026'}, 'shoes': '#4a3220', 'soles': '#24170e', **({'extras': [{'kind': 'cloak', 'colour': cloak}]} if cloak else {})}
        for i, (skin, hair, c, kind, top, cloak) in enumerate(_FOLK, 1)}

def crowd_of(say):
    """The sentence names many people: put many people behind. They laugh only when the sentence does."""
    if not re.search(CROWDED, say.lower()): return []
    return [{'cast': list(FOLK), 'count': 18, 'area': [-5, -10, 5, -3.5], 'faces': [[0, ['giggle', 'smile', 'happy'] if re.search(r'\blaugh', say.lower()) else ['flat', 'worried', 'sideeye']]]}]

def score_of(n, last, l, tension):
    """Which music a sentence wants; "score" on the line overrides."""
    if n == last: return 'horror_reveal'
    if any(e.get('effect') == 'time_stop' for p in pictures(l) for e in p.get('fx', [])): return 'time_stop_void'
    if n == 1: return 'hook_tension'
    if l['step'] == 'laugh': return 'humiliation'
    return 'danger_pulse' if tension >= 0.75 else 'wonder'

# how a line is told: (pace, gain dB)
DELIVERY = {'whisper': (0.9, -5), 'tense': (1.07, 0), 'emphatic': (0.92, 2)}

HERO_VERBS = r'\b(swung|swings|punched|blew|threw|kicked|grabbed|drew|froze|stopped)\b'
TIGHT = ('close', 'extreme', 'face', 'fist', 'pov', 'over', 'eye', 'down', 'hero', 'shoulder')

BOTH = ('fist', 'over')

def move_names(engine):
    """The moves the engine knows, so a wrong one is refused now and not after a render."""
    f = pathlib.Path(engine or '') / 'render/src/poses.ts'
    return set(re.findall(r'^\t(\w+): \{', f.read_text().split('export const MOVES', 1)[1], re.M)) if f.exists() else set()

def verbs(s):
    """Open on something worth seeing, and give every strong deed its own close picture."""
    out = []
    for i, l in enumerate(s['lines'], 1):
        ps = pictures(l); sizes = {str(p.get('see', '')).split(' ')[0] for p in ps}; said = re.search(HERO_VERBS, l['say'].lower())
        if i == 1 and not s.get('slow_open') and ps:
            if str(ps[0].get('see', '')).split(' ')[0] not in TIGHT: out.append('line 1: the film opens wide. Open close on the strangest thing (close, face, eye, over), or say why in "slow_open"')
            if str(ps[0].get('in', '')).endswith(' noon'): out.append('line 1: the film opens in flat daylight. Open at night, dusk or golden, or say why in "slow_open"')
        # "it never hit me" is no blow
        if re.search(r'(?<!never )(?<!not )\b(swung|punched|hit|slapped|kicked)\b', l['say'].lower()) and not sizes & {'fist', 'over'}: out.append(f'line {i}: a blow needs both people in one picture: fist a to=b, or over b to=a')
        if said and not sizes & set(TIGHT): out.append(f'line {i}: "{said[1]}" is the deed of this sentence and no picture is close on it. Add one (close, fist, over, pov)')
    return out

def jumps(L):
    """The hour changes and nothing says why: "later": "why" on the line that changes it."""
    out, before = [], None
    for i, l in enumerate(L, 1):
        for p in (l, *l.get('pictures', [])):
            if 'in' not in p: continue
            now = p['in'].split()[-1]
            if before and now != before and not (l.get('later') or p.get('later')): out.append(f'line {i}: the time jumps from {before} to {now}. Keep one hour, or write "later": why on the line')
            before = now
    return out

# how a line is said: (speed, pitch, loudness in dB). "tone" on the line; a pause before it is "pause"
TONES = {'plain': (1, 1, 0), 'whisper': (0.9, 0.98, -5), 'shout': (1.08, 1.07, 3), 'cold': (0.9, 0.93, 0), 'scared': (1.1, 1.06, -1), 'soft': (0.92, 1.0, -2), 'tense': (1.07, 1.02, 0), 'emphatic': (0.9, 0.98, 2)}

aimed = lambda p: (p.get('see', '').split() + ['', ''])[1]

WEAR = {'top': 'hoodie tee jersey stripes knit plaid blazer puffer raincoat overalls', 'legs': 'jeans shorts trousers track skirt', 'hair': 'spiky swept mop long ponytail pigtails bun curls afro buzz bald'}   # all the engine can draw; any other word stops the picture

def unsaid(i, l):
    """Moments hung on a word that the line does not say."""
    say = {clean(w) for w in l['say'].split()} | {'end'}; ons = [x['on'] for p in (l, *l.get('pictures', [])) for x in (p, *p.get('angles', [])) if isinstance(x.get('on'), str)]
    names = [m.lower() for m in re.findall(r"@([A-Za-z][\w']*)", json.dumps({k: v for k, v in l.items() if k != 'say'}))] + [m[0].lower() for o in ons for m in [re.match(r"[A-Za-z][\w']*", o)] if m]
    return [f'line {i}: something waits for the word "{w}", but the line does not say it' for w in dict.fromkeys(names) if clean(w) not in say]

NEW_PLACE, NEW_VIEW, TOO_LONG = 1.4, 1.0, 3.2   # seconds: to find itself in a new place, to read a new view of a known one, and the longest one picture may stay
def rushed(board):
    """Pictures gone before they can be read. The director may keep one with "quick": "why it must be that short"."""
    out, before = [], None
    for x in board:
        need = NEW_VIEW if x['in'] == before else NEW_PLACE; before = x['in']
        if x['seconds'] > TOO_LONG + 0.05 and not x.get('slow_ok'):
            out.append(f"picture {x['n']} (line {x['beat']}, {x['see']}) stays {x['seconds']} s, {TOO_LONG} at most: give its line \"pictures\" with a second view (a face, a reaction, the thing they look at)")
        if x['seconds'] < need - 0.05 and not x.get('quick'):
            out.append(f"picture {x['n']} (line {x['beat']}, {x['see']}) lasts {x['seconds']} s, the eye needs {need}: drop it, start the next picture later (\"on\": \"word+0.3\"), give the line \"rest\" if it is its last one ({r2(need - x['seconds'] + 0.05)} s short), or say why in \"quick\"")
    return out

FULL_WORDS = (90, 150)

def check(s):
    """What the reference videos have and a weak story lacks."""
    out, L = [], s['lines']; words = [w for l in L for w in l['say'].split()]; said = [q for l in L for q in spoken(l['say'], l.get('quote'))]; told = sum(len(t.split()) for w, t in said if w == 'narrator')
    if s.get('form', 'mystery') not in FORMS: return [f'"form" must be one of: ' + '; '.join(f'{k} ({v["for"]})' for k, v in FORMS.items())]
    F = FORMS[s.get('form', 'mystery')]; STEPS = F['steps']; out += worlds(s)
    for w, c in s.get('cast', {}).items():
        for k, v in (c.get('change') or {}).items():
            if k in WEAR and v and (v.get('style') or v.get('kind')) not in WEAR[k].split(): out.append(f'{w}: no {k} called "{v.get("style") or v.get("kind")}"; choose from {WEAR[k]}')
    for k, why in F['fields'].items():
        if not s.get(k): out.append(f'"{k}" is empty: {why}')
    steps = [l.get('step') for l in L]; order = [list(STEPS).index(x) for x in steps if x in STEPS]
    out += [f'line {i}: "step" must be one of {", ".join(STEPS)}' for i, x in enumerate(steps, 1) if x not in STEPS] + [f'no line is the "{x}"' for x in F['need'] if x not in steps]
    if order != sorted(order): out.append('the steps are out of order: ' + ' > '.join(STEPS))
    lo, hi = F['words'] if s.get('short') else FULL_WORDS
    if not s.get('long') and not lo <= len(words) <= hi: out.append(f'{len(words)} words; {lo} to {hi} fill {"20-27" if s.get("short") else "45-65"} seconds. "short": true only for a test clip')
    if not s.get('short'):
        if re.match(r'\s*(on |one day|once |in the |when i was|my name)', L[0]['say'].lower()): out.append('line 1: that is how a report starts. Open in the middle of the danger or the wonder')
        if sum('"' in l['say'] for l in L) < 2: out.append('nobody speaks. Give at least two lines a character\'s own words in "quotes", with "quote": who says them')
    if told < F['told'] * len(words): out.append(f'the narrator says {told} of {len(words)} words: this is told, not played. Quotes are short')
    at = 'hook' if 'hook' in STEPS else F['need'][0]; said_by = sum(len(l['say'].split()) for l in L[:next((i for i, x in enumerate(steps) if x == at), 9) + 1])
    if at in steps and said_by > F['hook']: out.append(f'the "{at}" ends after {said_by} words; the viewer has to know within {F["hook"]} what is at stake')
    if re.match(r'in (this|my|our) (town|world|village|city)\b', L[0]['say'].lower()): out.append('"In this town" is worn out: viewers leave on it. Start with the time, the thing or what it does ("Every night at nine, the moon ...")')
    if len(L[0]['say'].split()) > 13: out.append('the first sentence is longer than 13 words')
    out += [f'line {i}: {len(l["say"].split())} words in one sentence; 12 at most, or give it two "pictures"' for i, l in enumerate(L, 1) if len(l['say'].split()) > 12 and not l.get('pictures')]
    P = shots_of(L); kinds = [p['see'].split()[0] for _, p in P if 'see' in p]; bad_see = [f'line {i}: "{p["see"]}": an angle of a scene is one of {", ".join(ANGLES)}, then who' for i, p in P if p.get('angle') and 'see' in p and (p['see'].split()[0] not in ANGLES or p['see'].split()[1] not in {*p.get('who', {}), *(b.get('name') for k in ('builds', 'things') for b in p.get(k, [])), *(p['action'][k] for k in 'ab' if 'action' in p)})]
    if bad_see: return out + bad_see
    out += [f'line {i}: there is no action "{p["action"]["play"]}"; there are {", ".join(k for k in ACTIONS if k[0] != "_")}' for i, p in P if 'action' in p and p['action']['play'] not in ACTIONS]
    if len(kinds) > len(P) / 2 and len(set(kinds)) < F['angles']: out.append(f'only {len(set(kinds))} kinds of camera; {F["angles"]} or more keep the eye busy')
    per = max(1, len(words) / 3.3 / 25)
    out += [f'line {i}: needs "in" (place and time) and "see" or "camera"' for i, p in P if 'in' not in p or not ('see' in p or 'camera' in p)]
    need = min(int(F['settings'] * per), F['settings'] + 1)   # a long story needs one more setting, not twice as many
    if len({p.get('in') for _, p in P}) < need: out.append(f'{len({p.get("in") for _, p in P})} settings (place + time of day); {need} or more keep people watching')
    aim = lambda p: (p.get('see', '').split() + ['', ''])[:2]; bare = [i for i, p in P if not p.get('angle') and (p.get('of') or not p.get('who') or 'see' in p and aim(p)[0] != 'view' and aim(p)[1] not in p['who'])]
    if len(bare) < int(F['things'] * per): out.append(f'{len(bare)} pictures of a thing or a place; {F["things"]} or more. Show what the sentence names')
    for i, p in P:   # what hid a face in the test films
        who = p.get('who', {}).get(aim(p)[1]); x, z = who.get('at', [0, 0.5]) if who else (0, 0)
        if not who or p.get('angle') or p.get('back') or aim(p)[0] == 'view': continue
        name = aim(p)[1]; far = [o for o in who.get('do', []) if isinstance(o, str) and (m := re.match(r'look [-\d.]+,[-\d.]+,(-?[\d.]+)', o)) and float(m[1]) < z - 1]
        far += [o for o in who.get('do', []) if isinstance(o, str) and o.startswith('look up') and aim(p)[0] in ('close', 'mid', 'full')]
        if abs(who.get('turn', 0)) > 70 or far and aim(p)[0] in ('close', 'mid', 'full'): out.append(f'line {i}: {name} turns the face away ({far[0] if far else "turn"}). Turn 70 at most and look past the camera ("look 1,1.5,4"), or write "back": true when the back is the point')
        out += [f'line {i}: the {o["thing"]} "{o.get("name", "")}" stands in front of {name}. Move it aside or behind' for o in p.get('things', []) if 'at' in o and o['at'][-1] > z - 0.5 and abs(o['at'][0] - x) < 0.6]
    for (_, a), (i, b) in zip(P, P[1:]):
        turned = lambda p: next((float(t[5:]) for t in p['see'].split() if t.startswith('side:')), 0)
        if a.get('angle') and b.get('angle'):
            if a['see'].split()[:2] == b['see'].split()[:2]: out.append(f'line {i}: "{b["see"]}" twice in a row. Go round: over, fist, face, side')
            continue
        if 'see' in a and 'see' in b and a.get('in') == b.get('in') and aimed(a) == aimed(b) and aimed(a) in b.get('who', {}) and abs(turned(a) - turned(b)) < 25: out.append(f'line {i}: {aimed(b)} again, in the same place from the same side. Show what they talk about, another place, or side:30 further round')
    still, stopped = set(), False   # a stopped world is meant to hold
    for _, p in P:
        stopped = (stopped or any(e.get('effect') == 'time_stop' for e in p.get('fx', []))) and not p.get('resume')
        if stopped: still.add(id(p))
    out += [f'line {i}: nothing moves. Give somebody (or a build) something to "do" on a word' for i, p in P if not any('@' in str(o) or str(o).split()[0] in ('walk', 'run', 'float', 'fly', 'wave', 'cheer', 'laugh', 'dance', 'clap', 'beg', 'cower', 'back_off', 'sink', 'rise', 'roar') for w in (*p.get('who', {}).values(), *p.get('builds', []), *p.get('crowds', [])) for o in w.get('do', w.get('moves', []))) and not p.get('fx') and 'action' not in p and id(p) not in still]
    for i, l in enumerate(L, 1): out += unshown(i, l, P)
    lone = [i for i, p in P if p.get('see', '').split()[:1] and p['see'].split()[0] in ('face', 'hero', 'side', 'close', 'mid', 'full') and len(p.get('who', {})) == 1 and not (p.get('builds') or p.get('things') or p.get('crowds') or 'action' in p)]
    if s.get('form', 'mystery') != 'mystery' and len(lone) > 3: out.append(f'{len(lone)} pictures of one person alone with nothing (lines {", ".join(map(str, dict.fromkeys(lone)))}); 3 at most. Add the other person, onlookers, or the thing the sentence is about')
    if s.get('form') == 'comeback' and 'snap' in steps and s.get('trap'):
        w = lambda t: {clean(x) for x in t.split() if len(clean(x)) > 3}; own = w(s['trap']); before, later = (set().union(*(w(l['say']) for l in part)) for part in (L[:steps.index('snap')], L[steps.index('snap'):]))
        if not own & before: out.append('"trap" must be the exact words the bully says, and they must be in a line before the snap')
        elif not own & later: out.append(f'the trap words ("{s["trap"]}") never come back from the snap on: their own words must be used against them')
    size = [p.get('see', 'own').split()[0] for _, p in P]
    out += [f'pictures {i + 1}-{i + 3} are all "{size[i]}"' for i in range(len(size) - 2) if size[i] == size[i + 1] == size[i + 2] != 'own']
    out += [x for i, l in enumerate(L, 1) for x in unsaid(i, l)] + jumps(L)
    last = L[-1]['say'].lower(); out += [f'the last line explains the lesson ("{w}"). End on a picture' for w in ('lesson', 'learned', 'remember', 'always tell', 'the truth is') if w in last]
    return out

def main(path, engine, voices, only_check=False):
    s = load(path); looks = load(LIB / 'looks.json'); looks.update({k: v['cast'] for k, v in load(LIB / 'cast10.json').items() if k != '_'}); presets(s); block(s, load(LIB / 'where.json')['places']); bad = check(s) + era(s, looks) + verbs(s); [print('BLOCK ' + b) for b in bad]
    if bad or only_check: print(f'{len(bad)} to fix'); return 3 if bad else 0
    F = FORMS[s.get('form', 'mystery')]; STEPS = F['steps']; size_of = lambda w: {**looks.get(s['cast'][w].get('look'), {}), **s['cast'][w].get('change', {})}.get('height', 1)
    name = pathlib.Path(path).stem; P = pathlib.Path(engine) / name; keep = P / 'renders'; old = pathlib.Path(tempfile.mkdtemp()) / 'renders'
    if keep.exists(): shutil.move(keep, old)
    shutil.rmtree(P, ignore_errors=True); [(P / d).mkdir(parents=True) for d in ('shots', 'scenes', 'sound/takes', 'places')]
    if old.exists(): shutil.move(old, keep)
    shutil.copytree(LIB / 'builds', P / 'builds'); V = load(LIB / 'voices.json')
    dump({w: {k: v for k, v in {**looks.get(c.get('look'), {}), **c.get('change', {})}.items() if k != 'outfit' and v is not None} for w, c in s['cast'].items()} | (FOLK if any(crowd_of(l['say']) for l in s['lines']) else {}), P / 'cast.json')
    def voice(w):
        c = s['narrator'] if w == 'narrator' else s['cast'][w].get('voice') or dict(zip(('kokoro', 'pitch', 'pace'), V['looks'].get(s['cast'][w].get('look'), V['narrator'])[0]))
        return {'kokoro': c['kokoro'], 'pitch': c.get('pitch', 1.0), 'pace': c.get('pace', 1.0)}
    t, words, takes, spans = 0.1, [], [], []
    for n, l in enumerate(s['lines'], 1):
        t += l.get('pause', 0.45 if STEPS[l['step']] >= 0.9 else 0); begin = t
        for k, (who, text) in enumerate(spoken(l['say'], l.get('quote'))):
            v = voice(who); pace, pitch, gain = TONES[l.get('tone', 'plain')]; v['pace'] = r2(v['pace'] * pace * l.get('pace', 1)); v['pitch'] = r2(v['pitch'] * pitch); a, known = speak(text, v, voices, P / 'sound/takes/raw.wav'); f = f'sound/takes/{n:02d}_{k}.wav'; save(a, P / f); long = len(a) / RATE
            w = text.split(); weigh = np.array([len(clean(x)) + 1.5 + (2.5 if x[-1] in ',;:' else 0) for x in w], float); starts = known or np.r_[0, np.cumsum(weigh)[:-1]] / weigh.sum() * long
            words += [[x, round(t + b, 3)] for x, b in zip(w, starts)]; takes.append({'at': round(t, 3), 'seconds': round(long, 3), 'who': who, 'text': text, 'file': f, 'beat': n, 'gain': gain}); t += long + (0.05 if text[-1] == ',' else 0.12)
        spans.append((begin, t)); t += l.get('rest', 0.02)
    assert t >= words[-1][1], 'the clock of the film ends before its last word'
    spoken_end = t; noises, total = [], t + s.get('hold', 0.7); shots, cuts, board, mood, grid = [], [], [], [], lambda v: round(max(0, v) * 30) / 30; plan = []
    cards = []
    for n, (l, (a, z)) in enumerate(zip(s['lines'], spans), 1):
        ps = pictures(l); inside = [(w, b) for w, b in words if a - 0.01 <= b < z]; start = lambda q, first: grid(a - 0.08) if first else grid(when(q, inside, z) - 0.06)
        for j, p in enumerate(ps):
            begin = start(p.get('on'), j == 0)
            if 'in' in p: plan.append({'p': p, 'from': begin, 'cams': []})
            plan[-1]['cams'] += [{**({'cut': p['cut']} if k == 0 and 'cut' in p else {}), **({'card': p['card']} if k == 0 and 'card' in p else {}), **x, 'n': n, 'l': l, 'at': begin if k == 0 else start(x['on'], False)} for k, x in enumerate(p.get('angles') or [{**({'see': p['see']} if 'see' in p else {}), **({'camera': p['camera']} if 'camera' in p else {})}])]
    for g, z in zip(plan, [x['from'] for x in plan[1:]] + [grid(total)]):   # an angle needs 0.4 s to be read: a later cut waits, a last one with no room goes
        kept = []
        for c in g['cams']:
            c['at'] = max(c['at'], kept[-1]['at'] + 0.4) if kept else c['at']
            if z - c['at'] >= 0.36 or not kept: kept.append(c)
            else: print(f'NOTE line {c["n"]}: no time left for "{c.get("see", "own camera")}"; give the line a "rest" or fewer angles')
        g['cams'] = kept
    seen_shots, lost, wide, still = 0, [], [], None
    known = move_names(engine)
    blow = None
    for i, (g, z) in enumerate(zip(plan, [x['from'] for x in plan[1:]] + [grid(total)]), 1):
        p, a, l, n = g['p'], g['from'], g['cams'][0]['l'], g['cams'][0]['n']; slow = [[*x] for x in p.get('slow', [])]; here = [(w, r2(b - a)) for w, b in words if a - 0.1 <= b < z]; film = lambda q: when(q, here, z - a); slow = [[film(b), film(e), v] for b, e, v in slow]; do = None
        if 'action' in p:
            do = act(p['action'], {p['action'][k]: size_of(p['action'][k]) for k in 'ab'}, film(p['action']['hit'])); slow += do['slow']; more = p.get('who', {}); p = {**p, 'who': {**{w: more.get(w, {}) for w in do['who']}, **more}}
            if do['hit'] > film(p['action']['hit']) + 0.02: print(f"NOTE scene {i}: the blow lands {do['hit'] - film(p['action']['hit']):.2f} s after its word; start the scene earlier")
            if 'see' not in p and 'angles' not in p and len(g['cams']) == 1:
                auto = []   # an action offers many angles: keep only those the eye has time for
                for dt, c in do['angles']:
                    if not auto or (grid(a + dt) - auto[-1]['at'] >= NEW_VIEW and z - grid(a + dt) >= NEW_VIEW): auto.append({**g['cams'][0], 'see': c, 'at': grid(a + dt)})
                g['cams'] = auto
            noises += [{'at': r2(a + t), 'sound': q, 'db': db} for t, q, db in do['sound'] if a + t < total]
            named = [x.get('name') for x in p.get('things', [])]; p['things'] = p.get('things', []) + [x for x in do['things'] if x['name'] not in named]
        S = clock(slow); at = lambda q: S(film(q)); where, light = p['in'].split(); own = LIB / 'places' / f'{where}.json'; place = dressed(where, engine)
        if place: dump({k: v for k, v in place.items() if k not in ('builds', 'views')}, P / 'places' / own.name)
        people = p.get('who', {}); scene = {'place': f'../places/{where}.json' if place else where, 'time': light, 'figures': [{'who': w, 'at': q.get('at', [0, 0.5]), 'facing': q.get('turn', 0), **({'lift': q['lift']} if 'lift' in q else {}), 'moves': acting(q.get('do', []), at, q.get('at', [0, 0.5]), q.get('turn', 0)), 'faces': feelings(q.get('feel', 'smile'), at)} for w, q in people.items()]}
        lost += [f'line {n}: {f["who"]}: there is no move "{m["move"]}" (see STORY_SHEET.md)' for f in scene['figures'] for m in f['moves'] if known and m['move'] not in known]
        for f in scene['figures'] if do else []:   # the action first, then what the story adds to it
            if f['who'] in do['who']: d = do['who'][f['who']]; q = people[f['who']]; f.update({'at': d['at'], 'facing': d['facing'], 'moves': sorted(d['moves'] + [m for m in (f['moves'] if q.get('do') else []) if m['at'] > 0], key=lambda m: m['at']), 'faces': sorted(d['faces'] + (f['faces'] if q.get('feel') else []), key=lambda x: x[0])})
        timed = lambda d: {k: at(v) if k in ('at', 'from', 'to', 'thrown', 'lifts') and isinstance(v, str) and v not in people and v not in [t.get('name') for t in p.get('things', [])] else v for k, v in d.items()}
        for k in ('things', 'crowds', 'ropes', 'piles', 'birds', 'lamps', 'air', 'captions'):
            if k in p: scene[k] = p[k]
        if 'crowds' not in p and crowd_of(l['say']): scene['crowds'] = crowd_of(l['say'])
        if 'crowds' in p: scene['crowds'] = [{**c, **({'moves': [timed(m) for m in c['moves']]} if 'moves' in c else {}), **({'faces': [[at(f[0]), *f[1:]] for f in c['faces']]} if 'faces' in c else {})} for c in p['crowds']]
        if light == 'night' and place: scene.setdefault('lamps', 0 if where in ('cottage', 'room', 'living_room', 'bedroom') else 1.0)   # warm street lamps against a blue night, also on the faces
        mine = [{**{k: v for k, v in b.items() if k not in ('do', 'feel')}, **({'moves': acting(b['do'], at, b['at'][::2] if len(b.get('at', [])) == 3 else b.get('at', (0, 0)), b.get('facing', 0))} if 'do' in b else {}), **({'faces': feelings(b['feel'], at)} if 'feel' in b else {})} for b in p.get('builds', [])]
        scene['builds'] = [b for b in place.get('builds', []) if b.get('name') not in (*p.get('without', []), *(m['name'] for m in mine))] + mine; scene['builds'] = [{**b, 'build': b['build'] + '_off'} if p.get('lamps') == 0 and (LIB / 'builds' / f'{b["build"]}_off.json').exists() else b for b in scene['builds']]; scene['effects'] = [{'from': 0, **timed(f)} for f in p.get('fx', [])] + (do['fx'] if do else []); cap = {'captions': scene.pop('captions')} if 'captions' in scene else {}
        if p.get('resume'): still = None
        carry_blow(scene, blow); nose = None if do else square_up(scene, size_of); blow = thrown(scene) or blow
        still = hold_time(scene, still)
        nose = nose or next((m['target'] for f in scene['figures'] for m in f['moves'] if m['move'] == 'punch' and isinstance(m.get('target'), list)), None)
        for f in scene['figures']:
            for m in [m for m in f['moves'] if m['move'] in STRIKES and 'frozen' not in f]:   # a blow is felt and heard at the frame it lands
                scene['effects'].append({'effect': 'shake', 'from': r2(m['at'] + 0.3), 'to': r2(m['at'] + 0.6), 'size': 2})
                noises.append({'at': r2(a + m['at'] + 0.3), 'sound': 'a fast heavy punch through the air', 'db': -9})
        for e in scene['effects']:   # letters hang 1.5 m over a head by themselves: outside every near picture
            if e['effect'] == 'words' and 'on' in e: e.setdefault('rise', -0.05); e.setdefault('size', 1.8)
        scene['events'] = [{'at': S(b), 'what': 'the words: ' + w} for w, b in here if b >= 0]   # the words are what a face reacts to
        dump(scene, P / f'scenes/{i:02d}.json'); dump({'events': [], 'acts': [], 'speech': [], 'feelings': [{'who': g['who'], 'at': f[0], 'feeling': f[1], 'cause': 'the words: ' + ' '.join(w for w, _ in here)} for g in scene['figures'] for f in g['faces']]}, P / f'scenes/{i:02d}.events.json')
        bodies = {f['who']: {**f, 'height': size_of(f['who']), **({'with': next(w for w in do['who'] if w != f['who']), 'gets': f['who'] == p['action']['b']} if do and f['who'] in do['who'] else {})} for f in scene['figures']}
        for x in p.get('builds', []):   # a creature gets the same cameras as a person
            if 'name' in x and x.get('at'): bodies[x['name']] = {'at': [x['at'][0], x['at'][-1]], 'lift': x['at'][1] if len(x['at']) == 3 else 0, 'facing': x.get('facing', 0), 'height': x.get('height', 1.6) / 1.6, 'broad': r2(1.1 + 0.5 / max(0.5, x.get('height', 1.6))), 'moves': [m for m in acting([o for o in x.get('do', []) if isinstance(o, str)], at, (x['at'][0], x['at'][-1]))]}
        for x in p.get('things', []):   # and so does a thing that stands somewhere: "face lunchbox"
            if 'name' in x and 'at' in x: bodies.setdefault(x['name'], {'at': [x['at'][0], x['at'][-1]], 'lift': x['at'][1] if len(x['at']) == 3 else 0, 'facing': 0, 'height': 0.55, 'moves': []})
        for c, e in zip(g['cams'], [x['at'] for x in g['cams'][1:]] + [z]):
            b, l, n = c['at'], c['l'], c['n']; see = c.get('see', ''); q = {**p, 'see': see}; seen_shots += 1; nn = f'{seen_shots:02d}_{l["step"]}'; b0, e0 = S(b - a), S(e - a)
            hit = None if do else punch_view(see, nose, bodies) if see else None
            cam = c.get('camera') or (camera(hit[0] if hit else see, bodies, b0, e0, hit[1] if hit else do and do['contact']) if see.split()[0] in ANGLES else looked_at(see, place, people, at, [x['name'] for x in p.get('builds', [])], [x['name'] for x in p.get('things', []) if 'name' in x], [x['name'] for x in p.get('things', []) if 'name' in x and x.get('held_by') in ((aimed(q),) if aimed(q) and see.startswith('mid') else people)]))
            if c.get('see') and see.split()[0] in ANGLES and empty(cam, {k: v for k, v in bodies.items()}, e0): lost.append(f'line {n}: "{see}" shows nobody. Another angle, or move them')
            if 'from' in cam.get('keys', [{}])[-1] and bodies: wide.append(whole(cam, bodies, e0))
            cam = {**cam, 'keys': [{**k, 'at': k['at'] if k['at'] == 'end' else film(k['at']), **({'focus': next(iter(people))} if 'from' in k and people and 'focus' not in k else {})} for k in cam['keys']]} if 'keys' in cam else cam
            bend = warp(slow, b - a, e - a); dump({'scene': f'scenes/{i:02d}.json', 'scene_from': b0, **({'warp': bend} if bend else {}), **cap, 'camera': cam}, P / f'shots/{nn}.json'); shots.append({'name': nn, 'file': f'shots/{nn}.json', 'starts_at': round(b, 4)}); cuts.append([round(b, 4), c.get('cut', 'cut')])
            if 'card' in c: cards.append([round(b, 4), round(e, 4), c['card']])
            board.append({'n': seen_shots, 'beat': n, 'start': r2(b), 'seconds': r2(e - b), 'peak': r2(b + (e - b) * 0.6), 'say': l['say'], 'in': p['in'], 'see': see or 'own camera', 'why': c.get('why', p.get('why', '')), **({'quick': c.get('quick') or p.get('quick')} if c.get('quick') or p.get('quick') else {})})
            mood.append({'at': r2(b), 'to': r2(e), 'part': 'payoff' if l['step'] == 'last' else 'climax' if STEPS[l['step']] >= 0.9 else l['step'], **({'hit': r2(a + do['hit'])} if do else {}), **({'blow': r2(a + do['hit'])} if do and b <= a + do['hit'] < e and any(f['effect'] == 'impact' and f['size'] >= 1.3 for f in do['fx']) else {}), 'beat': n, 'tension': STEPS[l['step']], 'place': where, 'time': light, 'genre': s.get('genre', 'drama'), 'hush': bool(l.get('hush', STEPS[l['step']] >= 0.9)), 'score': l.get('score') or score_of(n, len(s['lines']), l, STEPS[l['step']])})
        for q in p.get('sound', []): m = re.fullmatch(r'(.*?)(?:\s*@(\S+))?(?:\s+(-?\d+)db)?', q.strip()); noises.append({'at': r2(a + film(m[2] or 0.02)), 'sound': m[1], 'db': int(m[3] or -15)})
    track = np.zeros(int((total + 0.5) * RATE))
    import wave
    for v in takes:
        with wave.open(str(P / v['file'])) as f: a = np.frombuffer(f.readframes(f.getnframes()), np.int16) / 32768
        k = int(v['at'] * RATE); track[k:k + len(a)] += a[:len(track) - k]
    (P / 'sound/takes/raw.wav').unlink(missing_ok=True); save(track, P / 'sound/voice.wav'); keys = {clean(w): c for l in s['lines'] for w, c in l.get('key', {}).items() if all(clean(w) in map(clean, m.get('key', {})) or clean(w) not in map(clean, m['say'].split()) for m in s['lines'])}   # a word is coloured everywhere or nowhere
    dump({'voice_seconds': round(spoken_end, 3), 'words': words, 'measured': bool(voices), 'caption_words': F['caption']['words'], 'caption_size': F['caption']['size'], **({'coloured': keys} if keys else {})}, P / 'words.json')
    for f, d in (('sounds', noises), ('voices', takes), ('mood', mood), ('edit', {'cuts': cuts, 'slow': [], 'cards': cards, 'black': s.get('black', 0.4)}), ('storyboard', board), ('short', {'name': name, 'words': 'words.json', 'cast': 'cast.json', 'hold_after': r2(total - spoken_end), 'fps': 30, 'cut_lead': 0, 'music': 'tune', 'shots': shots})): dump(d, P / f'{f}.json')
    shutil.copy(path, P / 'story.json')
    for x in board: print(f"  {x['n']:2} {x['start']:5.1f}s {x['seconds']:3.1f}s  {x['in']:18} {x['see']:28} {x['say'][:60]}")
    if len(wide) > 6 and sum(wide) < 0.7 * len(wide): lost.append(f'only {sum(wide)} of {len(wide)} pictures show somebody from head to feet; seven of ten or more, or it feels zoomed in and the place is lost. Use side, side low, over with near:1.4, back, or near:1.4 on the others')
    lost += rushed(board)
    [print('BLOCK ' + x) for x in lost]
    mid = sorted(x['seconds'] for x in board)[len(board) // 2]; print(f'middle shot {mid} s, {len({x["see"].split()[0] for x in board})} kinds of camera, {sum(wide)} of {len(wide)} pictures show a whole body')
    [print(f"NOTE picture {x['n']} stays {x['seconds']} s: does something still move in it, and is there still something to see?") for x in board if x['seconds'] > 4.5]
    print(f"{name}: {len(s['lines'])} sentences, {len(board)} pictures, {len({x['in'] for x in board})} settings, {total:.1f} s"); sys.stdout.flush()
    if lost: return 3
    return subprocess.run(['node', str(pathlib.Path(__file__).with_name('scout.mjs')), str(pathlib.Path(engine) / 'render'), str(P)]).returncode   # the engine names a wrong word now, not after ten minutes of drawing

if __name__ == '__main__':
    a = sys.argv[1:]
    if '--selftest' in a:
        assert spoken('He said, "I am fine." And up.', 'dad') == [('narrator', 'He said,'), ('dad', 'I am fine.'), ('narrator', 'And up.')]
        w = [('The', 0.0), ('boots', 0.4), ('boots.', 0.9)]; assert when('boots', w, 2) == 0.4 and when('boots#2+0.2', w, 2) == 1.1 and when('end-0.5', w, 2) == 1.5
        m = acting(['float 3 @boots for 1.2', 'look up'], lambda q: when(q, w, 2)); assert m[0]['move'] == 'stand' and m[1] == {'at': 0.4, 'move': 'float', 'height': 3.0, 'for': 1.2} and m[2]['high'] and acting(['look down'], lambda q: 0, (1, 0), 90)[1]['target'] == [2.2, 0.2, 0.0]
        assert looked_at('full mia static', {}, {'mia': {'do': ['look cat']}}, None, (), ['cat', 'dog'])['keys'][0]['include'] == ['cat'] and looked_at('full mia static', {}, {'mia': {}}, None, (), ['cat'], ['cat'])['keys'][0]['include'] == ['cat']
        assert looked_at('close mia push_in low', {}, {'mia': {}}, None)['keys'][1]['framing'] == 'chest_up'
        good = load(pathlib.Path(__file__).parent.parent / 'stories/moon.json'); assert check(good) == [], check(good)
        play = {**good, 'lines': [{**l, 'in': 'lane noon', 'quote': 'dad', 'say': f'"{l["say"]}"'.replace('""', '"')} for l in good['lines']]}; assert any('settings' in b for b in check(play)) and any('told, not played' in b for b in check(play))
        hid = {**good, 'lines': [*good['lines'][:4], {'step': 'wrong', 'say': good['lines'][4]['say'], 'in': 'porch noon', 'see': 'full dad push_in', 'who': {'dad': {'at': [0, 1], 'turn': 150, 'do': ['wave']}}, 'things': [{'thing': 'balloon', 'at': [0.2, 2]}]}, *good['lines'][5:]]}; assert len([b for b in check(hid) if 'time jumps' not in b]) == 2, check(hid)
        assert feelings(['sad', 'talk~annoyed @1 for 0.5'], lambda q: float(q)) == [[0.0, 'sad'], [0.98, 'annoyed'], [1.0, 'talk', 0.5]]
        assert score_of(9, 9, {}, 1) == 'horror_reveal' and score_of(1, 9, {'say': 'x', 'in': 'gym noon'}, 0.2) == 'hook_tension'
        two = {'lines': [{'say': 'I ran.', 'in': 'keep noon'}, {'say': 'I hid.', 'in': 'gym noon', 'cut': 'rew'}]}; assert len(worlds(two)) == 2 and not worlds({'lines': [{'say': 'One hour earlier, I hid.', 'in': 'gym noon', 'cut': 'rew'}]})
        old = {'lines': [{'say': 'x', 'in': 'keep noon'}], 'cast': {'a': {'look': 'a'}}}
        assert era(old, {'a': {'legs': {'kind': 'track'}}}) and not era(old, {'a': {'legs': {'kind': 'trousers'}, 'feet': {'kind': 'boots'}}})
        assert crowd_of('The whole town laughed.') and not crowd_of('I ran.')
        sc = {'effects': [{'effect': 'time_stop', 'on': 'r', 'from': 1.0, 'to': 2}], 'figures': [{'who': 'r', 'at': [1, 2], 'facing': 30, 'moves': [{'at': 0.2, 'move': 'punch'}]}]}
        held = hold_time(sc, None); assert sc['figures'][0]['frozen'] == [1.0, 1.0] and sc['figures'][0]['moves'][0]['at'] == 0.6 and sc['stopped'] == 1.0
        nxt = {'effects': [], 'figures': [{'who': 'r', 'at': [0, 0], 'facing': 0, 'moves': []}]}; assert hold_time(nxt, held) and nxt['figures'][0]['at'] == [1, 2] and nxt['figures'][0]['frozen'] == [0, 0.4] and any(e['effect'] == 'drain' for e in nxt['effects'])
        assert hold_time({'effects': [], 'figures': []}, None) is None
        calm = {'lines': [{'say': 'He swung.', 'in': 'keep noon', 'see': 'full a'}]}; assert len(verbs(calm)) == 4 and len(verbs({'lines': [{'say': 'He swung.', 'in': 'keep night', 'see': 'close a'}]})) == 1 and not verbs({'lines': [{'say': 'He swung.', 'in': 'keep night', 'see': 'fist a to=b'}]})
        said = {'step': 'insult', 'say': 'Bruno grabbed my lunch box.', 'in': 'schoolyard noon', 'who': {'bruno': {'do': ['laugh @box']}}, 'see': 'mid bruno'}; assert len(unshown(1, said, [(1, said)])) == 2 and unshown(1, said, [(1, {**said, 'action': {'play': 'snatch', 'a': 'bruno', 'b': 'kai', 'thing': 'lunchbox'}})]) == [] and len(unshown(1, {**said, 'unseen': ['grabbed']}, [(1, said)])) == 1
        for ex in ('slow',): assert check(load(LIB.parent / f'stories/{ex}.json')) == [], check(load(LIB.parent / f'stories/{ex}.json'))
        assert unsaid(1, {'say': "It's my dad.", 'angles': [{'on': 'there'}, {'on': "it's+0.2"}], 'who': {'a': {'do': ['wave @dad', 'jump @boo']}}}) == [f'line 1: something waits for the word "{w}", but the line does not say it' for w in ('boo', 'there')]
        row = lambda n, secs, where='gym noon', **k: {'n': n, 'beat': 1, 'see': 'face x', 'seconds': secs, 'in': where, **k}
        assert len(rushed([row(1, 1.1), row(2, 1.4), row(3, 0.7), row(4, 0.7, quick='the blow'), row(5, 1.1, 'lane noon'), row(6, 3.6, 'lane noon'), row(7, 3.6, 'lane noon', slow_ok='the reveal')])) == 4
        assert jumps([{'in': 'lane noon'}, {'in': 'gym night'}, {'in': 'lane noon', 'later': 'next day'}]) == ['line 2: the time jumps from noon to night. Keep one hour, or write "later": why on the line']
        late = {'step': 'last', 'say': 'I was late.', 'in': 'lane noon'}; assert len(unshown(1, late, [(1, late)])) == 1 and not unshown(1, late, [(1, {**late, 'who': {'a': {'do': ['run 1,1']}}})])
        assert all(len(v) == 3 for v in TONES.values()) and TONES['whisper'][2] < 0 < TONES['shout'][2]
        known = ' '.join(p.read_text(errors='ignore') for p in (pathlib.Path(__file__).parent.parent / 'engine_patches').glob('*.ts')) + ' run clock calendar sign words scared terrified shock sad smug annoyed angry shout'
        unknown = [w for signs in SAID['states'].values() for w in signs if not re.search(rf'\b{w}', known)]; assert not unknown, f'signs nothing can draw: {unknown}'
        sc = {'figures': [{'who': 'r', 'at': [-2, 0], 'facing': 0, 'moves': [{'at': 0, 'move': 'punch'}]}, {'who': 'k', 'at': [1, 0], 'facing': 0, 'moves': []}]}
        p = square_up(sc, lambda w: 1.0); r = sc['figures'][0]
        assert p == [round(1 - NOSE, 2), HIGH, 0] and r['moves'][0]['target'] == p and r['facing'] == 90 and abs(r['at'][0] - (1 - ARM)) < 0.01 and abs(r['at'][1] + SHOULDER) < 0.01 and r['moves'][0]['hand'] == 'right', (p, r)
        st = {'lines': [{'in': 'lane night', 'who': {'a': {}, 'b': {}}}, {'in': 'lane', 'who': {'b': {}}}, {'in': 'lane', 'who': {'c': {'at': [-0.7, 0.4]}, 'd': {'turn': 180}}}]}; block(st, {'lane': {'stand': [-2, 2, -1, 2]}})
        one, two, three = (l['who'] for l in st['lines'])
        assert one['a'] == {'at': [-0.7, 0.4], 'turn': 35} and one['b'] == {'at': [0.7, 0.4], 'turn': -35} and two['b'] == {'at': [0.7, 0.4]} and math.dist(three['d']['at'], three['c']['at']) >= 0.9 and three['d']['turn'] == 180, st
        assert feelings('talk~smirk @x', lambda q: 1.0) == [[0.98, 'smug'], [1.0, 'talk']] and feelings(['stoic'], lambda q: 0) == [[0, 'flat']]
        sh = {'lines': [{'see': 'ots_combat_clear a to=b'}, {'pictures': [{'see': 'dutch_tension_push a'}]}]}; presets(sh); assert sh['lines'][0]['see'] == 'over a to=b' and sh['lines'][1]['pictures'][0]['see'] == 'dutch a push_in', sh
        one = {'place': 'p', 'effects': [], 'figures': [{'who': 'r', 'at': [0, 0], 'facing': 0, 'moves': [{'at': 1, 'move': 'punch'}]}, {'who': 'k', 'at': [2, 0], 'facing': 0, 'moves': []}]}; square_up(one, lambda w: 1.0); b = thrown(one)
        two = {'place': 'p', 'effects': [{'effect': 'time_stop', 'on': 'k', 'from': 0, 'to': 2}], 'figures': [{'who': 'r', 'at': [9, 9], 'facing': 0, 'moves': [{'at': 0, 'move': 'stand'}]}]}; carry_blow(two, b)
        assert two['effects'][0]['on'] == 'r' and two['figures'][0]['at'] == b['by']['at'] and two['figures'][0]['moves'][1]['target'] == b['move']['target'] and [f['who'] for f in two['figures']] == ['r', 'k'], two
        sc = {'figures': [{'who': 'r', 'at': [0, 0], 'moves': [{'move': 'punch', 'target': [-0.6, 1.4, 0.4]}]}, {'who': 'k', 'at': [-1, 0.4], 'moves': [{'at': 0, 'move': 'walk', 'to': [1.6, 0.6]}]}]}; walk_round(sc, {'who': 'r', 'pose': 1})
        assert [m['to'] for m in sc['figures'][1]['moves']] == [[-1.2, 1.3], [1.6, 0.6]] and sc['figures'][1]['moves'][1]['at'] > 0.9, sc
        print('selftest ok'); sys.exit(0)
    v = pathlib.Path(a[a.index('--voices') + 1]) if '--voices' in a else None; sys.exit(main(a[0], a[1], v, '--check' in a))
