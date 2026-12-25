#!/usr/bin/env python3
"""One performance, many cameras: named angles round one or two people, ready-made actions (library/action.json), slow motion that leaves the voice alone.
Used by tell.py. selftest: angles.py --selftest"""
import json, math, pathlib, re, sys
ACTIONS = json.loads((pathlib.Path(__file__).resolve().parent.parent / 'library/action.json').read_text())
# why each one: side = who is where. over = what one faces. fist = the contact. face = what it does to them. hero = power, from the floor. low = along the floor. down = the face of somebody lying on their back. pov = it comes at YOU. feet, top, back = a detail, a defeat, a long way to go
ANGLES = ('side', 'over', 'fist', 'face', 'hero', 'low', 'down', 'pov', 'feet', 'top', 'back', 'dutch', 'eye', 'shoulder', 'reveal', 'silhouette')
# how much farther than a tight frame: people first filled the picture and the place was lost. "near:0.75" gives the tight one back for the one picture that needs it
WIDER = {'side': 1.12, 'over': 1.25, 'fist': 1.45, 'face': 1.38, 'hero': 1.35, 'low': 1.2, 'back': 1.2}
r3 = lambda v: round(float(v), 3)

def clock(slow):
    """Film second -> second of the performance."""
    return lambda t: r3(t - sum((1 - v) * max(0, min(t, b) - a) for a, b, v in slow))

def warp(slow, a, z):
    """[[second of the shot, second of its performance]] for the shot from a to z, or None when nothing is slowed in it."""
    if not any(p < z and q > a for p, q, _ in slow): return None
    S = clock(slow); marks = sorted({a, z + 0.5, *(x for p, q, _ in slow for x in (p, q) if a < x < z)})
    return [[r3(t - a), r3(S(t) - S(a))] for t in marks]

def spot(who, t):
    """Where somebody stands at second t of the performance: their place, then wherever their moves took them."""
    x, z = who['at']
    for m in sorted((m for m in who['moves'] if 'to' in m and m['move'] in ('walk', 'run', 'back_off', 'stagger', 'launched')), key=lambda m: m['at']):
        if t <= m['at']: break
        far = math.hypot(m['to'][0] - x, m['to'][1] - z); long = m.get('for') or (0.6 if m['move'] == 'launched' else far / m.get('speed', {'walk': 1.4, 'run': 3.4}.get(m['move'], 1.2)))
        k = min(1, (t - m['at']) / max(long, 0.01)); x += (m['to'][0] - x) * k; z += (m['to'][1] - z) * k
    return x, z

def aloft(who, t):
    """How high over the ground: its place, then what "float" did."""
    y = who.get('lift', 0)
    for m in who['moves']:
        if m['move'] == 'float' and t > m['at']: y += (who.get('lift', 0) + m.get('height', 1) - y) * min(1, (t - m['at']) / max(m.get('for', 1), 0.01))
    return y

