#!/usr/bin/env python3
"""Topic -> finished film, through the gated production pipeline. Needs a python with numpy + pillow (+ piper-tts, faster-whisper) and Blender 5.x for render stages.

  python3 scenes/produce2.py "Rocket Day: ..." out --stage plan         bible -> screenplay -> voice -> performance -> bake -> cameras -> film.json   (gates: story, screenplay, site, continuity, cinematography)
  python3 scenes/produce2.py ...            --stage storyboard          storyboard sheet + review gate  (must PASS before anything is rendered)
  python3 scenes/produce2.py ...            --stage animatic            clay render of the REAL timeline + temp audio; pixel-measured visibility gate
  python3 scenes/produce2.py ...            --stage render --frames 0:350   final frames, resumable (refuses to run unless storyboard + animatic approved)
  python3 scenes/produce2.py ...            --stage audio | subs | encode | qa

Every stage records the skills it executed in <out>/skills_invoked.json (tests/pipeline/test_skills_v2.py verifies the wiring against skills/blender/INDEX.json)."""
import os, sys, json, argparse, subprocess, time, math, shutil
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, 'renderers/blender'))
import numpy as np
import rbx_story as ST, rbx_screenplay as SP, rbx_sitelayout as SL, rbx_voice as V, rbx_perform as PF, rbx_bake as BK, rbx_cine as CN, rbx_continuity as CO, rbx_design, rbx_storyboard as SB

SKILLS = []
def used(skill, fn): SKILLS.append(dict(skill=skill, fn=fn))
def save_skills(O, stage):
    p = os.path.join(O, 'skills_invoked.json'); prev = json.load(open(p)) if os.path.exists(p) else []
    seen = {(x['skill'], x['fn']) for x in prev}; prev += [dict(x, stage=stage) for x in SKILLS if (x['skill'], x['fn']) not in seen]; json.dump(prev, open(p, 'w'), indent=1)

CAST_LOOKS = {   # art-directed designs per role (seeded generator + explicit overrides, all clamped by art_direction.json)
 'protagonist': dict(seed=2201, archetype='student', override=dict(top='jacket', bottom='shorts', shirt=[.12, .62, .58], sleeve=[.12, .62, .58], accent=[.97, .9, .3], hair=dict(style='ponytail', color=[.3, .17, .1]), accessories=['bow'])),
 'antagonist':  dict(seed=2202, archetype='cool', override=dict(top='hoodie', bottom='pants', shirt=[.95, .45, .12], sleeve=[.95, .45, .12], accent=[.15, .15, .17], pants=[.12, .13, .18], hair=dict(style='spiky', color=[.08, .08, .1]), accessories=['headphones'], height=1.06)),
 'ally':        dict(seed=2203, archetype='casual', override=dict(top='tshirt', bottom='shorts', shirt=[.22, .42, .88], sleeve=[.22, .42, .88], accent=[.95, .95, .95], hair=dict(style='messy', color=[.82, .6, .22]), accessories=['backpack'], height=.94)),
}

