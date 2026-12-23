#!/usr/bin/env python3
"""One story sheet -> screenplay, performance, shots, voice track and a ready engine project. See STORY_SHEET.md.
usage: python3 direct.py <story.json> <engine_dir> [--voices <dir of piper .onnx>] [--mute]    selftest: direct.py --selftest"""
import hashlib, json, math, pathlib, re, shutil, subprocess, sys, tempfile, wave
from concurrent.futures import ThreadPoolExecutor
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from attention import G, direct, flat
from play import GAP, ALIAS, LIB, SLOTS, STAY, Play, bearing, gap_of, r2
from story import lines, orders, problems, tension
load = lambda p: json.load(open(p)); dump = lambda x, p: json.dump(x, open(p, 'w'), indent=1)
WHERE = load(LIB / 'where.json')['places']; RATE = 22050; ROOMS = load(LIB / 'audio.json')['rooms']

_KOKORO = []

def cast_voices(s):
    """Everybody gets a voice that fits the look, and no two people in a story share one."""
    v = load(LIB / 'voices.json'); used, out = set(), {}
    for w, c in [('narrator', s.get('narrator', {})), *s['cast'].items()]:
        mine = c if w == 'narrator' else c.get('voice', {}); pool = v['narrator'] if w == 'narrator' else v['looks'].get(c['look'], v['narrator'])
        name, pitch, pace = next((p for p in pool if p[0] not in used), pool[0])
        if 'kokoro' in mine: name, pitch, pace = mine['kokoro'], mine.get('pitch', 1.0), mine.get('pace', 1.0)
        used.add(name); out[w] = {'kokoro': name, 'pitch': pitch, 'pace': r2(pace * 1.1)}   # a short is told briskly
    return out, v['feel']

def timed_model(folder):
    """The model knows how long it speaks each sound but does not say so. Add that as an output, once."""
    out = folder / 'kokoro-timed.onnx'
    if out.exists(): return out
    try: import onnx   # pip install onnx
    except ImportError: print('NOTE pip install onnx: then captions, cuts and sounds land exactly on the words'); return folder / 'kokoro-v1.0.onnx'
    m = onnx.load(str(folder / 'kokoro-v1.0.onnx')); inside = '/encoder/Gather_output_0'
    if not any(inside in n.output for n in m.graph.node): return folder / 'kokoro-v1.0.onnx'
    m.graph.node.append(onnx.helper.make_node('Identity', [inside], ['duration'])); m.graph.output.append(onnx.helper.make_tensor_value_info('duration', onnx.TensorProto.INT64, [None])); onnx.save(m, str(out)); return out


def kokoro(text, voice, folder, out):
    if not _KOKORO:
        from kokoro_onnx import Kokoro   # pip install kokoro-onnx
        _KOKORO.append(Kokoro(str(timed_model(folder)), str(folder / 'voices-v1.0.bin')))
    speed = max(0.5, min(2, voice['pace'] / voice['pitch'])); lang = 'en-gb' if voice['kokoro'][0] == 'b' else 'en-us'   # the pitch makes it faster: ask for that much slower
    a, sr, sounds = _KOKORO[0].create_timed(text, voice=voice['kokoro'], speed=speed, lang=lang, sentence_pause=0.12, clause_pause=0.04)
    with wave.open(str(out), 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(sr); f.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes())
    starts, fresh = [], True
    for x in sounds:
        if x.phoneme == ' ': fresh = True
        elif fresh: starts.append(x.start); fresh = False
    return starts if len(starts) == len(text.split()) else None


