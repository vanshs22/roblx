#!/usr/bin/env python3
"""One story file in, one film out. Every check on the way, in the right order.
  make.py --doctor                       what is missing on this machine and how to get it
  make.py stories/<n>.json --stills      the crew (tools/crew.py) has signed the paper; check the story, voices, timing, motion; one sheet with every picture and its words. Show it to the user
  make.py stories/<n>.json --video       after the user's yes and all nine signatures: render, sound, edit, quality check, comparison with real videos (about 8 minutes for 25 s; run it detached)
  make.py stories/<n>.json --video --hd  1080x1920, about 2 minutes for a second of film
Where things are: --engine --voices --earshot --out, or the variables ITT_ENGINE ITT_VOICES ITT_EARSHOT ITT_OUT. selftest: --selftest"""
import argparse, hashlib, json, os, pathlib, shutil, subprocess, sys, time
T = pathlib.Path(__file__).resolve().parent; PATCHES = T.parent / 'engine_patches'
say = lambda *a: print(*a, flush=True)

def target(engine, name):
    """Where a patched engine file belongs."""
    return engine / ('sound' if name == 'audio.mjs' else 'render' if name.endswith('.mjs') else 'render/src') / name

def patch(engine):
    """The engine as this skill needs it. Copies only what differs."""
    new = [f for f in sorted(PATCHES.iterdir()) if f.is_file() and (not target(engine, f.name).exists() or target(engine, f.name).read_bytes() != f.read_bytes())]
    for f in new: shutil.copy(f, target(engine, f.name))
    photos = engine / 'render/src/photo-data.ts'; old = photos.exists() and photos.stat().st_mtime >= (T / 'polyhaven.py').stat().st_mtime
    if not old and subprocess.run([sys.executable, str(T / 'polyhaven.py'), str(engine)]).returncode and not photos.exists():
        say('NOTE no photos from polyhaven.com (no network?): surfaces are painted by hand, scanned things are plain shapes'); photos.write_text('type Any = Record<string, any>;\nexport const PHOTOS: Any = {};\nexport const LIGHTS: Any = {};\nexport const MODELS: Any = {};\n')
    return [f.name for f in new]

def doctor(o):
    """[(what is missing, how to get it)]"""
    has = lambda p: p is not None and pathlib.Path(p).exists(); out = []; need = lambda ok, what, how: ok or out.append((what, how))
    need(has(o.engine and pathlib.Path(o.engine) / 'render/short.mjs'), 'the ITT engine', 'ask the user for their engine zip, unpack it, set ITT_ENGINE to its folder')
    need(has(o.engine and pathlib.Path(o.engine) / 'render/node_modules'), 'the packages of the engine', 'cd "$ITT_ENGINE/render" && npm ci --ignore-scripts')
    need(has(o.voices and pathlib.Path(o.voices) / 'kokoro/kokoro-v1.0.onnx') and has(o.voices and pathlib.Path(o.voices) / 'kokoro/voices-v1.0.bin'), 'the voices', 'pip install kokoro-onnx onnx; put kokoro-v1.0.onnx and voices-v1.0.bin (github.com/thewh1teagle/kokoro-onnx, release model-files-v1.0) in <folder>/kokoro; set ITT_VOICES to <folder>')
    need(has(o.earshot), 'the sound maker', 'python3 -m venv ear && ear/bin/pip install git+https://github.com/Leonxlnx/earshot; set ITT_EARSHOT to ear/bin/earshot')
    need(shutil.which('ffmpeg'), 'ffmpeg', 'apt-get install -y ffmpeg'); need(shutil.which('node'), 'node', 'install Node 20 or newer')
    for m in ('numpy', 'PIL', 'kokoro_onnx', 'onnx'):
        need(subprocess.run([sys.executable, '-c', f'import {m}'], capture_output=True).returncode == 0, f'the Python package {m}', f"pip install {dict(PIL='pillow', kokoro_onnx='kokoro-onnx').get(m, m)}")
    return out

def watched(verdict, story):
    """Has a stranger understood every sentence of exactly this story?"""
    if not verdict.exists(): return False
    v = json.loads(verdict.read_text()); return v['bad'] == [] and v['story'] == hashlib.sha256(pathlib.Path(story).read_bytes()).hexdigest()

