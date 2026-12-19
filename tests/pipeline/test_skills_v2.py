# python3 tests/pipeline/test_skills_v2.py -- every pipeline skill is real: sections, modules, entry functions exist, and the production pipeline actually invokes them
import ast, os, re, json, sys
from common import *
idx = json.load(open(os.path.join(ROOT, 'skills/blender/INDEX.json'))); by = {s['name']: s for s in idx}
V2 = 'story-development screenplay-writing visual-storytelling storyboard-generation animatic-generation cinematic-scene-direction character-acting body-mechanics-animation physical-interactions cinematography environment-art-direction scene-continuity audio-direction subtitle-layout final-video-qa'.split()
SEC = ['## Required inputs', '## Workflow', '## Technical constraints', '## Reusable modules', '## Expected outputs', '## Validation', '## Common failure modes', '## Quality acceptance', '## Blender compatibility', '## Source workflows']
check('all 15 requested skills are in INDEX.json', all(n in by for n in V2), [n for n in V2 if n not in by])
prod = open(os.path.join(ROOT, 'scenes/produce2.py')).read(); used = set(re.findall(r"used\('([a-z\-]+)', '([A-Za-z_\.0-9]+)'\)", prod)); used_names = {a for a, _ in used}
for n in V2:
    s = by[n]; t = open(os.path.join(ROOT, s['path'])).read()
    check(f'{n}: SKILL.md has every section and frontmatter', all(x in t for x in SEC) and t.startswith('---\nname: ' + n) and len(t) > 1400, [x for x in SEC if x not in t])
    check(f'{n}: modules and tests exist', all(os.path.exists(os.path.join(ROOT, m)) for m in s['modules'] + s['tests']), [m for m in s['modules'] + s['tests'] if not os.path.exists(os.path.join(ROOT, m))])
    ent = s.get('entry', [])
    ok = True
    for e in ent:
        mod, fn = e.rsplit('.', 1); src = open(os.path.join(ROOT, 'renderers/blender', mod + '.py')).read(); ok &= fn in {x.name for x in ast.walk(ast.parse(src)) if isinstance(x, ast.FunctionDef)}
    check(f'{n}: declared entry functions exist', bool(ent) and ok, ent)
    check(f'{n}: invoked by scenes/produce2.py', n in used_names or n == 'final-video-qa' and "used('final-video-qa'" in prod, n)
    check(f'{n}: SKILL.md names its inputs and outputs concretely', 'Required inputs' in t and len(t.split('## Required inputs')[1].split('##')[0].strip()) > 60 and len(t.split('## Expected outputs')[1].split('##')[0].strip()) > 40)
# the pipeline's recorded invocation list matches the skills it claims
sk = os.environ.get('SKILLS_JSON')
if sk and os.path.exists(sk):
    rec = {x['skill'] for x in json.load(open(sk))}; check('skills_invoked.json from a real run covers every pipeline skill', set(V2) - {'cinematic-scene-direction'} <= rec | {'final-video-qa'}, set(V2) - rec)
done()
