"""Story-to-scene director: free-text story (or beat list) -> canonical scene JSON. Pure python (no bpy).
understanding -> scene planning -> kit selection -> staging -> action/gesture -> camera coverage (rbx_camdir) -> lighting -> audio/subtitles.
Deterministic for (story, seed). Different stories pick different kits because kit choice is semantic (keywords) then varied by hash."""
import re, hashlib, json, math, random
import rbx_design, rbx_cam, rbx_camdir as CD

# keyword -> candidate kit presets (first group that matches wins per sentence; candidates rotate by hash so repeats vary)
LOCS = [
 (r'basketball|hoop|\bcourt\b', ['basketball_court']), (r'stadium|colosseum|arena|tournament|duel', ['arena', 'stadium']), (r'stage|concert|performance', ['stage']),
 (r'football|soccer|pitch|track|sports? ?(field|ground)|playground', ['sports_ground', 'football_ground']),
 (r'classroom|lesson|teacher|homework', ['classroom']), (r'corridor|hallway|locker', ['corridor']), (r'cafeteria|canteen|lunch ?room', ['cafeteria']),
 (r'library|academy|spellbook|study hall', ['library']), (r'school|courtyard|campus|bell rang', ['school_courtyard']),
 (r'kitchen|cook|breakfast', ['kitchen']), (r'bedroom|bed\b|sleep|wake up|woke', ['bedroom']), (r'living room|sofa|couch|apartment|at home|home', ['living_room', 'apartment_interior']),
 (r'garden|backyard|flowers', ['garden']), (r'restaurant|dinner|menu|waiter', ['restaurant']), (r'cafe|coffee', ['cafe']), (r'office|meeting|desk job|boss', ['office']),
 (r'\bmall\b|shopping centre|shopping center', ['mall']), (r'shop|store|buy|bought|market', ['shop_interior', 'commercial_street']),
 (r'castle|king|queen|knight|throne', ['castle']), (r'village|medieval|tavern|peasant', ['medieval_village']), (r'forest|woods|elf|fairy', ['fantasy_forest']),
 (r'mountain|cliff|summit', ['mountain']), (r'cave|dungeon|tunnel', ['cave']), (r'dragon|beast|creature|monster|lair|den\b', ['creature_den']),
 (r'alley|back ?street', ['alley']), (r'parking|garage|car park', ['parking_area']), (r'crossing|intersection|traffic', ['intersection']),
 (r'entrance|doorway|front door|lobby', ['building_entrance']), (r'street|road|sidewalk|city|downtown|town', ['city_street', 'commercial_street']), (r'park\b|picnic|lake', ['park']),
 (r'neighbou?rhood|suburb|house\b', ['residential_street']),
]
TOD = [(r'night|midnight|dark|moon|neon|stars', 'night'), (r'sunset|dusk|evening', 'sunset'), (r'dawn|sunrise|morning|golden', 'golden_hour'), (r'rain|storm|cloud|grey|gray|overcast', 'cloudy'), (r'noon|sunny|afternoon|bright|day', 'sunny')]
ACT = [(r'sprint|run|ran|rush|flee|fled|chase|chased|race', 'run'), (r'fight|punch|hit|attack|battle|duel|strike|kick', 'fight'), (r'walk|stroll|head(ed)? (to|towards)|enter|arrive|approach', 'walk'),
       (r'jump|leap|dodge|dive', 'jump'), (r'dance|celebrate|cheer|win|won|victory', 'cheer'), (r'wave|greet|hello|hi\b', 'wave'), (r'point|show|look at|notice', 'point'),
       (r'sit|sat|chat|talk|eat|ate|read|study', 'sit'), (r'fall|fell|trip|collapse', 'fall')]
EMO = [(r'angry|furious|shout|yell|mad|rage', 'angry'), (r'scared|afraid|terrified|fear|panic|shock|gasp|surpris|sudden', 'shocked'), (r'sad|cry|tears|lonely|lost', 'sad'), (r'happy|joy|laugh|smile|excite|cheer|win|won', 'happy'),
       (r'worried|nervous|anxious|late', 'worried'), (r'smirk|plan|trick|scheme|sneak', 'smirk'), (r'determined|brave|ready|stand|resolve', 'determined')]
