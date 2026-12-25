#!/usr/bin/env python3
"""Pack one film into a render job for the Colab GPU worker (colab/itt_gpu.ipynb). usage: python3 -I colab.py <engine> <project> <name> --sound mix.wav -o job.tar.gz   selftest: --selftest
The sound is made here first (soundtrack.py needs only the project), so Colab needs no voice models. Upload the job to the Drive folder itt_jobs.
The engine is third-party: a job goes to the owner's private Drive, never into the repository."""
import json, pathlib, sys, tarfile

HERE = pathlib.Path(__file__).resolve().parent
ENGINE = ('render', 'library', 'sound', 'places', 'setup')
SKIP = {'node_modules', 'renders', 'out', '__pycache__', '.cache', '.remotion'}

def pack(engine, project, name, sound, out):
    engine, project = pathlib.Path(engine).resolve(), pathlib.Path(project).resolve()
    keep = lambda t: None if SKIP & set(pathlib.PurePosixPath(t.name).parts) else t
    with tarfile.open(out, 'w:gz') as tar:
        for d in ENGINE:
            if (engine / d).exists(): tar.add(engine / d, f'engine/{d}', filter=keep)
        tar.add(project, f'engine/{project.name}', filter=keep)
        for d in ('tools', 'library'): tar.add(HERE.parent / d, f'skill/{d}', filter=keep)
        tar.add(HERE / 'colab_job.py', 'job.py')
        tar.add(sound, 'sound.wav')
        about = out + '.json'
        pathlib.Path(about).write_text(json.dumps({'project': project.name, 'name': name}))
        tar.add(about, 'job.json')
        pathlib.Path(about).unlink()
    return pathlib.Path(out).stat().st_size

def selftest():
    import tempfile
    with tempfile.TemporaryDirectory() as tmp:
        t = pathlib.Path(tmp)
        for f in ('e/render/short.mjs', 'e/render/node_modules/x.js', 'e/film/short.json', 'e/film/renders/old.mp4'):
            (t / f).parent.mkdir(parents=True, exist_ok=True); (t / f).write_text('x')
        (t / 's.wav').write_text('x')
        pack(t / 'e', t / 'e/film', 'n', t / 's.wav', str(t / 'j.tar.gz'))
        names = set(tarfile.open(t / 'j.tar.gz').getnames())
        assert {'job.py', 'job.json', 'sound.wav', 'engine/render/short.mjs', 'engine/film/short.json', 'skill/tools/reshoot.py'} <= names
        assert not [n for n in names if 'node_modules' in n or 'renders' in n]
    print('selftest ok')

if __name__ == '__main__':
    a = sys.argv[1:]
    if a == ['--selftest']: sys.exit(selftest())
    opt = lambda flag: a[a.index(flag) + 1]
    print(f'{pack(a[0], a[1], a[2], opt("--sound"), opt("-o")) / 1e6:.1f} MB -> {opt("-o")}')