def camera(see, people, t0, t1, contact=None):
    """'hero ben tilt:-8 near:1.2 out flip' -> two camera keys. people: {name: {at, facing, height, moves}}; t0, t1 = seconds of the performance."""
    words = see.split(); kind, name = words[0], words[1]; num = {k: float(v) for k, v in (w.split(':') for w in words if ':' in w)}; me = people[name]; H = me['height']
    other = next((people[w[3:]] for w in words if w.startswith('to=')), None) or next((q for n, q in people.items() if n != name and math.dist(q['at'], me['at']) < 2.6 and me.get('with') == n), None)
    def one(t, k):
        x, z = spot(me, t); f = math.radians(me['facing']); u = (math.sin(f), math.cos(f)); o = None
        if other: o = spot(other, t); d = math.dist(o, (x, z)); u = ((o[0] - x) / d, (o[1] - z) / d) if d > 0.2 else u
        n = (-u[1], u[0]); n = n if (n[1], n[0]) > (0, 0) else (-n[0], -n[1])   # always the same side of two people: nobody swaps places at a cut
        if 'flip' in words: n = (-n[0], -n[1])
        ox, oz = o or (x + u[0] * 2.5, z + u[1] * 2.5); oh = other['height'] if other else H; mid = ((x + ox) / 2, (z + oz) / 2) if o else (x, z)
        alone = not o and u[1] > 0.25   # nobody opposite and turned to us: from the front, or we see an ear
        lying = any(m['move'] in ('fall', 'fall_front', 'lie_down', 'launched') and m['at'] <= t1 for m in me['moves'])
        go = lambda p, a, b, y: [p[0] + u[0] * a + n[0] * b, y, p[1] + u[1] * a + n[1] * b]
        big = max(H, oh) if o else H; half = math.dist(mid, (x, z)); wide = max(1.7 * big + 1.1 * half + 0.35, (half + 0.42 * big + 0.3 * bool(me.get('broad') or other.get('broad'))) / 0.262 if o else 0)   # both whole between the edges of a 9:16 picture
        v = u if me.get('gets') else (0, 0) if 'level' in words else (-u[0], -u[1])   # the lens stands on the side of the one who hits: no arm in front of the hand
        c = contact or [x + u[0] * 0.3, 1.2 * H, z + u[1] * 0.3]
        at, look, fov, tilt = {
            # low looks at the head of somebody who fell backwards
            'side': lambda: (go(mid, *((wide, 0.3 * wide) if alone else (0, wide)), 1.0 * big), [mid[0], 0.86 * big, mid[1]], 50, 0), 'over': lambda: (go((x, z), -1.35 * H, 1.15 * H, 1.75 * H + 0.9 * max(0, H - oh)), [x * 0.25 + ox * 0.75, 0.95 * oh + 0.15, z * 0.25 + oz * 0.75], 50, -5), 'fist': lambda: ([c[0] + v[0] * 0.62 + n[0] * 1.55, c[1] + 0.22, c[2] + v[1] * 0.62 + n[1] * 1.55], [c[0], c[1] - 0.05, c[2]], 50, 10),
            'face': lambda: (go((x, z), *((1.8 * H + 0.4, 0.55 * H) if alone else (1.15 * H + 0.2, 1.5 * H + 0.3)), 1.3 * H), [x, 1.2 * H, z], 48, 6), 'hero': lambda: (go((x, z), *((1.95 * H, 0.6 * H) if alone else (1.4 * H, 1.45 * H)), 0.45), [x, 1.02 * H, z], 56, -8), 'low': lambda: (go((x, z), -1.0 * H, 1.55, 0.75), [x - u[0] * 0.95 * H, 0.3, z - u[1] * 0.95 * H], 50, 9) if lying else (go((x, z), *((2.3 * H, 0.7 * H) if alone else (0.9 * H, 2.1 * H)), 0.3), [x, 0.8 * H, z], 52, 7),
            'pov': lambda: (go((x, z), 0.28 * H, 0, 1.45 * min(H, oh * 1.2)), [ox, (1.32 if oh >= H else 1.12) * oh, oz], 84, 4), 'feet': lambda: (go(mid if half < 1.2 else (x, z), 0, 1.0 + 1.0 * big, 0.3), [*(lambda q: (q[0], 0.42, q[1]))(mid if half < 1.2 else (x, z))], 50, 6), 'down': lambda: (go((x, z), -0.75 * H, 0.75, 1.75), [x - u[0] * 1.05 * H, 0.2, z - u[1] * 1.05 * H], 46, -50), 'top': lambda: (go((x, z), 0.3, 0.9, 3.0), [x, 0.2, z], 52, 8), 'back': lambda: (go((x, z), -1.9 * H, 0.55, 1.25 * H), [x + u[0] * 3, 1.0 * H, z + u[1] * 3], 56, 0),
            'dutch': lambda: (go((x, z), 0.8 * H, 2.6 * H, 0.9 * H), [x, 0.9 * H, z], 48, 14), 'eye': lambda: (go((x, z), 3.0 * H, 0.6 * H, 1.62 * H), [x, 1.55 * H, z], 24, 3),
            'shoulder': lambda: (go((ox, oz), 0.95 * oh, 0.75 * oh, 1.5 * oh), [x, 1.2 * H, z], 38, 0), 'reveal': lambda: (go((x, z), *((2.4 * H, 0.8 * H) if alone else (1.2 * H, 2.2 * H)), 0.4), [x, 1.0 * H, z], 52, -4),
            'silhouette': lambda: (go((x, z), *((3.4 * H, 0.8 * H) if alone else (2.0 * H, 3.2 * H)), 0.5), [x, 1.15 * H, z], 50, 0)}[kind]()
        if 'low' in words: at[1] = 0.42
        up = 0 if kind in ('fist', 'over', 'pov') else aloft(me, t); at = [at[0], at[1] + up * (0.35 if kind == 'hero' else 1), at[2]]; look = [look[0], look[1] + up, look[2]]
        near = num.get('near', 1 if other else me.get('broad', 1)) * WIDER.get(kind, 1) * k; at = [l + (a - l) * near for a, l in zip(at, look)]
        if 'round' in words: q = math.radians(12 * (1 if t == t1 else -1)); dx, dz = at[0] - look[0], at[2] - look[2]; at[0], at[2] = look[0] + dx * math.cos(q) - dz * math.sin(q), look[2] + dx * math.sin(q) + dz * math.cos(q)
        at = [at[0], max(0.22, at[1] + num.get('up', 0)), at[2]]; look = [look[0], look[1] + num.get('look', 0), look[2]]
        return {'from': [r3(v) for v in at], 'look': [r3(v) for v in look], 'fov': num.get('fov', fov), 'tilt': num.get('tilt', tilt), 'focus': name if kind not in ('over', 'pov') or not other else next(n for n, q in people.items() if q is other)}
    if 'with' in words and not other:   # the lens runs along: the engine ties it to the body
        key = {'on': name, 'framing': 'whole_body', 'yaw': me['facing'] - num.get('side', 35), 'rise': -0.5, 'tilt': num.get('tilt', -6), 'fov': num.get('fov', 50)}; return {'follow': name, 'keys': [{'at': 0, **key}, {'at': 'end', **key, 'yaw': key['yaw'] + 12}]}
    first, last = (1, 1.14) if 'out' in words else (1.03, 0.97) if 'static' in words or 'round' in words else (1.08, 0.94)
    keys = [{'at': 0, **one(t0, first)}, {'at': 'end', **one(t1 if 'with' in words else t0 + min(0.05, t1 - t0), last)}]
    if kind == 'reveal': keys[0]['look'] = [keys[0]['look'][0], 0.15, keys[0]['look'][2]]   # tilt up from the feet to the head
    return {'keys': keys, **({'sway': num['sway']} if 'sway' in num else {'sway': 2.5} if kind == 'shoulder' else {})}

