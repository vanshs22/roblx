"""The director: at every moment, what must the viewer see, and from where?   selftest: python3 attention.py
Reads what happens in a Play (acts, speech, changes of feeling) and returns shots. No fixed order: a picture changes only because attention moves."""
import json, math, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from play import BIG, SPEED, STAY, STRONG, bearing, gap_of, r2
G = {k: v for k, v in json.load(open(pathlib.Path(__file__).resolve().parent.parent / 'library/grammar.json')).items() if k[0] != '_'}
SIZE = ['face', 'chest_up', 'waist_up', 'knees_up', 'whole_body', 'wide', 'far']
SHORTEST, LONGEST = 1.2, 3.2; APART = 42   # degrees between the line of two people and the line of sight
clamp = lambda v, a, b: max(a, min(b, v))


def moments(play, beat, t0, t1):
    """Everything in this beat that asks for the viewer's eye: (when, whom, why, how badly)."""
    on, out = beat['on'], []
    def ask(t, who, kind, rank, why, **more): out.append({'t': max(t0, t), 'who': who, 'kind': kind, 'rank': rank, 'why': why, 'until': t1, 'beat': beat['n'], **more})
    acts = [a for a in play.acts if t0 - 0.01 <= a['from'] < t1 and a.get('beat', beat['n']) == beat['n']]
    for a in acts:
        partner = a['on'] if a['on'] in play.actors else None
        if a['verb'] in ('run', 'sprint') and not partner: partner = min((w for w in beat['who'] if w != a['who'] and w in play.actors and gap_of(play.actors[w].where(a['from']), play.actors[a['who']].where(a['from'])) < 2.4), key=lambda w: gap_of(play.actors[w].where(a['from']), play.actors[a['who']].where(a['from'])), default=None)   # running past or away from somebody: both belong in the picture
        if a['verb'] in BIG and a['verb'] not in ('hit', 'block', 'dodge'): ask(a['from'] - 0.12, a['who'], 'action', 3 if a['verb'] == 'walk' and not a.get('exit') and 'in' != a['on'] else 5, f"{a['who']} {a['verb'].replace('_', ' ')}s", act=a, partner=partner, until=a['to'])
        elif a['verb'] == 'point' and a['on']: ask(a['from'] - 0.05, a['who'], 'point', 3, f"{a['who']} points", act=a, partner=partner, until=a['to'])
        if a['verb'] in ('give', 'pick_up') and a['thing'] and beat.get('insert') and a['verb'] == 'give': ask(a['cue'] + 0.5, a['thing'], 'insert', 3, f"the {a['thing']} is what this is about"); play.memory.setdefault('inserted', set()).add(a['thing'])
        if a['verb'] in ('give', 'throw', 'punch', 'push', 'kick') and partner: ask(a['cue'] + (0.9 if a['verb'] == 'give' else 0.55), partner, 'react', 3, f"how {partner} takes it", partner=a['who'])
    talk = [s for s in play.speech if t0 - 0.01 <= s['from'] < t1]
    for i, s in enumerate(talk):
        who = s['who'] if s['who'] in play.actors else None
        if who and not (i and talk[i - 1]['who'] == who): ask(s['from'] - 0.14, who, 'talk', 4, f'{who} speaks', hold=s['from'] + max(SHORTEST, 0.6 * (s['to'] - s['from'])), partner=s['on'] if s['on'] in play.actors else None, turn=i)
        long = s['to'] - s['from']; ear = s['on'] if s['on'] in play.actors else None
        if who and ear and ear in beat['who'] and long > 1.9: ask(s['from'] + long * 0.6, ear, 'react', 2, f'{ear} hears it', partner=who)
    for c in play.changes:
        heard = next((s for s in talk if str(c['because']).startswith('hears') and s['who'] != c['who'] and s['from'] - 0.2 <= c['at'] <= s['to']), None)   # first who says it, then what it does to the other
        if t0 - 0.01 <= c['at'] < t1: ask(max(c['at'] - 0.15, heard['from'] + max(SHORTEST + 0.05, 0.6 * (heard['to'] - heard['from']))) if heard else c['at'] - 0.15, c['who'], 'react', 4 if c['feel'] in STRONG else 3, f"{c['who']} turns {c['feel']}: {c['because']}", strong=c['feel'] in STRONG)
    style = beat.get('shot'); part, used = beat.get('part'), play.memory.setdefault('once', set())
    if not style:   # shots a director reaches for when the story calls: craft.json
        peak = next((m for m in out if part == 'climax' and m['kind'] == 'react' and m.get('strong')), None); leaves = next((m for m in out if part in ('turn', 'climax', 'payoff') and m['kind'] == 'action' and m['act']['verb'] == 'walk' and m['act'].get('exit')), None)
        down = next((m for m in out if m['kind'] == 'react' and len(beat['who']) == 1 and m['who'] == on and any(c['feel'] in ('sad', 'disappointed', 'cry') and t0 - 0.01 <= c['at'] < t1 for c in play.changes if c['who'] == on)), None)
        for m, how in ((peak, 'choker'), (leaves, 'away'), (down, 'high')):
            if m and how not in used: m.update(style=how, strong=False); used.add(how); break
    if out and min(m['t'] for m in out) < t0 + 0.6: min(out, key=lambda m: m['t'])['t'] = t0
    else: ask(t0, on, 'open', 3, beat.get('why') or f'on {on}')
    if style:   # the writer asked for a shot: it goes to the first moment that is about that person
        if not any(m['who'] == on for m in out): out[:] = [m for m in out if m['t'] > t0 + 0.6 and m['kind'] == 'talk']; ask(t0, on, 'open', 6, beat.get('why') or f'on {on}')
        mine = [m for m in sorted(out, key=lambda m: m['t']) if m['who'] == on]
        pick = next((m for m in mine if m['kind'] == 'action'), mine[0]) if style in ('impact', 'action', 'chase', 'follow') else next((m for m in mine if m['kind'] == 'react'), mine[0]) if style in ('react', 'unease') else mine[0]
        near = [w for w in beat['who'] if w != on and w in play.actors and gap_of(play.actors[w].where(t0), play.actors[on].where(t0)) < (4.5 if style in ('two', 'finale') else 2.6)] if on in play.actors else []
        if style == 'finale' and on in play.actors: pick['t'] = t0; out[:] = [pick]   # the last picture is one picture
        if near and style in ('two', 'orbit', 'triumph', 'finale', 'tension', 'profile') and not pick.get('partner'): pick['partner'] = near[0]
        pick.update(style=style, rank=6, why=beat.get('why') or pick['why'])
    return out


