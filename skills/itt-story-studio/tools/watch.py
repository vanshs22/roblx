#!/usr/bin/env python3
"""The blind watcher: one row of four frames for every picture, without sound, script or captions.
usage: watch.py <project> <film.mp4 | stills> <out_folder>   ("stills": drawn from the project, a few minutes, no film needed) then give out_folder/brief.txt to a FRESH helper that has seen nothing else.   selftest: --selftest
The frames are cut above the captions and below the title line. Then a second fresh helper judges:
  watch.py <project> --judge answer.txt      writes judge.txt next to the answer: what every sentence had to say ("must" in story.json) against what was seen
  watch.py <project> --score verdict.txt     exits 3 while any sentence was not understood"""
import hashlib, json, pathlib, re, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

ROWS = 5   # pictures on one sheet: larger and a helper cannot see the faces
BRIEF = """You watch a silent short video. You know nothing about it. Read ONLY these image files: {sheets}
Each row is one picture of the video, its number on the left, four moments from left to right.
Answer with one line for every number: the number, then WHO does WHAT, then WHERE and WHEN of day, then WHY if the picture itself shows why, else "no reason seen".
Say "stands still" when nothing changes between the four moments. Say "cannot tell" instead of guessing.
Then: STORY: the whole story as you understand it, in at most four sentences.
CONFUSED: everything that makes no sense.
"""

JUDGE = """A stranger watched a silent video and wrote down what they saw (first file: {answer}). The director wanted each sentence to be understood from the pictures alone.
For every sentence below, say whether the stranger saw it. Be strict: the deed AND its cause must be in their words. Answer one line each, nothing else:
<number> YES or NO | what is missing in their account
"""

def judge(project, answer):
    lines = json.loads((project / 'story.json').read_text())['lines']; missing = [i for i, l in enumerate(lines, 1) if not l.get('must')]
    if missing: raise SystemExit(f'lines {missing}: write "must", one sentence of what a stranger must see with the sound off')
    board = json.loads((project / 'storyboard.json').read_text()); rows = lambda i: ', '.join(str(x['n']) for x in board if x['beat'] == i)
    return JUDGE.format(answer=answer) + ''.join(f'{i} (pictures {rows(i)}): {l["must"]}\n' for i, l in enumerate(lines, 1))

def score(text, count):
    got = {int(n): v for n, v in re.findall(r'^\W*(\d+)\W+(YES|NO)\b', text, re.M)}
    return [i for i in range(1, count + 1) if got.get(i) != 'YES']

def times(board, long):
    """Four moments inside every picture, away from the cuts."""
    ends = [x['start'] for x in board[1:]] + [long]
    return [(x['n'], [round(x['start'] + (e - x['start']) * f, 3) for f in (0.12, 0.38, 0.62, 0.88)]) for x, e in zip(board, ends)]

def drawn(project, out):
    """Four pictures of every shot, straight from the project."""
    bench = pathlib.Path(__file__).parent / 'bench.mjs'
    def one(shot):
        d = out / f'still_{shot}'; shutil.rmtree(d, ignore_errors=True)
        subprocess.run(['node', str(bench), str(project.parent), str(project), '--shot', shot, '--frames', '4', '--set', 'width=270', '--set', 'height=480', '--save', str(d)], capture_output=True, check=True)
        return d
    with ThreadPoolExecutor(4) as pool: return list(pool.map(one, sorted(f.stem for f in (project / 'shots').glob('*.json'))))

def sources(project, film, out):
    """[(picture number, the four ffmpeg inputs)]"""
    if film == 'stills': return [(i, [x for k in range(4) for x in ('-i', str(d / f'{k}.jpg'))]) for i, d in enumerate(drawn(project, out), 1)]
    board = json.loads((project / 'storyboard.json').read_text()); long = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', film]))
    return [(n, [x for t in moments for x in ('-ss', str(t), '-i', film)]) for n, moments in times(board, long)]

def main(project, film, out):
    project, out = pathlib.Path(project), pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
    rows = []
    for n, inputs in sources(project, film, out):
        cut = ''.join(f'[{i}:v]crop=iw:ih*0.68:0:ih*0.04,scale=216:-2[v{i}];' for i in range(4))
        row = out / f'row{n:02d}.png'
        subprocess.run(['ffmpeg', '-y', '-v', 'error', *inputs, '-filter_complex', f'{cut}[v0][v1][v2][v3]hstack=4,pad=iw+60:ih+8:60:4:black,drawtext=text={n}:fontcolor=white:fontsize=34:x=8:y=h/2', '-frames:v', '1', str(row)], check=True)
        rows.append(row)
    sheets = []
    for k in range(0, len(rows), ROWS):
        group = rows[k:k + ROWS]; sheet = out / f'sheet{k // ROWS + 1}.jpg'; inputs = [x for r in group for x in ('-i', str(r))]
        subprocess.run(['ffmpeg', '-y', '-v', 'error', *inputs, *(['-filter_complex', f'vstack={len(group)}'] if len(group) > 1 else []), '-frames:v', '1', str(sheet)], check=True)
        sheets.append(sheet)
    [r.unlink() for r in rows]; [shutil.rmtree(d) for d in out.glob('still_*')]
    (out / 'brief.txt').write_text(BRIEF.format(sheets=', '.join(map(str, sheets))))
    print(f'{len(rows)} pictures on {len(sheets)} sheets; give {out / "brief.txt"} to a fresh helper')

def selftest():
    got = times([{'n': 1, 'start': 0}, {'n': 2, 'start': 2}], 6)
    assert got == [(1, [0.24, 0.76, 1.24, 1.76]), (2, [2.48, 3.52, 4.48, 5.52])], got
    assert score('1 YES | -\n2 NO | no clock', 3) == [2, 3]
    print('selftest ok')

def cli(a):
    if a == ['--selftest']: return selftest()
    if len(a) == 3 and a[1] == '--judge':
        out = pathlib.Path(a[2]).with_name('judge.txt'); out.write_text(judge(pathlib.Path(a[0]), a[2])); print(f'give {out} to another fresh helper'); return 0
    if len(a) == 3 and a[1] == '--score':
        P = pathlib.Path(a[0]).resolve(); story = (P / 'story.json').read_bytes(); bad = score(pathlib.Path(a[2]).read_text(), len(json.loads(story)['lines']))
        (P.parent / f'{P.name}.watch.json').write_text(json.dumps({'story': hashlib.sha256(story).hexdigest(), 'bad': bad}))
        print(f'not understood: lines {bad}. Direct those pictures again' if bad else 'every sentence was understood'); return 3 if bad else 0
    return main(*a[:3])

if __name__ == '__main__': sys.exit(cli(sys.argv[1:]))
