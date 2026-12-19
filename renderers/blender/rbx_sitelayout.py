"""Site layout (pure python, no bpy): the persistent map of a location that every shot, every actor and every camera shares.
layout(site, seed) -> dict(marks, bounds, paths, dressing, npcs, sky, dressed_arcs, notes)

* marks     named standing/target points the screenplay refers to ('table', 'pond_edge', 'pad' ...); the geometry lives HERE, not in the story.
* dressing  every item has kind, x, y, yaw, scale and a `why` (the reason it is there). Items never sit on marks or on the walking paths.
* npcs      background characters with a purpose (spectators at the tables, kids on the bench, one walker) so no shot is an empty stage.
* dressed_arcs: the compass sectors (degrees, scene yaw) that carry set dressing. The camera planner may only aim inside them.
Scene convention: X right, Y away from the default camera, Z up, metres. yaw 0 faces +Y.
"""
import math, random

def _rng(seed):
    r = random.Random(seed); return r

def seg_dist(px, py, ax, ay, bx, by):
    dx, dy = bx - ax, by - ay; L = dx * dx + dy * dy or 1.; t = max(0., min(1., ((px - ax) * dx + (py - ay) * dy) / L)); return math.hypot(px - (ax + t * dx), py - (ay + t * dy))

class Layout:
    def __init__(s, name, seed, bounds):
        s.name, s.seed, s.bounds = name, seed, bounds; s.marks, s.paths, s.dressing, s.npcs, s.keepouts, s.clusters = {}, [], [], [], [], []; s.r = _rng(seed)
    def mark(s, name, x, y, yaw=0.): s.marks[name] = dict(x=x, y=y, yaw=yaw)
    def path(s, name, pts, width): s.paths.append(dict(name=name, pts=pts, width=width))
    def clear_of_paths(s, x, y, r=0.):
        for p in s.paths:
            for a, b in zip(p['pts'], p['pts'][1:]):
                if seg_dist(x, y, *a, *b) < p['width'] / 2 + r: return False
        return True
    def clear_of_lanes(s, x, y, margin):
        for p in s.paths:
            if p['name'] in ('chase_lane', 'pad_lane', 'entry_path', 'duel_plaza'):
                for a, b in zip(p['pts'], p['pts'][1:]):
                    if seg_dist(x, y, *a, *b) < p['width'] / 2 + margin: return False
        return True
    def clear_of_marks(s, x, y, r=1.4): return all(math.hypot(x - m['x'], y - m['y']) > r for m in s.marks.values())
    def clear_of_dressing(s, x, y, r): return all(math.hypot(x - d['x'], y - d['y']) > r + d.get('r', .5) for d in s.dressing)
    def add(s, kind, x, y, why, yaw=0., scale=1., r=.6, force=False, **kw):
        """Place a dressing item unless it blocks a path/mark or overlaps another item (force=True for items that define the path, e.g. the pad).
        Trees also keep a 4.5 m camera corridor either side of the lanes the cast runs along, so tracking cameras never sit inside a crown."""
        if not force and not (s.clear_of_paths(x, y, r) and s.clear_of_marks(x, y, max(1.1, r)) and s.clear_of_dressing(x, y, r)): return False
        if not force and kind in ('tree',) and not s.clear_of_lanes(x, y, 4.5): return False
        s.dressing.append(dict(kind=kind, x=round(x, 2), y=round(y, 2), yaw=round(yaw, 1), scale=round(scale, 2), why=why, r=r, **kw)); return True
    def lane_free(s, x, y, m=.3):
        return all(not any(seg_dist(x, y, *a, *b) < p['width'] / 2 + m for a, b in zip(p['pts'], p['pts'][1:])) for p in s.paths if p['name'] in ('chase_lane', 'pad_lane', 'entry_path'))
    def npc(s, x, y, yaw, role, why, clip='Idle_Loop', emotion='neutral', walk=None):
        for rad in [0] + [.5 * k for k in range(1, 20)]:  # nudge background people out of the lanes the cast uses (spiral search, deterministic)
            ok = False
            for k in range(12 if rad else 1):
                a = k / 12 * 6.2832; nx, ny = x + rad * math.cos(a), y + rad * math.sin(a)
                if s.lane_free(nx, ny) and all(math.hypot(nx - n['x'], ny - n['y']) > 1.0 for n in s.npcs): x, y, ok = nx, ny, True; break
            if ok: break
        s.npcs.append(dict(x=round(x, 2), y=round(y, 2), yaw=round(yaw, 1), role=role, why=why, clip=clip, emotion=emotion, walk=walk))
    def cluster(s, name, cx, cy, rad, beat, zone='mid'):
        """Story cluster (arjun988/blender-skills set-dressing/story-clusters): 3-7 props that sell one story beat. Membership = items within rad of the centre."""
        s.clusters.append(dict(name=name, x=cx, y=cy, r=rad, beat=beat, zone=zone))
    def members(s, c):
        return [d['kind'] for d in s.dressing if math.hypot(d['x'] - c['x'], d['y'] - c['y']) <= c['r']] + ['npc:' + n['role'] for n in s.npcs if math.hypot(n['x'] - c['x'], n['y'] - c['y']) <= c['r']]
    def out(s):
        return dict(name=s.name, seed=s.seed, bounds=s.bounds, marks=s.marks, paths=s.paths, dressing=s.dressing, npcs=s.npcs, keepouts=s.keepouts, clusters=s.clusters)