def edit(asked, end):
    """Moments -> windows. Nothing shorter than the eye can read, nothing that repeats the same picture."""
    cut = []
    for m in sorted(asked, key=lambda m: (m['t'], -m['rank'])):
        if m.get('asked'):
            while cut and not cut[-1].get('asked') and m['t'] - cut[-1]['t'] < SHORTEST - 0.3: cut.pop()
            cut.append(dict(m)); continue
        if cut and cut[-1].get('asked') and m['t'] - cut[-1]['t'] < 0.8: m = {**m, 't': cut[-1]['t'] + 0.8}
        asked_for = m; m = dict(m); last = cut[-1] if cut else None
        if last and m['kind'] == 'react' and m['who'] != last['who'] and m['t'] < last.get('hold', 0):   # a line belongs to whoever says it: the other face comes after
            if last['hold'] > min(m['until'] - 0.35, end - SHORTEST): continue
            m['t'] = last['hold']
        if last and same_picture(last, m) and not (m.get('style') and m['style'] != last.get('style') and m['beat'] != last['beat']):
            if m.get('style') and not last.get('style'): last.update({k: m[k] for k in ('style', 'why', 'rank')})
            if m.get('hold'): last['hold'] = m['hold']
            if m.get('strong') and not (m.get('style') and not last.get('style')): last['again'] = m   # the picture stays, but this must be seen
            continue
        if last and m['t'] - last['t'] < (0.9 if m['kind'] == 'talk' and m['who'] != last['who'] and last['kind'] == 'talk' else SHORTEST):   # an answer is short: still show who gives it
            if m['rank'] > last['rank'] and not (len(cut) == 1 and m['t'] - last['t'] > 0.8):
                m['t'] = last['t']; cut.pop()
                if cut and same_picture(cut[-1], m) and not m.get('style'):
                    if m.get('strong'): cut[-1]['again'] = asked_for
                    continue
            elif last['t'] + SHORTEST < min(m['until'] - 0.35, end - SHORTEST): m['t'] = last['t'] + SHORTEST
            else: continue
        cut.append(m)
    while len(cut) > 1 and not cut[-1].get('asked') and end - cut[-1]['t'] < SHORTEST - 0.05:
        if len(cut) > 2 and cut[-1]['rank'] > cut[-2]['rank']:   # the smaller moment makes room for the greater one
            last = cut.pop(); before = cut.pop()
            if not same_picture(cut[-1], last): cut.append({**last, 't': before['t']})
        else: cut.pop()
    return cut


def same_picture(a, b):
    if a['who'] != b['who']:
        return a['kind'] == b['kind'] == 'action' and {a['who'], a.get('partner')} == {b['who'], b.get('partner')} and None not in (a.get('partner'), b.get('partner'))
    if b['kind'] == 'action' and b.get('partner') and a.get('partner') != b['partner']: return False   # from one body to two: a new picture
    big = lambda m: m['kind'] in ('action', 'open', 'point')
    return big(a) == big(b)


def restless(cut, end, play, beats):
    """A picture that stays too long loses the viewer: let someone else answer, or go closer."""
    out = []
    for i, m in enumerate(cut):
        out.append(m); stop = cut[i + 1]['t'] if i + 1 < len(cut) else end; long = stop - m['t']
        if m.get('asked') and long < 5: continue
        acts = next((a for a in play.acts if m['kind'] == 'open' and a['who'] == m['who'] and a['verb'] in ('pick_up', 'put_down', 'give', 'open') and m['t'] + 1.2 < a['from'] < stop - 1.2), None)
        if acts: out.append({**m, 't': acts['from'] - 0.1, 'kind': 'action', 'act': acts, 'partner': None, 'others': [], 'rank': 3, 'why': f"now see {m['who']} {acts['verb'].replace('_', ' ')}", 'style': None}); continue   # first where we are, then what they do
        if long <= LONGEST or m.get('style') in ('triumph', 'orbit', 'finale', 'crane') and long < (9 if m.get('style') == 'finale' else 6): continue
        again = m.get('again')
        if again and m['t'] + SHORTEST < again['t'] < stop - SHORTEST: out.append({**again, 'style': None}); continue   # stay with who is about to feel something
        t = m['t'] + max(long * 0.5, SHORTEST); b = next(b for b in beats if b['n'] == m['beat'])
        other = next((w for w in b['who'] if w != m['who'] and w in play.actors and gap_of(play.actors[w].where(t), play.actors[m['who']].where(t)) < 3), None) if m['who'] in play.actors else None
        busy = next((a for a in play.acts if a['verb'] in BIG and a['from'] - 0.1 < t < a['to'] and a['who'] == m['who']), None)
        if busy and long < 4.6: continue   # never leave in the middle of an act
        if other and not busy: out.append({**m, 't': t, 'who': other, 'partner': m['who'], 'kind': 'react', 'rank': 2, 'why': f'{other} is part of this', 'style': None, 'act': None})
        else: out.append({**m, 't': t, 'kind': 'closer' if m['kind'] in ('action', 'open') else 'wider', 'rank': 2, 'why': 'a new angle before the eye wanders', 'style': None})
        if stop - t > LONGEST: out.append({**m, 't': t + (stop - t) / 2, 'rank': 2, 'why': 'back to what it is about', 'style': None})
    return out


def blocks(p, q, y, away):
    x, z = q[0] - p[0], q[1] - p[1]; along = x * math.sin(y) + z * math.cos(y); return 0.25 < along < away + 0.6 and abs(x * math.cos(y) - z * math.sin(y)) < 0.6 + 0.2 * max(0, 1 - along / away)