def seen(key, point):
    """Is a point of the world inside the 9:16 picture of this camera key? (tilt left out: a few degrees)"""
    f = [b - a for a, b in zip(key['from'], key['look'])]; n = math.hypot(*f); f = [v / n for v in f]; flat = math.hypot(f[0], f[2]) or 1e-6; r = (-f[2] / flat, 0, f[0] / flat); up = (r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0])
    d = [b - a for a, b in zip(key['from'], point)]; dot = lambda v: sum(a * b for a, b in zip(d, v)); deep = dot(f); tall = math.tan(math.radians(key.get('fov', 42)) / 2) * deep
    return deep > 0.1 and abs(dot(up)) < tall and abs(dot(r)) < tall * 9 / 16

def empty(cam, people, t):
    """True when a camera of our own numbers shows no part of anybody."""
    return bool(people) and all('from' in k for k in cam.get('keys', [])) and not any(seen(k, (x, y * q['height'] + aloft(q, t), z)) for k in cam['keys'][-1:] for q in people.values() for x, z in [spot(q, t)] for y in (0.15, 0.5, 0.9, 1.3)) and not any(seen(k, (x - math.sin(f) * q['height'], 0.25, z - math.cos(f) * q['height'])) for k in cam['keys'][-1:] for q in people.values() if any(m['move'] in ('fall', 'fall_front', 'lie_down') for m in q['moves']) for x, z in [spot(q, t)] for f in [math.radians(q['facing'])])   # somebody who fell lies behind their feet

def whole(cam, people, t):
    """Is somebody in the picture from head to feet?"""
    return all('from' in k for k in cam.get('keys', [])) and any(all(seen(cam['keys'][-1], (x, y * q['height'] + aloft(q, t), z)) for y in (0.05, 1.45)) for q in people.values() for x, z in [spot(q, t)])