def speak(text, voice, voices, out):
    """Piper line as mono float at RATE; quiet edges trimmed. No voices dir -> silence of a natural length."""
    if not voices: return np.zeros(int(RATE * (0.25 + len(text) / 15))), None
    kept = voices / 'takes' / (hashlib.sha1(json.dumps(['timed', text, voice['kokoro'], voice['pitch'], voice['pace']] if 'kokoro' in voice else [text, voice['model'], voice.get('slow', 1.0)]).encode()).hexdigest()[:16] + '.wav')   # the voice never says a line twice the same way: keep the take, so the timing of a film stays put
    if not kept.exists():
        kept.parent.mkdir(exist_ok=True)
        if 'kokoro' in voice: kept.with_suffix('.json').write_text(json.dumps(kokoro(text, voice, voices / 'kokoro', out)))
        else: subprocess.run(['piper', '-m', str(voices / f"{voice['model']}.onnx"), '-f', str(out), '--length-scale', str(voice.get('slow', 1.0))], input=text.encode(), check=True, capture_output=True)
        shutil.copy(out, kept)
    out = kept
    with wave.open(str(out)) as f: a, sr = np.frombuffer(f.readframes(f.getnframes()), np.int16) / 32768, f.getframerate()
    n = int(len(a) * RATE / sr / voice.get('pitch', 1.0)); a = np.interp(np.linspace(0, len(a) - 1, n), np.arange(len(a)), a)  # pitch: >1 is a child
    loud = np.where(np.abs(a) > 0.015)[0]
    a, first = (a[loud[0]:loud[-1] + 1], loud[0] / RATE) if len(loud) else (a, 0); times = kept.with_suffix('.json'); starts = json.loads(times.read_text()) if times.exists() else None
    return a, starts and [max(0, x / voice.get('pitch', 1.0) - first) for x in starts]   # the sound, and when each word starts (None: not known)

def save(a, path):
    with wave.open(str(path), 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(RATE); f.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes())

def posed(b): return b.get('shot') == 'finale' and len(b['who']) > 2 and not b.get('at') and not any(o.endswith(' in') for _, o in orders(b))


def group(b, where, scale, furniture=()):
    """The last picture is composed, not walked into: two in front, the others where a gap shows their face. Only where the writer gave no "at"."""
    if not posed(b): return
    gift = next(((w, o.split()) for w, o in orders(b) if o.startswith('give')), None)
    big = [w for w in b['who'] if scale[w] >= 0.9]; small = [w for w in b['who'] if scale[w] < 0.9]
    if gift: front = [gift[0], next(x for x in gift[1][1:] if x in b['who'])]
    else: front = (big + small)[:2] if len(big) > 1 else [b['on'], next(w for w in b['who'] if w != b['on'])]
    front.sort(key=lambda w: where(w)[0]); rest = [w for w in b['who'] if w not in front]; low = [w for w in rest if w in small]; tall = [w for w in rest if w in big]
    x, z = max(-0.4, min(0.4, sum(where(w)[0] for w in front) / 2)), max(0.2, min(0.8, sum(where(w)[1] for w in front) / 2)); p, q = (scale[w] for w in front); half = GAP['give'] * ((p + q) / 2 + 0.35 * abs(p - q)) / 2 if gift else 0.8; b['at'] = {front[0]: [r2(x - half), r2(z)], front[1]: [r2(x + half), r2(z)]}
    s = 1 if low and where(low[0])[0] >= x else -1
    if any(gap_of((x + s * 1.42, z + 0.95), f) < f[2] + 0.55 for f in furniture): s = -s   # not among the desks
    for i, w in enumerate(low): b['at'][w] = [r2(x + s * (-1) ** i * 1.42), r2(z + 0.95)] if gift or i else [r2(x), r2(z + 1.25)]   # a child fits before two grown-ups, but not before a gift
    free = [(x, z - 1.35)] if len(tall) == 1 else [(x - 1.15, z - 1.2), (x + 1.15, z - 1.2), (x, z - 1.7)]
    for w in tall: spot = min(free, key=lambda p: gap_of(p, where(w))); free.remove(spot) if len(free) > 1 else None; b['at'][w] = [r2(spot[0]), r2(spot[1])]


def stretches(beats):
    """Beats that are one unbroken performance. A new place, a jump in time or a thing that changes by itself starts another."""
    out = []
    for b in beats:
        last = out[-1][-1] if out else None; jump = not last or b['scene'] != last['scene'] or b.get('time') != last.get('time') or b.get('cut') in ('dip', 'dissolve') or b.get('later') or posed(b)
        out.append([b]) if jump or b.get('prop') else out[-1].append(b)
    return out