def clear_view(play, who, wanted, t0, t1, y0, y1, away=3.2):
    """Nobody else walks between the lens and a close face: turn the camera as little as it takes."""
    a = play.actors[who]; rest = [x for w, x in play.actors.items() if w != who and w not in wanted]
    def crowded(add):
        bad = 0
        for i in range(9):
            t = t0 + (t1 - t0) * i / 8; y = math.radians(y0 + add + (y1 - y0) * i / 8); p = a.where(t)
            full = play.state(t)['props'].values()   # a thing held out in front hides as much as a body
            for o in rest:
                q = o.where(t); f = math.radians(o.turned(t)); spots = [q, (q[0] + 0.5 * math.sin(f), q[1] + 0.5 * math.cos(f))] if o.name in full else [q]
                bad += any(blocks(p, s, y, away) for s in spots)
            bad += any(blocks(p, f, y, away) for f in play.furniture)
        return bad
    face = a.turned((t0 + t1) / 2)   # a clear view of the back of a head is no view
    add = min((s * k for k in range(0, 61, 6) for s in (1, -1) if abs(y0 + s * k) <= 70), key=lambda k: (crowded(k) + 9 * (abs((y0 + k - face + 180) % 360 - 180) > 62), abs(k)))
    m = (t0 + t1) / 2; p = a.where(m)
    blocker = min((o for o in rest), key=lambda o: gap_of(p, o.where(m)), default=None) if crowded(add) > 2 else None
    return y0 + add, y1 + add, blocker.name if blocker else None


def moving_away(play, who, t0, t1): return any(x['who'] == who and x['verb'] in SPEED and x['from'] < t1 - 0.3 and x['to'] > t0 + 0.3 for x in play.acts)


