#!/usr/bin/env python3
"""Render, then BLOCK on the engine's own fault list. usage: python3 -I gate.py <engine>/render <project> <name> [short.mjs args]
exit 0 = may be shown. exit 1 = faults, do not show. Pace faults are ignored for --stills (a still has no pace)."""
import json, os, pathlib, subprocess, sys, re

def hard(checks_md, stills):
    part = checks_md.split('Faults:', 1)
    if len(part) < 2: return []
    lines = [l[2:] for l in part[1].split('Measured:')[0].splitlines() if l.startswith('- ')]
    return [l for l in lines if not (stills and l.startswith('Pace:'))]

CLOSE = re.compile(r'leaves the picture|cuts the head|face of \w+ is (behind|turned)|no face|tips so far down|is not whole in the picture|parts of \w+ pass|camera moves on only|contrast is|colour is|lightest parts|darkest parts')   # what a camera inside the action does on purpose
def sort(faults, angled):
    """(must be fixed, only look at it). angled = the over-the-shoulder shots: there the near figure is cut and turned away, and that is right. Two bodies up to 15 cm into each other is a touch. A hidden face is never only looked at."""
    ask = lambda l: l.split(':')[0] in angled and (re.search(r'leaves the picture|is turned away', l) or (m := re.search(r'go (\d+) cm', l)) and int(m[1]) <= 16)
    return [l for l in faults if not ask(l)], [l for l in faults if ask(l)]

if __name__ == '__main__':
    if sys.argv[1] == '--selftest':
        t = 'x\nFaults:\n- Pace: slow.\n- two: head cut.\n\nMeasured:\n- pace: 1'
        assert hard(t, True) == ['two: head cut.'] and len(hard(t, False)) == 2 and hard('ok', True) == []
        assert sort(['01_a: the head of x leaves the picture, 0 s.', '01_a: at 1 s x and y go 30 cm through each other', '02_b: no face can be seen'], {'01_a'}) == (['01_a: at 1 s x and y go 30 cm through each other', '02_b: no face can be seen'], ['01_a: the head of x leaves the picture, 0 s.'])
        print('selftest ok'); sys.exit(0)
    engine, proj, name, *rest = sys.argv[1:]
    engine, proj = pathlib.Path(engine).resolve(), pathlib.Path(proj).resolve()
    here = pathlib.Path(__file__).parent
    if subprocess.run(['node', str(here / 'scout.mjs'), str(engine), str(proj)]).returncode: sys.exit(1)
    env = dict(os.environ); env.setdefault('BROWSER', '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    video = '--stills' not in rest and '--shots' not in rest
    cmd = ['node', str(here / 'parts.mjs'), str(engine), str(proj), name, os.environ.get('WORKERS', '2'), *rest] if video else ['node', 'short.mjs', str(proj), '--name', name, *rest]
    r = subprocess.run(cmd, cwd=engine, env=env, capture_output=True, text=True)
    md = proj / 'renders' / f'{name}-checks.md'
    if not md.exists(): print(r.stdout[-1500:], r.stderr[-1500:]); sys.exit(2)
    faults = hard(md.read_text(), '--stills' in rest)
    plan = proj / 'storyboard.json'; names = sorted(f.stem for f in (proj / 'shots').glob('*.json')) if plan.exists() else []; KINDS = ('over',)
    angled = {n for n, b in zip(names, json.loads(plan.read_text()) if names else []) if b.get('see', '').split()[:1] and b['see'].split()[0] in KINDS}; faults, look = sort(faults, angled)
    if look: print(f'gate: {len(look)} notes on over-the-shoulder pictures in ' + ', '.join(sorted({l.split(":")[0] for l in look})) + '. Normal for these angles; look at the pictures')
    print('\n'.join('BLOCK ' + f for f in faults) or 'gate: pass'); sys.exit(1 if faults else 0)