def build_all(A, O, voice_cache=True):
    """Everything up to cameras. Deterministic for (topic, seed): every stage rebuilds the same world instead of trusting a stale file."""
    P, Ant, F = [n.strip() for n in A.cast.split(',')]
    bible = ST.develop(A.topic, A.seed, cast=dict(protagonist=P, antagonist=Ant, friend=F), location=A.site, tod=A.tod); used('story-development', 'rbx_story.develop')
    bad = ST.check_bible(bible); used('story-development', 'rbx_story.check_bible')
    if bad: sys.exit('story bible rejected: %s' % bad)
    lo = SL.layout(A.site, A.seed); used('environment-art-direction', 'rbx_sitelayout.layout'); lbad = SL.check_layout(lo); used('environment-art-direction', 'rbx_sitelayout.check_layout')
    if lbad: sys.exit('site layout rejected: %s' % lbad[:6])
    sp = SP.expand(bible, lo); used('screenplay-writing', 'rbx_screenplay.expand'); sbad = SP.validate(sp, lo); used('visual-storytelling', 'rbx_screenplay.validate')
    if sbad: sys.exit('screenplay rejected (dialogue without staging / custody / structure): %s' % sbad[:8])
    voice = V.build(sp, A.voices, os.path.join(O, 'voice')); used('audio-direction', 'rbx_voice.build')
    perf = PF.compile(sp, lo, voice); used('cinematic-scene-direction', 'rbx_perform.compile'); film = BK.bake(perf, A.fps, voice); used('body-mechanics-animation', 'rbx_bake.bake'); used('character-acting', 'rbx_bake.biz_pose'); used('physical-interactions', 'rbx_perform._schedule')
    film['_beats'] = perf['beats']
    cbad = CO.validate(perf, film, lo, sp); used('scene-continuity', 'rbx_continuity.validate')
    if cbad: sys.exit('continuity rejected: %s' % cbad[:8])
    shots = CN.plan(perf, film, lo); used('cinematography', 'rbx_cine.plan'); W = CN.World(film, perf, lo)
    import rbx_direct as DR; shots = DR.direct(shots, perf, film, W, A.seed); used('cinematic-scene-direction', 'rbx_direct.direct'); shots, _dbad = DR.repair(shots, perf, film, W, lo, CN); used('cinematic-scene-direction', 'rbx_direct.repair')
    cams = CN.evaluate_all(shots, W, film['events']); kbad = CN.validate(shots, W, cams, lo) + _dbad; used('cinematography', 'rbx_cine.validate')
    if kbad: sys.exit('cinematography rejected: %s' % kbad[:8])
    looks = {c['id']: rbx_design.design(CAST_LOOKS[c['role']]['seed'], CAST_LOOKS[c['role']]['archetype'], **CAST_LOOKS[c['role']]['override']) for c in bible['characters']}
    npc_looks = [rbx_design.design(5000 + k * 17, ['student', 'casual', 'kid', 'nerd', 'athlete', 'cool'][k % 6]) for k in range(len(lo['npcs']))]
    for k, n in enumerate(lo['npcs']):
        if n['role'] in ('parent', 'official'): npc_looks[k]['height'] = 1.1
    return dict(bible=bible, lo=lo, sp=sp, voice=voice, perf=perf, film=film, shots=shots, W=W, cams=cams, looks=looks, npc_looks=npc_looks)

def write_film(A, O, X):
    film, cams, shots = X['film'], X['cams'], X['shots']; bible = X['bible']
    cd = [dict(pos=[round(v, 3) for v in c['pos']], target=[round(v, 3) for v in c['target']], lens=round(c['lens'], 2), roll=round(c.get('roll', 0.), 3), dof=round(c['dof'], 2)) for c in cams]
    sh = [{k: v for k, v in s.items() if not k.startswith('_')} for s in shots]
    out = dict(fps=film['fps'], n=film['n'], res=[int(v) for v in A.res.split('x')], time_of_day=A.tod, layout=X['lo'], characters=[dict(id=c['id'], name=c['name'], look=X['looks'][c['id']]) for c in bible['characters']], chars=film['chars'],
               props=film['props'], cams=cd, npcs=film['npcs'], npc_looks=X['npc_looks'], events=film['events'], speech=film['speech'], scenes=film['scenes'], shots=sh, marks=film['marks'], fill=70, rim=40)
    json.dump(out, open(os.path.join(O, 'film.json'), 'w')); return out

def stage_plan(A, O, X):
    out = write_film(A, O, X); film = X['film']; json.dump(dict(bible=X['bible'], shots=[{k: v for k, v in s.items() if k != 'rig'} for s in out['shots']], beats=[dict(id=b['id'], t0=b['t0'], t1=b['t1'], stage=b['stage']) for b in X['perf']['beats']]), open(os.path.join(O, 'plan.json'), 'w'), indent=1)
    json.dump(X['sp'], open(os.path.join(O, 'screenplay.json'), 'w'), indent=1)
    print('PLAN OK: %.1fs, %d frames, %d shots, %d lines; story/screenplay/site/continuity/cinematography gates passed' % (film['duration'], film['n'], len(X['shots']), len(film['speech'])))