def lens(play, m, t0, t1, scene_first):
    """One window -> camera keys (times from the cut). The lens stays on the audience's side of everybody, so left stays left."""
    who, partner, kind = m['who'], m.get('partner'), m['kind']; long = t1 - t0
    thing = who not in play.actors; owner = who
    if thing: owner = play.state(t0 + 0.2)['props'].get(who); owner = owner if owner in play.actors else next(iter(play.actors))
    a = play.actors[owner]; b = play.actors.get(partner) if partner and partner != who else None
    feel = next((c['feel'] for c in reversed(play.changes) if c['who'] == owner and c['at'] <= t1), a.feel)
    apart = gap_of(a.where(t0), b.where(t0)) if b else 9; act = m.get('act') or {}
    style = m.get('style')
    if not style:
        style = ('insert' if kind == 'insert' else 'react' if kind == 'react' and m.get('strong') else 'action' if act.get('verb') in ('run', 'sprint') and b else 'follow' if act.get('verb') in SPEED else 'action' if kind == 'action' else
                 'talk' if kind == 'talk' else 'establish' if scene_first and kind == 'open' else 'talk')
    if style == 'two' and b and gap_of(a.where(t0), a.where(t1)) > 2 and gap_of(b.where(t0), b.where(t1)) < 0.5: who, partner, owner, a, b = partner, None, partner, b, None; m = {**m, 'others': [w for w in m.get('others') or [] if w != m['who']]}; apart = 9   # one walks off: the picture stays with who is left
    gift = next((x for x in play.acts if x['verb'] == 'give' and owner in (x['who'], x['on']) and x['from'] < t1 - 0.4 and x['cue'] > t0), None) if not thing else None
    if gift and style in ('talk', 'react', 'ots'):   # a gift needs both people and room for the arms
        partner = gift['on'] if gift['who'] == owner else gift['who']; b = play.actors[partner]; apart = gap_of(a.where(t0), b.where(t0)); style, kind, act = 'action', 'action', gift
    g = G[style]; A, B = g['a'], g['b']
    if kind == 'react' and style == 'talk': A = B = 'waist_up'
    if kind == 'closer': A, B = 'knees_up', 'waist_up'
    if feel in ('cry', 'crying', 'sad') and B in ('chest_up', 'face') and kind != 'insert' and style != 'choker': A = B = 'waist_up'   # grief bows the head: leave it room
    if kind == 'wider': A = B = 'whole_body'
    if b and (kind == 'action' or style == 'two') and style in ('action', 'impact', 'two'): A, B = ('wide', 'wide') if apart > 2.4 else ('whole_body', 'whole_body')
    facing = a.turned(t0 + min(0.5, long / 2)); drift = clamp(facing * (0.6 if kind in ('talk', 'react', 'open') and not b else 0.42), -52, 52); s0, s1 = g['side'], g.get('to_side', g['side'] * 0.4)
    if b and abs(b.where(t0)[0] - a.where(t0)[0]) > 0.5 and (kind in ('talk', 'react') or style in ('tension', 'react', 'power', 'choker')) and style != 'ots': drift = clamp(bearing(a.where(t0), b.where(t0)) * 0.6, -52, 52)   # see the face from the side its partner is on
    if b and apart < 3 and (kind == 'action' and style not in ('tension', 'power', 'choker', 'react') or style in ('two', 'impact', 'finale')): drift = clamp(facing * 0.12, -12, 12)   # two people at work are seen from the side they both share
    if b and apart < 3 and act.get('verb') in ('punch', 'kick', 'push', 'hit', 'block'): drift = math.copysign(26, bearing(a.where(t0), b.where(t0)))   # a fight is seen over the edge of one of them: never two profiles
    low = lambda w: any(x['who'] == w and x['verb'] in ('fall', 'fall_front', 'lie_down', 'sleep') and x['from'] < t1 - 0.2 and not any(y['who'] == w and y['verb'] == 'get_up' and x['from'] < y['from'] < t0 for y in play.acts) for x in play.acts)
    if not thing and low(owner): g = {**g, 'rise': 1.0, 'to_rise': 1.2}; A = B = 'whole_body'; style = 'high' if style not in ('impact', 'action', 'two') else style   # somebody on the ground is looked down on, from far enough to read the body
    bending = not thing and any(x['who'] == owner and x['verb'] in ('pick_up', 'put_down') and x['from'] < t1 - 0.2 and x['to'] > t0 for x in play.acts)
    if bending:   # room to bend down, and a lens low enough to look under the hat
        if SIZE.index(B) < 4 or style == 'action' and not b: A = B = 'whole_body'
        if style != 'establish': g = {**g, 'rise': -0.15, 'to_rise': -0.15}
    y0, y1 = clamp(drift + s0 * (1 if drift <= 0 else -1), -62, 62), clamp(drift + s1 * (1 if drift <= 0 else -1), -62, 62)
    if style in ('orbit', 'triumph'): mid = clamp(facing * 0.7, -60, 60); y0, y1 = mid * (0.3 if b else 1) + g['side'], mid * (0.3 if b else 1) + g['to_side']   # round the face, not round the spot; two together from the front
    if act.get('verb') == 'give' and b and style == 'action': y0, y1 = math.copysign(8, y0), math.copysign(5, y0)   # two who stand opposite: from the middle, or one shows a back
    crowd = style == 'finale' and len(m.get('others') or []) > 2
    if crowd: y0, y1 = (9, 4) if abs(facing) < 60 and abs(a.turned((t0 + t1) / 2)) < 60 else (math.copysign(12, a.turned((t0 + t1) / 2)),) * 2   # they are set out for the lens; who gives is seen from the side the face is on
    if b and not crowd and apart < 5 and not thing and (kind in ('action', 'open', 'point') or style in ('two', 'finale', 'establish', 'impact', 'action')) and style not in ('orbit', 'triumph', 'ots', 'pov'):   # one of them must not stand in front of the other: walk round until both are seen
        way = bearing(a.where(t1), b.where(t1)); off = (way - y1 + 90) % 180 - 90   # 0 = in one line with the lens
        if abs(off) < APART: turn = min((off + APART, off - APART), key=lambda v: (abs(clamp(y1 + v, -66, 66) - y1 - v), abs(v))); y0, y1 = clamp(y0 + turn, -66, 66), clamp(y1 + turn, -66, 66)
    rise0, rise1 = g['rise'], g.get('to_rise', g['rise']); on = who; inc = []
    mine = [p for p, w in play.state(t0 + 0.3)['props'].items() if w == owner]
    if b and (A in ('wide', 'whole_body', 'far') or style in ('orbit', 'triumph')) and apart < 4: inc = [partner]
    if A in ('wide', 'far', 'whole_body') and m.get('others') and not (b and style in ('action', 'impact')):   # two who fight fill the picture; who only watches does not make them small
        inc = list(dict.fromkeys([*inc, *[w for w in m['others'] if w != who]]))
    if style in ('establish', 'two'): inc += [w for w, o in play.actors.items() if w not in (who, *inc) and gap_of(o.where(t0), a.where(t0)) < 3.4]   # nobody is cut in half by the edge
    if style == 'finale': inc += [p for p, w in play.state(t1 - 0.2)['props'].items() if w in (who, *inc)]
    elif mine and not thing and kind in ('open', 'action', 'talk', 'react') and SIZE.index(B) >= 2: inc = inc + mine[:1]   # what somebody holds belongs in the picture
    base = {'on': on, **({'include': inc} if inc else {})}; more = {'sway': g['sway']} if 'sway' in g else {'sway': 2.2} if feel in ('terror', 'fear') and kind != 'insert' else {}
    tilt = {'tilt': g['tilt'] * (1 if facing >= 0 else -1)} if 'tilt' in g else {}
    if style == 'pov' and b is None: b = next((x for w, x in play.actors.items() if w != owner), None)
    if style == 'pov' and b:   # stand where they stand
        p, q = b.where(t0), a.where(t0); far = max(gap_of(p, q), 0.1); back = max(0, 2.0 - far) / far; p = (p[0] + (p[0] - q[0]) * back, p[1] + (p[1] - q[1]) * back); eye = [r2(p[0]), r2(1.55 * b.scale), r2(p[1])]; aim = [r2(q[0]), r2(1.62 * a.scale), r2(q[1])]   # eyes to face
        return style, {'keys': [{'at': 0, 'from': eye, 'look': aim, 'fov': 56, 'focus': owner}, {'at': 'end', 'from': eye, 'look': aim, 'fov': 52, 'focus': owner}], 'eyes_of': b.name, **more}
    if style == 'ots' and b:   # the edge of the listener's shoulder in the corner, the speaker's face clear beside it
        p, q = a.where(t0), b.where(t0); way = bearing(p, q); off = math.degrees(math.asin(min(0.9, (0.34 * b.scale + 0.17) / max(apart, 0.7)))); yaw = clamp(way - math.copysign(off, way), -78, 78)
        return style, {'keys': [{'at': 0, 'on': who, 'framing': 'waist_up', 'yaw': r2(yaw), 'rise': 0.14}, {'at': 'end', 'on': who, 'framing': 'waist_up', 'yaw': r2(yaw * 0.97), 'rise': 0.12}], **more}
    if (kind in ('talk', 'react', 'closer') or style in ('tension', 'power', 'choker')) and SIZE.index(B) < 4 and not thing:
        y0, y1, hidden = clear_view(play, owner, inc, t0, t1, y0, y1)
        if hidden:   # no way round: step back, show both side by side
            A = B = 'whole_body'; inc = [hidden, *[x for x in inc if x != hidden]]; h = play.actors[hidden]; m0 = (t0 + t1) / 2; way = bearing(a.where(m0), h.where(m0)); y0, y1 = min(((way + 90 + 180) % 360 - 180, (way - 90 + 180) % 360 - 180), key=abs), 0; y0 = y1 = clamp(y0, -66, 66)
    if (kind in ('talk', 'react', 'closer') and SIZE.index(B) < 4 or kind == 'action' and not b) and not thing and not moving_away(play, owner, t0, t1):   # who speaks or feels shows a face, not a back
        look = a.turned((t0 + t1) / 2); y0, y1 = (clamp(look + clamp((y - look + 180) % 360 - 180, -32, 32), -78, 78) for y in (y0, y1))
    def faced(y0, y1, most=52):   # the one the picture is about never shows the back of the head
        m0 = (t0 + t1) / 2; look = a.turned(m0); ways = [a.turned(t0 + long * k) for k in (0.1, 0.35, 0.65, 0.9)]
        if max(ways) - min(ways) < 110: look = max(ways, key=abs)
        seen = next((m['target'] for m in reversed(a.moves) if m['move'] == 'look' and m['at'] < t1 - 0.3), None)   # it holds until the next look
        close = SIZE.index(B) >= 2 and kind in ('talk', 'react'); most = 72 if gift and style == 'action' else 40 if close else most; going = any(x['who'] == owner and x['verb'] in SPEED and x['from'] < t1 and x['to'] > t0 for x in play.acts)
        to = play.actors.get(seen) or (None if going else b)   # whom the head is turned to
        if to and to is not a: look += clamp((bearing(a.where(m0), to.where(m0)) - look + 180) % 360 - 180, -42, 42)   # the head turns further than the body
        far = 6 if SIZE.index(B) > 3 else 3.6; times = [t0 + long * k for k in (0.05, 0.28, 0.5, 0.72, 0.95)]; rest = [o for o in play.actors.values() if o is not a]; turned = lambda p, q: (q - p + 180) % 360 - 180
        heads = [a.turned(t) + (clamp(turned(a.turned(t), bearing(a.where(t), to.where(t))), -42, 42) if to and to is not a else 0) for t in times]   # eyes follow whoever walks by
        def price(y):   # everything that can spoil the view is weighed together, or one rule undoes the other
            r = math.radians(y); hid = sum(any(blocks(a.where(t), o.where(t), r, far) for o in rest) for t in times); chairs = sum(any(blocks(a.where(t), f, r, far) for f in play.furniture) for t in times)
            other = max(0, abs((y - b.turned(gift['cue']) + 180) % 360 - 180) - 72) / 12 if gift and b and style == 'action' else 0   # neither of the two shows a back
            return other + 1.5 * hid + 1.2 * chairs + sum(max(0, abs(turned(h, y)) - most) / 60 + (1.5 if abs(turned(h, y)) > 85 else 0) for h in heads)   # the back of a head is no picture
        d = min((s * k for k in range(0, 161, 4) for s in (1, -1) if abs(y0 + s * k) <= 80 and abs(y1 + s * k) <= 80), key=lambda d: (price(y0 + d) + price(y1 + d)) / 2 + abs(d) / 60, default=0); y0 += d; y1 += d
        return [y0, y1]
    if crowd and play.furniture: look = y0; y0, y1 = (min((y for y in range(-25, 26, 5)), key=lambda y: (sum(any(blocks(play.actors[w].where(t1), f, math.radians(y), 6) for f in play.furniture) for w in play.actors), abs(y - look))),) * 2
    if not thing and not crowd and style not in ('establish', 'orbit', 'triumph') and act.get('verb') not in ('punch', 'kick', 'push', 'hit', 'block', 'fall'): y0, y1 = faced(y0, y1)
    k0 = {'at': 0, **base, 'framing': A, 'yaw': r2(y0), 'rise': rise0, **tilt}; k1 = {'at': 'end', **base, 'framing': B, 'yaw': r2(y1), 'rise': rise1, **tilt}
    late = {x['who'] for x in play.acts if x['verb'] in SPEED and t0 - 0.3 < x['from'] and x['to'] < t1 and gap_of(play.actors[x['who']].where(x['from']), play.actors[x['who']].where(x['to'])) > 1.5} - {who}
    if late & set(inc): k0['include'] = [w for w in inc if w not in late]   # the picture opens up as they arrive, it does not wait for them
    if SIZE.index(B) < 4 and SIZE.index(A) >= 4 and partner not in inc: k1.pop('include', None)
    if style == 'rack' and b: return style, {'keys': [{**k0, 'include': [partner], 'focus': who}, {**k0, 'at': r2(long * 0.45), 'include': [partner], 'focus': who}, {**k0, 'at': r2(long * 0.62), 'include': [partner], 'focus': partner}, {**k0, 'at': 'end', 'include': [partner], 'focus': partner}], 'blur': 1.6, **more}
    if g.get('snap') and long > 0.9:
        land = clamp(m.get('hit', 0.3), 0.12, long * 0.5)
        return style, {'keys': [k0, {**k0, 'at': r2(land)}, {**k1, 'at': r2(land + min(0.5, (long - land) * 0.6))}, {**k1, 'at': 'end', 'yaw': r2(y1 * 0.9)}], **more}
    moving = [x for x in play.acts if x['who'] == owner and x['verb'] in SPEED and x['from'] < t1 and x['to'] > t0]
    if moving and not thing and not (b and (apart < 4 and style != 'action' or style == 'action' and act.get('verb') not in SPEED or style == 'action' and gap_of(a.where(t1), b.where(t1)) < 4)) and style not in ('two', 'finale', 'establish', 'triumph'):   # go with them; a moving subject is never chased out of its own picture
        load = [p for p in mine if play.carry_of(p) == 'drag']   # what somebody pulls is half of the picture
        shown = load or [p for p in mine if any(x['who'] == owner and x['verb'] == 'hold_up' and x['from'] < t1 for x in play.acts)]
        for k in (k0, k1): k.pop('include', None); k.update({'include': shown, 'framing': 'whole_body'} if shown else {})
        lead = moving[0]
        y0, y1, _ = clear_view(play, owner, [], t0, t1, y0, y1, 6.5); y0, y1 = faced(y0, y1); k0['yaw'], k1['yaw'] = r2(y0), r2(y1)
        return style, {'keys': [k0, k1], 'follow': who, **more}
    return style, {'keys': [k0, k1], **more}


