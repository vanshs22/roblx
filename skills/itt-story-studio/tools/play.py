"""The performance: story acts -> one continuous scene (who is where, doing what, holding what, feeling what, and when).
direct.py feeds it beats; attention.py films it. All times are seconds from the start of the scene.   selftest: python3 play.py"""
import json, math, pathlib, re
LIB = pathlib.Path(__file__).resolve().parent.parent / 'library'
PROPS = json.load(open(LIB / 'props.json'))
prop_facts = lambda thing: {**PROPS['_default'], **PROPS.get(thing, {})}

FACE = {'happy': 'happy', 'joy': 'laugh', 'fear': 'scared', 'terror': 'terrified', 'anger': 'angry', 'annoyed': 'annoyed', 'sad': 'sad', 'cry': 'crying', 'surprise': 'surprised', 'shock': 'shock',
        'proud': 'smug', 'confused': 'thinking', 'brave': 'determined', 'calm': 'smile', 'cold': 'stern', 'worried': 'worried', 'mock': 'mock', 'suspicion': 'stern', 'excited': 'happy',
        'disappointed': 'sad', 'confident': 'determined', 'embarrassed': 'worried'}
STRONG = {'terror', 'shock', 'cry', 'joy', 'anger', 'fear', 'surprise'}
# what a body does when a feeling lands and the story gives it nothing else to do
SHOWS = {'happy': 'nod', 'joy': 'fist_pump', 'fear': 'recoil', 'terror': 'recoil', 'anger': 'fist_pump', 'shock': 'recoil', 'surprise': 'recoil', 'confused': 'shrug', 'mock': 'laugh', 'annoyed': 'shake_head',
         'worried': 'shift', 'suspicion': 'think', 'excited': 'clap', 'disappointed': 'shake_head', 'embarrassed': 'facepalm', 'confident': 'hands_on_hips', 'proud': 'hands_on_hips', 'cry': 'weep'}
# verb: (seconds it takes, second at which its effect lands)
TIMES = {'give': (1.85, 0.8), 'throw': (1.15, 0.46), 'drop': (0.8, 0.16), 'pick_up': (1.45, 0.55), 'put_down': (1.35, 0.55), 'punch': (0.85, 0.36), 'kick': (0.95, 0.4), 'push': (1.0, 0.42), 'block': (1.1, 0.25), 'dodge': (1.0, 0.3),
         'hit': (0.95, 0.05), 'fall': (1.7, 0.52), 'fall_front': (1.7, 0.5), 'get_up': (1.5, 0.9), 'jump': (1.2, 0.35), 'recoil': (1.0, 0.2), 'turn': (0.5, 0.25), 'look': (0.6, 0.2), 'point': (1.6, 0.35), 'wave': (1.5, 0.4), 'nod': (0.8, 0.2),
         'shake_head': (0.9, 0.2), 'shrug': (1.1, 0.3), 'think': (1.8, 0.4), 'facepalm': (1.4, 0.4), 'clap': (1.5, 0.3), 'beg': (1.6, 0.4), 'fist_pump': (1.0, 0.3), 'bow': (1.4, 0.4), 'hold_up': (1.8, 0.4), 'shift': (1.6, 0.5), 'shout': (1.3, 0.2), 'laugh': (1.8, 0.3), 'double_take': (1.5, 0.66)}
STAY = {'crouch', 'cower', 'kneel', 'sit', 'cheer', 'dance', 'guard', 'arms_crossed', 'hands_on_hips', 'weep', 'sleep', 'lie_down'}   # they last until the next act
ALIAS = {'duck': 'crouch', 'take_hit': 'hit', 'trip': 'fall', 'grab': 'pick_up', 'sit_down': 'sit', 'cry': 'weep', 'celebrate': 'cheer', 'stop': 'stand'}
GAP = {'give': 1.23, 'punch': 1.3, 'kick': 1.35, 'push': 1.05}   # how far apart two people of normal size stand for it
AWAY = {'left': (-2.4, 0), 'right': (2.4, 0), 'back': (0, -3), 'front': (0, 1.6), 'away_left': (-6, 1.2), 'away_right': (6, 1.2)}
SPEED = {'walk': 1.35, 'run': 3.7, 'sprint': 5.2, 'sneak': 0.8}
SLOTS = [(-0.75, 1.0), (0.75, 1.0), (0.0, -0.6), (-2.1, -0.4), (2.1, -0.4), (-1.4, -1.6), (1.4, -1.6)]
BIG = {'walk', 'run', 'sprint', 'sneak', 'give', 'throw', 'drop', 'pick_up', 'put_down', 'punch', 'kick', 'push', 'block', 'dodge', 'hit', 'fall', 'fall_front', 'get_up', 'jump', 'dance', 'crouch', 'shove', 'equip', 'unequip'}   # the whole body tells it
r2 = lambda x: round(float(x), 3)
bearing = lambda a, b: math.degrees(math.atan2(b[0] - a[0], b[1] - a[1]))   # 0 looks into the lens, 90 to screen right
gap_of = lambda a, b: math.hypot(b[0] - a[0], b[1] - a[1])
swing = lambda a, b: abs((b - a + 180) % 360 - 180)