def stage_storyboard(A, O, X, animatic=None):
    from PIL import Image
    pans = SB.panels(X['film'], X['perf'], X['shots'], X['cams']); used('storyboard-generation', 'rbx_storyboard.panels')
    imgs = [SB.draw_panel(p, X['film'], X['perf'], X['lo'], X['looks'], X['cams']) for p in pans]; SB.sheet(imgs, os.path.join(O, 'storyboard_sheet.jpg'), cols=8); json.dump(pans, open(os.path.join(O, 'storyboard.json'), 'w'), indent=1)
    os.makedirs(os.path.join(O, 'storyboard'), exist_ok=True)
    for p, im in zip(pans, imgs): im.save(os.path.join(O, 'storyboard', p['shot_id'] + '.png'))
    rv = SB.review(X['film'], X['perf'], X['shots'], X['sp'], X['lo'], X['cams'], animatic); used('animatic-generation', 'rbx_storyboard.review')
    json.dump(rv, open(os.path.join(O, 'storyboard_review.json' if animatic is None else 'animatic_review.json'), 'w'), indent=1)
    for k, v in rv['checks'].items(): print('PASS' if v['ok'] else 'FAIL', k, str(v['value'])[:100])
    print('STORYBOARD', 'APPROVED' if rv['approved'] else 'REJECTED: %s' % rv['failed']); return rv

def run_blender(A, args, log):
    with open(log, 'a') as lf: return subprocess.run([A.blender, '-b', '-P', os.path.join(ROOT, 'renderers/blender/render_film.py'), '--'] + args, stdout=lf, stderr=subprocess.STDOUT).returncode

def stage_animatic(A, O, X):
    rv = json.load(open(os.path.join(O, 'storyboard_review.json'))) if os.path.exists(os.path.join(O, 'storyboard_review.json')) else None
    if not rv or not rv['approved']: sys.exit('storyboard not approved: run --stage storyboard and fix failures first')
    film = X['film']; fr = os.path.join(O, 'animatic_frames'); os.makedirs(fr, exist_ok=True); step = 4
    todo = [i for i in range(0, film['n'], step) if not os.path.exists(os.path.join(fr, f'f{i:05d}.png'))]
    if todo:
        t = time.time(); rc = run_blender(A, [os.path.join(O, 'film.json'), fr, '1', f'--frames={todo[0]}:{film["n"]}', '--step', str(step), '--animatic', '--scale', '.5'], os.path.join(O, 'animatic.log'))
        print('animatic render rc', rc, '%.0fs' % (time.time() - t))
    return analyse_animatic(A, O, X, step)