STOP = set('The A An It He She They We I Then After Before When While But And As Suddenly Later Meanwhile One That This There Here His Her Their Inside Outside At In On Next Soon Now Finally Once Every Each Something Everyone Nobody'.split())
MUSIC = {'happy': ('bright', 124), 'sad': ('soft', 70), 'angry': ('tense', 140), 'shocked': ('tense', 130), 'determined': ('epic', 120), 'smirk': ('sneaky', 100), 'worried': ('tense', 96), 'neutral': ('calm', 90)}
SPEED = {'walk': 1.4, 'run': 3.6}
CLIP = {'run': 'Jog_Fwd_Loop', 'walk': 'Walk_Loop', 'fight': 'Punch_Jab', 'jump': 'Jump_Loop', 'cheer': 'Idle_Loop', 'wave': 'Idle_Loop', 'point': 'Idle_Loop', 'sit': 'Idle_Talking_Loop', 'fall': 'Jump_Loop'}

def _h(*a): return int(hashlib.sha1('|'.join(map(str, a)).encode()).hexdigest()[:8], 16)
def _first(table, text, default=None):
    best = None
    for pat, v in table:
        m = re.search(pat, text, re.I)
        if m and (best is None or m.start() < best[0]): best = (m.start(), v)
    return best[1] if best else default

def parse(story):
    """Story text -> beats. Dialogue: Name: "..."  or  "...," Name said.  Sentences without quotes are narration/action."""
    sents = [s.strip() for s in re.split(r'(?<=[.!?])\s+(?=[A-Z"])|\n+', story.strip()) if s.strip()]
    names = []
    for s in sents:
        s = re.sub(r'["“][^"”]+["”]', ' ', s)  # names come from narration, never from inside quoted speech
        for m in re.finditer(r'\b([A-Z][a-z]{2,})\b', s):
            n = m.group(1)
            if n in STOP or n in names or _first(LOCS, n.lower()) or _first(TOD, n.lower()): continue
            if m.start() > 0 or re.match(rf'{n}\b\s*(:|said|asked|ran|walked|looked|smiled|was|had|sprinted|waved|jumped|cheered|fought|won)', s): names.append(n)
    names = names[:5] or ['Kai', 'Mia']
    beats = []; loc = None; tod = None; last = None
    for s in sents:
        q = re.findall(r'["“]([^"”]+)["”]', s); plain = re.sub(r'["“][^"”]+["”]', ' ', s)
        who = [n for n in names if re.search(rf'\b{n}\b', plain)]
        sp = re.search(r'\b(' + '|'.join(names) + r')\b\s+(said|asked|shouted|yelled|whispered|replied)|(said|asked|shouted|yelled|whispered|replied)\s+(' + '|'.join(names) + r')\b', plain); spk = (sp.group(1) or sp.group(4)) if sp else None
        nl = next((v for pat, v in LOCS if re.search(pat, plain.lower())), None); nt = _first(TOD, plain.lower())
        beats.append(dict(text=s, loc=nl, tod=nt, who=who, act=_first(ACT, plain.lower()), emo=_first(EMO, s.lower()), lines=q, speaker=(spk or (who[0] if who else None))))
        if q and not who and last: beats[-1]['speaker'] = last
        if who: last = who[0]
    return names, beats