def beside(p, q):
    """Which way from q somebody coming from p ends up: side by side for the lens, so nobody shows a back."""
    far = gap_of(p, q); u = ((p[0] - q[0]) / far, (p[1] - q[1]) / far) if far > 0.05 else (-1, 0)
    return (math.copysign(0.985, u[0] or -1), math.copysign(0.17, u[1])) if abs(u[1]) > 0.25 else u


class Actor:
    def __init__(self, name, at, facing, scale):
        self.name, self.at, self.facing, self.scale = name, tuple(at), facing, scale
        self.start_at, self.start_facing, self.bends = self.at, facing, {}
        self.moves, self.faces, self.free, self.feel, self.path, self.turns, self.busy = [{'at': 0, 'move': 'stand'}], [], 0.0, None, [(0.0, 0.0, self.at)], [(0.0, facing)], []
        self.down = False

    def put(self, t, move, **more):
        self.moves.append({'at': r2(max(t, 0.02)), 'move': move, **{k: v for k, v in more.items() if v is not None}})

    def where(self, t):
        at = self.path[0][2]
        for i, (t0, t1, to) in enumerate(self.path):
            if t >= t1: at = to
            elif t > t0:
                k = (t - t0) / (t1 - t0); dx, dz = to[0] - at[0], to[1] - at[1]; b = self.bends.get(i, 0) * math.sin(math.pi * k) ** 2 / (math.hypot(dx, dz) or 1)
                return (at[0] + dx * k - dz * b, at[1] + dz * k + dx * b)
        return at

    def turned(self, t):
        return [f for s, f in self.turns if s <= t + 0.2][-1]