def act(order, heights, hit):
    """{'play': 'free_punch', 'a': .., 'b': .., 'at': [x, z], 'turn': 0} and the film second of the contact -> everything the scene needs."""
    A = ACTIONS[order['play']]; a, b = order['a'], order['b']; ha, hb = heights[a], heights[b]; f = math.radians(90 + order.get('turn', 0)); u = (math.sin(f), math.cos(f)); gap = A['gap'] * (ha + hb) / 2 * order.get('gap', 1)
    hit = max(hit, A['lead']); slow = [[r3(hit + p), r3(hit + q), v] for p, q, v in A.get('slow', [])]; now = clock(slow)(hit); x, z = order.get('at', [0, 1]); place = {a: [x, z], b: [x + u[0] * gap, z + u[1] * gap]}; share, high = A['contact']
    c = [r3(x + u[0] * gap * share), r3(1.5 * hb * high), r3(z + u[1] * gap * share)]; back = {a: -1, b: 1}; out = {}
    for w, r in ((a, 'a'), (b, 'b')):
        moves = []
        for t, move, *more in A[r]:
            m = {**(more[0] if more else {})}; thing = m.pop('thing', None) and order.get('thing'); reach = m.pop('reach', 0)
            short = 0 if reach is True else reach   # two hands that meet stop side by side
            if reach: m['target'] = [r3(c[0] + u[0] * back[w] * short), r3(c[1] + 0.34), r3(c[2] + u[1] * back[w] * short)]
            if thing: m['thing'] = thing
            if m.pop('who', None): m['who'] = b if w == a else a
            if m.get('target') == 'thing': m['target'] = order.get('thing', c)
            if 'to' in m: m['to'] = [r3(x + u[0] * m['to'][1]), r3(z + u[1] * m['to'][1])] if isinstance(m['to'], list) else [r3(place[w][0] + u[0] * back[w] * m['to']), r3(place[w][1] + u[1] * back[w] * m['to'])]
            moves.append({'at': max(0, r3(now + t)), 'move': move, **m})
        faces = [[max(0, r3(now + t)), v] for t, v in A.get(r + '_feel', [])]
        if faces and faces[0][0] > 0: faces.insert(0, [0, 'flat'])
        out[w] = {'at': [r3(v) for v in place[w]], 'facing': r3(math.degrees(f) + (0 if w == a else 180)), 'moves': moves, 'faces': faces or [[0, 'flat']]}
    names = {'a': a, 'b': b}; fx = []
    for kind, p, q, size, *on in A['fx']: fx.append({'effect': kind, 'from': max(0, r3(now + p)), 'to': r3(now + q), 'size': size, **({'on': names[on[0]]} if on else {'at': [c[0], c[1], c[2]]} if kind == 'impact' else {})})
    see = lambda s: ' '.join(names.get(w, w) for w in s.split()); far = lambda m: [r3(x + u[0] * m), r3(z + u[1] * m)]; t = A.get('t')
    things = [{'thing': n, 'name': n, 'at': far(m)} for n, m in A.get('extra', [])] + ([{'thing': order['thing'], 'name': order['thing'], **({'held_by': names[t], **({'hand': A['hand']} if 'hand' in A else {})} if t in names else {'at': far(t)})}] if t is not None and 'thing' in order else [])
    return {'who': out, 'things': things, 'fx': fx, 'slow': slow, 'contact': c, 'hit': hit, 'sound': [[r3(hit + t), s, db] for s, t, db in A['sound']], 'angles': [[0 if t == -9 else max(0, r3(hit + t)), see(s)] for t, s in A['angles']]}

if __name__ == '__main__':
    S = clock([[1, 2, 0.5]]); assert (S(0.5), S(1.5), S(3)) == (0.5, 1.25, 2.5) and warp([[1, 2, 0.5]], 0.5, 2.5) == [[0, 0], [0.5, 0.5], [1.5, 1.0], [2.5, 2.0]] and warp([[1, 2, 0.5]], 3, 4) is None
    for k in ACTIONS:
        if k[0] == '_': continue
        d = act({'play': k, 'a': 'x', 'b': 'y', 'thing': 'cup'}, {'x': 1.3, 'y': 0.9}, 0.1); assert d['hit'] >= ACTIONS[k]['lead'] and all(m['at'] >= 0 for w in d['who'].values() for m in w['moves']); people = {n: {**w, 'height': 1, 'with': 'xy'.replace(n, '')} for n, w in d['who'].items()}
        for t in d['things']: assert t.get('held_by', 'x') in 'xy' and all(m.get('thing', 'cup') == 'cup' for w in d['who'].values() for m in w['moves'])
        for _, see in d['angles']: assert see.split()[0] in ANGLES and len(camera(see, people, 0, 1, d['contact'])['keys']) == 2
    left = {'x': {'at': [0, 1], 'facing': 90, 'height': 1, 'moves': [], 'with': 'y'}, 'y': {'at': [1, 1], 'facing': -90, 'height': 1, 'moves': [], 'with': 'x'}}
    assert all(camera(f'{k} {n}', left, 0, 1)['keys'][0]['from'][2] > 1 for k in ('side', 'over', 'face', 'hero') for n in 'xy'), 'the camera crossed the line'
    solo = {'x': {'at': [0, 1], 'facing': 0, 'height': 1, 'moves': []}}; assert all(k['from'][2] - 1 > 2 * abs(k['from'][0]) for a in ('face', 'hero') for k in camera(f'{a} x', solo, 0, 1)['keys']), 'somebody who faces us is seen from the front'
    assert not any(empty(camera(f'{a} x', solo, 0, 1), solo, 1) for a in ANGLES if a not in ('down', 'pov', 'over')) and empty({'keys': [{'from': [0, 1, 5], 'look': [9, 1, 5]}]}, solo, 0), 'an angle that shows nobody'
    assert aloft({'moves': [{'at': 1, 'move': 'float', 'height': 2, 'for': 1}]}, 1.5) == 1.0; assert spot({'at': [0, 0], 'moves': [{'at': 1, 'move': 'launched', 'to': [6, 0], 'for': 0.6}]}, 1.3)[0] - 3 < 1e-6; print('selftest ok')