NAMED = {'extreme': 'face', 'close': 'chest_up', 'mid': 'waist_up', 'full': 'whole_body', 'wide': 'wide'}
MOVES = ('push_in', 'zoom_in', 'pull_out', 'orbit', 'static'); ANGLES = {'low': -0.45, 'high': 0.7}
WIDER = dict(zip(SIZE, SIZE[1:] + SIZE[-1:]))


def read_shot(text):
    """"close tim zoom_in low" -> what the writer asked for: a size, whom or what, a move, an angle."""
    out = {'size': 'mid', 'move': None, 'angle': None, 'who': None}
    for w in text.split():
        if w in NAMED or w in ('insert', 'ots', 'pov', 'two'): out['size'] = w
        elif w in MOVES: out['move'] = w
        elif w in ANGLES: out['angle'] = w
        elif out['who'] is None: out['who'] = w
        else: raise ValueError(f'shot "{text}": "{w}" is not a size ({", ".join(NAMED)}, two, ots, pov, insert), a move ({", ".join(MOVES)}) or an angle ({", ".join(ANGLES)})')
    return out


def listed(play, b):
    """The writer's own shot list for a beat. A shot of somebody who speaks starts with that line, an insert with the act that moves the thing; the others share the time between."""
    want = [read_shot(x) for x in b['shots']]; said = [s for s in play.speech if b['from'] - 0.01 <= s['from'] < b['to']]; n = len(want); out = []; when = [None] * n; k = 0
    for i, w in enumerate(want):
        who = w['who'] or b['on']; line = next((q for q in range(k, len(said)) if said[q]['who'] == who), None) if w['size'] != 'insert' else None
        act = next((a for a in play.acts if a['thing'] == who and b['from'] <= a['from'] < b['to']), None) if w['size'] == 'insert' else None
        if line is not None: when[i] = said[line]['from'] - 0.12; k = line + 1
        elif act: when[i] = act['cue'] + 0.1
    when[0] = b['from']; marks = [i for i in range(n) if when[i] is not None] + [n]; ends = {**{i: when[i] for i in marks[:-1]}, n: b['to']}
    for p, q in zip(marks, marks[1:]):
        for i in range(p + 1, q): when[i] = when[p] + (ends[q] - when[p]) * (i - p) / (q - p)
    for i in range(1, n): when[i] = max(when[i], when[i - 1] + 0.8)
    for i in range(n - 1, 0, -1): when[i] = min(when[i], (when[i + 1] if i + 1 < n else b['to']) - 0.8)
    for i, w in enumerate(want):
        t = when[i]
        who = w['who'] or b['on']; near = [x for x in b['who'] if x != who and x in play.actors]
        if who not in play.actors and w['size'] != 'insert': raise ValueError(f"beat {b['n']}: shot of {who}, who is not here")
        act = next((a for a in play.acts if a['who'] == who and a['from'] < t + 1.2 and a['to'] > t + 0.2), None) if w['size'] in ('full', 'wide', 'two') else None
        if act and act.get('exit') and play.room and near: w['size'] = 'two'   # in a room nobody is chased to the wall: the picture stays, they run out of it
        gift = w['size'] == 'two' and next((a for a in play.acts if a['verb'] == 'give' and who in (a['who'], a['on']) and b['from'] <= a['from'] < b['to']), None)
        kind = 'insert' if w['size'] == 'insert' else 'react' if w['size'] in ('close', 'extreme') else 'talk' if w['size'] in ('mid', 'ots', 'pov') else 'open'
        out.append({'t': t, 'who': who, 'kind': kind, 'rank': 9, 'why': f"{b['shots'][i]}: {b['why']}", 'until': b['to'], 'beat': b['n'], 'asked': w, 'act': gift or act, 'partner': (gift['on'] if gift['who'] == who else gift['who']) if gift else near[0] if near and w['size'] in ('two', 'wide', 'ots', 'pov', 'full') else None,
                    'others': b['who'] if w['size'] in ('two', 'wide') else [], 'style': 'action' if gift else {'insert': 'insert', 'ots': 'ots', 'pov': 'pov', 'two': 'two', 'wide': 'two', 'full': 'follow' if act and act['verb'] in SPEED else 'intro', 'close': 'react', 'extreme': 'choker'}.get(w['size'], 'talk')})
    return out


