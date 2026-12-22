#!/usr/bin/env python3
"""Render, then BLOCK on the engine's own fault list. usage: python3 -I gate.py <engine>/render <project> <name> [short.mjs args]
exit 0 = may be shown. exit 1 = faults, do not show. Pace faults are ignored for --stills (a still has no pace)."""
import os, pathlib, subprocess, sys, re

def hard(checks_md, stills):
    part = checks_md.split('Faults:', 1)
    if len(part) < 2: return []
    lines = [l[2:] for l in part[1].split('Measured:')[0].splitlines() if l.startswith('- ')]
    return [l for l in lines if not (stills and l.startswith('Pace:'))]

if __name__ == '__main__':
    if sys.argv[1] == '--selftest':
        t = 'x\nFaults:\n- Pace: slow.\n- two: head cut.\n\nMeasured:\n- pace: 1'
        assert hard(t, True) == ['two: head cut.'] and len(hard(t, False)) == 2 and hard('ok', True) == []
        print('selftest ok'); sys.exit(0)
    engine, proj, name, *rest = sys.argv[1:]
    engine, proj = pathlib.Path(engine).resolve(), pathlib.Path(proj).resolve()
    here = pathlib.Path(__file__).parent
    if subprocess.run(['node', str(here / 'scout.mjs'), str(engine), str(proj)]).returncode: sys.exit(1)
    env = dict(os.environ); env.setdefault('BROWSER', '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    video = '--stills' not in rest and '--shots' not in rest
    cmd = ['node', str(here / 'parts.mjs'), str(engine), str(proj), name, str(os.cpu_count() or 1), *rest] if video else ['node', 'short.mjs', str(proj), '--name', name, *rest]
    r = subprocess.run(cmd, cwd=engine, env=env, capture_output=True, text=True)
    md = proj / 'renders' / f'{name}-checks.md'
    if not md.exists(): print(r.stdout[-1500:], r.stderr[-1500:]); sys.exit(2)
    faults = hard(md.read_text(), '--stills' in rest)
    print('\n'.join('BLOCK ' + f for f in faults) or 'gate: pass'); sys.exit(1 if faults else 0)