def main():
    q = argparse.ArgumentParser(usage=__doc__); q.add_argument('story', nargs='?'); q.add_argument('--name', default='v1')
    for k in ('stills', 'video', 'hd', 'doctor', 'selftest'): q.add_argument('--' + k, action='store_true')
    for k in ('engine', 'voices', 'earshot', 'out'): q.add_argument('--' + k, default=os.environ.get('ITT_' + k.upper()))
    o = q.parse_args()
    if o.selftest:
        e = pathlib.Path('/e'); assert [str(target(e, n)) for n in ('audio.mjs', 'resolve.mjs', 'poses.ts', 'Captions.tsx')] == ['/e/sound/audio.mjs', '/e/render/resolve.mjs', '/e/render/src/poses.ts', '/e/render/src/Captions.tsx']
        o.engine = o.voices = o.earshot = None; assert len(doctor(o)) >= 4; assert not watched(T / 'no-such-file', __file__); say('selftest ok'); return 0
    gone = doctor(o); [say(f'MISSING {a}: {b}') for a, b in gone]
    if o.doctor or gone: say(f'{len(gone)} missing' if gone else 'everything is here'); return 2 if gone else 0
    if not o.story or not (o.stills or o.video): q.error('a story file and --stills or --video')
    busy = subprocess.run(['pgrep', '-f', 'short[.]mjs|look[.]py|tools/bench[.]mjs'], capture_output=True, text=True).stdout.split()
    if busy: say(f'another render is running (process {", ".join(busy)}): it would run out of memory. Wait for it, or stop it by its number'); return 2
    E = pathlib.Path(o.engine).resolve(); n = pathlib.Path(o.story).stem; P = E / n; out = pathlib.Path(o.out or 'out').resolve(); out.mkdir(parents=True, exist_ok=True); t0 = time.time()
    def run(what, *a, stop=(1, 2, 3)):
        r = subprocess.run([str(x) for x in a]); say(f'--- {what}: {"ok" if not r.returncode else "exit " + str(r.returncode)} ({time.time() - t0:.0f} s)')
        if r.returncode in stop: sys.exit(r.returncode)
        return r.returncode
    py = sys.executable; new = patch(E); say(f'engine: {len(new)} files brought up to date' if new else 'engine: up to date')
    same = (P / 'story.json').exists() and (P / 'story.json').read_bytes() == pathlib.Path(o.story).read_bytes() and (P / 'short.json').exists()
    mute = [i for i, l in enumerate(json.loads(pathlib.Path(o.story).read_text())['lines'], 1) if not l.get('must')]
    if mute: say(f'lines {mute}: write "must", one sentence saying what a stranger sees there with the sound off'); return 3
    run('crew', py, T / 'crew.py', o.story, '--gate', 'paper' if o.stills else 'stills')
    if o.stills or not same: run('story', py, T / 'tell.py', o.story, E, '--voices', o.voices)
    if o.stills:
        run('motion (SLIDE, THROUGH, WHIRL and INSIDE are worth a fix; the rest is often on purpose)', 'node', T / 'motion.mjs', E, P, stop=(1, 2))
        run('stills', py, T / 'look.py', E, n, out / f'{n}_check.jpg', stop=()); run('sheet', py, T / 'look.py', E, n, out / f'{n}_sheet.jpg', '--words')
        say(f'LOOK at {out / (n + "_check.jpg")} (start and end of every picture). Then editor, analyst and critic: python3 tools/crew.py {o.story}. When all have signed, show the user {out / (n + "_sheet.jpg")} and wait for a yes.'); return 0
    film = out / f'{n}.{o.name}.mp4'
    run('motion (a figure that stands still, walks through, faces away or leaves the picture stops the film)', 'node', T / 'motion.mjs', E, P, '--block', stop=(1, 2, 3))
    if o.hd and not watched(E / f'{n}.watch.json', o.story): say('HD waits for the blind watcher: draft first, then tools/watch.py on the draft until every sentence is understood'); return 3
    run('render', py, '-I', T / 'gate.py', E / 'render', P, o.name, '--full' if o.hd else '--draft', *(['--final'] if o.hd else []), stop=(2,))
    run('sound', py, T / 'soundtrack.py', E, P, out / f'{n}.wav', '--earshot', o.earshot, '--cache', out / 'takes'); run('edit', py, '-I', T / 'finish.py', P, o.name, film, '--sound', out / f'{n}.wav')
    bad = run('quality', py, T / 'video_qa.py', film, P, stop=()); run('next to real videos', py, T / 'compare.py', film, '--form', json.loads(pathlib.Path(o.story).read_text()).get('form', 'mystery'), stop=())
    sheet = out / f'{n}.{o.name}.jpg'; subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(film), '-vf', 'fps=2,scale=180:-1,tile=13x5', '-frames:v', '1', str(sheet)]); say(f'FILM {film}\nLOOK at {sheet}: two pictures of every second. Then show the user the film'); return 1 if bad else 0

if __name__ == '__main__': sys.exit(main())