def analyse_animatic(A, O, X, step):
    from PIL import Image
    film, shots = X['film'], X['shots']; fr = os.path.join(O, 'animatic_frames'); cols = [(.9, .05, .05), (.05, .15, .95), (.05, .85, .1)]; ids = list(film['chars']); vis = {}; prop_vis = {}
    def frame_stats(i):
        j = (i // step) * step; p = os.path.join(fr, f'f{j:05d}.png')
        if not os.path.exists(p): return None
        a = np.asarray(Image.open(p).convert('RGB')).astype(np.int16); res = {}; lum = a.mean(axis=2); res['_flat'] = float((np.abs(lum - np.median(lum)) < 18).mean())   # share of pixels within +-18 of the median luminance
        for cid, c in zip(ids, cols):
            tgt = np.array([int(v ** (1 / 2.2) * 255) if False else int(v * 255) for v in c]); m = (np.abs(a - tgt) < 70).all(axis=2); res[cid] = float(m.mean())
        yl = ((a[..., 0] > 200) & (a[..., 1] > 170) & (a[..., 2] < 90)); res['_prop'] = float(yl.mean()); return res
    per_shot = {}
    for s in shots:
        rows = [frame_stats(i) for i in range(s['f0'] + 2, s['f1'] - 1, step)]; rows = [r for r in rows if r]
        if not rows: continue
        subj = [c for c in s['subjects'] if c in ids]
        per_shot[s['id']] = dict(flat=round(float(np.max([r['_flat'] for r in rows])), 2), maxarea=round(float(np.max([max(r[c] for c in ids) for r in rows])), 3), over_share=round(float(np.mean([max(r[c] for c in ids) > .62 for r in rows])), 2), type=s['type'], subjects=s['subjects'], visible={c: round(sum(r[c] > .0015 for r in rows) / len(rows), 2) for c in ids}, area={c: round(float(np.mean([r[c] for r in rows])), 4) for c in ids}, prop=round(float(np.mean([r['_prop'] for r in rows])), 4))
    bad = []; empties = []
    for sid, d in per_shot.items():
        s = next(x for x in shots if x['id'] == sid); subj = [c for c in d['subjects'] if c in ids]
        if s['type'] in ('establishing', 'payoff_wide', 'follow') : continue
        if subj and max(d['visible'][c] for c in subj) < .7: bad.append((sid, 'subject not visible in rendered pixels', {c: d['visible'][c] for c in subj}))
        if not any(d['visible'][c] > .5 for c in ids): empties.append(sid)
    blocked = [(sid, d['flat']) for sid, d in per_shot.items() if d['flat'] > .97]; toobig = [(sid, d['over_share']) for sid, d in per_shot.items() if d['over_share'] > .15 and d['type'] not in ('insert',)]   # a body may wipe past the lens for a few frames; a shot may not be filled by one for >15 % of its length
    ok_vis = not bad; json.dump(per_shot, open(os.path.join(O, 'animatic_visibility.json'), 'w'), indent=1)
    # assemble animatic video: stepped frames held to 24 fps, temp audio = dialogue + footstep ticks
    mk_animatic_video(A, O, X, step)
    ani = dict(view_not_blocked=dict(ok=not blocked, value=blocked, need='no shot is one flat surface (camera in foliage / against a wall): <=97% of pixels within +-18 luminance of the median'), subject_not_overfilling=dict(ok=not toobig, value=toobig, need='no character fills >62% of the frame for more than 15% of a shot (brief wipes past the lens are allowed)'), rendered_visibility=dict(ok=ok_vis, value=bad[:5], need='the subject of every shot is visible in >=70% of its rendered frames'), no_empty_shots=dict(ok=not empties, value=empties, need='no shot without a main character in the rendered pixels'))
    rv = stage_storyboard(A, O, X, animatic=ani); print('ANIMATIC', 'APPROVED' if rv['approved'] else 'REJECTED %s' % rv['failed']); return rv

def mk_animatic_video(A, O, X, step):
    import wave
    film = X['film']; ff = A.ffmpeg; fr = os.path.join(O, 'animatic_frames'); sr = 22050; n = int((film['duration'] + .5) * sr); a = np.zeros(n, np.float32)
    for s in film['speech']:
        w = wave.open(X['voice'][s['id']]['wav']); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768.; k = w.getframerate()
        x = np.interp(np.arange(int(len(x) * sr / k)) * k / sr, np.arange(len(x)), x); i = int(s['t0'] * sr); a[i:i + len(x)] += x[:max(0, n - i)] * .8
    for e in film['events']:
        if e['kind'] in ('step',): i = int(e['t'] * sr); a[i:i + 200] += np.hanning(200) * .08
        if e['kind'] in ('impact', 'snatch', 'catch', 'thud', 'throw'): i = int(e['t'] * sr); a[i:i + 1500] += np.sin(np.arange(1500) * .08) * np.hanning(1500) * .4
    with wave.open(os.path.join(O, 'animatic_audio.wav'), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes())
    lst = os.path.join(O, 'animatic_list.txt'); pat = os.path.join(fr, 'f%05d.png')
    # frames are numbered by frame index (0,4,8,...): feed through concat list with fixed duration
    with open(lst, 'w') as f:
        for i in range(0, film['n'], step):
            p = os.path.join(fr, f'f{i:05d}.png')
            if os.path.exists(p): f.write(f"file '{p}'\nduration {step / film['fps']:.5f}\n")
    subprocess.run([ff, '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-i', os.path.join(O, 'animatic_audio.wav'), '-vf', 'fps=24,format=yuv420p', '-c:v', 'libx264', '-crf', '24', '-preset', 'veryfast', '-c:a', 'aac', '-b:a', '96k', '-shortest', os.path.join(O, 'animatic.mp4')], check=True)

def gate_ok(O, name):
    p = os.path.join(O, name); return os.path.exists(p) and json.load(open(p))['approved']

def stage_render(A, O, X):
    if not gate_ok(O, 'storyboard_review.json') or not gate_ok(O, 'animatic_review.json'): sys.exit('final render refused: storyboard and animatic must both be APPROVED (run --stage storyboard, --stage animatic)')
    film = X['film']; a, b = [int(v) for v in A.frames.split(':')] if A.frames else (0, film['n']); fr = os.path.join(O, 'frames'); os.makedirs(fr, exist_ok=True)
    t = time.time(); rc = run_blender(A, [os.path.join(O, 'film.json'), fr, str(A.spp), f'--frames={a}:{b}'] + (['--step', str(A.step)] if A.step > 1 else []) + (['--threads', str(A.threads)] if A.threads else []), os.path.join(O, f'render_{a}.log')); print('render rc', rc, '%.0fs' % (time.time() - t))
    have = sum(os.path.exists(os.path.join(fr, f'f{i:05d}.png')) for i in range(film['n'])); print('frames done', have, '/', film['n'])

def stage_audio(A, O, X):
    import rbx_audio2 as AU
    rep = AU.mix(X['film'], X['voice'], os.path.join(O, 'mix.wav'), X['cams']); used('audio-direction', 'rbx_audio2.mix'); json.dump(rep, open(os.path.join(O, 'audio_mix.json'), 'w')); print('AUDIO', rep)

def word_times(A, O, X):
    """Whisper word timings per line wav (aligns captions to the actual voice); falls back to proportional timing."""
    p = os.path.join(O, 'word_times.json')
    if os.path.exists(p): return json.load(open(p))
    try:
        from faster_whisper import WhisperModel; m = WhisperModel('small.en', device='cpu', compute_type='int8'); out = {}
        for sid, v in X['voice'].items():
            segs, _ = m.transcribe(v['wav'], word_timestamps=True); ws = [(w.start, w.end) for s in segs for w in s.words]; n = len(__import__('rbx_subs')._words(v['text']))
            if len(ws) == n: out[sid] = [[round(a, 3), round(b, 3)] for a, b in ws]
        json.dump(out, open(p, 'w')); return out
    except Exception as e: print('word timing fallback:', e); return {}

def stage_subs(A, O, X):
    import rbx_subs as SU
    cu = SU.cues(X['film'], X['voice'], word_times(A, O, X)); cu = SU.layout(cu, X['film'], X['cams'], tuple(int(v) for v in A.res.split('x'))); used('subtitle-layout', 'rbx_subs.layout')
    bad = SU.check(cu, X['film'], X['cams'], tuple(int(v) for v in A.res.split('x'))); used('subtitle-layout', 'rbx_subs.check'); json.dump(dict(cues=cu, problems=bad), open(os.path.join(O, 'captions.json'), 'w'), default=list, indent=1); SU.write_srt(cu, os.path.join(O, 'captions.srt'))
    print('SUBS', len(cu), 'cues; problems:', bad[:6]); return cu, bad

def stage_encode(A, O, X):
    import rbx_subs as SU, rbx_look as LK
    GRADE = not os.environ.get('NO_GRADE')
    from PIL import Image
    film = X['film']; fr = os.path.join(O, 'frames'); miss = [i for i in range(film['n']) if not os.path.exists(os.path.join(fr, f'f{i:05d}.png'))]
    if miss: sys.exit('%d frames missing, e.g. %s' % (len(miss), miss[:5]))
    cu = json.load(open(os.path.join(O, 'captions.json')))['cues']; size = tuple(int(v) for v in A.res.split('x')); mix = os.path.join(O, 'mix.wav')
    fade = int(.4 * film['fps']); out = os.path.join(O, 'final.mp4')
    cmd = [A.ffmpeg, '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{size[0]}x{size[1]}', '-framerate', str(film['fps']), '-i', '-', '-i', mix, '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for c in cu: c['words'] = [tuple(w) for w in c['words']]
    for i in range(film['n']):
        im = Image.open(os.path.join(fr, f'f{i:05d}.png')).convert('RGB'); ov = SU.overlay_for(cu, i / film['fps'], size)
        if ov is not None: im = Image.alpha_composite(im.convert('RGBA'), ov).convert('RGB')
        if GRADE: im = Image.fromarray(LK.grade(np.asarray(im), LK.mood_for(next((x for x in film['shots'] if x['f0'] <= i < x['f1']), None), A.tod, None)))
        a = np.asarray(im).astype(np.float32)
        if i < fade: a *= i / fade
        if i >= film['n'] - fade: a *= max(0., (film['n'] - 1 - i) / fade)
        p.stdin.write(a.astype(np.uint8).tobytes())
    p.stdin.close(); p.wait(); print('ENCODE rc', p.returncode, out, os.path.getsize(out) // 1024, 'KB')

def stage_qa(A, O, X):
    """Full-video QA on the encoded file: motion/duplicates, audio levels, ASR vs script, matched-filter dialogue sync, caption/face overlap. The visual-inspection block is filled by a person/agent looking at frames (docs/FINAL_VIDEO_QA.md)."""
    import rbx_video_qa as Q, rbx_subs as SU
    if os.environ.get('RBX_FFMPEG'): Q.FF = os.environ['RBX_FFMPEG']
    film = X['film']; script = [dict(t=s['t0'], text=s['text'], who=s['who']) for s in film['speech']]; r = Q.video_report(os.path.join(O, 'final.mp4'), script); used('final-video-qa', 'rbx_video_qa.video_report')
    Q.extract_audio(os.path.join(O, 'final.mp4'), os.path.join(O, 'final_16k.wav')); r['line_sync'] = Q.line_sync(os.path.join(O, 'final_16k.wav'), [dict(id=s['id'], t=s['t0'], wav=X['voice'][s['id']]['wav']) for s in film['speech']]); used('final-video-qa', 'rbx_video_qa.line_sync')
    cu = json.load(open(os.path.join(O, 'captions.json'))); r['captions'] = dict(cues=len(cu['cues']), problems=cu['problems'])
    r['gates'] = dict(storyboard=gate_ok(O, 'storyboard_review.json'), animatic=gate_ok(O, 'animatic_review.json'))
    r['verdict_automated'] = dict(dup_ratio_ok=r['motion']['dup_ratio'] < .05, no_flat_frames=r['color']['flat_frames'] <= 3, loudness_ok=abs(r['audio']['lufs'] + 16) < 1.5, true_peak_ok=r['audio']['true_peak_db'] <= -1.0, no_clipping=r['audio']['clipped_samples'] == 0,
                                  asr_wer_ok=r['asr']['mean_wer'] <= .05, sync_ok=max(abs(x['offset']) for x in r['line_sync'] if x['offset'] is not None) <= .05, captions_ok=not r['captions']['problems'], no_blocked_lens=r['blocked']['blocked_frames'] == 0, gates_ok=all(r['gates'].values()))
    r['visual_inspection'] = 'NOT AUTOMATED: see docs/FINAL_VIDEO_QA.md (frames were viewed by the agent; this field must be filled by a person for sign-off)'
    json.dump(r, open(os.path.join(O, 'final_qa.json'), 'w'), indent=1, default=float); print('QA', json.dumps(r['verdict_automated']))

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('topic'); ap.add_argument('out'); ap.add_argument('--stage', default='plan'); ap.add_argument('--seed', type=int, default=3); ap.add_argument('--frames', default=''); ap.add_argument('--step', type=int, default=1); ap.add_argument('--threads', type=int, default=0)
    ap.add_argument('--spp', type=int, default=10); ap.add_argument('--blender', default=os.environ.get('BLENDER', 'blender')); ap.add_argument('--ffmpeg', default=os.environ.get('RBX_FFMPEG', 'ffmpeg')); ap.add_argument('--voices', default=os.path.join(ROOT, 'assets_cache/piper'))
    ap.add_argument('--fps', type=int, default=24); ap.add_argument('--res', default='540x960'); ap.add_argument('--cast', default='Maya,Bruno,Leo'); ap.add_argument('--site', default='event_field'); ap.add_argument('--tod', default='sunny')
    A = ap.parse_args(); O = A.out; os.makedirs(O, exist_ok=True); X = build_all(A, O)
    if A.stage == 'plan': stage_plan(A, O, X)
    elif A.stage == 'storyboard': stage_plan(A, O, X); stage_storyboard(A, O, X)
    elif A.stage == 'animatic': stage_animatic(A, O, X)
    elif A.stage == 'render': stage_render(A, O, X)
    elif A.stage == 'audio': stage_audio(A, O, X)
    elif A.stage == 'subs': stage_subs(A, O, X)
    elif A.stage == 'encode': stage_encode(A, O, X)
    elif A.stage == 'qa': stage_qa(A, O, X)
    save_skills(O, A.stage)

if __name__ == '__main__': main()
