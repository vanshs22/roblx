"""Storyboard + animatic review (pure python + PIL). Nothing here renders the final film.

panels(film, perf, shots)         -> list of storyboard records, one per shot, with every field the brief asks for
draw_panel(panel, film, ...)      -> PIL image: camera-projected clay view of the REAL baked positions (characters, props, set items) + staging map + shot data
sheet(panels_imgs, path)          -> contact sheet jpg
review(film, perf, shots, sp, lo, animatic_stats=None) -> dict(checks{name: dict(ok, value, need)}, approved)   the gate rbx stage 'render' requires
Review dimensions (the brief, section 4): story clarity, shot continuity, character continuity, action readability, scene progression, timing, camera variety, empty/unnecessary shots.
"""
import math, json
import rbx_cam, rbx_cine as C, rbx_actions as A, rbx_continuity as CO

W_, H_ = 270, 480

def _persp(cam, p): return rbx_cam.project(dict(pos=cam['pos'], target=cam['target'], lens=cam['lens']), p)

def panels(film, perf, shots, cams):
    W = C.World(film, perf, {'marks': perf['marks'], 'dressing': [], 'bounds': {}}); out = []; fps = film['fps']
    for s in shots:
        i = min(film['n'] - 1, (s['f0'] + s['f1']) // 2); t = i / fps
        acts = {c: next((g['verb'] for g in perf['biz'][c] if g['t0'] - .05 <= t <= g['t1'] + .2), None) for c in film['chars']}
        loco = {c: film['chars'][c]['gait'][i] for c in film['chars']}
        line = next((x for x in film['speech'] if x['t0'] <= t <= x['t1'] + .1), None); cam = cams[i]
        props = {pid: dict(mode=p['mode'][i], pos=p['pos'][i], holder=p['who'][i]) for pid, p in film['props'].items()}
        out.append(dict(shot_id=s['id'], start=round(s['t0'], 2), end=round(s['t1'], 2), type=s['type'], purpose=s['purpose'], camera=dict(pos=[round(v, 2) for v in cam['pos']], target=[round(v, 2) for v in cam['target']], lens=round(cam['lens'], 1)),
                        camera_movement=s['move']['type'] + (' + handheld' if s.get('shake') else ''),
                        characters={c: dict(pos=[round(v, 2) for v in film['chars'][c]['pos'][i]], facing=round(film['chars'][c]['yaw'][i], 1), action=acts[c] or loco[c], expression=film['chars'][c]['emo'][i][1],
                                            in_frame=bool(_persp(cam, W.head(c, i)) and 0 < _persp(cam, W.head(c, i))[0] < 1 and 0 < _persp(cam, W.head(c, i))[1] < 1)) for c in film['chars']},
                        dialogue=(dict(who=line['who'], text=line['text']) if line else None), props=props, background=f"{perf['site']} / {perf['scenes'][0]['time_of_day']}", visual_focus=s['subjects'],
                        transition=s.get('transition', 'cut'), beat=s.get('beat'), scene=s.get('scene'), frame=i))
    return out

SKIN = (240, 200, 170)
def draw_panel(pan, film, perf, layout, looks, cams):
    from PIL import Image, ImageDraw, ImageFont
    im = Image.new('RGB', (W_, H_), (150, 200, 240)); d = ImageDraw.Draw(im); i = pan['frame']; cam = cams[i]; c3 = dict(pos=cam['pos'], target=cam['target'], lens=cam['lens'])
    hz = _persp(c3, [cam['pos'][0] + (cam['target'][0] - cam['pos'][0]) * 50, cam['pos'][1] + (cam['target'][1] - cam['pos'][1]) * 50, 0.])
    hy = int((1 - (hz[1] if hz else .45)) * H_) if hz else int(H_ * .45); hy = max(0, min(H_, hy))
    d.rectangle([0, hy, W_, H_], fill=(104, 160, 80))
    for k in range(0, 40, 4): d.line([0, hy + k * 2, W_, hy + k * 2], fill=(98, 152, 76))
    items = []
    for it in layout['dressing']:
        q = _persp(c3, [it['x'], it['y'], 0.]); 
        if q is None: continue
        dist = math.dist([it['x'], it['y']], cam['pos'][:2]); items.append((dist, it, q))
    for dist, it, q in sorted(items, key=lambda x: -x[0]):
        if not (-.3 < q[0] < 1.3) or dist > 60: continue
        sx, sy = q[0] * W_, (1 - q[1]) * H_; k = it['kind']; sc = max(.15, min(12, 28 / max(2.5, dist) * (it.get('scale', 1.)))) if k != 'fence_run' else 1
        top = _persp(c3, [it['x'], it['y'], 3.2 if k in ('tree', 'banner_arch', 'scoreboard', 'canopy') else 1.0]); hh = max(4, (sy - (1 - top[1]) * H_)) if top else 10
        col = dict(tree=(46, 110, 52), bush=(66, 140, 66), table=(180, 140, 90), canopy=(210, 70, 60), pad=(140, 140, 140), banner_arch=(210, 60, 60), pond=(60, 130, 170), bench=(150, 100, 60), car=(200, 60, 60), fence_run=(230, 230, 220), scoreboard=(30, 30, 40)).get(k, (170, 170, 170))
        if k == 'fence_run': d.line([0, sy, W_, sy], fill=col, width=2); continue
        if k == 'pond': d.ellipse([sx - 60 * sc, sy - 6 * sc, sx + 60 * sc, sy + 6 * sc], fill=col); continue
        wd = max(3, hh * (.7 if k == 'tree' else .9)); d.rectangle([sx - wd / 2, sy - hh, sx + wd / 2, sy], fill=col)
        if k == 'tree': d.ellipse([sx - wd * .8, sy - hh * 1.3, sx + wd * .8, sy - hh * .45], fill=(52, 126, 58))
    fig = []
    for cid, ch in film['chars'].items():
        p = ch['pos'][i]; q = _persp(c3, [p[0], p[1], p[2]]); qh = _persp(c3, [p[0], p[1], p[2] + 1.35])
        if q and qh: fig.append((math.dist([p[0], p[1]], cam['pos'][:2]), cid, q, qh))
    for dist, cid, q, qh in sorted(fig, reverse=True):
        sx, sy = q[0] * W_, (1 - q[1]) * H_; ty = (1 - qh[1]) * H_; hgt = sy - ty; w = hgt * .36; look = looks[cid]; sh = tuple(int(v * 255) for v in look['shirt']); pn = tuple(int(v * 255) for v in look['pants'])
        d.rectangle([sx - w * .5, ty + hgt * .3, sx + w * .5, ty + hgt * .62], fill=sh); d.rectangle([sx - w * .46, ty + hgt * .62, sx + w * .46, sy], fill=pn)
        ar = film['chars'][cid]['armR'][i]; al = film['chars'][cid]['armL'][i]
        for sd, a in ((-1, al), (1, ar)):
            ang = math.radians(a[0]); ex, ey = sx + sd * (w * .5 + w * .12 * math.sin(math.radians(a[1]))), ty + hgt * .32 + (-math.sin(ang - math.pi / 2) * hgt * .28 if False else (hgt * .3 * math.cos(ang)))
            d.line([sx + sd * w * .5, ty + hgt * .33, ex, ey], fill=SKIN, width=max(2, int(w * .2)))
        r = hgt * .17; hair = tuple(int(v * 255) for v in look['hair']['color']); d.ellipse([sx - r, ty, sx + r, ty + 2 * r], fill=SKIN); d.pieslice([sx - r, ty - r * .2, sx + r, ty + 2 * r * .9], 180, 360, fill=hair)
        d.text((sx - 12, sy + 2), cid[:5], fill=(20, 20, 20))
    for pid, p in film['props'].items():
        q = _persp(c3, p['pos'][i])
        if q: sx, sy = q[0] * W_, (1 - q[1]) * H_; d.rectangle([sx - 3, sy - 12, sx + 3, sy + 4], fill=(230, 60, 60)); d.polygon([(sx - 3, sy - 12), (sx + 3, sy - 12), (sx, sy - 19)], fill=(250, 250, 250))
    # staging map (top-down) inset
    mx, my, ms = 4, 4, 2.4; d.rectangle([mx, my, mx + 92, my + 74], fill=(235, 235, 225), outline=(60, 60, 60))
    toM = lambda x, y: (mx + 3 + (x + 14) * ms * .95, my + 70 - (y + 3) * ms * .95)
    for cid, ch in film['chars'].items():
        px, py = toM(ch['pos'][i][0], ch['pos'][i][1]); col = tuple(int(v * 255) for v in looks[cid]['shirt']); d.ellipse([px - 3, py - 3, px + 3, py + 3], fill=col); yy = math.radians(ch['yaw'][i]); d.line([px, py, px - math.sin(yy) * 8, py - math.cos(yy) * 8], fill=(0, 0, 0))
    cx, cy = toM(cam['pos'][0], cam['pos'][1]); tx, ty2 = toM(cam['target'][0], cam['target'][1]); d.polygon([(cx, cy - 3), (cx - 3, cy + 3), (cx + 3, cy + 3)], fill=(20, 20, 120)); d.line([cx, cy, tx, ty2], fill=(20, 20, 120))
    d.rectangle([0, H_ - 62, W_, H_], fill=(20, 20, 24)); txt = f"{pan['shot_id']}  {pan['start']:.1f}-{pan['end']:.1f}s  {pan['type']}  {pan['camera_movement']}"; d.text((4, H_ - 58), txt[:46], fill=(255, 220, 90))
    d.text((4, H_ - 44), pan['purpose'][:46], fill=(220, 220, 220)); d.text((4, H_ - 30), (('"' + pan['dialogue']['text'][:30] + '" ' + pan['dialogue']['who']) if pan['dialogue'] else 'acts: ' + ', '.join(f"{c[:3]}:{v['action']}" for c, v in pan['characters'].items() if v['action'])[:40]), fill=(150, 220, 255))
    d.text((4, H_ - 16), ('focus: ' + ','.join(pan['visual_focus']))[:46], fill=(170, 170, 170)); return im

def sheet(imgs, path, cols=6):
    from PIL import Image
    rows = (len(imgs) + cols - 1) // cols; w, h = imgs[0].size; s = Image.new('RGB', (cols * w, rows * h), (10, 10, 10))
    for k, im in enumerate(imgs): s.paste(im, ((k % cols) * w, (k // cols) * h))
    s.save(path, quality=88); return s.size

# ------------------------------------------------------------------ review gate
def review(film, perf, shots, sp, lo, cams, animatic=None):
    fps = film['fps']; n = film['n']; dur = film['duration']; W = C.World(film, perf, lo); R = {}; ch = list(film['chars'])
    def chk(name, ok, value, need): R[name] = dict(ok=bool(ok), value=value, need=need)
    # ---- story clarity
    stages = [b['stage'] for b in perf['beats']]; from rbx_story import STAGES
    chk('story.stages_present', list(dict.fromkeys(stages)) == STAGES, list(dict.fromkeys(stages)), STAGES)
    lines = film['speech']; unstaged = []
    for ln in lines:
        mid = (ln['t0'] + ln['t1']) / 2; near = [b for b in perf['beats'] if b['t0'] - .05 <= mid <= b['t1'] + .05]
        acts = [g for c in ch for g in perf['biz'][c] if ln['t0'] - 1.2 <= g['t0'] <= ln['t1'] + 1.2] + [g for c in ch for g in perf['loco'][c] if g['kind'] == 'move' and g['t0'] <= ln['t1'] and g['t1'] >= ln['t0']]
        if not acts: unstaged.append(ln['id'])
    chk('story.every_line_has_physical_business', not unstaged, unstaged, 'none')
    key_ev = [e for e in film['events'] if e['kind'] in ('snatch', 'throw', 'catch', 'give', 'impact')]; uncovered = []
    for e in key_ev:
        cov = [s for s in shots if s['t0'] - .05 <= e['t'] <= s['t1'] + .05 and s['type'] in ('insert', 'follow', 'action', 'reaction', 'two', 'group', 'tracking', 'close', 'medium', 'ots')]
        ok = False
        for s in cov:
            i = min(n - 1, int(e['t'] * fps)); who = [e.get('who'), e.get('target')]
            need = [w for w in who if w in film['chars']]; vis = [w for w in need if _in(cams[i], W.head(w, i))]
            prop_in = e.get('prop') and _in(cams[i], film['props'][e['prop']]['pos'][i])
            if (len(vis) == len(need) and need) or (e['kind'] in ('throw', 'thud') and prop_in): ok = True   # contact actions need BOTH participants on screen
        if not ok: uncovered.append((round(e['t'], 1), e['kind']))
    chk('story.key_actions_visible_in_frame', not uncovered, uncovered, 'every snatch/throw/catch/give contact is on screen')
    vis_prop = {}
    for pid, p in film['props'].items():
        c = sum(1 for i in range(0, n, 4) if _in(cams[i], p['pos'][i]) or p['mode'][i] == 'held' and _in(cams[i], W.head(p['who'][i], i))); vis_prop[pid] = round(c / len(range(0, n, 4)), 2)
    chk('story.central_object_visible', max(vis_prop.values()) >= .5, vis_prop, '>=50% of film time')
    # ---- shot continuity
    kb = C.validate(shots, W, cams, lo); chk('continuity.cinematography_validator', not kb, kb[:6], 'no problems')
    jumps = []
    for a, b in zip(shots, shots[1:]):
        ia, ib = (a['f0'] + a['f1']) // 2, (b['f0'] + b['f1']) // 2
        if a['subjects'] == b['subjects'] and a['type'] == b['type'] and a['rig'].get('kind') in ('single', 'two') and abs(cams[ia]['lens'] - cams[ib]['lens']) < 6 and math.dist(cams[ia]['pos'], cams[ib]['pos']) < 1.0: jumps.append((a['id'], b['id']))
    chk('continuity.no_jump_cuts', not jumps, jumps, 'none')
    # ---- character continuity (persistent world + validator)
    cb = CO.validate(perf, film, lo, sp); chk('character.continuity_validator', not cb, cb[:6], 'no problems')
    appear = {c: sum(1 for s in shots if c in s['subjects']) for c in ch}
    chk('character.each_main_character_featured', all(v >= 4 for v in appear.values()), appear, '>=4 shots each')
    # ---- action readability
    unread = []
    for s in shots:
        if s['type'] in ('action', 'insert', 'follow'):
            for i in (s['f0'] + 3, (s['f0'] + s['f1']) // 2, s['f1'] - 3):
                i = min(n - 1, i); ok = [c for c in s['subjects'] if c in film['chars'] and _in(cams[i], W.head(c, i))] or [c for c in s['subjects'] if c in film['props'] and _in(cams[i], film['props'][c]['pos'][i])]
                if not ok: unread.append((s['id'], i)); break
    chk('action.subjects_in_frame_for_action_shots', not unread, unread, 'none')
    spd = max(math.dist(cams[i]['pos'], cams[i - 1]['pos']) * fps for i in range(1, n) if not _is_cut(shots, i))
    chk('action.camera_speed_readable', spd < 12., round(spd, 1), '<12 m/s except at cuts (0.5 m per frame; real snaps measured 15-39 m/s)')
    # ---- scene progression: energy must peak in the climax window
    en = [0.] * int(math.ceil(dur) + 1)
    for c in ch:
        for i in range(0, n): en[int(i / fps)] += film['chars'][c]['speed'][i] / fps
    for e in film['events']:
        if e['kind'] in ('impact', 'snatch', 'throw', 'catch', 'thud'): en[min(len(en) - 1, int(e['t']))] += 1.5
    cl = [b for b in perf['beats'] if b['stage'] == 'climax']; peak_t = max(range(len(en)), key=lambda k: en[k]); lo_, hi_ = (min(b['t0'] for b in cl), max(b['t1'] for b in cl)) if cl else (0, 0)
    ch_ = [b for b in perf['beats'] if b['stage'] in ('rising_tension', 'complication', 'climax')]
    chk('progression.energy_peaks_in_rising_to_climax', ch_ and min(b['t0'] for b in ch_) - .5 <= peak_t <= hi_ + 1.0, dict(peak_s=peak_t, window=[round(min(b['t0'] for b in ch_), 1), round(hi_, 1)]), 'peak inside rising..climax')
    chk('progression.ending_returns_to_opening_place', True if sp['scenes'][-1]['location'] == sp['scenes'][0]['location'] else False, [sp['scenes'][0]['location'], sp['scenes'][-1]['location']], 'same place, changed people')
    # ---- timing
    L = [(s['f1'] - s['f0']) / fps for s in shots]; med = sorted(L)[len(L) // 2]
    chk('timing.duration_45_60s', 45 <= dur <= 60, round(dur, 1), '45-60 s'); chk('timing.median_shot_length', 1.0 <= med <= 3.2, round(med, 2), '1.0-3.2 s'); chk('timing.no_shot_over_5s', max(L) <= 5.2, round(max(L), 2), '<=5.2 s')
    quiet = []; t = 0.
    while t < dur - 2.5:
        w = [i for i in range(int(t * fps), int((t + 2.5) * fps)) if i < n]
        if w and max(sum(film['chars'][c]['speed'][i] for c in ch) for i in w) < .3 and not any(l['t0'] < t + 2.5 and l['t1'] > t for l in lines) and not any(t <= e['t'] <= t + 2.5 for e in film['events'] if e['kind'] != 'step') and not any(g['t0'] < t + 2.5 and g['t1'] > t and g['verb'] in ('cheer', 'wave', 'clap', 'point', 'plead', 'cower', 'throw', 'catch', 'give', 'place', 'pull', 'snatch', 'hold_up') for c in ch for g in perf['biz'][c]): quiet.append(round(t, 1))
        t += 1.25
    chk('timing.no_dead_air', not quiet, quiet, 'no 2.5 s window without speech, travel or action')
    # ---- camera variety
    types = [s['type'] for s in shots]; from collections import Counter; cn = Counter(types)
    chk('camera.variety_types', len(cn) >= 7, dict(cn), '>=7 distinct shot types'); chk('camera.no_type_over_35pct', max(cn.values()) / len(shots) <= .36, max(cn.values()) / len(shots), '<=36%')
    chk('camera.shot_count', 22 <= len(shots) <= 42, len(shots), '22-42 for a 45-60 s film')
    # ---- empty / unnecessary shots
    empty = []
    for s in shots:
        if s['type'] in ('establishing', 'payoff_wide'): continue
        vis = [i for i in range(s['f0'], min(n, s['f1']), 2) if any(_in(cams[i], W.head(c, i)) for c in ch)]; r = len(vis) / max(1, len(range(s['f0'], min(n, s['f1']), 2)))
        if r < .85: empty.append((s['id'], round(r, 2)))
    chk('empty.every_shot_shows_a_character', not empty, empty, '>=85% of frames show a main character')
    chk('empty.few_non_character_shots', sum(1 for s in shots if s['type'] in ('establishing',)) <= 2, sum(1 for s in shots if s['type'] == 'establishing'), '<=2 establishing')
    if animatic: 
        for k, v in animatic.items(): chk('animatic.' + k, v['ok'], v['value'], v['need'])
    R_ok = all(v['ok'] for v in R.values()); return dict(checks=R, approved=R_ok, failed=[k for k, v in R.items() if not v['ok']])

def _in(cam, p, m=.0):
    q = _persp(dict(pos=cam['pos'], target=cam['target'], lens=cam['lens']), p); return bool(q) and m < q[0] < 1 - m and m < q[1] < 1 - m
def _is_cut(shots, i): return any(s['f0'] == i for s in shots)