def plan(story, seed=1, fps=12, target_s=None, lights=True):
    names, beats = parse(story); rnd = random.Random(_h(story, seed))
    looks = rbx_design.distinct_roster(len(names), seed0=1000 + _h(story, seed) % 5000)
    chars = [dict(id=n.lower(), name=n, asset='char.roblox_r15', design=dict(seed=l['seed'], archetype=l['archetype'])) for n, l in zip(names, looks)]
    H = {c['id']: looks[i].get('height', 1.) for i, c in enumerate(chars)}
    reg = {a['preset']: a['id'] for a in json.load(open(__file__.replace('renderers/blender/rbx_director.py', 'asset_registry/registry.json')))['assets'] if a.get('preset')}
    locs, shots, subs, voice, sfx = [], [], [], [], []; used = []; cur = None; curtod = 'sunny'; t = 0.; pos = {}; prev_types = []; mood = 'neutral'; idx = 0
    def new_loc(cands, tod):
        pick = [c for c in cands if c not in used] or cands; k = pick[_h(story, seed, len(locs)) % len(pick)]; used.append(k)
        return dict(id=f'L{len(locs)}', kit=reg[k], preset=k, time_of_day=tod, seed=1 + _h(story, seed, k) % 997, layout=[], paths=[[-4, 1, 4, 5, 3]])
    def add(sh, dur_s, acts, typ, cam, extra=None):
        nonlocal t
        st = shots[-1]['start'] + shots[-1]['dur'] if shots else 0; dd = max(2, round(dur_s * fps)); sh = dict(id=f's{len(shots)}_{typ}', location=cur['id'], type=typ, start=st, dur=dd, camera=cam, actors=acts); shots.append(sh); t = (st + dd) / fps; return sh
    for bi, b in enumerate(beats):
        nl = b['loc']; ntod = b['tod'] or curtod; first = cur is None
        if nl and (first or nl[0] not in (cur['preset'], ) and nl[0] not in [k for k in used[-1:]]):
            cands = nl
            if first or cur['preset'] not in cands: cur = new_loc(cands, ntod); locs.append(cur); first = True; curtod = ntod; pos = {}
        if cur is None: cur = new_loc(['city_street'], ntod); locs.append(cur); first = True
        if b['tod'] and b['tod'] != cur['time_of_day'] and not first: cur['time_of_day'] = b['tod']
        emo = b['emo'] or 'neutral'; mood = emo if b['emo'] else mood
        who = b['who'][:2] or ([b['speaker']] if b['speaker'] else names[:2][:1 + (bi % 2)]); who = [w for w in who if w]
        ids = [w.lower() for w in who]
        if first:  # establishing shot on every new location, actors already in it or still empty (reveals set), then continue
            sh = add(None, 2.0, [], 'establishing', CD.establish((0, 3), high=(len(locs) % 2 == 0))); sfx.append(dict(t=round(t - 2., 2), kind='ambience', loc=cur['preset']))
        if len(ids) == 1 and b['act'] in ('run', 'walk') or (b['act'] in ('run', 'walk')):
            who1 = ids[0] if ids else chars[0]['id']; sp = SPEED[b['act']]; d = 2.6 if b['act'] == 'run' else 3.0; sgn = 1 if rnd.random() < .5 else -1
            p0 = [-sgn * 2.6, 3.0 + rnd.uniform(-.4, .6), 0]; yaw = -sgn * 90 + 180 if False else (180 + sgn * 38); vel = [sgn * sp * .85, -.25 * sp, 0] if False else [sgn * sp * .8, -.3 * sp * .5, 0]
            # walk direction faces motion; cheat yaw toward camera for face visibility
            ym = math.degrees(math.atan2(-vel[0], vel[1])); ya = ym + (180 - ym) * .0
            pos[who1] = [p0[0] + vel[0] * d, p0[1] + vel[1] * d, 0]
            acts = [dict(who=who1, pos=p0, yaw=round(180 + sgn * 40, 1), vel=vel, clip=CLIP[b['act']], emotion=emo)]
            cam = CD.track(p0, vel, d, 180 + sgn * 40, H[who1], 'medium'); add(None, d, acts, 'tracking', cam); sfx.append(dict(t=round(t - d, 2), kind='footsteps_' + b['act'], dur=d))
            if b['act'] == 'run' and bi + 1 < len(beats): sfx.append(dict(t=round(t - d, 2), kind='whoosh'))
        elif b['act'] in ('fight', 'jump', 'fall', 'cheer', 'wave', 'point') and ids:
            a = ids[0]; ba = ids[1] if len(ids) > 1 else None; pa = pos.get(a, [-1.0, 3.0, 0]); pb = [1.0, 3.2, 0] if ba else None
            ya = 180 + (35 if ba else 0); yb = 180 - 35
            acts = [dict(who=a, pos=pa, yaw=ya, clip=CLIP[b['act']], emotion=emo, gesture=b['act'] if b['act'] in ('cheer', 'wave', 'point', 'fall') else None)]
            if ba: acts.append(dict(who=ba, pos=pb, yaw=yb, clip='Hit_Chest' if b['act'] == 'fight' else 'Idle_Loop', emotion='shocked' if b['act'] == 'fight' else emo))
            for ac in acts:
                if ac.get('gesture') is None: ac.pop('gesture', None)
            if b['act'] == 'fight' and ba:
                add(None, 1.4, acts, 'group', CD.two_shot(pa, pb, H[a], H[ba])); sfx.append(dict(t=round(t - 1.0, 2), kind='punch'))
                add(None, 1.6, [dict(acts[0], clip='Punch_Cross')] + acts[1:], 'low', CD.low_angle(pa, ya, H[a])); sfx.append(dict(t=round(t - 1.2, 2), kind='punch'))
                add(None, 1.2, [acts[0]] + [dict(acts[1], clip='Hit_Chest')], 'reaction', CD.toward_cam(pb, yb, 'close', H[ba], 0)); sfx.append(dict(t=round(t - 1.0, 2), kind='hit'))
            else:
                add(None, 2.2, acts, 'medium' if len(acts) == 1 else 'group', CD.toward_cam(pa, ya, 'medium', H[a], lean=(-1) ** len(shots) * 14) if len(acts) == 1 else CD.two_shot(pa, pb, H[a], H[ba]))
            pos[a] = pa
            if ba: pos[ba] = pb
        else:  # dialogue / conversation / neutral beat
            if len(ids) < 2 and len(names) > 1:  # keep a conversational partner in frame
                other = [n.lower() for n in names if n.lower() not in ids]; ids += other[:1] if b['lines'] else []
            A = ids[0] if ids else chars[0]['id']; B = ids[1] if len(ids) > 1 else None
            pa = pos.get(A, [-1.0, 3.2, 0]); pb = pos.get(B, [1.1, 3.0, 0]) if B else None
            if B and math.dist(pa[:2], pb[:2]) < 1.6: pa, pb = [-1.0, 3.2, 0], [1.1, 3.0, 0]  # cheated side-by-side marks: never overlap in frame
            flip = len(locs) % 2; 
            if flip and not pos.get(A): pa = [1.0, 3.2, 0]; pb = [-1.1, 3.0, 0] if B else None
            ya = 180 + (35 if (B and pa[0] < pb[0]) else -35 if B else 0); yb = 180 + (35 if (B and pb[0] < pa[0]) else -35)
            def mk(spk):
                out = [dict(who=A, pos=pa, yaw=ya, clip='Idle_Talking_Loop' if spk == A else 'Idle_Loop', emotion=emo if spk == A else 'neutral')]
                if B: out.append(dict(who=B, pos=pb, yaw=yb, clip='Idle_Talking_Loop' if spk == B else 'Idle_Loop', emotion=emo if spk == B else 'worried' if emo in ('angry', 'shocked') else 'neutral'))
                return out
            pos[A] = pa
            if B: pos[B] = pb
            lines = b['lines'] or []
            if not lines:
                acts = mk(None); typ = 'medium' if not B else 'group'
                add(None, 2.0, acts, typ, CD.toward_cam(pa, ya, 'medium', H[A], lean=(-1) ** len(shots) * 14) if not B else CD.two_shot(pa, pb, H[A], H[B]))
            for li, line in enumerate(lines):
                spk = (b['speaker'] or A).lower(); spk = spk if spk in (A, B) else A
                if li % 2: spk = B or A if spk == A else A
                dur = max(1.8, .36 * len(line.split()) + .5); other = B if spk == A else A
                sp, so = (pa, pb) if spk == A else (pb, pa); ys = ya if spk == A else yb
                if B and len(shots) and shots[-1]['type'] != 'group' and li == 0: add(None, 1.2, mk(None), 'group', CD.two_shot(pa, pb, H[A], H[B]))
                typ = 'medium' if (len(shots) % 3) else 'ots' if B else 'close'
                cam = CD.dirty_single(sp, so, H[spk], 'medium') if (typ == 'ots' and so) else CD.toward_cam(sp, ys, 'medium' if typ != 'close' else 'close', H[spk], lean=(-12 if len(shots) % 2 else 12))
                add(None, dur, mk(spk), 'ots' if typ == 'ots' and so else 'medium' if typ != 'close' else 'close', cam)
                subs.append(dict(t0=round(t - dur + .1, 2), t1=round(t - .1, 2), who=spk, text=line)); voice.append(dict(t=round(t - dur + .15, 2), who=spk, text=line, emotion=emo))
                if other and li == len(lines) - 1 and emo in ('shocked', 'angry', 'sad', 'worried', 'happy'):  # reaction of the listener
                    po, yo = (pb, yb) if other == B else (pa, ya)
                    add(None, 1.2, mk(None), 'reaction', CD.toward_cam(po, yo, 'close', H[other], lean=10 if len(shots) % 2 else -10))
        sh0 = shots[-1]
        if bi == len(beats) - 1:  # closing cutaway to the set
            add(None, 1.4, [], 'cutaway', CD.cutaway([pos.get(chars[0]['id'], [0, 3, 0])[0], 3.6, 1.0]))
    if not any(s_['type'] in ('close', 'reaction') for s_ in shots) and len(shots) > 2:  # every story gets a close-up: react on the last featured actor
        last = next(s_ for s_ in reversed(shots) if s_['actors']); a_ = last['actors'][0]; hh = H.get(a_['who'], 1.); k = shots.index(last) + 1
        c_ = CD.toward_cam(a_['pos'], a_['yaw'], 'close', hh, lean=10); cl = dict(id='s%d_reaction' % k, location=last['location'], type='reaction', start=0, dur=round(1.2 * fps), camera=c_, actors=[dict(a_, clip='Idle_Loop', emotion=mood if mood != 'neutral' else 'happy')])
        T0 = (last['start'] + last['dur']) / fps; dt = cl['dur'] / fps
        for e_ in subs: 
            if e_['t0'] >= T0 - 1e-6: e_['t0'] = round(e_['t0'] + dt, 2); e_['t1'] = round(e_['t1'] + dt, 2)
        for e_ in voice + sfx:
            if e_['t'] >= T0 - 1e-6: e_['t'] = round(e_['t'] + dt, 2)
        shots.insert(k, cl); tt = 0
        for s_ in shots: s_['start'] = tt; tt += s_['dur']
    sc = dict(version=1, meta=dict(title='story', fps=fps, quality='final', res=[540, 960], story=story, seed=seed), characters=chars, locations=locs, shots=shots,
              subtitles=subs, audio=dict(voice=voice, sfx=sfx, music=dict(mood=MUSIC.get(mood, MUSIC['neutral'])[0], bpm=MUSIC.get(mood, MUSIC['neutral'])[1], seed=seed)))
    return sc