def face_on(play, who, t0, t1, yaw, away):
    """The angle for a close picture: the face first, nothing in front of it. Returns (yaw, share of the time something is in the way)."""
    a = play.actors[who]; times = [t0 + (t1 - t0) * k for k in (0.1, 0.3, 0.5, 0.7, 0.9)]; turn = lambda p, q: (q - p + 180) % 360 - 180; heads, front = [], []
    for t in times:
        body = a.turned(t); to = play.actors.get(next((x.get('target') for x in reversed(a.moves) if x['move'] == 'look' and x['at'] <= t), None)); heads.append(body + (clamp(turn(body, bearing(a.where(t), to.where(t))), -42, 42) if to and to is not a else 0))
        full = play.state(t)['props'].values(); near = []
        for o in play.actors.values():
            if o is a: continue
            q = o.where(t); f = math.radians(o.turned(t)); near += [q, (q[0] + 0.5 * math.sin(f), q[1] + 0.5 * math.cos(f))] if o.name in full else [q]
        front.append(near + list(play.furniture))
    hid = lambda y: sum(any(blocks(a.where(t), f, math.radians(y), away) for f in fs) for t, fs in zip(times, front)) / len(times)
    best = min(range(-76, 77, 4), key=lambda y: 3 * hid(y) + sum(max(0, abs(turn(h, y)) - 34) / 18 for h in heads) / len(heads) + abs(turn(yaw, y)) / 150)
    return best, hid(best)


