# python3 tests/pipeline/test_audit_refs.py -- every test file / module / skill named in docs/FINAL_VIDEO_FAILURE_AUDIT.md exists
import re, os, json
from common import *
t = open(os.path.join(ROOT, 'docs/FINAL_VIDEO_FAILURE_AUDIT.md')).read() if os.path.exists(os.path.join(ROOT, 'docs/FINAL_VIDEO_FAILURE_AUDIT.md')) else ''
check('audit document exists', len(t) > 6000)
refs = set(re.findall(r'`((?:tests|renderers|scenes|tools|skills)/[A-Za-z0-9_/\.\-]+)`', t)); miss = [r for r in refs if not os.path.exists(os.path.join(ROOT, r))]
check(f'all {len(refs)} referenced files exist', not miss, miss)
rows = [l for l in t.splitlines() if l.startswith('| A')]; check('audit has >= 28 numbered findings', len(rows) >= 28, len(rows))
need = ['Timestamp', 'Visual problem', 'Reference', 'Root cause', 'Skill', 'Module', 'Correction', 'Automated test', 'Acceptance']
check('audit table has every required column', all(n in t for n in need), [n for n in need if n not in t])
idx = {s['name'] for s in json.load(open(os.path.join(ROOT, 'skills/blender/INDEX.json')))}; sk = set(re.findall(r'\| `([a-z\-]+)` \|', t)); check('audit skill names exist in INDEX.json', sk <= idx, sk - idx)
done()
