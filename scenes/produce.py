#!/usr/bin/env python3
"""Story prompt -> finished video. Stages (each resumable; rerun the same command to continue):
 plan (director) -> render (Blender Cycles, CPU or GPU) -> audio (piper TTS + synth sfx/music) -> encode (24 fps, burned subtitles, mux) -> QA (frame/sequence checks).
 python3 scenes/produce.py story.txt outdir [--seed N] [--spp 12] [--gpu] [--stage plan|render|audio|encode|qa|all] [--blender PATH] [--voices DIR]
Reproduction: see docs/PRODUCTION_PIPELINE.md."""
import os, sys, json, subprocess, argparse, glob, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, 'renderers/blender'))
ap = argparse.ArgumentParser(); ap.add_argument('story'); ap.add_argument('out'); ap.add_argument('--seed', type=int, default=1); ap.add_argument('--spp', type=int, default=12); ap.add_argument('--fps', type=int, default=12)
ap.add_argument('--gpu', action='store_true'); ap.add_argument('--stage', default='all'); ap.add_argument('--blender', default='/opt/bl/blender-5.3.1-linux-x64/blender'); ap.add_argument('--voices', default=os.environ.get('PIPER_VOICES', ROOT + '/assets_cache/piper'))
ap.add_argument('--frames', default=''); ap.add_argument('--scene', default='')
A = ap.parse_args(); O = A.out; os.makedirs(O, exist_ok=True); SC = A.scene or os.path.join(O, 'scene.json'); FR = os.path.join(O, 'frames'); os.makedirs(FR, exist_ok=True)
want = lambda st: A.stage in ('all', st)
def sh(cmd, **k): print('$', ' '.join(cmd)[:200]); return subprocess.run(cmd, check=True, **k)
if want('plan') and not A.scene:
    import rbx_director as D; sc = D.plan(open(A.story).read(), A.seed, fps=A.fps); bad = D.audit(sc)
    if bad: sys.exit('plan audit failed: %s' % bad)
    sc['meta']['duration_frames'] = sc['shots'][-1]['start'] + sc['shots'][-1]['dur']; json.dump(sc, open(SC, 'w'), indent=1); print('planned', sc['meta']['duration_frames'], 'frames', sc['meta']['duration_frames'] / A.fps, 's', [l['preset'] for l in sc['locations']])
S = json.load(open(SC)); N = S['meta']['duration_frames']
if want('render'):
    env = dict(os.environ, CYCLES_DEVICE='GPU' if A.gpu else 'CPU'); a, b = (A.frames.split(':') if A.frames else (0, N))
    t = time.time(); sh([A.blender, '-b', '-P', os.path.join(ROOT, 'renderers/blender/render_scene.py'), '--', SC, FR, 'CYCLES', str(A.spp), f'--frames={a}:{b}'], env=env, stdout=open(os.path.join(O, 'render.log'), 'a'), stderr=subprocess.STDOUT)
    json.dump(dict(secs=round(time.time() - t, 1), frames=int(b) - int(a), spp=A.spp, gpu=A.gpu), open(os.path.join(O, 'render_time.json'), 'w'))
if want('audio'):
    import rbx_audio; rbx_audio.mix(S, os.path.join(O, 'mix.wav'), A.voices, cache=O); rbx_audio.write_srt(S, os.path.join(O, 'subs.srt')); print('audio ok')
if want('encode'):
    missing = [g for g in range(N) if not os.path.exists(os.path.join(FR, f'f{g:05d}.png'))]
    if missing: sys.exit('%d frames missing, e.g. %s - rerun --stage render' % (len(missing), missing[:5]))
    style = "FontName=DejaVu Sans,Bold=1,FontSize=22,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,BorderStyle=1,Outline=2,Shadow=0,Alignment=2,MarginV=120"
    vf = f"minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:vsbmc=1,subtitles={os.path.join(O, 'subs.srt')}:force_style='{style}',format=yuv420p" if A.fps < 24 else f"subtitles={os.path.join(O, 'subs.srt')}:force_style='{style}',format=yuv420p"
    sh(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(A.fps), '-i', os.path.join(FR, 'f%05d.png'), '-i', os.path.join(O, 'mix.wav'), '-vf', vf, '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-c:a', 'aac', '-b:a', '160k', '-shortest', os.path.join(O, 'final.mp4')])
if want('qa'):
    import rbx_scene_qa as Q; fr = [os.path.join(FR, f'f{g:05d}.png') for g in range(N)]; r = Q.scene_render_frames(fr, expect=N); r += Q.shot_variety(S) + Q.continuity(S)
    json.dump(dict(problems=r), open(os.path.join(O, 'qa_sequence.json'), 'w'), indent=1); print('sequence QA:', 'PASS' if not r else r[:10])