def compose(play, m, style, camera, opening, part, feel):
    """How big, and how does the lens move? Size says how much the viewer should feel, the move says that something changes."""
    keys = [k for k in camera['keys'] if 'framing' in k]; mem = play.memory.setdefault('sizes', []); asked = m.get('asked') or {}; person = m['who'] in play.actors
    size, move, rise = NAMED.get(asked.get('size')), asked.get('move'), ANGLES.get(asked.get('angle')); a, z = (keys[0], keys[-1]) if keys else (None, None)
    alone = person and len(keys) > 1 and m['kind'] in ('talk', 'react', 'closer', 'open') and style in ('talk', 'react', 'closer', 'reverse', 'tension', 'choker', 'high', 'unease', 'power') and not (z['framing'] in ('whole_body', 'wide') and any(x in play.actors for x in z.get('include', [])))
    if not asked and alone:
        hot = part in ('turn', 'climax'); tight = [x in ('chest_up', 'face') for x in mem[-2:]]
        size = 'whole_body' if opening else 'face' if m.get('strong') and hot and mem.count('face') < 2 else 'chest_up' if m['kind'] in ('react', 'closer') or m['kind'] == 'talk' and (hot or mem[-1:] == ['waist_up']) else 'waist_up'
        if len(tight) == 2 and all(tight) and size in ('chest_up', 'face'): size = 'waist_up'   # three faces in a row: the viewer forgets where we are
        if mem[-1:] == [size]: size = 'waist_up' if size in ('chest_up', 'face') else 'chest_up' if size == 'waist_up' and not opening else size
        move = 'zoom_in' if m.get('strong') and m['kind'] == 'react' else 'pull_out' if m['kind'] == 'wider' or feel in ('sad', 'cry', 'disappointed') and part == 'payoff' else 'push_in' if hot or m['kind'] in ('react', 'closer') or len(mem) % 2 else 'static'
        if rise is None: rise = -0.35 if feel in ('anger', 'proud', 'mock') else 0.4 if feel in ('fear', 'terror', 'sad', 'cry') and size != 'face' else None
    if size and keys and (person or asked.get('size') != 'insert') and asked.get('size') not in ('two', 'wide', 'ots', 'pov'):
        base = {k: v for k, v in z.items() if k not in ('at', 'include')} if SIZE.index(size) < 3 else {k: v for k, v in z.items() if k != 'at'}; base['framing'] = size
        if rise is not None: base['rise'] = rise
        if person and SIZE.index(size) < 3:   # everybody is now out of the picture but one: nobody else's arm, box or bowed back may be in front of the lens
            t0, t1 = m['t'], m['t'] + m['long']; yaw, hid = face_on(play, m['who'], t0, t1, base['yaw'], {'face': 2.9, 'chest_up': 3.7, 'waist_up': 4.3}[size])
            if hid > 0.3:   # no way round: start inside, nearer than whoever stands there
                yaw, _ = face_on(play, m['who'], t0, t1, base['yaw'], 2.2); size = base['framing'] = 'chest_up' if size == 'waist_up' else size; move = 'static' if move in (None, 'push_in', 'zoom_in', 'pull_out') else move
            base['yaw'] = yaw
            if next((x['move'] for x in reversed(play.actors[m['who']].moves) if x['at'] <= t0 + m['long'] / 2 and x['move'] in (*STAY, 'stand', 'walk', 'run')), None) in ('cower', 'crouch', 'kneel', 'weep') or any(x['who'] == m['who'] and x['verb'] in ('cower', 'bow') and x['from'] < t1 and x['to'] > t0 for x in play.acts): size = base['framing'] = 'chest_up' if size == 'face' else size; rise = -0.5   # a bowed head hides under its hat: look up at it
            if rise is not None: base['rise'] = rise
        long = m['long']; wide = {**base, 'framing': WIDER[WIDER[size]] if move == 'zoom_in' else WIDER[size]}
        camera['keys'] = ([{'at': 0, **wide}, {'at': r2(min(0.35, long * 0.25)), **wide}, {'at': r2(min(0.35, long * 0.25) + 0.28), **base}, {'at': 'end', **base}] if move == 'zoom_in' else
                          [{'at': 0, **base}, {'at': 'end', **wide}] if move == 'pull_out' else [{'at': 0, **wide}, {'at': 'end', **base}] if move == 'push_in' else
                          [{'at': 0, **base, 'yaw': r2(clamp(base['yaw'] - 14, -78, 78))}, {'at': 'end', **base, 'yaw': r2(clamp(base['yaw'] + 14, -78, 78))}] if move == 'orbit' else [{'at': 0, **base}, {'at': 'end', **base}])
        if SIZE.index(size) < 3 and style not in ('unease',): camera.pop('follow', None) if not any(x['who'] == m['who'] and x['verb'] in SPEED and x['from'] < m['t'] + long and x['to'] > m['t'] for x in play.acts) else None
    elif keys and asked.get('size') == 'wide' and move not in ('push_in', 'pull_out'): [k.update(framing='wide', **({'rise': rise} if rise is not None else {})) for k in keys]
    elif keys and asked and move in ('push_in', 'pull_out') and len(keys) > 1 and asked['size'] in ('two', 'wide'):
        big, small = {**z, 'framing': 'wide'}, {**z, 'framing': 'whole_body'}; first, last = (big, small) if move == 'push_in' else (small, big); camera['keys'] = [{**first, 'at': 0}, {**last, 'at': 'end'}]
        if rise is not None: [k.update(rise=rise) for k in camera['keys']]
    seen = [k['framing'] for k in camera['keys'] if 'framing' in k]; tightest = min(seen, key=SIZE.index) if seen else 'wide'; mem.append('insert' if style == 'insert' else 'wide' if asked.get('size') == 'wide' else tightest)
    return {'size': mem[-1], 'move': move or ('track' if camera.get('follow') else 'static' if len(set(seen)) < 2 else 'push_in' if SIZE.index(seen[-1]) < SIZE.index(seen[0]) else 'pull_out'), 'angle': 'low' if (rise or 0) < -0.2 else 'high' if (rise or 0) > 0.3 else 'eye'}


def flat(shots):
    """Is this a film or a row of the same picture? shots: [{size, move}]"""
    n = len(shots); close = sum(x['size'] in ('chest_up', 'face', 'insert') for x in shots); out = []; name = {v: k for k, v in NAMED.items()} | {'insert': 'insert', 'knees_up': 'mid', 'far': 'wide'}
    if n < 5: return out
    if close < n * 0.25: out.append(f'only {close} of {n} shots are close: go close when a feeling changes ("shots": ["close <name> push_in"])')
    if close > n * 0.6: out.append(f'{close} of {n} shots are close: show the place and the whole body more often')
    if not any(x['size'] in ('wide', 'far') for x in shots): out.append('no wide shot: the viewer never sees the place')
    if len({x['move'] for x in shots}) < 3: out.append('fewer than three kinds of camera move')
    out += [f'shots {i + 1}-{i + 3} have the same size ({name.get(shots[i]["size"], shots[i]["size"])})' for i in range(n - 2) if len({x['size'] for x in shots[i:i + 3]}) == 1]
    return out


def direct(play, beats, end, first_here):
    """beats: [{n, on, who, from, to, shot?, why, hook?}] -> [{from, to, who, style, why, camera, beat}]"""
    asked = []
    for i, b in enumerate(beats):
        if b.get('shots'): asked += listed(play, b); continue   # the writer directs this beat
        got = moments(play, b, b['from'], b['to'])
        if i == 0 and first_here and b.get('shot') not in ('establish', 'crane', 'overhead', 'pov', 'insert') and not b.get('hook') and b['to'] - b['from'] > (3 if b.get('shot') else 1.8):   # where are we? always answered first
            for m in got:
                if m.get('style') and m['t'] < b['from'] + 1.7: m['t'] = b['from'] + 1.7
            got = [m for m in got if m['t'] > b['from'] + 0.6 or m['kind'] == 'action']; got.append({'t': b['from'], 'who': b['on'], 'kind': 'open', 'rank': 6, 'why': 'where we are and who is here', 'until': b['to'], 'beat': b['n'], 'style': 'establish', 'others': b['who']})
        if b.get('hook') and not b.get('shot') and b['on'] in play.actors:   # the first picture is the whole riddle: who does what to whom
            near = [w for w in b['who'] if w != b['on'] and w in play.actors and gap_of(play.actors[w].where(b['from']), play.actors[b['on']].where(b['from'])) < 3.5]
            if near: got = [m for m in got if m['t'] > b['from'] + 1.6]; got.append({'t': b['from'], 'who': b['on'], 'partner': near[0], 'kind': 'open', 'rank': 6, 'why': b.get('why') or 'who does what to whom', 'until': b['to'], 'beat': b['n'], 'style': 'two'})
        for m in got:
            if m['kind'] == 'open' or m.get('style') in ('two', 'finale', 'establish', 'action', 'impact', 'triumph', 'crane', 'orbit', 'profile'): m['others'] = b['who']; m['partner'] = m.get('partner') or next((w for w in b['who'] if w != m['who'] and w in play.actors), None) if m['kind'] == 'open' and m['who'] in play.actors and not m.get('style') else m.get('partner')
        asked += got
    cut = restless(edit(asked, end), end, play, beats); shots = []; info = {b['n']: b for b in beats}
    for i, m in enumerate(cut):
        t0, t1 = (0 if i == 0 else m['t']), cut[i + 1]['t'] if i + 1 < len(cut) else end
        style, camera = lens(play, m, t0, t1, i == 0 and first_here); m['long'] = t1 - t0
        feel = next((c['feel'] for c in reversed(play.changes) if c['who'] == m['who'] and c['at'] <= t1), play.actors[m['who']].feel if m['who'] in play.actors else None)
        how = compose(play, m, style, camera, i == 0 and first_here, info[m['beat']].get('part'), feel)
        shots.append({'from': r2(t0), 'to': r2(t1), 'who': m['who'], 'kind': m['kind'], 'style': style, 'why': m['why'], 'beat': m['beat'], 'camera': camera, **how, 'cue': r2(clamp((m.get('act') or {}).get('cue', t0 + (t1 - t0) * 0.6), t0 + 0.05, t1 - 0.05))})
    return shots