def main(story_path, engine, voices):
    s = load(story_path); name = s['name']; looks, outfits = load(LIB / 'looks.json'), load(LIB / 'outfits.json')
    bad = [] if s.get('test') else problems(s)   # a test scene is not a story
    if bad: print('\n'.join('BLOCK ' + b for b in bad)); return 1
    known = set(re.findall(r'^\t([a-z_]+): \(', '\n'.join(f.read_text() for f in pathlib.Path(engine).glob('render/src/*things*.ts')), re.M))
    for p, spec in s.get('props', {}).items():
        if known and spec['thing'] not in known: raise SystemExit(f"{p}: the engine cannot draw a \"{spec['thing']}\". It can: {', '.join(sorted(known))}")
    P = pathlib.Path(engine) / name; keep = P / 'renders'; old = pathlib.Path(tempfile.mkdtemp()) / 'renders'
    if keep.exists(): shutil.move(keep, old)
    shutil.rmtree(P, ignore_errors=True)
    for d in ('shots', 'scenes', 'sound/takes', 'places'): (P / d).mkdir(parents=True)
    if old.exists(): shutil.move(old, keep)
    shutil.copytree(LIB / 'builds', P / 'builds')
    dump({w: {k: v for k, v in {**looks[c['look']], **c.get('change', {})}.items() if k != 'outfit' and v is not None} for w, c in s['cast'].items()}, P / 'cast.json')
    scale = {w: {**looks[c['look']], **c.get('change', {})}.get('height') or 1 for w, c in s['cast'].items()}
    better, moods = cast_voices(s) if voices and (voices / 'kokoro/kokoro-v1.0.onnx').exists() else ({}, {})
    voice_of = lambda w, feel=None: {**better[w], 'pace': r2(better[w]['pace'] * moods.get(feel, 1))} if better else {'model': 'en_US-lessac-medium', **(s.get('narrator', {}) if w == 'narrator' else s['cast'][w].get('voice', {}))}
    beats = [{**b, 'n': i, 'who': list(dict.fromkeys([b['on'], *b.get('with', []), *[w for w, _ in orders(b)]]))} for i, b in enumerate(s['beats'], 1)]
    # every sentence is its own take, spoken at the same time by as many voices as there are cores
    jobs = [(b['n'], j, k, who, part.strip()) for b in beats for j, (who, text, *_) in enumerate(lines(b)) for k, part in enumerate(re.findall(r'[^.!?]+[.!?]*', text))]
    feels = {b['n']: b.get('feel', {}) for b in beats}
    with ThreadPoolExecutor(1 if better else 4) as pool: said = list(pool.map(lambda q: speak(q[4], voice_of(q[3], feels[q[0]].get(q[3])), voices, P / f'sound/takes/raw_{q[0]}_{q[1]}_{q[2]}.wav')[0], jobs))
    takes = {q[:3]: (q[4], a) for q, a in zip(jobs, said)}
    known, memory, offset, visited = {}, {'holds': {}, 'moved': set()}, 0.0, set()   # per place: who stands where and what lies there. That is the continuity
    words, spoken, shots, cuts, slow, board, log, sounds_at = [], [], [], [], [], [], [], []
    heat = tension(s)
    for r, run in enumerate(stretches(beats), 1):
        scene = s['scenes'][run[0]['scene']]; home = known.setdefault(run[0]['scene'], {'at': {}, 'facing': {}, 'lying': {}}); play = Play(s['props'] if 'props' in s else {}, scale, memory); play.furniture = load(LIB / 'furniture.json').get(scene['place'], []); play.room = scene['place'] in ROOMS
        everyone = list(dict.fromkeys(w for b in run for w in b['who'])); first = {w: next(b for b in run if w in b['who']) for w in everyone}; arriving = {}
        composed = posed(run[0]); group(run[0], lambda w: first[w].get('at', {}).get(w) or home['at'].get(w) or scene.get('spots', {}).get(w) or (0, 0.5), scale, play.furniture)
        for w in everyone:   # where each one is when the lights go up
            spot = first[w].get('at', {}).get(w) or home['at'].get(w) or scene.get('spots', {}).get(w) or next(p for p in SLOTS if all(gap_of(p, a.at) > 0.8 for a in play.actors.values()))
            enters = next((a for x, a in orders(first[w]) if x == w), ''); come = re.match(r'(walk|run|sprint) in$', enters)
            if come: arriving[w] = (tuple(spot), come[1]); spot = (spot[0] + (2.6 if spot[0] >= 0 else -2.6), spot[1] - 0.7) if play.room else (spot[0] * 1.5 + (0.9 if spot[0] >= 0 else -0.9), spot[1] - 2.2)
            for a in play.actors.values():   # arms need room: 1.5 m from middle to middle
                if not composed and gap_of(a.at, spot) < 1.5 and abs(a.at[1] - spot[1]) < 0.9: spot = (r2(a.at[0] + math.copysign(1.5, spot[0] - a.at[0])), spot[1])
            play.enter(w, spot, first[w].get('turn', {}).get(w, max(-28, min(28, home['facing'].get(w, 28 if spot[0] < -0.3 else -28 if spot[0] > 0.3 else 0)))))
        for p, w in {p: w for b in run[:1] for p, w in (b.get('prop') or {}).items()}.items():
            memory['holds'].pop(p, None); home['lying'].pop(p, None)
            if w: memory['holds'][p] = w
        for p, w in memory['holds'].items():
            if w in play.actors: play.own(p, w)
        for p, at in {**{p: at for p, at in scene.get('things', {}).items() if p not in memory['moved']}, **home['lying']}.items():
            if p not in play.start_holder: play.own(p, at=at)
        t, fx, spans = 0.0, [], []
        for b in run:
            t0 = t; play.to_lens = b.get('shot') == 'finale'; style = G.get(b.get('shot'), {}); why = b['why']; feel = b.get('feel', {}); acts = b.get('do') or {}
            for w in b['who']:
                now = b.get('from', {}).get(w) or (feel.get(w) if play.actors[w].feel is None else None)
                if now and play.actors[w].feel is None: play.feel(w, now, 0, 'as the scene opens')
            for w, m in b.get('pose', {}).items(): play.act(w, m, [], t0)
            for w, xy in b.get('at', {}).items():
                if first[w] is not b and gap_of(play.actors[w].at, xy) > 0.3: play.actors[w].free = play.go(play.actors[w], max(t0 - (0.3 if b.get('shot') == 'finale' else 0), play.actors[w].free), tuple(xy), 'walk', 'there')
            if b.get('shot') == 'pov':   # whoever is looked at looks back
                seen = play.actors[b['on']]; eyes = next((play.actors[w] for w in b['who'] if w != b['on']), None)
                if eyes: play.face(seen, max(seen.free, t0 - 0.45, 0.02), bearing(seen.at, eyes.at))
            if b.get('shot') == 'finale':   # who only watches turns to the lens at once
                for w in b['who']:
                    a = play.actors[w]
                    if abs(a.facing) > 50 and not a.down and not any('give' in o and w in (x, *o.split()) for x, o in orders(b)): a.free = play.face(a, max(a.free, t0), math.copysign(32, a.facing))
            talk = lines(b); length = sum(len(takes[k][1]) / RATE + 0.14 for k in takes if k[0] == b['n']); quiet = style.get('slow') or b.get('after_line')
            if any(o.split()[0] == 'pick_up' and any(re.search(rf'\b{re.escape(p)}', t.lower()) for p in o.split()[1:]) for _, o in orders(b) for _, t in lines(b)): b['action_first'] = True   # nobody shouts "the key!" before the key is found
            begin = t0 + (0.12 if b.get('action_first') or not quiet else length + 0.2)
            def perform(at):
                if isinstance(acts, dict):
                    todo = {}
                    for w, l in acts.items():
                        if w in arriving and first[w] is b and l and l[0].endswith(' in'):
                            to, how = arriving[w]; a = play.actors[w]; k = play.go(a, max(at - 0.1, 0.02), to, how, 'in'); play.face(a, k, 24 if to[0] < -0.3 else -24 if to[0] > 0.3 else 0); a.free = k; l = l[1:]
                        todo[w] = l
                    return max([play.together(todo, at, why), *[play.actors[w].free for w in todo]])
                return play.one_by_one(acts, at, why)
            before = len(play.acts); say_at = t0 + 0.14
            done = perform(begin) if b.get('action_first') or not quiet else begin
            if b.get('action_first') and len(play.acts) > before: say_at = max(say_at, max(a['cue'] for a in play.acts[before:]) + 0.35)
            for j, (who, text, *to) in enumerate(talk):
                ear = to[0] if to else next((w for w in [b['on'], *b['who']] if w != who and w in play.actors), None)
                begun = say_at; parts = [k for k in takes if k[:2] == (b['n'], j)]
                for k in parts:
                    text1, a = takes[k]; d = len(a) / RATE; ws = text1.split(); size = np.cumsum([0] + [len(w) + 2 for w in ws]); save(a, P / f'sound/takes/{k[0]:02d}_{k[1]}_{k[2]}.wav')
                    words += [[w, round(offset + say_at + d * size[q] / size[-1], 3)] for q, w in enumerate(ws)]; spoken.append({'at': r2(offset + say_at), 'seconds': r2(d), 'who': who, 'text': text1, 'file': f'sound/takes/{k[0]:02d}_{k[1]}_{k[2]}.wav', 'beat': b['n']})
                    if who in play.actors: play.say(who, say_at, d, text1, ear)
                    say_at += d + (0.14 if k != parts[-1] else 0.24)
                if who not in play.actors: play.speech.append({'who': who, 'from': r2(begun), 'to': r2(say_at - 0.24), 'text': text, 'on': None})
            if quiet and not b.get('action_first'): done = perform(max(begin, say_at))
            if b.get('shot') == 'finale':   # the last picture is of faces
                for w in b['who']:
                    a = play.actors[w]
                    if abs(a.facing) > 50 and not a.down: a.free = play.face(a, max(a.free, done) + 0.1, math.copysign(36, a.facing))
            mine = play.acts[before:]
            for a in mine: a['beat'] = b['n']
            if any(a.get('exit') for a in mine): done = max(a['from'] + 1.9 if a.get('exit') else a['to'] for a in mine)   # the story does not wait until somebody has walked out of sight
            for w, f in feel.items():   # a feeling changes when its cause reaches that person, never before
                hit = next((a for a in mine if a['on'] == w), None); own = next((a for a in mine if a['who'] == w and a['verb'] != 'hit'), None); heard = next((x for x in play.speech if x['from'] >= t0 and x['who'] != w), None); speaks = next((x for x in play.speech if x['from'] >= t0 and x['who'] == w), None)
                if hit: at, cause = hit['cue'] + 0.1, f"{hit['who']} {hit['verb'].replace('_', ' ')}s"
                elif speaks and (not own or speaks['from'] < own['from'] + 0.5): at, cause = max(t0 + 0.02, speaks['from'] - 0.1), f"says: {speaks['text']}"
                elif own: at, cause = own['from'] + 0.05, f"{w} decides to {own['verb'].replace('_', ' ')}"
                elif heard: at, cause = heard['from'] + (heard['to'] - heard['from']) * 0.6, f"hears: {heard['text']}"
                else: at, cause = t0 + 0.3, why
                changed = play.feel(w, f, max(at, t0 + 0.02), b.get('causes', {}).get(w, cause))
                if (changed or play.actors[w].start_at and not mine) and not any(a['who'] == w for a in mine) and not any(x['who'] == w and x['from'] >= t0 for x in play.speech): play.show(w, at + 0.05); done = max(done, play.actors[w].free - 0.4)
            if b.get('shot') == 'finale': done = min(done, max([say_at + 0.9, *[a['cue'] + 1.1 for a in mine]]))   # the last picture is held, not left standing
            t = max(say_at + (0.9 if len(b.get('shots', [])) > len(talk) else 0.25 if b.get('shots') else 0.05), done + 0.1, t0 + style.get('min', 1.2), t0 + b.get('hold', 0)); spans.append((b, t0, t))
            key = next((a for a in mine if a['verb'] in ('punch', 'kick', 'push', 'fall', 'throw')), mine[0] if mine else None)
            for e in b.get('fx', []): q = e.split(); fx.append({'effect': q[0], **({'on': q[1]} if len(q) > 1 else {}), **({'colour': q[2]} if len(q) > 2 else {}), 'from': r2(max(0.02, key['cue'] if key else t0 + 0.2))})
            if style.get('slow') and key: slow.append([round(offset + key['cue'] - 0.1, 3), round(offset + min(t - 0.05, key['cue'] + 0.5), 3), 0.45])
        end = r2(t); busy_hands = {w for a in play.acts if a['thing'] for w in (a['who'], a['on'])} | set(play.start_holder.values())
        fight = 'fight' if any(a['verb'] in ('punch', 'kick', 'block', 'guard') for a in play.acts) else 'peace'   # a sword is drawn only for a fight
        worn = [{**{k: v for k, v in o.items() if k != 'when'}, 'name': f"{w}_{o['name']}", 'on': f"{w}.{o['on']}"} for w in everyone for o in outfits.get(looks[s['cast'][w]['look']].get('outfit'), []) if o.get('when', fight) == fight and not (o['on'].startswith('hand_') and w in busy_hands)]
        place = scene['place']; where = f"../places/{place}.json" if (LIB / 'places' / f"{place}.json").exists() else place; light = run[0].get('time', scene['time'])
        scenery = load(LIB / 'places' / f'{place}.json').get('builds', []) if where != place else []
        dump(play.scene(where, light, scenery + worn, fx), P / f'scenes/{r:02d}.json')
        for b, a, z in spans:   # a tall picture holds two abreast: a crowd stands in two rows
            xs = [play.actors[w].where(z - 0.1)[0] for w in b['who'] if w in play.actors]
            if len(xs) > 2 and max(xs) - min(xs) > 2.6 and b.get('shot') in ('finale', 'two', 'triumph', 'orbit'): print(f"NOTE beat {b['n']}: {len(xs)} people stand {max(xs) - min(xs):.1f} m wide and will look tiny; keep it under 2.4 m, some behind the others")
        filmed = direct(play, [{'n': b['n'], 'on': b['on'], 'who': b['who'], 'from': a, 'to': z, 'why': b['why'], 'shot': b.get('shot'), 'hook': b['part'] == 'hook', 'part': b['part'], **{k: b[k] for k in ('insert', 'shots') if k in b}} for b, a, z in spans], end, place not in visited)
        visited.add(place); last_beat = None
        for x in filmed:
            show = WHERE.get(place, {}).get('show')
            if show and x['style'] == 'establish' and x['from'] == 0:   # the one picture that says where we are, creeping in
                (cx, _, cz), (lx, _, lz) = show; px, pz = play.actors[x['who']].where(x['to']) if x['who'] in play.actors else (cx, lz); far = max(1, cz - pz); off = px - (cx + (lx - cx) * far / (cz - lz)); push = math.copysign(min(1, max(0, abs(off) - 0.13 * far)), off)
                show = [[p[0] + push, *p[1:]] for p in show]   # step aside until the one it is about is in the picture
                seen = lambda w, t: (lambda q: abs(q[0] - (show[0][0] + (show[1][0] - show[0][0]) * (cz - q[1]) / (cz - lz))) < 0.17 * max(1, cz - q[1]))(play.actors[w].where(t))
                eye = next((w for w in [x['who'], *play.actors] if w in play.actors and seen(w, x['from'] + 0.1) and seen(w, x['to'])), x['who'])   # whoever is there from the start keeps the lens sharp; the others walk in
                near = lambda f: [r2(p + (q - p) * f) for p, q in zip(*show)]
                x['camera'] = {'keys': [{'at': 0, 'from': near(0), 'look': show[1], 'fov': 40, 'focus': eye}, {'at': 'end', 'from': near(0.1), 'look': show[1], 'fov': 40, 'focus': eye}]}
            tall = place == 'throne_room'   # shortcut: the one hall with room for a far picture, read the ceiling of the place when there are more
            for k in x['camera']['keys'] if place in ROOMS else []:   # in a low room a far picture is mostly ceiling: come nearer and look down a little
                if k.get('framing') in ('wide', 'far', 'whole_body') and x['style'] not in ('impact', 'power'): k.update(framing='wide' if x['style'] in ('establish', 'crane') or tall and k['framing'] != 'whole_body' else 'whole_body', rise=max(k.get('rise', 0), (2.3 if play.room else 1.5) if x['style'] == 'finale' else 1.5 if x['style'] in ('two', 'intro') and play.room else 0.9 if x['style'] == 'establish' or len(k.get('include', [])) > 1 else 0.45))
            b = beats[x['beat'] - 1]; n = f"{len(shots) + 1:02d}_{x['style']}"; opens = x['beat'] != last_beat; last_beat = x['beat']
            cut = 'cut' if not shots or not opens else b.get('cut') or (G[x['style']]['cut'] if x['style'] == b.get('shot') else 'cut')
            grid = lambda v: round(v * 30) / 30; starts = grid(offset + x['from'])   # cuts fall on pictures, and the scene's clock with them
            dump({'scene': f'scenes/{r:02d}.json', 'scene_from': round(starts - grid(offset), 4), 'camera': x['camera']}, P / f'shots/{n}.json')
            shots.append({'name': n, 'file': f'shots/{n}.json', 'starts_at': round(starts, 4)}); hit = cut == 'flash' and x['style'] == 'impact' and x['cue'] - x['from'] > 0.3; cuts.append([round(starts, 4), 'cut' if hit else cut]); cuts += [[round(offset + x['cue'], 4), 'flash']] if hit else []   # white at the blow, not before it
            board.append({'n': len(shots), 'beat': b['n'], 'part': b['part'], 'start': round(offset + x['from'], 2), 'seconds': round(x['to'] - x['from'], 2), 'peak': round(offset + x['cue'], 2), 'scene': b['scene'], 'place': place, 'light': light, 'who': [x['who']], 'shot': x['style'], 'kind': x['kind'],
                'say': [[q['who'], q['text']] for q in spoken if offset + x['from'] - 0.2 <= q['at'] < offset + x['to'] - 0.2], 'do': b.get('do', {}), 'feel': b.get('feel', {}), 'spots': {w: v['at'] for w, v in play.state(x['from'])['people'].items()}, 'camera': x['style'], 'size': x['size'], 'move': x['move'], 'angle': x['angle'], 'cut': cut, 'fx': b.get('fx', []), 'why': x['why'], 'tension': heat[b['n'] - 1]})
            log.append({'shot': n, 'at': round(offset + x['from'], 2), **play.state(x['from'])})
        sounds_at += [{'at': r2(offset + a), 'to': r2(offset + z), 'part': b['part'], 'beat': b['n'], 'tension': heat[b['n'] - 1], 'place': place, 'time': light, 'genre': s.get('genre', 'drama'), 'hush': b.get('hush', b is next((x for x in beats if x['part'] == 'turn'), None))} for b, a, z in spans]
        for a in play.actors.values(): home['at'][a.name] = a.at; home['facing'][a.name] = a.facing
        home['lying'] = {p: at for p, at in play.lying.items()}; memory['moved'] |= set(play.start_holder) | {a['thing'] for a in play.acts if a['thing']}
        memory['holds'] = {**{p: w for p, w in memory['holds'].items() if p not in play.start_holder}, **play.holder}
        dump({'events': [{'id': f'b{b["n"]}', 'part': b['part'], 'from': r2(offset + a), 'to': r2(offset + z), 'because': b.get('because'), 'why': b['why']} for b, a, z in spans], 'acts': play.acts, 'feelings': play.changes, 'speech': play.speech}, P / f'scenes/{r:02d}.events.json')
        offset = round(offset + end, 3)
    for f in (P / 'sound/takes').glob('raw_*'): f.unlink()
    total = np.zeros(int((offset + 0.5) * RATE))
    for v in spoken:
        with wave.open(str(P / v['file'])) as f: a = np.frombuffer(f.readframes(f.getnframes()), np.int16) / 32768
        k = int(v['at'] * RATE); total[k:k + len(a)] += a[:len(total) - k]
    save(total, P / 'sound/voice.wav'); dump(spoken, P / 'voices.json'); dump(sounds_at, P / 'mood.json'); dump(log, P / 'continuity.json')
    json.dump({'voice_seconds': round(offset, 3), 'words': sorted(words, key=lambda w: w[1]), 'measured': bool(voices)}, open(P / 'words.json', 'w'))
    for sc in s['scenes'].values():
        src = LIB / 'places' / f"{sc['place']}.json"
        if src.exists(): dump({k: v for k, v in load(src).items() if k != 'builds'}, P / 'places' / src.name)
    dump({'name': name, 'words': 'words.json', 'cast': 'cast.json', 'hold_after': 0.3, 'fps': 30, 'cut_lead': 0, 'music': 'tune', 'shots': shots}, P / 'short.json')
    dump({'cuts': cuts, 'slow': slow}, P / 'edit.json'); dump(board, P / 'storyboard.json'); shutil.copy(story_path, P / 'story.json')
    md = [f"# {s['title']}", s.get('logline', ''), ''] + [f"- **{k}:** {s[k]}" for k in ('genre', 'want', 'obstacle', 'stakes', 'twist', 'payoff') if s.get(k)] + ['', '## People', ''] + [f"- **{w}**: wants {c.get('want', '?')}; {c.get('trait', '?')}" + (f"; to the others: {c['ties']}" if c.get('ties') else '') for w, c in s['cast'].items()] + ['', '## Screenplay']
    for b in beats: md += ['', f"**{b['n']}. {b['part'].upper()}**" + (f" (because of {b['because']})" if b.get('because') else '') + f" - {s['scenes'][b['scene']]['place']}, tension {heat[b['n'] - 1]}", '; '.join(f'{w} {a}' for w, a in orders(b)) + '. ' + '; '.join(f'{w} feels {f}' for w, f in b.get('feel', {}).items())] + [f'> {l[0].upper()}: {l[1]}' for l in lines(b)]
    md += ['', '## Shots', '', '| # | time | beat | shot | cut | what it is for |', '|---|---|---|---|---|---|'] + [f"| {x['n']} | {x['start']}-{round(x['start'] + x['seconds'], 1)} | {x['beat']} | {x['shot']} on {x['who'][0]} | {x['cut']} | {x['why']} |" for x in board]
    (P / 'SCREENPLAY.md').write_text('\n'.join(md) + '\n')
    if offset > 25.5 and not s.get('long'): print(f'NOTE {offset:.0f} s: test stories stay at 20-25 s (6-7 beats). Drop a beat; "long": true once the short one is approved')
    for x in board: print(f"  {x['n']:2} {x['start']:5.1f}s {x['seconds']:3.1f}s  {x['size']:10} {x['move']:8} {x['angle']:4} {x['who'][0]:9} {x['why'][:70]}")
    for x in flat(board): print('NOTE shots: ' + x)
    print(f"{name}: {len(beats)} beats, {len(board)} shots, {offset:.1f} s, {offset / len(board):.1f} s a shot. Storyboard stills: --stills " + ' '.join(str(x['peak']) for x in board)); return 0

if __name__ == '__main__':
    if '--selftest' in sys.argv:
        here = pathlib.Path(__file__).parent
        for f in ('play.py', 'attention.py', 'story.py'): subprocess.run([sys.executable, str(here / f)], check=True)
        sys.exit(0)
    a = sys.argv[1:]; v = pathlib.Path(a[a.index('--voices') + 1]) if '--voices' in a else None
    sys.exit(main(a[0], a[1], None if '--mute' in a else v))
