#!/usr/bin/env python3
"""Runs on Colab, from the root of an unpacked job (colab.py packs it as job.py). usage: python3 job.py <output folder>
Stops before rendering unless Chrome really uses the NVIDIA GPU."""
import glob, json, os, pathlib, re, shutil, subprocess, sys, time

R = pathlib.Path(__file__).resolve().parent
LIBS = 'libnss3 libdbus-1-3 libatk1.0-0 libatk-bridge2.0-0 libgbm1 libasound2 libxrandr2 libxkbcommon0 libxfixes3 libxcomposite1 libxdamage1 libpango-1.0-0 libcairo2 libcups2 libvulkan1 ffmpeg'
EGL = '{"file_format_version":"1.0.0","ICD":{"library_path":"libEGL_nvidia.so.0"}}'   # Colab lacks this file, so EGL falls back to the CPU
GPU_FLAGS = ('--chrome-mode=chrome-for-testing', '--gl=angle-egl')

def run(cmd, cwd=R, check=True, keep=False):
    print('+', ' '.join(map(str, cmd)), flush=True); t = time.time()
    r = subprocess.run(list(map(str, cmd)), cwd=cwd, text=True, capture_output=keep)
    if keep: print(r.stdout[-4000:], r.stderr[-2000:], flush=True)
    print(f'  ({time.time() - t:.0f} s, exit {r.returncode})', flush=True)
    if check and r.returncode: sys.exit(f'failed: {cmd[0]}')
    return r

def main(out):
    out = pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
    job = json.loads((R / 'job.json').read_text()); E = R / 'engine'; P = E / job['project']; name = job['name']; render = E / 'render'; tools = R / 'skill/tools'
    run(['nvidia-smi', '--query-gpu=name,memory.total,driver_version', '--format=csv'])
    run(['bash', '-c', f'apt-get update -qq && (apt-get install -y -qq {LIBS} || apt-get install -y -qq {LIBS.replace("libasound2", "libasound2t64")})'])
    node = shutil.which('node')
    if not node or int(subprocess.check_output([node, '-v'], text=True)[1:].split('.')[0]) < 20:
        run(['bash', '-c', 'curl -fsSL https://deb.nodesource.com/setup_22.x | bash - && apt-get install -y -qq nodejs'])
    pathlib.Path('/usr/share/glvnd/egl_vendor.d').mkdir(parents=True, exist_ok=True)
    pathlib.Path('/usr/share/glvnd/egl_vendor.d/10_nvidia.json').write_text(EGL)
    run(['npm', 'ci', '--ignore-scripts', '--no-audit', '--no-fund'], render)
    run(['npx', 'remotion', 'browser', 'ensure', GPU_FLAGS[0]], render)
    found = [f for f in glob.glob(str(render / 'node_modules/.remotion/**/chrome'), recursive=True) if os.path.isfile(f)]
    if not found: sys.exit('failed: Chrome was not downloaded')
    said = run(['npx', 'remotion', 'gpu', *GPU_FLAGS], render, keep=True).stdout
    if not re.search(r'WebGL2?: [^\n]*Hardware accelerated', re.sub(r'\x1b\[[0-9;]*m', '', said)): sys.exit('failed: Chrome is not using the GPU (no "WebGL: Hardware accelerated")')
    os.environ.update(BROWSER=found[0], GL='angle-egl', CHROME_MODE='chrome-for-testing', WORKERS=str(max(2, min(6, os.cpu_count() // 4))))
    print(f'{os.cpu_count()} CPUs, {os.environ["WORKERS"]} workers', flush=True)
    first = sorted(f.stem for f in (P / 'shots').glob('*.json'))[0]
    bench = run(['node', 'short.mjs', P, '--name', 'bench', '--shots', first, '--hd'], render, check=False)
    if bench.returncode not in (0, 3): sys.exit('failed: the first shot did not render')
    gate = run([sys.executable, '-u', '-I', tools / 'reshoot.py', E, P, name, '--hd', '--final'], check=False)
    run([sys.executable, '-I', tools / 'finish.py', P, name, out / 'video.mp4', '--sound', R / 'sound.wav'])
    run([sys.executable, '-I', tools / 'video_qa.py', out / 'video.mp4', P], check=False)
    run(['ffmpeg', '-y', '-v', 'error', '-i', out / 'video.mp4', '-vf', 'fps=0.7,scale=270:-1,tile=6x6', '-frames:v', '1', out / 'sheet.jpg'], check=False)
    for f in (f'{name}-checks.md', f'{name}-reshoot.json'):
        if (P / 'renders' / f).exists(): shutil.copy(P / 'renders' / f, out / f)
    print('gate: pass' if gate.returncode == 0 else 'gate: BLOCKED, see the checks file', flush=True)

if __name__ == '__main__':
    main(sys.argv[1])
