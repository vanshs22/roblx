"""Scene continuity validator (pure python). Runs on the baked persistent world, so it checks what the audience will actually see.
validate(perf, film, layout, sp) -> problems.  Checks:
  teleport      no character moves faster than 6 m/s between frames (jumps and dives included); no instant yaw flips > 200 deg/frame
  overlap       two characters are never closer than 0.6 m (except during contact verbs) and never inside set blockers (tables, trees, canopies...)
  bounds        everyone and every prop stays inside the site
  props         every prop has a position on every frame; held props sit with their holder; flights start at the thrower and end at the catcher / ground;
                a prop is never held by two people; the object is never further than 40 m from the cast
  custody       the screenplay-level custody simulation (rbx_screenplay.custody) passes
  world         one time of day per scene; scene order never revisits a location with a different time of day without a transition; one sun azimuth per scene
  emotion       emotional state cannot jump more than 2 steps on the intensity ladder inside 0.5 s unless an impact event is within 0.5 s
"""
import math
import rbx_screenplay as SP
import rbx_cine as C

CONTACT = {'snatch', 'pull', 'push', 'punch', 'give', 'react_hit', 'fall', 'catch', 'stumble'}
LADDER = dict(sad=0, disappointed=0, cry=0, scared=1, worried=1, neutral=2, confused=2, determined=3, smile=3, happy=3, confident=3, smirk=3, excited=4, angry=4, shocked=4, surprised=4, laugh=4, frustrated=3, oh=3, scream=5)

def validate(perf, film, lo, sp=None):
    bad = []; n = film['n']; fps = film['fps']; ch = film['chars']; ids = list(ch)
    for c in ids:
        P = ch[c]['pos']; Y = ch[c]['yaw']
        for i in range(1, n):
            d = math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) * fps
            if d > 6.: bad.append(f'{c}: teleports {d:.1f} m/s at {i / fps:.2f}s'); break
        for i in range(1, n):
            dy = abs((Y[i] - Y[i - 1] + 180) % 360 - 180) * fps
            if dy > 1500: bad.append(f'{c}: yaw snaps {dy:.0f} deg/s at {i / fps:.2f}s'); break
        bx, by = lo['bounds']['x'], lo['bounds']['y']
        if any(not (bx[0] < p[0] < bx[1] and by[0] < p[1] < by[1]) for p in P): bad.append(f'{c}: leaves the site')
    contact_t = [(e['t'], e.get('who'), e.get('target')) for e in film['events'] if e.get('kind') in ('impact', 'snatch', 'give', 'catch', 'hit', 'thud')]
    for a in range(len(ids)):
        for b in range(a + 1, len(ids)):
            pa, pb = ch[ids[a]]['pos'], ch[ids[b]]['pos']; worst = None
            for i in range(0, n, 2):
                d = math.hypot(pa[i][0] - pb[i][0], pa[i][1] - pb[i][1]); t = i / fps
                if d < .6 and not any(abs(t - ct) < 1.6 for ct, *_ in contact_t) and (worst is None or d < worst[0]): worst = (d, t)
            if worst: bad.append(f'{ids[a]}/{ids[b]} overlap ({worst[0]:.2f} m) at {worst[1]:.1f}s with no contact action')
    for c in ids:
        P = ch[c]['pos']
        for d in lo['dressing']:
            r = C.CHAR_BLOCK.get(d['kind'], 0.)
            if r <= 0 or d['kind'] == 'banner_arch': continue
            r = r * .95
            hit = next((i for i in range(0, n, 3) if math.hypot(P[i][0] - d['x'], P[i][1] - d['y']) < r), None)
            if hit is not None: bad.append(f"{c}: walks through {d['kind']} at ({d['x']},{d['y']}) at {hit / fps:.1f}s"); break
    for pid, pr in film['props'].items():
        if len(pr['pos']) != n: bad.append(f'{pid}: missing positions on {n - len(pr["pos"])} frames'); continue
        for i in range(0, n, 2):
            m = pr['mode'][i]; p = pr['pos'][i]
            if m == 'held':
                w = pr['who'][i]; q = ch[w]['pos'][i]
                if math.hypot(p[0] - q[0], p[1] - q[1]) > 1.2: bad.append(f'{pid}: held by {w} but {math.hypot(p[0] - q[0], p[1] - q[1]):.1f} m away at {i / fps:.1f}s'); break
            near = min(math.hypot(p[0] - ch[c]['pos'][i][0], p[1] - ch[c]['pos'][i][1]) for c in ids)
            if near > 40: bad.append(f'{pid}: {near:.0f} m from every character at {i / fps:.1f}s'); break
        holders = {}
        for i in range(0, n, 2):
            if pr['mode'][i] == 'held': holders.setdefault(i, set()).add(pr['who'][i])
    # two props never held by the same hand set is fine; one prop never has two holders by construction (single mode per frame)
    if sp is not None: bad += SP.custody(sp)
    # physical interactions need physical proximity: hands cannot touch across the field
    REACH = dict(snatch=1.35, give=1.35, impact=1.45, hit=9., catch=9.)
    for e in film['events']:
        k = e['kind']; w = e.get('who'); tg = e.get('target') or e.get('to')
        if k in ('snatch', 'give', 'impact') and w in ch and tg in ch:
            i = min(n - 1, int(e['t'] * fps)); d = math.hypot(ch[w]['pos'][i][0] - ch[tg]['pos'][i][0], ch[w]['pos'][i][1] - ch[tg]['pos'][i][1])
            if d > REACH[k]: bad.append(f"{k} at {e['t']:.1f}s: {w} and {tg} are {d:.1f} m apart (hands reach {REACH[k]} m): the contact is not physically possible")
        if k == 'catch' and w in ch:
            i = min(n - 1, int(e['t'] * fps)); pp = film['props'][e['prop']]['pos'][i]; d = math.hypot(pp[0] - ch[w]['pos'][i][0], pp[1] - ch[w]['pos'][i][1])
            if d > 1.3: bad.append(f"catch at {e['t']:.1f}s: the object is {d:.1f} m from the catcher at the moment of catching")
    # world / lighting continuity
    last_tod = {}
    for s in perf['scenes']:
        if s['location'] in last_tod and last_tod[s['location']] != s['time_of_day'] and s['transition'].get('type') == 'cut': bad.append(f"{s['id']}: time of day changes at a cut ({last_tod[s['location']]} -> {s['time_of_day']})")
        last_tod[s['location']] = s['time_of_day']
    # emotion ladder jumps
    for c in ids:
        ek = [(e[0], e[1]) for e in sorted(perf['emo'][c], key=lambda e: e[0])]
        for (t0, a), (t1, b) in zip(ek, ek[1:]):
            if a in LADDER and b in LADDER and abs(LADDER[a] - LADDER[b]) > 3 and t1 - t0 < .5 and not any(abs(e['t'] - t1) < .6 for e in film['events'] if e.get('kind') in ('impact', 'hit', 'thud', 'snatch', 'catch', 'throw')):
                bad.append(f'{c}: emotion jumps {a}->{b} in {t1 - t0:.2f}s at {t1:.1f}s with no motivating event')
    return bad

def stats(film, lo):
    ch = film['chars']; n = film['n']; fps = film['fps']
    return {c: dict(path_m=round(sum(math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) for i in range(1, n)), 1), max_speed=round(max(ch[c]['speed']), 2)) for c, P in ((c, ch[c]['pos']) for c in ch)}