if __name__ == '__main__':
    from play import Play
    p = Play({'cup': {'thing': 'trophy'}}, {'a': 1, 'b': 1}); p.enter('a', (-2, 1), 28); p.enter('b', (0.6, 1), -28); p.own('cup', 'a'); p.feel('a', 'happy', 0, ''); p.feel('b', 'cold', 0, '')
    e1 = p.one_by_one(['a give b'], 0.2); p.say('b', e1 + 0.2, 2.4, 'Is this for me?', 'a'); p.feel('b', 'shock', e1 + 2.9, 'he reads the name'); end = e1 + 4.4
    beats = [{'n': 1, 'on': 'a', 'who': ['a', 'b'], 'from': 0, 'to': e1, 'why': 'gift'}, {'n': 2, 'on': 'b', 'who': ['b', 'a'], 'from': e1, 'to': end, 'why': 'answer'}]
    s = direct(p, beats, end, False); give = next(a for a in p.acts if a['verb'] == 'give')
    if '-v' in sys.argv: print(*[(x['from'], x['to'], x['who'], x['kind'], x['style'], x['why']) for x in s], give, sep='\n')
    seen = lambda t: next(x for x in s if x['from'] <= t < x['to'])
    assert seen(give['cue'])['who'] in ('a', 'b') and seen(give['cue'])['kind'] == 'action', 'the handover is on screen'
    assert seen(e1 + 0.8)['who'] == 'b', 'the speaker is on screen'; assert seen(e1 + 3.4)['who'] == 'b', 'the change of feeling is on screen'
    assert all(x['to'] - x['from'] > 0.95 for x in s) and all(abs(a['to'] - b['from']) < 1e-6 for a, b in zip(s, s[1:])) and s[-1]['to'] == r2(end)
    assert all(abs(k['yaw']) <= 78 for x in s for k in x['camera']['keys'] if 'yaw' in k), 'never across the line'
    q = Play({'cup': {'thing': 'trophy'}, 'box': {'thing': 'ball'}}, {'a': 1, 'b': 1}); q.enter('a', (-0.6, 0.8), 28); q.enter('b', (0.6, 0.8), -28); q.own('cup', 'a'); q.lying['box'] = (-0.2, 1.6); q.feel('a', 'calm', 0, ''); q.feel('b', 'calm', 0, ''); q.face(q.actors['a'], 0.1, 68); q.act('a', 'give', ['b'], 1.0)
    _, cam = lens(q, {'who': 'a', 'partner': 'b', 'kind': 'action', 'style': 'tension', 't': 0.8}, 0.8, 3, False); assert all(k['yaw'] > 15 for k in cam['keys']), ('a face turned right is filmed from the right', cam)
    style, _ = lens(q, {'who': 'b', 'partner': 'a', 'kind': 'talk', 't': 0.2}, 0.2, 0.9, False); assert style == 'talk', 'no shot over a shoulder whose hand is full'
    q = Play({}, {'a': 1}); q.enter('a', (0, 1), 100); q.feel('a', 'calm', 0, ''); _, cam = lens(q, {'who': 'a', 'kind': 'talk', 't': 0}, 0, 3, False); assert all(abs(k['yaw'] - 100) < 34 for k in cam['keys']), ('a speaker shows a face', cam)
    q = Play({'cup': {'thing': 'trophy'}}, {'a': 1}); q.enter('a', (0, 1), 0); q.lying['cup'] = (0.3, 1.6); q.feel('a', 'calm', 0, ''); q.act('a', 'pick_up', ['cup'], 2)
    s2 = direct(q, [{'n': 1, 'on': 'a', 'who': ['a'], 'from': 0, 'to': 4.6, 'why': 'x'}], 4.6, True); assert [x['kind'] for x in s2][:2] == ['open', 'action'], ('first the place, then the act', s2)
    assert read_shot('close tim zoom_in low') == {'size': 'close', 'move': 'zoom_in', 'angle': 'low', 'who': 'tim'}
    q = Play({}, {'a': 1, 'b': 1}); q.enter('a', (-0.8, 1), 28); q.enter('b', (0.8, 1), -28); q.feel('a', 'calm', 0, ''); q.feel('b', 'calm', 0, ''); q.say('a', 0.2, 1.2, 'x', 'b'); q.say('b', 1.7, 1.2, 'y', 'a')
    s3 = direct(q, [{'n': 1, 'on': 'a', 'who': ['a', 'b'], 'from': 0, 'to': 3.2, 'why': 'x', 'shots': ['wide push_in', 'close b zoom_in']}], 3.2, False); assert [(x['size'], x['move']) for x in s3] == [('wide', 'push_in'), ('chest_up', 'zoom_in')] and s3[1]['who'] == 'b' and abs(s3[1]['from'] - 1.58) < 0.01, s3
    assert flat([{'size': 'whole_body', 'move': 'static'}] * 6) and not flat([{'size': a, 'move': b} for a, b in (('wide', 'push_in'), ('waist_up', 'static'), ('chest_up', 'zoom_in'), ('whole_body', 'track'), ('chest_up', 'push_in'), ('wide', 'pull_out'))])
    print('selftest ok', [(x['style'], x['who'], round(x['to'] - x['from'], 1)) for x in s])