def event_field(seed=1):
    """Open community field on a festival day: entry gate, exhibition tables, launch pad, pond, benches, picnic lawn, tree ring, town and hills beyond.
    The action area is deliberately compact (about 22 x 12 m): every story beat is reachable at believable gait speeds."""
    L = Layout('event_field', seed, bounds=dict(x=(-34, 34), y=(-10, 42)))
    M = L.mark
    M('gate', -4.8, 3.2, -90); M('entry', -2.4, 4.4, -80); M('meet_p', -1.6, 4.6, 20); M('meet_f', -3.9, 3.7, -20); M('duel_p', -3.2, 5.9, 80); M('snatch_a', -2.0, 5.3, -120); M('far_west', -12, 1.5, -90)
    M('table', 3.2, 9.6, 180); M('table_front', -3.6, 3.3, 60); M('duel_a', -0.8, 5.9, -120); M('chase_start', -2.0, 5.3)
    M('chase_1', 6.0, 9.0); M('chase_2', 9.4, 9.6); M('chase_1m', 4.4, 9.9); M('chase_1l', 5.6, 6.3); M('tug_p', 10.9, 9.0, -20); M('leo_hold', 13.2, 7.1, 120)
    M('pond_edge', 12.8, 8.2, 0); M('corner_a', 12.0, 8.6, -110); M('corner_p', 8.8, 9.2, 70); M('corner_f', 8.9, 6.8, 60)
    M('catch_f', 12.2, 5.6, 90); M('meet_catch', 11.3, 5.8, 90); M('fall_a', 11.2, 9.9, 0)
    M('pad', 10.4, 12.8, 180); M('pad_p', 9.2, 10.2, 20); M('pad_a', 11.6, 10.2, -20); M('pad_f', 10.4, 9.4, 0); M('pad_walk', 10.4, 9.4, 20)
    M('bench', -8.0, 11.5, 0); M('crowd_l', -12, 10); M('crowd_r', 4, 18)
    L.path('entry_path', [(-18, 1.2), (-8, 2.4), (-4.8, 3.2), (-2.4, 4.4), (-0.8, 5.9)], 3.0)
    L.path('chase_lane', [(-2.0, 5.3), (6.0, 9.0), (9.4, 9.6), (12.8, 8.2)], 3.4)
    L.path('pad_lane', [(12.8, 8.2), (11.4, 9.6), (10.4, 10.4)], 3.6)
    L.path('duel_plaza', [(-3.2, 5.9), (-0.8, 5.9)], 5.0); L.path('pad_plaza', [(8.2, 10.2), (12.6, 10.2)], 6.0); L.path('pond_bank', [(8.5, 5.4), (13.0, 5.4), (12.2, 9.4)], 4.2)
    r = L.r
    L.add('banner_arch', -6.2, 2.9, 'festival gate: tells the audience what day it is', yaw=90, text='ROCKET DAY', r=1.0, force=True)
    L.add('pad', 10.4, 12.8, 'launch pad: the place the whole story is heading to', r=2.6, force=True)
    L.add('table', 3.2, 10.9, 'exhibition table of the rival rocket', yaw=180, r=1.6, owner='antagonist', force=True)
    for x, y in [(-4.2, 10.4), (-8.4, 9.6), (-0.6, 13.2), (19, 15)]:
        L.add('table', x, y, 'exhibition table with other entrants rockets', yaw=180 + r.uniform(-12, 12), r=1.6, force=True)
    L.add('canopy', 3.2, 11.9, 'pop-up shade over the rival table', yaw=0, color=(.85, .2, .2), r=2.2, force=True)
    L.add('canopy', -6.0, 11.3, 'registration tent', yaw=0, color=(.2, .45, .85), r=2.2, force=True)
    L.add('sign', -5.4, 5.9, 'direction sign: LAUNCH PAD', yaw=-20, text='LAUNCH PAD ->', r=.5)
    L.add('sign', -1.2, 2.9, 'direction sign: EXHIBITS', yaw=10, text='EXHIBITS', r=.5)
    L.add('scoreboard', 10.4, 17.2, 'countdown clock above the pad', r=1.2, force=True)
    L.add('pond', 19.6, 8.2, 'pond: the hazard that raises the stakes of the throw', r=6.5, force=True, rx=6.8, ry=6.5)
    for i in range(6): L.add('reeds', 13.6 + i * 1.5, 3.0 + r.uniform(-.3, .3), 'bank vegetation around the pond', r=.4, force=True)
    for x in (-14, -9, -4, 1, 6, 11): L.add('lamp', x, 0.4 if x < 2 else 3.4, 'light for the entry path at dusk', yaw=0, r=.4)
    for x, y, yaw in ((-8.0, 12.6, 0), (-5.8, 12.8, 0), (4.0, 2.6, 180), (9.0, 2.8, 180), (15.0, 13, 90)): L.add('bench', x, y, 'seating for spectators and the person who needs to sit down', yaw=yaw, r=1.0)
    for x, y in ((-4.6, 7.0), (4.6, 5.2), (8.0, 2.4)): L.add('bin', x, y, 'litter bin on the busy path', r=.4)
    for x, y in ((6.6, 15.6), (15.2, 15.6), (4, 20), (17, 19)): L.add('flag_pole', x, y, 'event flags around the launch area', r=.4, color=r.choice([(.9, .2, .2), (.2, .5, .9), (.95, .8, .2)]))
    for x, y in ((-11, 6), (0.5, 18)): L.add('picnic', x, y, 'family picnic blankets on the lawn', yaw=r.uniform(0, 3), r=1.3)
    L.add('cooler', -7.0, 13.6, 'drinks for the crowd by the bench', r=.4); L.add('bike_rack', -11.5, 0.6, 'kids cycle to the field', yaw=90, r=1.2)
    L.add('balloons', -6.2, 3.4, 'party balloons tied to the gate', r=.4, force=True)
    L.add('hose_reel', 14.2, 16.4, 'safety water reel beside the launch pad', r=.5)
    L.add('fence_run', 0, 38, 'field boundary with the road behind', yaw=0, length=60, r=.4, force=True)
    L.add('fence_run', -30, 14, 'field boundary on the west side', yaw=90, length=50, r=.4, force=True)
    L.add('fence_run', 31, 14, 'field boundary on the east side', yaw=90, length=50, r=.4, force=True)
    L.add('fence_run', 0, -9, 'field boundary behind the usual camera', yaw=0, length=60, r=.4, force=True)
    kinds = ['oak', 'oak', 'poplar', 'blossom', 'pine', 'oak']
    for i in range(34):
        a = i / 34 * 2 * math.pi + r.uniform(-.06, .06); rad = 33 + r.uniform(-2, 3); x = math.cos(a) * rad * 1.05; y = 12 + math.sin(a) * rad * .8
        L.add('tree', x, y, 'tree ring that frames the field from every direction', yaw=r.uniform(0, 6.28), scale=r.uniform(.95, 1.5), r=1.2, species=r.choice(kinds), force=True)
    for i in range(18):
        x, y = r.uniform(-26, 26), r.uniform(-4, 34); L.add('tree', x, y, 'shade tree inside the field', scale=r.uniform(.9, 1.3), r=1.2, species=r.choice(kinds))
    for i in range(24):
        x, y = r.uniform(-28, 28), r.uniform(-7, 36); L.add('bush', x, y, 'planting along the edges and between zones', scale=r.uniform(.7, 1.2), r=.7)
    for x, y in ((-1.4, 1.2), (4.4, 1.4), (-9.2, 4.6), (-6.6, 0.6), (-2.6, 7.8)): L.add('flower_bed', x, y, 'planting that lines the entry path', r=1.0)
    for x, y in ((-24, 4), (-26, 20), (26, 26), (-14, 28)): L.add('rock', x, y, 'natural rock outcrop', scale=r.uniform(.8, 1.5), r=.7)
    L.add('car', -14, 42, 'road traffic beyond the fence gives scale and life', yaw=90, r=2.2, force=True, color=(.8, .15, .15))
    L.add('car', 12, -13, 'parked car on the road behind the usual camera', yaw=90, r=2.2, force=True, color=(.15, .35, .8))
    for i, (x, y, yaw, role, why) in enumerate([
        (1.3, 11.6, 180, 'spectator', 'looks at the rival rocket'), (4.9, 11.7, 170, 'spectator', 'admires the rival rocket'), (-4.0, 11.4, 180, 'entrant', 'registers a rocket under the blue tent'),
        (-0.4, 14.4, 160, 'entrant', 'checks the launch schedule'), (-7.0, 11.4, 20, 'parent', 'sits on the bench with a drink'), (-9.5, 6.4, 60, 'parent', 'watches kids by the gate'),
        (-11.5, 10.5, 0, 'spectator', 'waits for the launch'), (8.6, 16.8, 200, 'official', 'launch official by the pad'), (13.6, 15.4, 160, 'spectator', 'waits at the safety line'),
        (6.8, 14.2, 190, 'spectator', 'waits at the safety line'), (-10, 14.5, 40, 'kid', 'plays on the picnic blanket'), (15.6, 11.6, 90, 'spectator', 'sits by the pond bench')]):
        L.npc(x, y, yaw, role, why, clip='Idle_Talking_Loop' if i % 3 == 0 else 'Idle_Loop', emotion='happy' if i % 2 else 'neutral')
    L.npc(-20, 14, 90, 'walker', 'strolls the perimeter path', clip='Walk_Loop', walk=dict(to=(-6, 22), speed=.9))
    L.cluster('gate', -5.5, 3.5, 6, 'opening: what day it is and where we are', 'hero'); L.cluster('rival_table', 3.2, 11.5, 5.5, 'antagonist introduced: showy rocket, spectators', 'hero')
    L.cluster('pond', 16.0, 7.2, 8, 'stakes: the water the rocket may be dropped in', 'hero'); L.cluster('pad', 10.4, 13.6, 6.5, 'destination of the story: where the launch happens', 'hero')
    L.cluster('registration', -5.8, 11.4, 5, 'background world: other entrants preparing', 'mid'); L.cluster('bench_corner', -7.0, 12.2, 4, 'background world: parents and drinks', 'mid')
    o = L.out(); o['dressed_arcs'] = [(0, 360)]
    o['sky'] = dict(hills=True, town_ring=True, clouds=True)
    return o