class Play:
    """One unbroken stretch of story in one place."""
    def __init__(self, props, scales, carried=None):
        self.props, self.scales = props, scales   # name -> {'thing', 'scale'...}, name -> height factor
        self.actors, self.holder, self.lying, self.start_holder, self.start_lying = {}, {}, {}, {}, {}
        self.acts, self.events, self.speech, self.changes = [], [], [], []
        self.furniture = []   # [x, z, half width, height] of what stands in this place
        self.room = False   # indoors there are walls
        self.memory = {} if carried is None else carried; self.worn = self.memory.setdefault('worn', {}); self.start_worn = {}

    # ---- people and things
    def enter(self, name, at, facing=0):
        if name not in self.actors: self.actors[name] = Actor(name, at, facing, self.scales.get(name, 1))
        return self.actors[name]

    def own(self, prop, who=None, at=None):
        if prop in self.start_holder or prop in self.start_lying: raise ValueError(f'"{prop}" is already in this scene')
        if who:
            big = lambda p: self.carry_of(p) != 'hand'
            for p in [p for p, w in self.start_holder.items() if w == who and p not in self.worn]:   # two arms: the older big thing was put away between the scenes
                if big(p) and big(prop) and self.holder.get(p) == who: self.start_holder.pop(p); self.holder.pop(p)
            self.holder[prop] = self.start_holder[prop] = who
            if prop in self.worn: self.start_worn[prop] = self.worn[prop]
        else: self.lying[prop] = self.start_lying[prop] = tuple(at)

    def held_by(self, who): return sorted([p for p, w in self.holder.items() if w == who], key=lambda p: p in self.worn)   # what is in the hands first
    def spot_of(self, name): return self.actors[name].at if name in self.actors else self.lying.get(name) or self.actors[self.holder[name]].at
    def note(self, t, what): self.events.append({'at': r2(max(t, 0)), 'what': what})

    # ---- moving about
    def carry_of(self, p): return self.props[p].get('carry', prop_facts(self.props[p]['thing'])['carry'])

    def room_for(self, a, to, t, but=()):
        """A place to stop where no arm goes through anybody: 1.5 m from everybody else."""
        for _ in range(3):
            for o in self.actors.values():
                if o is a or o.name in but: continue
                r = o.where(max(t, o.path[-1][1])); far = gap_of(r, to); need = 1.5 * max(0.85, (a.scale + o.scale) / 2)
                if far < need: k = need / max(far, 0.05); to = (r[0] + (to[0] - r[0]) * k, r[1] + (to[1] - r[1]) * k) if far > 0.05 else (r[0] + math.copysign(need, a.at[0] - r[0]), r[1])
        return to

    def go(self, a, t, to, how='walk', note=None, meets=()):
        to = self.room_for(a, to, t, meets)
        far = gap_of(a.at, to)
        if far < 0.12: return t
        if how == 'walk' and (far < 0.45 or far < 0.75 and swing(a.facing, bearing(a.at, to)) > 50):   # a step to make room is a side step: nobody turns their back for it
            end = t + 0.45 + 0.5 * far; a.put(t, 'back_off', to=[r2(to[0]), r2(to[1])], facing=r2(a.facing), **{'for': r2(end - t)}); a.path.append((t, end, tuple(to))); a.at = tuple(to); a.busy.append((t, end)); return end + 0.08
        if swing(a.facing, bearing(a.at, to)) > 30: t = self.face(a, t, bearing(a.at, to)) + 0.06   # turn first, then set off
        bend = None   # nobody walks through anybody
        for o in self.actors.values():
            if o is a: continue
            p, q, r = a.at, to, o.where(t); u = ((r[0] - p[0]) * (q[0] - p[0]) + (r[1] - p[1]) * (q[1] - p[1])) / far ** 2; side = ((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) / far   # + = right of the way, seen from above
            if 0.15 < u < 0.85 and abs(side) < 1.55 and gap_of(r, q) > 0.7: bend = r2((-1 if side >= 0 else 1) * (1.85 - abs(side)) / max(0.35, math.sin(math.pi * u) ** 2))
        pace = min(SPEED[how] * (0.4 + 0.6 * min(1, a.scale)), max(0.5, far / (0.95 if how in ('run', 'sprint') else 0.55))); a.put(t, 'run' if how == 'sprint' else 'walk' if how == 'sneak' else how, to=[r2(to[0]), r2(to[1])], speed=r2(pace), bend=bend)   # one small step is not a march
        a.facing = bearing(a.at, to); a.turns.append((t, a.facing)); end = t + far / pace
        a.bends[len(a.path)] = bend or 0; a.path.append((t, end, tuple(to))); a.at = tuple(to); a.busy.append((t, end))
        if note: self.acts.append({'who': a.name, 'verb': how, 'on': note, 'thing': None, 'from': r2(t), 'cue': r2(end), 'to': r2(end), 'why': 'to get there'})
        return end + 0.12

    def face(self, a, t, facing):
        if swing(a.facing, facing) < 12: return t
        long = 0.35 + swing(a.facing, facing) / 300   # half a turn takes steps, and steps take time
        a.put(t, 'turn', facing=r2(facing), **{'for': r2(long)}); a.facing = facing; a.turns.append((t, facing)); return t + long

    def free_side(self, a, b, u, gap):
        """Somebody else already stands there: take the other side, and if that is full too, stay further out."""
        full = lambda u: any(gap_of((b.at[0] + u[0] * gap, b.at[1] + u[1] * gap), o.at) < 1.1 for o in self.actors.values() if o not in (a, b))
        return next((w for w in (u, (-u[0], u[1])) if not full(w)), u)

    def close_in(self, a, b, t, gap, how='walk', level=False, most=64):
        """Both must be in reach before hands meet: a walks up to b, on the side a is already on."""
        begun = t; gap *= (a.scale + b.scale) / 2 + 0.35 * abs(a.scale - b.scale); far = gap_of(a.at, b.at)
        if level and b.at[1] < a.at[1] - 0.6 and not b.down and b.moves[-1]['move'] not in ('sit', 'kneel'):   # to go to somebody deep in the picture shows a back: they come forward and meet
            k = max(b.free, t - 0.4); x = b.at[0] if gap - 0.2 < abs(b.at[0] - a.at[0]) < gap + 0.5 else a.at[0] + math.copysign(gap, b.at[0] - a.at[0])
            to = next((p for p in ((x, b.at[1] + (a.at[1] - b.at[1]) * q) for q in (1, 0.75, 0.5, 0.25)) if all(gap_of(p, o.at) > 1.2 for o in self.actors.values() if o not in (a, b))), b.at); b.free = self.go(b, k, to, 'walk', a.name, (a.name,)); far = gap_of(a.at, b.at); t = max(t, b.free - 0.5)
        if far > gap + 0.1 or far < gap - 0.2 or abs(a.at[1] - b.at[1]) > (0.1 if level else 0.35) * far:   # also when one stands behind the other: hands do not meet through a back
            u = (math.copysign(1, a.at[0] - b.at[0]), 0) if level else beside(a.at, b.at)   # a gift goes straight across, or it passes over a shoulder
            u = self.free_side(a, b, u, gap); t = self.go(a, t, (b.at[0] + u[0] * gap, b.at[1] + u[1] * gap), how, b.name, (b.name,))
        out = lambda x, y: max(-most, min(most, bearing(x.at, y.at)))   # and both a little open towards it
        return max(self.face(a, t, out(a, b)), self.face(b, max(min(begun, t - 0.3), b.free, 0.05), out(b, a)))

    # ---- one act; returns (seconds at which its effect lands, end)
    def act(self, who, verb, args, t, why=''):
        a = self.actors[who]; verb = ALIAS.get(verb, verb); arg = args[0] if args else None; other = self.actors.get(arg)
        t = max(t, a.free)
        if a.down and verb not in ('get_up', 'look', 'nod', 'shake_head'): t = self.act(who, 'get_up', [], t)[1]
        start, target, thing = t, arg if other or arg in self.props else None, None
        if verb in SPEED or verb in ('pick_up', 'hold_up') and not a.down:
            a.put(t, 'look'); a.moves[-1]['target'] = other.name if other and verb in SPEED else 'camera' if verb == 'hold_up' else None   # a head does not stay on whom it looked at before
        if verb in SPEED:
            if arg == 'in': raise ValueError('"walk in" is how somebody enters: only as their first act of a scene')
            if self.room and str(arg).startswith('away'): to = min(((a.at[0] + side * math.copysign(3.4, AWAY[arg][0]), a.at[1] + dz) for side in (1, -1) for dz in (0.9, 0.2, 1.8)), key=lambda q: sum(any(gap_of((a.at[0] + (q[0] - a.at[0]) * k / 10, a.at[1] + (q[1] - a.at[1]) * k / 10), f) < f[2] + 0.4 for f in self.furniture) for k in range(1, 8)))   # not through the desks, out by the side they came in: not into the back wall, not into the lens
            elif arg in AWAY: to = (AWAY[arg][0], a.at[1] + AWAY[arg][1]) if AWAY[arg][0] else (a.at[0], a.at[1] + AWAY[arg][1])
            elif other: u = self.free_side(a, other, beside(a.at, other.at), 1.5); to = (other.at[0] + u[0] * 1.5, other.at[1] + u[1] * 1.5)
            elif arg in self.props: s = self.spot_of(arg); far = max(gap_of(a.at, s), 0.01); to = tuple(s[i] + (a.at[i] - s[i]) / far * 0.9 for i in (0, 1))
            elif arg and re.match(r'^-?[\d.]+,-?[\d.]+$', arg): to = tuple(map(float, arg.split(',')))
            else: raise ValueError(f'{who} {verb}: say where to')
            near = other and verb == 'walk' and gap_of(a.at, other.at) < 1.8   # who already stands beside somebody turns to them, and does not walk round them
            cue = t if near else self.go(a, t, to, verb); end = self.face(a, cue, max(-64, min(64, bearing(a.at, other.at)))) if other else cue
        elif verb == 'give':
            thing = next((x for x in args if x in self.props), None) or next(iter(self.held_by(who)), None); other = next((self.actors[x] for x in args if x in self.actors), None)
            if not thing or not other: raise ValueError(f'{who} give: needs somebody to give to, and something in hand')
            held = next(m for m in reversed(other.moves) if m['move'] in STAY or m['move'] in ('stand', 'walk', 'run', 'get_up'))
            if held['move'] in STAY and held['move'] not in ('sit', 'kneel'): k = max(held['at'] + 0.5, t - 0.2, other.free - 0.6); other.put(k, 'stand'); other.free = max(other.free, k + 0.5)   # nobody takes a thing with the hands over the head
            for x in (a, other): x.put(max(t, 0.02), 'look'); x.moves[-1]['target'] = None   # they look at the thing between them: turned heads would show two profiles
            t = max(self.close_in(a, other, t, GAP['give'], level=True, most=73), other.free); t += 0.12; start = t
            a.put(t, 'hand_over', thing=thing, who=other.name)
            cue, end = t + 0.8, t + 1.7; self.holder[thing] = other.name; other.free = end; other.busy.append((t, end)); target = other.name
            u = [(a.at[i] - other.at[i]) / max(gap_of(a.at, other.at), 0.01) for i in (0, 1)]; back = (a.at[0] + u[0] * 0.5, a.at[1] + u[1] * 0.5)   # then make room: nobody stays nose to nose
            a.put(end - 0.05, 'back_off', to=[r2(v) for v in back], facing=r2(a.facing)); a.path.append((end - 0.05, end + 0.5, back)); a.at = back; end += 0.6
            self.note(cue, f'{other.name} has the {thing}')
        elif verb == 'throw':
            thing = next((x for x in args if x in self.props), None) or next(iter(self.held_by(who)), None)
            if not thing: raise ValueError(f'{who} throw: nothing in hand')
            other = next((self.actors[x] for x in args if x in self.actors), None); aim = next((AWAY[x] for x in args if x in AWAY), None)
            to = other.at if other else (aim[0] or a.at[0], a.at[1] + aim[1]) if aim else (2.4 if a.at[0] < 0 else -2.4, a.at[1] + 0.9)
            t = self.face(a, t, bearing(a.at, to)); far = gap_of(a.at, to); fly = r2(0.35 + 0.13 * far)
            if other: t = max(self.face(other, max(t - 0.1, other.free, 0.05), bearing(other.at, a.at)) - 0.3, t)
            start = t; a.put(t, 'throw', thing=thing, flight=fly, **({'who': other.name} if other else {'to': [r2(to[0]), r2(to[1])]}))
            cue, end = t + 0.46 + fly, t + 1.15; self.holder.pop(thing)
            if other: self.holder[thing] = other.name; other.free = cue + 0.5; other.busy.append((t + 0.3, cue + 0.5)); target = other.name
            else: self.lying[thing] = to
            self.note(cue, f'{other.name} catches the {thing}' if other else f'the {thing} lands')
        elif verb == 'drop':
            thing = arg if arg in self.props else self.held_by(who)[0]; rad = math.radians(a.facing); to = (a.at[0] + 0.55 * math.sin(rad), a.at[1] + 0.55 * math.cos(rad))
            a.put(t, 'drop', thing=thing, to=[r2(to[0]), r2(to[1])]); self.holder.pop(thing); self.lying[thing] = to; cue, end = t + 0.6, t + 0.8; self.note(cue, f'the {thing} hits the ground')
        elif verb == 'pick_up':
            thing = arg if arg in self.lying else next(iter(self.lying), None)
            if not thing: raise ValueError(f'{who} pick_up: nothing is lying about')
            s = self.lying[thing]; stand = prop_facts(self.props[thing]['thing'])['deep'] * self.props[thing].get('scale', 1) + 0.36 * a.scale; far = max(gap_of(a.at, s), 0.01)
            way = math.radians(max(-55, min(55, bearing(a.at, s) if far > 0.2 else a.facing)))   # stoop towards the lens, never away from it
            t = self.go(a, t, (s[0] - math.sin(way) * stand, s[1] - math.cos(way) * stand), 'walk', thing); t = self.face(a, t, bearing(a.at, s))
            start = t; a.put(t, 'pick_up', thing=thing); self.lying.pop(thing); self.holder[thing] = who; cue, end = t + 0.55, t + 1.45; self.note(cue, f'{who} has the {thing}'); target = thing
        elif verb in ('equip', 'unequip'):   # onto the back or the belt, and off again; it stays theirs
            thing = arg if arg in self.props else self.held_by(who)[0]
            if self.holder.get(thing) != who: raise ValueError(f'{who} {verb}: {thing} is not in hand')
            slot = next((x for x in args if x in ('back', 'waist')), 'back'); a.put(t, verb, thing=thing, **({'on': slot} if verb == 'equip' else {})); cue, end = t + 0.6, t + 1.05; target = thing
            if verb == 'equip': self.worn[thing] = slot
            else: self.worn.pop(thing, None)
            self.note(cue, f'{who} wears the {thing}' if verb == 'equip' else f'{who} has the {thing} in hand')
        elif verb == 'put_down':
            thing = arg if arg in self.props else self.held_by(who)[0]; rad = math.radians(a.facing); stand = prop_facts(self.props[thing]['thing'])['deep'] * self.props[thing].get('scale', 1) + 0.36 * a.scale
            to = (a.at[0] + stand * math.sin(rad), a.at[1] + stand * math.cos(rad)); a.put(t, 'put_down', thing=thing, to=[r2(to[0]), r2(to[1])])
            self.holder.pop(thing); self.lying[thing] = to; cue, end = t + 0.55, t + 1.35; self.note(cue, f'the {thing} is down'); target = thing
        elif verb in ('punch', 'kick', 'push'):
            if not other: raise ValueError(f'{who} {verb}: whom?')
            t = self.close_in(a, other, t, GAP[verb], most=86); start = t; a.put(t, verb, target=other.name); cue, end = t + TIMES[verb][1], t + TIMES[verb][0]; self.note(cue, f'{who} {verb}es {other.name}'.replace('pushes', 'pushes').replace('kickes', 'kicks'))
        elif verb in ('fall', 'fall_front'):
            a.put(t, verb); a.down = True; cue, end = t + 0.52, t + 1.7; self.note(cue, f'{who} falls')
        elif verb == 'get_up': a.put(t, 'get_up'); a.down = False; cue, end = t + 0.9, t + 1.5; self.note(cue, f'{who} gets up')
        elif verb in ('look', 'point'):
            far = AWAY.get(arg); aim = arg if target else [far[0], 1.3, r2(a.at[1] + far[1])] if far else 'camera'
            if far or target:
                s = far and (far[0], a.at[1] + far[1]) or self.spot_of(arg); b = bearing(a.at, s)
                if swing(a.facing, b) > 70: self.face(a, t, b * 0.7 if abs(b) < 120 else b)   # turn the body when the neck cannot
            a.put(t + 0.05, verb, target=aim); cue, end = t + TIMES[verb][1], t + TIMES[verb][0]
        elif verb == 'turn': end = self.face(a, t, bearing(a.at, self.spot_of(arg)) if target else {'left': -70, 'right': 70, 'front': 0, 'back': 180}[arg or 'front']); cue = t + 0.2
        elif verb in STAY or verb == 'stand':
            if verb in ('cheer', 'dance'): t = self.face(a, t, a.facing * 0.3)   # joy is played to the audience
            a.put(t, verb); cue, end = t + 0.3, t + (1.4 if verb in STAY else 0.5)
        elif verb in TIMES: a.put(t, verb); cue, end = t + TIMES[verb][1], t + TIMES[verb][0]
        else: raise ValueError(f'{who} {verb}: no such act. Acts: {", ".join(sorted(['equip', 'unequip', *TIMES, *STAY, *SPEED, *ALIAS]))}')
        a.free = max(a.free, end); a.busy.append((start, end))
        self.acts.append({'who': who, 'verb': verb, 'on': target, 'thing': thing, 'from': r2(start), 'cue': r2(cue), 'to': r2(end), 'why': why, 'exit': str(arg).startswith('away')}); return cue, end

    def together(self, orders, t, why=''):
        """{who: ["verb arg", ...]} side by side. Whoever is struck, pushed or handed something waits for it to land."""
        end, waits = t, {}
        for who in sorted(orders, key=lambda w: any(o.split()[0] in ('block', 'dodge', 'duck', 'crouch', 'hit', 'fall') for o in orders[w])):
            k = max(t, waits.get(who, 0))
            for order in orders[who]:
                verb, *args = order.split(); verb = ALIAS.get(verb, verb); early = 0.22 if verb in ('block', 'dodge', 'crouch') and who in waits else 0
                cue, k = self.act(who, verb, args, k - early, why); end = max(end, k); other = next((x for x in args if x in self.actors), None)
                if other and verb in ('punch', 'kick', 'push', 'give', 'throw'): waits[other] = cue + 0.04; self.answer(verb, other, orders.get(other, []), cue)
        return end

    def one_by_one(self, orders, t, why=''):
        """["mia give king", "& guard laugh", ...]: each starts when the one before has landed; & = at the same moment."""
        cue, begun, end = t, t, t
        for i, order in enumerate(orders):
            same = order.startswith('&'); who, verb, *args = order.lstrip('& ').split(); verb = ALIAS.get(verb, verb)
            begun = begun if same else cue
            c, e = self.act(who, verb, args, begun, why); end = max(end, e); cue = max(cue, c) if same else c
            if verb not in ('punch', 'kick', 'push', 'throw') and not same: cue = max(cue, e - 0.35)   # let it finish, but do not wait for the arms to settle
            other = next((x for x in args if x in self.actors), None)
            if other and verb in ('punch', 'kick', 'push'): self.answer(verb, other, [o.lstrip('& ').split(' ', 1)[1] for o in orders[i + 1:i + 2] if o.lstrip('& ').split()[0] == other], c)
        return end

    def answer(self, verb, other, orders, cue):
        """A blow that nobody blocks moves the one it lands on."""
        if verb in ('punch', 'kick', 'push') and not any(ALIAS.get(o.split()[0], o.split()[0]) in ('block', 'dodge', 'crouch', 'fall', 'fall_front', 'hit') for o in orders[:1]):
            b = self.actors[other]; b.free = min(b.free, cue); self.act(other, 'hit', [], cue + 0.02)

    # ---- speech and feeling
    to_lens = False   # the last picture: they speak to each other, but it is made for us
    def say(self, who, t, seconds, text, to=None):
        self.speech.append({'who': who, 'from': r2(t), 'to': r2(t + seconds), 'text': text, 'on': to})
        a = self.actors.get(who)
        if not a: return
        a.faces.append([r2(t), 'talk', r2(seconds)])
        b = self.actors.get(to)
        if b and gap_of(a.at, b.at) > 0.1:   # talk to somebody, but keep the face where the lens can read it
            for x, y in ((a, b), (b, a)):
                if x.free <= t + 0.05 and not x.down: self.face(x, max(x.free, t - 0.35, 0.05), max(-62, min(62, bearing(x.at, y.at) * (0.3 if self.to_lens else 0.62)))); x.put(max(t - 0.1, x.free), 'look', target='camera' if self.to_lens else y.name)
        elif not b and abs(a.facing) > 40 and a.free <= t + 0.05 and not a.down: self.face(a, max(a.free, t - 0.3, 0.05), math.copysign(26, a.facing))
        k = t
        while k < t + seconds - 0.4 and not a.down:   # hands move with the words whenever they are free
            nxt = min([s for s, e in a.busy if s > k] + [t + seconds]); inside = [e for s, e in a.busy if s <= k < e]
            if inside: k = max(inside); continue
            if nxt - k > 0.5: a.put(k, 'talk', **{'for': r2(nxt - k)})
            k = nxt + 0.01

    def feel(self, who, feeling, t, because):
        a = self.actors[who]
        if a.feel == feeling: return False
        if FACE[feeling] != FACE.get(a.feel): a.faces.append([0 if a.feel is None else r2(t), FACE[feeling]])
        if a.feel is not None: self.note(t, because); self.changes.append({'who': who, 'at': r2(t), 'from': a.feel, 'feel': feeling, 'because': because})
        a.feel = feeling; return True

    def show(self, who, t):
        """Let the body answer a feeling when nothing else is asked of it."""
        a = self.actors[who]; move = SHOWS.get(a.feel)
        if move and a.free <= t + 0.3 and not a.down and not (self.held_by(who) and move in ('clap', 'fist_pump', 'hands_on_hips', 'weep', 'facepalm', 'think', 'shrug')): self.act(who, move, [], t)

    # ---- the scene file
    def scene(self, place, time, builds=(), effects=()):
        figs = []
        for a in self.actors.values():
            a.faces.sort(key=lambda f: (f[0], f[1] == 'talk'))
            if not a.faces or a.faces[0][1] == 'talk' or a.faces[0][0] > 0: a.faces.insert(0, [0, 'smile'])
            figs.append({'who': a.name, 'at': [r2(v) for v in a.start_at], 'facing': r2(a.start_facing), 'moves': sorted(a.moves, key=lambda m: m['at']), 'faces': a.faces})
        things = []
        for p, spec in self.props.items():
            if p not in self.start_holder and p not in self.start_lying: continue
            facts = prop_facts(spec['thing']); where = {'held_by': self.start_holder[p]} if p in self.start_holder else {'at': [r2(v) for v in self.start_lying[p]]}
            things.append({'thing': spec['thing'], 'name': p, **where, 'weight': spec.get('weight', facts['weight']), 'carry': spec.get('carry', facts['carry']), **{k: spec[k] for k in ('scale', 'colour', 'trim', 'text', 'size') if k in spec}})
            if p in self.start_worn: things[-1]['worn'] = self.start_worn[p]
        ropes = [{'name': f'{p}_rope', 'from': w, 'to': p, 'slack': 0.02} for p, w in self.start_holder.items() if self.carry_of(p) == 'drag']
        out = {'place': place, 'time': time, 'figures': figs, 'things': things, 'ropes': ropes, 'builds': list(builds), 'effects': list(effects), 'events': sorted(self.events, key=lambda e: e['at'])}
        return {k: v for k, v in out.items() if v}

    def state(self, t):
        """What must still be true after a cut."""
        def owner(p):
            o = self.start_holder.get(p)
            for a in self.acts:
                if a['thing'] == p and a['cue'] <= t: o = a['on'] if a['verb'] in ('give', 'throw') else a['who'] if a['verb'] in ('pick_up', 'equip', 'unequip') else None
            return o
        return {'people': {a.name: {'at': [r2(v) for v in a.where(t)], 'facing': r2(a.turned(t)), 'face': [f[1] for f in a.faces if f[1] != 'talk' and f[0] <= t + 0.01][-1:]} for a in self.actors.values()},
                'props': {p: owner(p) or 'on the ground' for p in [*self.start_holder, *self.start_lying]}}


if __name__ == '__main__':
    p = Play({'cup': {'thing': 'trophy'}}, {'a': 1, 'b': 1.1}); p.enter('a', (-2, 1), 28); p.enter('b', (2, 1), -28); p.own('cup', 'a')
    p.feel('a', 'happy', 0, 'start'); p.feel('b', 'cold', 0, 'start'); end = p.one_by_one(['a give b', 'b throw left', 'a punch b', 'b fall'], 0.3)
    assert p.holder == {} and p.lying and gap_of(p.actors['a'].at, p.actors['b'].at) < 1.5, (p.holder, p.lying)
    give = next(x for x in p.acts if x['verb'] == 'give'); assert p.state(give['cue'] - 0.1)['props']['cup'] == 'a' and p.state(give['cue'] + 0.1)['props']['cup'] == 'b'
    assert next(x for x in p.acts if x['verb'] == 'fall')['from'] >= next(x for x in p.acts if x['verb'] == 'punch')['cue'] - 1e-6
    assert p.feel('b', 'cold', 3, 'x') is False and p.feel('b', 'shock', 3, 'hit') and p.changes[0]['because'] == 'hit'
    o = Play({}, {'a': 1}); o.room = True; o.furniture = [[2, 1, 0.5, 1], [2, 0, 0.5, 1], [2, 2, 0.5, 1]]; o.enter('a', (0, 0.5), 0); o.act('a', 'run', ['away_right'], 0); assert o.actors['a'].at[0] < 0, 'ran through a desk'
    r = Play({}, {'a': 1, 'b': 1, 'c': 1}); r.enter('a', (3, 1), 0); r.enter('b', (0, 1), 0); r.enter('c', (1.1, 1), 0); r.act('a', 'walk', ['b'], 0); assert gap_of(r.actors['a'].at, r.actors['c'].at) > 0.75, 'two bodies in one place'
    q = Play({'pack': {'thing': 'backpack'}, 'box': {'thing': 'box'}}, {'a': 1}); q.enter('a', (0, 1), 0); q.own('pack', 'a'); q.act('a', 'equip', ['pack', 'back'], 0.2); assert q.state(2)['props']['pack'] == 'a'
    n = Play(q.props, q.scales, q.memory); n.enter('a', (0, 1), 0); n.own('pack', 'a'); n.own('box', 'a'); assert n.held_by('a') == ['box', 'pack'] and n.scene('x', 'noon')['things'][0]['worn'] == 'back'
    assert all(m['at'] >= 0 for f in p.scene('x', 'noon')['figures'] for m in f['moves']); print('selftest ok')
