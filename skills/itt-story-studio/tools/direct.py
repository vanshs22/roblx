#!/usr/bin/env python3
"""One story sheet -> screenplay, storyboard, voice track and a ready engine project. See STORY_SHEET.md.
usage: python3 direct.py <story.json> <engine_dir> [--voices <dir of piper .onnx>] [--mute]    selftest: direct.py --selftest"""
import json, os, pathlib, re, shutil, subprocess, sys, tempfile, wave
import numpy as np
LIB = pathlib.Path(__file__).resolve().parent.parent / 'library'
load = lambda p: json.load(open(p))
RATE = 22050
PARTS = ['hook', 'setup', 'problem', 'try', 'turn', 'climax', 'payoff']
FACE = {'happy': 'happy', 'joy': 'laugh', 'fear': 'scared', 'terror': 'terrified', 'anger': 'angry', 'annoyed': 'annoyed', 'sad': 'sad', 'cry': 'crying', 'surprise': 'surprised', 'shock': 'shock',
        'proud': 'smug', 'confused': 'thinking', 'brave': 'determined', 'calm': 'smile', 'cold': 'stern', 'worried': 'worried', 'mock': 'mock'}
IDLE = {'happy': 'nod', 'joy': 'laugh', 'fear': 'cower', 'terror': 'recoil', 'anger': 'shake_head', 'shock': 'recoil', 'surprise': 'recoil', 'confused': 'shrug', 'mock': 'laugh'}
SLOTS = [(-0.95, 1.0), (0.95, 1.0), (0.0, -0.6), (-2.3, -0.7), (2.3, -0.7)]
LEN = {'throw': 1.1, 'fall': 1.6, 'get_up': 1.3, 'give': 1.3, 'jump': 0.9, 'punch': 0.75, 'push': 0.95, 'recoil': 0.9}
ARROW = {'left': (-2.4, 0), 'right': (2.4, 0), 'back': (0, -5), 'front': (0, 2), 'away_left': (-6, 2.6), 'away_right': (6, 2.6)}   # x in the scene, z from where the person stands
LANDS = [(-2.4, 2.0), (2.4, 2.0)]

def problems(s):
    """Story lint: is there a story, and can it be read with the sound off?"""
    out = [f'story: "{k}" is empty' for k in ('logline', 'want', 'obstacle', 'stakes', 'twist', 'payoff') if not s.get(k)]
    seen = [b.get('part') for b in s['beats']]
    out += [f'story: no beat has "part": "{p}"' for p in PARTS if p not in seen]
    order = [PARTS.index(p) for p in seen if p in PARTS]
    if order != sorted(order): out.append('story: parts are out of order: ' + ' > '.join(map(str, seen)))
    used = {}
    for name, c in s['cast'].items():
        if c['look'] in used: out.append(f'cast: {name} and {used[c["look"]]} share the look "{c["look"]}"; give each person their own')
        used[c['look']] = name
    G = load(LIB / 'grammar.json')
    last = None
    for i, b in enumerate(s['beats'], 1):
        w = f'beat {i}'
        if b['shot'] not in G: out.append(f'{w}: shot "{b["shot"]}" is not one of {", ".join(k for k in G if k[0] != "_")}'); continue
        if not b.get('do') and not b.get('prop'): out.append(f'{w}: nothing happens ("do" is empty); a viewer without sound sees a still')
        if not b.get('feel'): out.append(f'{w}: nobody feels anything ("feel" is empty)')
        out += [f'{w}: feeling "{f}" is not one of {", ".join(FACE)}' for f in b.get('feel', {}).values() if f not in FACE]
        if not b.get('why'): out.append(f'{w}: "why" is empty; a shot without a reason is cut')
        if (b['shot'], b['on']) == last: out.append(f'{w}: same shot on the same person twice in a row')
        last = (b['shot'], b['on'])
        out += [f'{w}: {len(l.split())} words is too long for one picture (12 at most)' for _, l in lines(b) if len(l.split()) > 12]
    return out

def lines(b):
    say = b.get('say') or []
    return [say] if say and isinstance(say[0], str) else say

