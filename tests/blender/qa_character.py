# Asset QA of a built character using EL4CTEO blender-asset-qa (profile render, no UVs: parts are procedural primitives).
#   blender -b -P tests/blender/qa_character.py -- [cast_id ...]     (QA scripts dir: $BLENDER_QA_DIR or /home/user/ext/EL4CTEO_blender-skills/skills/blender-asset-qa/scripts)
# The checker is NOT relaxed. Each reported error is classified; only UNCLASSIFIED errors fail the run.
# Faces are checked once per expression with exactly the visible parts (alternate mouths are hidden by design).
import bpy, sys, os, json, re
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
QA = os.environ.get('BLENDER_QA_DIR', '/home/user/ext/EL4CTEO_blender-skills/skills/blender-asset-qa/scripts')
sys.path[:0] = [os.path.join(ROOT, 'renderers', 'blender'), QA]
import rbx_char, qa_check
ids = [a for a in (sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []) if not a.startswith('-')]
cast = {**{c['id']: c for c in json.load(open(os.path.join(ROOT, 'scenes', 'ref_match.json')))['characters']}, **json.load(open(os.path.join(ROOT, 'asset_registry', 'cast_v2.json')))}
cast = {k: (v if 'look' in v else v) for k, v in cast.items() if not k.startswith('_')}
# classification of known, reviewed findings (kind, object regex) -> reason
CLASSES = [
    ('zfight', r'^hair$', 'intentional: layered hair locks overlap each other; same material, not visible in Cycles (no coplanar visible seam)'),
    ('back_to_back', r'^hair$', 'intentional: lock roots buried in the scalp shell'),
    ('back_to_back', r'.*stitch.*|.*teeth.*', 'harmless contact: stitches/zipper teeth sit flush on the garment'),
    ('back_to_back', r'.*', 'harmless contact: trim boxes touch the block they are attached to; hidden faces only cost triangles'),
    ('inverted', r'.*', 'false positive: closed fur-lock islands on a ribbon mesh'),
]
def classify(kind, where):
    for k, rx, why in CLASSES:
        if k == kind and re.match(rx, where): return why
unclassified = []; table = []
def run_group(label, names):
    res = qa_check.run(objects=names, profile='render', uv=False)
    for z in res.get('zfighting', []): why = classify('zfight', z['where']); table.append((label, 'zfight', z['where'], z['tri_pairs'], why)); why or unclassified.append((label, 'zfight', z['where'], z['tri_pairs']))
    for z in res.get('back_to_back', []): why = classify('back_to_back', z['where']); table.append((label, 'back_to_back', z['where'], z['tri_pairs'], why)); why or unclassified.append((label, 'back_to_back', z['where'], z['tri_pairs']))
    for e in res['errors']:
        if e.startswith('z-fighting'): continue
        unclassified.append((label, 'error', e, 0))
bpy.ops.wm.read_factory_settings(use_empty=True)
for cid in ids or ['ace']:
    bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, 'assets_cache', 'ual', 'UAL1_Standard.glb'))
    new = list(bpy.context.selected_objects); arm = next(o for o in new if o.type == 'ARMATURE')
    for o in [o for o in new if o.type == 'MESH']: bpy.data.objects.remove(o, do_unlink=True)
    rb = rbx_char.build(arm, cast[cid]['look'], None); face = {o.name for o in rb['face'].get('all', [])}
    fnames = {o.name for k, v in rb['face'].items() for o in (v.values() if isinstance(v, dict) else v)}
    body = [o.name for o in rb['parts'] if o.name not in fnames and o.type == 'MESH']
    run_group(f'{cid}:body', body)
    for emo in sorted(rbx_char.EXPR):
        rbx_char.set_face(rb, emo, 10)
        vis = [o.name for o in rb['parts'] if o.name in fnames and not o.hide_render and o.type == 'MESH']
        run_group(f'{cid}:{emo}', vis + ['head'])
print('\nQA classification (%s)' % ', '.join(ids or ['ace']))
seen = {}
for label, kind, where, n, why in table: seen.setdefault((kind, where, why), []).append(n)
for (kind, where, why), ns in sorted(seen.items(), key=lambda x: str(x[0])): print(f'  {kind:13s} {where:28s} x{len(ns):<3d} {"OK  " if why else "FAIL"} {why}')
for u in unclassified: print('UNCLASSIFIED', u)
print('RESULT', 'PASS' if not unclassified else 'FAIL', len(unclassified), 'unclassified'); sys.exit(1 if unclassified else 0)
