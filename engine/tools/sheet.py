# Contact sheet: python3 tools/sheet.py <ffmpeg> <outPrefix> <cols> <w> <png...>   (labels not drawn; order = argument order)
import subprocess, sys
ff, out, cols, w, *fr = sys.argv[1:]; cols = int(cols); w = int(w); h = int(w * 16 / 9)
for k in range(0, len(fr), cols * 3):
    chunk = fr[k:k + cols * 3]; n = len(chunk); inp = []
    for f in chunk: inp += ['-i', f]
    c = min(cols, n); fil = ''.join(f'[{i}]scale={w}:{h}[s{i}];' for i in range(n)) + ''.join(f'[s{i}]' for i in range(n)) + f'xstack=inputs={n}:layout=' + '|'.join(f'{(i % c) * w}_{(i // c) * h}' for i in range(n))
    subprocess.run([ff, '-y', '-loglevel', 'error', *inp, '-filter_complex', fil, f'{out}{k // (cols * 3)}.png'], check=True)