SITES = dict(event_field=event_field)

def layout(site, seed=1):
    if site not in SITES: raise KeyError(f'unknown site {site!r}; known {sorted(SITES)}')
    return SITES[site](seed)

def check_layout(lo):
    """Layout validator. Returns problems: items without a reason, props on marks/paths, empty set, NPCs inside the action paths, camera-side dressing."""
    bad = []; d = lo['dressing']
    for it in d:
        if not it.get('why'): bad.append(f"{it['kind']} at ({it['x']},{it['y']}) has no reason to be there")
    for it in d:
        if it.get('forced') or it['kind'] in ('fence_run', 'tree', 'pond', 'car', 'banner_arch', 'pad', 'table', 'canopy', 'scoreboard', 'balloons', 'reeds'): continue
        for m, v in lo['marks'].items():
            if math.hypot(it['x'] - v['x'], it['y'] - v['y']) < it.get('r', .5) + .6: bad.append(f"{it['kind']} blocks mark {m}")
    for m, v in lo['marks'].items():
        if not (lo['bounds']['x'][0] < v['x'] < lo['bounds']['x'][1] and lo['bounds']['y'][0] < v['y'] < lo['bounds']['y'][1]): bad.append(f'mark {m} outside bounds')
    kinds = {i['kind'] for i in d}
    if len(d) < 60: bad.append(f'only {len(d)} dressing items (<60): set too empty')
    if len(kinds) < 14: bad.append(f'only {len(kinds)} distinct dressing kinds (<14)')
    if len(lo['npcs']) < 8: bad.append('fewer than 8 background characters')
    for n in lo['npcs']:
        if not n.get('why'): bad.append('npc without purpose')
        for p in lo['paths']:
            if p['name'] in ('chase_lane', 'pad_lane') and any(seg_dist(n['x'], n['y'], *a, *b) < p['width'] / 2 + .3 for a, b in zip(p['pts'], p['pts'][1:])): bad.append(f"npc {n['role']} stands in {p['name']}")
    # coverage in every 45-degree sector around the action centre: at least 4 dressing items, so no camera direction faces bare ground
    cx, cy = 6, 10; sectors = [0] * 8
    for it in d:
        a = math.degrees(math.atan2(it['y'] - cy, it['x'] - cx)) % 360; sectors[int(a // 45)] += 1
    for i, n in enumerate(sectors):
        if n < 4: bad.append(f'sector {i * 45}-{i * 45 + 45} deg has only {n} items: camera looking that way sees empty space')
    if 'clusters' in lo:
        L2 = Layout(lo['name'], 0, lo['bounds']); L2.dressing, L2.npcs = lo['dressing'], lo['npcs']
        for c in lo['clusters']:
            n = len(L2.members(c))
            if not c.get('beat'): bad.append(f"cluster {c['name']} has no story beat")
            if not (3 <= n <= 16): bad.append(f"cluster {c['name']} has {n} items (want 3-16: enough to sell the beat, not clutter)")
    return bad