def speak(text, voice, voices, tmp):
    """Piper line as mono float at RATE; quiet edges trimmed. No voices dir -> silence of a natural length."""
    if not voices: return np.zeros(int(RATE * (0.25 + len(text) / 15)))
    out = tmp / 'l.wav'
    subprocess.run(['piper', '-m', str(voices / f"{voice['model']}.onnx"), '-f', str(out), '--length-scale', str(voice.get('slow', 1.0))], input=text.encode(), check=True, capture_output=True)
    with wave.open(str(out)) as f: a, sr = np.frombuffer(f.readframes(f.getnframes()), np.int16) / 32768, f.getframerate()
    n = int(len(a) * RATE / sr / voice.get('pitch', 1.0)); a = np.interp(np.linspace(0, len(a) - 1, n), np.arange(len(a)), a)  # pitch: >1 is a child
    loud = np.where(np.abs(a) > 0.015)[0]
    return a[loud[0]:loud[-1] + 1] if len(loud) else a

def main(story_path, engine, voices):
    s = load(story_path); name = s['name']; G = load(LIB / 'grammar.json'); looks, outfits = load(LIB / 'looks.json'), load(LIB / 'outfits.json')
    bad = problems(s)
    if bad: print('\n'.join('BLOCK ' + b for b in bad)); return 1
    P = pathlib.Path(engine) / name; shutil.rmtree(P, ignore_errors=True)
    for d in ('shots', 'sound', 'places'): (P / d).mkdir(parents=True)
    shutil.copytree(LIB / 'builds', P / 'builds')
    cast = {w: {k: v for k, v in {**looks[c['look']], **c.get('change', {})}.items() if k != 'outfit' and v is not None} for w, c in s['cast'].items()}
    json.dump(cast, open(P / 'cast.json', 'w'), indent=1)
    voice_of = lambda w: {'model': 'en_US-lessac-medium', **({} if w == 'narrator' else s['cast'][w].get('voice', {})), **(s.get('narrator', {}) if w == 'narrator' else {})}
    tmp = pathlib.Path(tempfile.mkdtemp()); t = 0.0; words, track, shots, cuts, slow, board = [], [], [], [], [], []
    pos, turn, holder, ground = {}, {}, {}, {}   # carried from beat to beat: that is the continuity
    scene_was = None
    for i, b in enumerate(s['beats'], 1):
        g = G[b['shot']]; scene = s['scenes'][b['scene']]
        if b['scene'] != scene_was: pos, turn, ground = {}, {}, {}; scene_was = b['scene']
        who = list(dict.fromkeys([b['on'], *b.get('with', [])]))
        for w, xy in b.get('at', {}).items(): pos[w] = tuple(xy); turn[w] = 28 if xy[0] < -0.3 else -28 if xy[0] > 0.3 else 0
        for w in who:
            if w not in pos:
                pos[w] = tuple(scene.get('spots', {}).get(w) or next(p for p in SLOTS if p not in pos.values()))
                turn[w] = 28 if pos[w][0] < -0.3 else -28 if pos[w][0] > 0.3 else 0
        for p, w in (b.get('prop') or {}).items():   # hand out or take away (null) before anybody acts
            holder[p] = w; ground.pop(p, None)
            if w is None: holder.pop(p)
        # words and voice
        at = 1.45 if b.get('action_first') else 0.12; talk = []
        for speaker, text in lines(b):
            for part in re.findall(r'[^.!?]+[.!?]*', text):   # a take per sentence, so a word never lands in a pause
                a = speak(part.strip(), voice_of(speaker), voices, tmp); d = len(a) / RATE
                ws = part.split(); size = np.cumsum([0] + [len(w) + 2 for w in ws])
                words += [[w, round(t + at + d * size[k] / size[-1], 3)] for k, w in enumerate(ws)]
                track.append((t + at, a))
                if speaker != 'narrator': talk.append((speaker, at, d))
                at += d + 0.14
        # actions: on the slow shots they wait for the line to end, so slow motion never bends the voice
        start = 0.1 if b.get('action_first') else at if g.get('slow') or b.get('after_line') else 0.15
        figs, builds, things, sounds, moves_len, flights = [], [], [], [], 0.0, []
        for w in who:
            feel = b['feel'].get(w); m = [{'at': 0, 'move': b.get('pose', {}).get(w, 'stand')}]; k = start; here = pos[w]
            for act in b.get('do', {}).get(w, []) or ([IDLE.get(feel, 'shift')] if not any(x[0] == w for x in talk) else []):
                verb, *arg = act.split(); arg = arg[0] if arg else None
                spot = lambda a, gap=1.5: (ARROW[a][0], here[1] + ARROW[a][1]) if a in ARROW else (pos[a][0] + (gap if here[0] > pos[a][0] else -gap), pos[a][1] + 0.05)
                if verb in ('walk', 'run'):
                    if arg == 'in': dest = here; pos[w] = (here[0] * 2, here[1] - 2.6); k = 0  # from upstage toward the lens, so the face is seen
                    else: dest = spot(arg)
                    speed = 1.6 if verb == 'walk' else 4.2; far = abs(dest[0] - pos[w][0]) + abs(dest[1] - pos[w][1])
                    end = {'at': round(k, 2), 'move': verb, 'to': list(dest), 'facing': 28 if dest[0] < 0 else -28, 'speed': speed}; m.append(end)
                    here_start = pos[w]; pos[w] = tuple(dest) if arg != 'in' else dest; turn[w] = end['facing']; here = here_start; k += far / speed * (0.5 if (arg or '').startswith('away_') else 1) + 0.1   # someone leaving is out of the picture halfway
                elif verb == 'give':
                    thing = next(p for p, h in holder.items() if h == w); m.append({'at': round(k, 2), 'move': 'hand_over', 'thing': thing, 'who': arg}); flights.append((thing, w, arg, None)); k += LEN['give']
                elif verb == 'throw':
                    thing = next(p for p, h in holder.items() if h == w); m.append({'at': round(k, 2), 'move': 'throw'})
                    flights.append((thing, w, None, k + 0.38)); k += LEN['throw']
                elif verb == 'fall': m += [{'at': round(k, 2), 'move': 'recoil'}, {'at': round(k + 0.5, 2), 'move': 'lie_down'}]; k += LEN['fall']
                elif verb == 'get_up': m[0]['move'] = 'sit'; m.append({'at': round(k, 2), 'move': 'stand'}); k += LEN['get_up']
                elif verb in ('look', 'point'): m.append({'at': round(k, 2), 'move': verb, 'target': [ARROW[arg][0], 1.3, here[1] + ARROW[arg][1]] if arg in ARROW else arg}); k += 0.7
                else: m.append({'at': round(k, 2), 'move': 'crouch' if verb == 'duck' else verb}); k += LEN.get(verb, 1.0)
            for sp, a, d in talk:
                if sp == w: m.append({'at': round(a, 2), 'move': 'talk', 'for': round(d, 2)})
            moves_len = max(moves_len, k)
            face = FACE.get(feel, 'smile'); f = [[0, FACE[b['from'][w]] if w in b.get('from', {}) else face]]
            if w in b.get('from', {}): f.append([round(start + 0.25, 2), face])
            f += [x for sp, a, d in talk if sp == w for x in ([round(a, 2), 'talk', round(d, 2)],)]
            figs.append({'who': w, 'at': list(here), 'facing': b.get('turn', {}).get(w, turn[w]), 'moves': sorted(m, key=lambda x: x['at']), 'faces': sorted(f, key=lambda x: x[0])})
            builds += [{**o, 'name': f"{w}_{o['name']}", 'on': f"{w}.{o['on']}"} for o in outfits.get(looks[s['cast'][w]['look']].get('outfit'), [])]
        length = max(at + 0.1, moves_len + 0.15, g['min'], b.get('hold', 0))
        gone = {}
        for p, giver, taker, fly in flights:
            if fly is not None: gone[p] = (giver, fly)
        for p, w in holder.items():
            if w in who and p not in gone: things.append({'thing': s['props'][p]['thing'], 'name': p, 'held_by': w, 'hand': 'left' if pos[w][0] < 0 else 'right', **({'scale': s['props'][p]['scale']} if 'scale' in s['props'][p] else {})})
        flying = []
        for p, giver, taker, fly in flights:
            if fly is None: holder[p] = taker; continue
            x0 = next(f['at'] for f in figs if f['who'] == giver)[0]; land = LANDS[1] if x0 < 0 else LANDS[0]
            flying.append((p, giver, fly, x0, land)); holder.pop(p); ground[p] = land
        if g.get('snap') and cast[b['on']].get('height', 1) < 0.9: g = {**g, 'a': 'whole_body', 'b': 'waist_up'}   # a child's head is most of the body: chest_up cuts it
        if looks[s['cast'][b['on']]['look']].get('hat', {}).get('kind') in ('crown', 'top_hat') and g['b'] == 'chest_up' and not g.get('snap'): g = {**g, 'b': 'waist_up', 'a': 'whole_body'}   # room for the crown
        cam = {'on': b['on'], 'framing': g['a'], 'side': g['side'], 'rise': g['rise']}
        shown = [p for p, w in holder.items() if w == b['on']]   # what the subject holds belongs in the picture
        leaves = [w for w in who if any('away_' in x for x in b.get('do', {}).get(w, []))]
        if b['on'] in leaves and len(who) > 1: cam['on'] = next(w for w in who if w not in leaves); shown = []   # stay with the one left behind; never chase into a wall
        seen = [w for w in who if w not in leaves] + shown
        inc = {'include': seen} if (len(seen) > 1 and g['a'] in ('wide', 'far', 'whole_body')) or shown else {}
        k0 = {'at': 0, **cam, **inc}; k1 = {'at': 'end', **cam, 'framing': g['b'], 'side': g.get('to_side', g['side'] * 0.6), **(inc if g['b'] in ('wide', 'far', 'whole_body') or shown else {})}
        def emit(suffix, figs, things, builds, dur, cut, keys):
            nonlocal t
            effects = [{'effect': e.split()[0], **({'on': e.split()[1]} if len(e.split()) > 1 else {}), **({'colour': e.split()[2]} if len(e.split()) > 2 else {}), 'from': round(min(start, dur - 0.2), 2)} for e in b.get('fx', [])]
            grounded = [{'build': s['props'][p].get('build', 'parcel'), 'name': p + '_down', 'at': list(xy)} for p, xy in ground.items() if not any(f[0] == p for f in flying)]
            shot = {'place': f"../places/{scene['place']}.json" if (LIB / 'places' / f"{scene['place']}.json").exists() else scene['place'], 'time': b.get('time', scene['time']), 'figures': figs, 'things': things, 'builds': builds + grounded, 'effects': effects, 'camera': {'keys': keys}}
            n = f'{i:02d}_{b["shot"]}{suffix}'; json.dump({k: v for k, v in shot.items() if v}, open(P / f'shots/{n}.json', 'w'), indent=1)
            shots.append({'name': n, 'file': f'shots/{n}.json', 'starts_at': round(t, 3)}); cuts.append([round(t, 3), cut]); t += dur
        t0 = t; cut = b.get('cut', g['cut']) if i > 1 else 'cut'
        if flying:   # a throw is two pictures: the wind-up with the thing in the hand, then the thing in the air (cut on action)
            p, giver, fly, x0, land = flying[0]
            up = things + [{'thing': s['props'][p]['thing'], 'name': p, 'held_by': giver, 'hand': 'left' if x0 < 0 else 'right'}]
            emit('a', figs, up, builds, fly, cut, [k0, {**k1, 'framing': g['a']}])
            later = [{**f, 'moves': [{'at': 0, 'move': 'stand'}] + ([{'at': 0.15, 'move': 'crouch'}] if 'duck' in b.get('do', {}).get(f['who'], []) else [{'at': 0.1, 'move': 'shift'}]), 'faces': [[0, f['faces'][-1][1]]]} for f in figs]
            air = {'build': s['props'][p].get('build', 'parcel'), 'name': p + '_air', 'at': [x0 * 0.6, round(pos[giver][1], 2)], 'moves': [{'at': 0, 'move': 'fly', 'height': 1.9, 'to': [land[0], land[1]], 'speed': 3.4}, {'at': 0.85, 'move': 'fly', 'height': 0, 'speed': 5}]}
            wide = {'on': b['on'], 'framing': 'wide', 'side': -g['side'] or 34, 'rise': 0.7, 'include': who}
            emit('b', later, things, builds + [air], max(1.5, length - fly), 'cut', [{'at': 0, **wide}, {'at': 'end', **wide, 'side': wide['side'] * 0.5}])
            if g.get('slow'): slow.append([round(t0 + fly + 0.05, 3), round(t0 + fly + 0.65, 3), 0.45])
        else:
            keys = [k0, k1]
            if g.get('snap'): z = min(start + 0.2, length * 0.5); keys = [k0, {**k0, 'at': round(z, 2), 'side': g['side'] + 5}, {**k1, 'at': round(z + 0.16, 2)}, {**k1, 'side': g['side'] - 7}]
            emit('', figs, things, builds, length, cut, keys)
            if g.get('slow'): slow.append([round(t0 + start + 0.15, 3), round(min(t - 0.05, t0 + start + 0.85), 3), 0.45])
        board.append({'n': i, 'part': b['part'], 'start': round(t0, 2), 'seconds': round(t - t0, 2), 'peak': round(t0 + (min((t - t0) * 0.85, start + 0.55) if not flying else flying[0][2] + 0.45), 2), 'scene': b['scene'], 'place': scene['place'], 'light': b.get('time', scene['time']), 'who': who, 'spots': {f['who']: f['at'] for f in figs},
            'do': b.get('do', {}), 'feel': b['feel'], 'shot': b['shot'], 'camera': f"{g['a']} > {g['b']}, side {g['side']}, rise {g['rise']}" + (', snap zoom' if g.get('snap') else '') + (', slow motion' if g.get('slow') else ''), 'say': lines(b), 'fx': b.get('fx', []), 'cut': cut, 'why': b['why']})
    total = np.zeros(int((t + 0.5) * RATE))
    for at, a in track: k = int(at * RATE); total[k:k + len(a)] += a[:len(total) - k]
    with wave.open(str(P / 'sound/voice.wav'), 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(RATE); f.writeframes((np.clip(total, -1, 1) * 32767).astype(np.int16).tobytes())
    json.dump({'voice_seconds': round(t, 3), 'words': words, 'measured': bool(voices)}, open(P / 'words.json', 'w'))
    for sc in s['scenes'].values():
        src = LIB / 'places' / f"{sc['place']}.json"
        if src.exists(): shutil.copy(src, P / 'places')
    json.dump({'name': name, 'words': 'words.json', 'cast': 'cast.json', 'hold_after': 0.3, 'fps': 30, 'cut_lead': 0, 'music': 'tune', 'shots': shots}, open(P / 'short.json', 'w'), indent=1)
    json.dump({'cuts': cuts, 'slow': slow}, open(P / 'edit.json', 'w'), indent=1); json.dump(board, open(P / 'storyboard.json', 'w'), indent=1); shutil.copy(story_path, P / 'story.json')
    md = [f"# {s['title']}", s['logline'], ''] + [f"- **{k}:** {s[k]}" for k in ('want', 'obstacle', 'stakes', 'twist', 'payoff')] + ['', '## Screenplay']
    for r in board: md += ['', f"**{r['n']}. {r['part'].upper()}** - {r['place']}, {r['light']} ({r['start']}s, {r['seconds']}s)", '; '.join(f"{w} {', '.join(a)}" for w, a in r['do'].items()) + '. ' + '; '.join(f'{w} feels {f}' for w, f in r['feel'].items())] + [f'> {w.upper()}: {l}' for w, l in r['say']]
    md += ['', '## Storyboard', '', '| # | time | shot | camera | cut | effects | why |', '|---|---|---|---|---|---|---|'] + [f"| {r['n']} | {r['start']}-{round(r['start'] + r['seconds'], 1)} | {r['shot']} on {r['who'][0]} | {r['camera']} | {r['cut']} | {', '.join(r['fx']) or '-'} | {r['why']} |" for r in board]
    (P / 'SCREENPLAY.md').write_text('\n'.join(md) + '\n'); shutil.rmtree(tmp)
    print(f"{name}: {len(board)} beats, {t:.1f} s. Storyboard stills: --stills " + ' '.join(str(r['peak']) for r in board)); return 0

if __name__ == '__main__':
    if '--selftest' in sys.argv:
        b = lambda p, **k: {'part': p, 'shot': 'talk', 'on': 'a', 'do': {'a': ['nod']}, 'feel': {'a': 'happy'}, 'why': 'x', **k}
        good = {'logline': 'x', 'want': 'x', 'obstacle': 'x', 'stakes': 'x', 'twist': 'x', 'payoff': 'x', 'cast': {'a': {'look': 'king'}}, 'beats': [b(p, shot='talk' if i % 2 else 'react') for i, p in enumerate(PARTS)]}
        assert problems(good) == [], problems(good)
        assert len(problems({**good, 'want': '', 'beats': good['beats'][:-1]})) == 2
        assert any('share the look' in x for x in problems({**good, 'cast': {'a': {'look': 'king'}, 'b': {'look': 'king'}}}))
        print('selftest ok'); sys.exit(0)
    a = sys.argv[1:]; v = pathlib.Path(a[a.index('--voices') + 1]) if '--voices' in a else None
    sys.exit(main(a[0], a[1], None if '--mute' in a else v))