def audit(sc):
    """Plan-level QA: returns problems (empty = ok)."""
    bad = []; H = {c['id']: 1. for c in sc['characters']}
    seq = [dict(type=s['type'], camera=s['camera'], acts=[(a['pos'], H.get(a['who'], 1.)) for a in s['actors']]) for s in sc['shots']]
    bad += CD.validate(seq, None)
    for s in sc['shots']:
        if s['type'] not in ('establishing', 'cutaway') and not s['actors']: bad.append(f"{s['id']} no actors")
    ks = [l['preset'] for l in sc['locations']]
    if len(ks) != len(set(ks)): bad.append('same kit reused for different locations: %s' % ks)
    return bad

if __name__ == '__main__':
    import sys
    story = open(sys.argv[1]).read() if len(sys.argv) > 1 else 'Mia walked into the school courtyard. "Where is Kai?" Mia asked. Kai ran in from the street, scared. "I am late!" Kai said.'
    sc = plan(story, int(sys.argv[2]) if len(sys.argv) > 2 else 1); print(json.dumps(dict(locs=[l['preset'] for l in sc['locations']], shots=[(s['type'], s['dur']) for s in sc['shots']], issues=audit(sc))))
    if len(sys.argv) > 3: json.dump(sc, open(sys.argv[3], 'w'), indent=1)
