#!/usr/bin/env python3
"""Render the example story on a Colab GPU, no tokens. Run from the notebook: !python colab_render.py
Needs: the v3.8 engine unzipped under /content/in (the notebook does it), this repo cloned at /content/repo.
Stops early (exit 1) if Chrome does not report the NVIDIA card, so a software render never burns an hour.
"""
import glob, json, os, subprocess, sys, time
T0 = time.time()
W = '/content/work'; NV = W + '/nv'
def sh(c, check=False, quiet=False):
    if not quiet: print('$', c[:150], flush=True)
    r = subprocess.run(c, shell=True, executable='/bin/bash')
    if check and r.returncode: sys.exit(f'failed: {c[:90]}')
    return r.returncode
def out(c): return subprocess.run(c, shell=True, capture_output=True, text=True, executable='/bin/bash').stdout
os.makedirs(W, exist_ok=True)
eng = glob.glob('/content/in/**/render.mjs', recursive=True)
if not eng: sys.exit('engine not found under /content/in (run the setup cell first)')
sh(f'rm -rf {W}/ws && cp -r "{os.path.dirname(eng[0])}" {W}/ws', check=True)
ex = '/content/repo/skills/roblox-story-studio/examples/taller'
sh(f'cp {ex}/story.json {W}/ws/story.json && mkdir -p {W}/ws/voice && cp {ex}/voice/* {W}/ws/voice/', check=True)
os.chdir(W + '/ws'); os.environ['HOME'] = W + '/home'; os.makedirs(os.environ['HOME'], exist_ok=True)
if sh('node -v | grep -q "^v22"', quiet=True) != 0:
    sh('cd /tmp && curl -fsSL -o n.tar.xz https://nodejs.org/dist/v22.12.0/node-v22.12.0-linux-x64.tar.xz && tar -xf n.tar.xz && cp -r node-v22.12.0-linux-x64/* /usr/local/', check=True)
sh('node -v; npm install --no-audit --no-fund >/dev/null 2>&1', check=True)
sh('npx --yes puppeteer browsers install chrome-headless-shell 2>&1 | tail -1')
hs = [p for p in glob.glob(W + '/home/.cache/puppeteer/chrome-headless-shell/**/chrome-headless-shell', recursive=True) if os.path.isfile(p)]
if not hs: sys.exit('no headless browser')
print('missing libs:', out(f'ldd "{hs[0]}" | grep "not found"').strip() or 'none', flush=True)
# NVIDIA graphics libraries that match the host driver (the runtime only mounts the compute ones)
ver = out('nvidia-smi --query-gpu=driver_version --format=csv,noheader | head -1').strip()
print('GPU', out('nvidia-smi -L | head -1').strip(), 'driver', ver, flush=True)
if not ver: sys.exit('no NVIDIA GPU: switch the runtime to T4 GPU')
sh(f'cd /tmp && curl -fsSL -o nv.run https://us.download.nvidia.com/XFree86/Linux-x86_64/{ver}/NVIDIA-Linux-x86_64-{ver}.run && sh nv.run -x --target {NV} >/dev/null 2>&1', check=True)
sh(f'cd {NV} && for f in lib*.so.{ver}; do b="${{f%.so.{ver}}}"; ln -sf "$f" "$b.so.0"; ln -sf "$f" "$b.so.1"; ln -sf "$f" "$b.so.2"; done; [ -f libEGL.so.1.1.0 ] && ln -sf libEGL.so.1.1.0 libEGL.so.1; true', quiet=True)
os.environ['LD_LIBRARY_PATH'] = NV + ':' + os.environ.get('LD_LIBRARY_PATH', '')
if os.path.exists(NV + '/10_nvidia.json'): os.environ['__EGL_VENDOR_LIBRARY_FILENAMES'] = NV + '/10_nvidia.json'
if os.path.exists(NV + '/nvidia_icd.json'): os.environ['VK_ICD_FILENAMES'] = NV + '/nvidia_icd.json'
def wrap(extra=''):
    open('chrome-wrap.sh', 'w').write(f'#!/bin/sh\nexec "{hs[0]}" --no-sandbox --disable-gpu-sandbox --disable-crash-reporter --disable-breakpad {extra} "$@"\n')
    os.chmod('chrome-wrap.sh', 0o755); os.environ['PUPPETEER_EXECUTABLE_PATH'] = W + '/ws/chrome-wrap.sh'
wrap()
open('gpu_probe.mjs', 'w').write(r"""
import puppeteer from 'puppeteer'
const combos = [['egl', ['--use-angle=gl-egl']], ['egl2', ['--use-gl=angle','--use-angle=gl-egl','--ozone-platform=headless']],
 ['vulkan', ['--use-angle=vulkan','--enable-features=Vulkan,DefaultANGLEVulkan,VulkanFromANGLE','--disable-vulkan-surface']], ['desktop', ['--use-gl=desktop']]]
for (const [name, args] of combos) {
  let b
  try {
    b = await puppeteer.launch({ headless: true, timeout: 25000, args: ['--enable-webgl','--ignore-gpu-blocklist','--enable-gpu', ...args] })
    const p = await b.newPage()
    const r = await Promise.race([p.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return null; const x = g.getExtension('WEBGL_debug_renderer_info'); return String(x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)) }), new Promise(r => setTimeout(() => r('timeout'), 20000))])
    console.log('COMBO', name, '=>', r, '|', args.join(' '))
  } catch (e) { console.log('COMBO', name, 'ERR', String(e.message).split('\n')[0].slice(0, 100), '|', args.join(' ')) }
  try { await b?.close() } catch {}
}
process.exit(0)
""")
pr = out('node gpu_probe.mjs 2>&1'); print(pr, flush=True)
open(W + '/report.txt', 'w').write(pr + '\n' + out(f'ls {NV} | head -40; echo ---; ls /usr/lib/x86_64-linux-gnu | grep -i -E "libEGL|libvulkan|libGLX" | head'))
win = [l for l in pr.splitlines() if l.startswith('COMBO') and any(k in l for k in ('NVIDIA', 'Tesla', 'T4', 'L4', 'A100')) and 'swiftshader' not in l.lower()]
if not win:
    sys.exit('GPU GATE FAILED: Chrome did not report the NVIDIA card. See /content/work/report.txt (nothing was rendered)')
args = win[0].split('|', 1)[1].split()
wrap(' '.join(a for a in args if not a.startswith('--use-angle')))
os.environ['FK_GL'] = 'vulkan' if 'vulkan' in win[0].split('|', 1)[1] else 'gl-egl'
print('GPU GATE passed:', win[0][:120], flush=True)
scene = json.load(open('story.json'))['beats'][0]['scene']
sh(f'node plan-scene.mjs {scene} --force 2>&1 | tail -2')
print(f'ready after {time.time()-T0:.0f}s, rendering 1080x1920', flush=True)
sh(f'node render.mjs video > {W}/render.log 2>&1; grep -E "drawing with|ESTIMATE|The video is here|REFUSED|FAIL" {W}/render.log | tail -5')
sh(f'cp out/video.mp4 {W}/video.mp4 && ls -la {W}/video.mp4', check=True)
print(f'total {time.time()-T0:.0f}s')
