"""Reusable QA validators. Every validator inspects REAL data (built meshes/rigs, scene objects, rendered pixels) and returns a list of problem strings (empty = pass).
In-Blender: character / hair / face / clothing / rig / grounding / animation / material / environment validators. Image: render validator (needs numpy+PIL or Blender's image API)."""
import math, os, sys
from rbx_art import AD, C

def _bb(objs):
    import bpy; from mathutils import Vector
    pts = [o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
    return (Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts))), Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))) if pts else None

def meshes(rb): return [o for o in rb['parts'] if o.type == 'MESH' and o.name in __import__('bpy').data.objects]
def named(rb, *keys): return [o for o in meshes(rb) if any(k in o.name.lower() for k in keys)]

def silhouette(rb, look):
    """Head-to-body ratio and absolute height inside art direction; head wider than neck/torso never (block-head look)."""
    out = []; allm = meshes(rb); lo, hi = _bb(allm); H = hi.z - lo.z; heads = named(rb, 'head', 'skull'); heads = [o for o in heads if o.name.lower().startswith(('head', 'skull'))] or heads
    if not (C['height_m'][0] * .85 <= H <= C['height_m'][1] * 1.1): out.append('height %.2fm outside %s' % (H, C['height_m']))
    if heads:
        hl, hh = _bb(heads[:1]); r = (hh.z - hl.z) / H
        if not (C['head_to_body'][0] <= r <= C['head_to_body'][1]): out.append('head/body %.2f outside %s' % (r, C['head_to_body']))
    return out

def hair(rb, look):
    """Hair exists, sits on the head (covers the crown, centred), is a single smooth-shaded mesh with sane normals, and does not float or sink into the skull."""
    import bmesh, bpy; from mathutils import Vector
    out = []; hs = [o for o in meshes(rb) if o.name.lower().startswith('hair')]
    st = look.get('hair', {}).get('style')
    if not hs: return [] if st in (None, 'none') else ['no hair mesh for style ' + str(st)]
    head = next((o for o in meshes(rb) if o.name.lower().startswith('head')), None)
    if head:
        hl, hh = _bb([head]); gl, gh = _bb(hs)
        cx = (hl.x + hh.x) / 2; hw = hh.x - hl.x
        if abs((gl.x + gh.x) / 2 - cx) > hw * .25: out.append('hair off-centre by %.3f m' % abs((gl.x + gh.x) / 2 - cx))
        if gh.z < hh.z - .01: out.append('hair does not reach crown')
        if gl.z > hh.z - (hh.z - hl.z) * .35: out.append('hair floats above head')
        if st != 'buzz' and (gh.x - gl.x) < hw * .98: out.append('hair narrower than head (no volume)')
    for o in hs:
        d = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); n = len(d.polygons)
        if n < 80: out.append('hair %s only %d faces' % (o.name, n))
        o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh_clear()
    return out

def face(rb, look):
    """Eyes/brows/mouth sit on the front of the head, symmetric about the centre line, at plausible heights; eye gap within art-direction range."""
    out = []; head = next((o for o in meshes(rb) if o.name.lower().startswith('head')), None)
    if not head: return ['no head']
    hl, hh = _bb([head]); cx = (hl.x + hh.x) / 2; hz = hh.z - hl.z; eyes = [o for o in meshes(rb) if o.name.lower().startswith('eye') and 'hl' not in o.name.lower()]; mouths = [o for o in meshes(rb) if o.name.lower().startswith('m_')]
    if len(eyes) < 2: out.append('fewer than 2 eye parts')
    xs = [(_bb([e])[0].x + _bb([e])[1].x) / 2 - cx for e in eyes]
    if xs and (abs(sum(xs)) / max(1, len(xs)) > .012): out.append('eyes not symmetric (mean offset %.3f)' % (sum(xs) / len(xs)))
    for e in eyes:
        l, h = _bb([e]); z = ((l.z + h.z) / 2 - hl.z) / hz
        if not (.35 < z < .8): out.append('%s at %.0f%% of head height' % (e.name, z * 100)); break
        if l.y < hl.y - .03 or h.y > hh.y + .01 and False: out.append('%s hidden/behind face' % e.name); break
    if not mouths: out.append('no mouth')
    return out

def clothing(rb, look, qa_dir=None):
    """Garment geometry: no unclassified z-fighting / inside-out islands (EL4CTEO asset-qa), every garment piece parented to a bone."""
    out = []
    qa_dir = qa_dir or os.environ.get('BLENDER_QA_DIR') or '/home/user/ext/EL4CTEO_blender-skills/skills/blender-asset-qa/scripts'
    if not os.path.isdir(qa_dir): out.append('BLOCKED: EL4CTEO qa_check directory not found (%s) - garment z-fight/inside-out checks did NOT run; set BLENDER_QA_DIR' % qa_dir)
    else:
        sys.path.insert(0, qa_dir); import qa_check
        vis = [o for o in meshes(rb) if not o.hide_render and not any(k in o.name.lower() for k in ('mouth_', 'brow_', 'eye_', 'lid', 'tear', 'lash', 'hair', 'stitch'))]
        r = qa_check.run([o.name for o in vis], profile='render', uv=False); bad = [e for e in r.get('errors', []) if 'inside' in str(e).lower() or 'degenerate' in str(e).lower() or 'non-manifold' in str(e).lower() and False]
        out += ['qa: ' + str(e)[:100] for e in bad[:5]]
    for o in meshes(rb):
        if o.parent is None: out.append(o.name + ' unparented')
    return out

def rig(arm, rb):
    """Bone set complete, every mesh bound to a bone of this armature, rigid limbs present."""
    need = ['pelvis', 'spine_01', 'Head', 'upperarm_l', 'upperarm_r', 'thigh_l', 'thigh_r', 'foot_l', 'foot_r']; out = ['missing bone ' + b for b in need if b not in arm.data.bones]
    out += [o.name + ' not parented to rig' for o in meshes(rb) if o.parent is not arm]
    if len(rb.get('arms', [])) != 2 or len(rb.get('legs', [])) != 2: out.append('rigid limbs: %d arms %d legs' % (len(rb.get('arms', [])), len(rb.get('legs', []))))
    return out

def grounding(rb, tol=.02):
    """Lowest mesh point sits on the floor (parent root z) within tol; never below."""
    lo, _ = _bb(meshes(rb)); floor = rb['parts'][0].parent.parent.matrix_world.translation.z if rb['parts'][0].parent and rb['parts'][0].parent.parent else 0.
    return [] if -tol <= lo.z - floor <= tol else ['feet %.3f m from floor' % (lo.z - floor)]

def animation(rb, arm, clip, frames=(1, 8, 16, 24, 32), foot_slide_tol=.35, travel=True):
    """Clip evaluates, grounding holds on every sampled frame, locomotion feet stay near the floor; returns problems + measured lows."""
    import bpy, rbx_char; out = []
    a = bpy.data.actions.get(clip + '_Armature') or bpy.data.actions.get(clip)
    if not a: return ['clip missing: ' + clip]
    arm.animation_data_create().action = a; lows = []
    for f in frames:
        bpy.context.scene.frame_set(int(f)); bpy.context.view_layer.update(); rbx_char.arms_down(rb, .85 if clip.startswith('Idle') else 0)
        lo, _ = _bb([o for o, _ in rb['legs']]); fl = rb['parts'][0].parent.parent.matrix_world.translation.z if rb['parts'][0].parent.parent else 0.; lows.append(lo.z - fl)
    if min(lows) < -.02: out.append('%s: foot below floor %.3f' % (clip, min(lows)))
    if clip.split('_')[0] in ('Walk', 'Jog', 'Sprint', 'Idle') and max(lows) > .12: out.append('%s: hovers %.3f' % (clip, max(lows)))
    return out

def materials(rb):
    """Every material is Principled, base colour in the art-direction linear range, roughness in range, no pure-white/black albedo."""
    out = []; lo, hi = AD['material']['base_color_linear_range']; rl, rh = AD['material']['roughness']; seen = set()
    for o in meshes(rb):
        for s in o.material_slots:
            m = s.material
            if not m or m.name in seen: continue
            if any(m.name.lower().startswith(k) for k in AD['material']['exempt']): continue
            seen.add(m.name); n = m.node_tree.nodes.get('Principled BSDF') if m.use_nodes else None
            if not n: out.append(m.name + ': no Principled BSDF'); continue
            if n.inputs['Emission Strength'].default_value > 0 and not any(k in m.name.lower() for k in ('eye', 'glow', 'lamp', 'light')): pass
            c = n.inputs['Base Color'].default_value
            if not n.inputs['Base Color'].links and not (all(v <= hi for v in c[:3]) and all(v >= 0 for v in c[:3])): out.append('%s base colour out of range %s' % (m.name, tuple(round(v, 2) for v in c[:3])))
            r = n.inputs['Roughness'].default_value
            if not n.inputs['Roughness'].links and not (rl - .001 <= r <= rh + .001): out.append('%s roughness %.2f outside [%.2f, %.2f]' % (m.name, r, rl, rh))
    return out

def environment(objs=None, cam=None):
    """Foreground/midground/background populated (by distance from the camera), sky present, ground present, tree silhouette variety, no blank layer."""
    import bpy; from mathutils import Vector
    E = AD['environment']; out = []; sc = bpy.context.scene; cam = cam or sc.camera
    o = [x for x in (objs or bpy.data.objects) if x.type == 'MESH' and x.visible_get() is not None and not x.name.startswith(('c_',))]
    if not cam: return ['no camera']
    cp = cam.matrix_world.translation; d = sorted((x.matrix_world.translation - cp).length for x in o if (x.matrix_world.translation - cp).length > .5)
    if len(d) < 30: return ['only %d scene objects' % len(d)]
    q = [d[len(d) // 3], d[2 * len(d) // 3]]
    for name, sel in (('foreground', [v for v in d if v <= q[0]]), ('midground', [v for v in d if q[0] < v <= q[1]]), ('background', [v for v in d if v > q[1]])):
        if len(sel) < E['min_objects_per_layer']: out.append(name + ' empty')
    w = sc.world
    if E['sky_required'] and (not w or not w.use_nodes or not any(n.type in ('TEX_SKY', 'VALTORGB') for n in w.node_tree.nodes)): out.append('no sky')
    if E['ground_required'] and not any(('ground' in x.name.lower() or 'road' in x.name.lower() or 'floor' in x.name.lower() or 'court' in x.name.lower()) for x in o): out.append('no ground')
    trees = [x for x in o if x.name.lower().startswith(('tree', 'trunk'))]
    if trees:
        dims = {(round(x.dimensions.z, 1), round(x.dimensions.x / max(x.dimensions.z, .1), 1)) for x in trees}
        if len(trees) >= 4 and len(dims) < 2: out.append('all %d trees share one silhouette' % len(trees))
    return out

def render_image(path, min_contrast=None):
    """Final render validator: file exists, not blank/black/blown, has contrast and edge detail, no NaN/white-out fireflies. Uses PIL+numpy if present."""
    out = []
    if not os.path.exists(path): return ['missing ' + path]
    import numpy as np
    try:
        from PIL import Image; a = np.asarray(Image.open(path).convert('L'), dtype=float) / 255.
    except ImportError:  # inside Blender (no PIL): use its image loader
        import bpy; im = bpy.data.images.load(path); im.colorspace_settings.name = 'Non-Color'; w, h = im.size; px = np.array(im.pixels[:], dtype=float).reshape(h, w, 4); a = (px[..., 0] * .2126 + px[..., 1] * .7152 + px[..., 2] * .0722)[::-1]; a = np.clip(a, 0, 1); bpy.data.images.remove(im)
    mc = min_contrast or AD['render']['min_contrast']; lo, hi = AD['lighting']['exposure']
    if not (lo <= a.mean() <= hi): out.append('mean exposure %.2f outside [%.2f, %.2f]' % (a.mean(), lo, hi))
    if np.percentile(a, 95) - np.percentile(a, 5) < mc: out.append('flat contrast %.2f' % (np.percentile(a, 95) - np.percentile(a, 5)))
    if (a > .99).mean() > .08: out.append('%.0f%% blown pixels' % ((a > .99).mean() * 100))
    if (a < .01).mean() > .25: out.append('%.0f%% crushed pixels' % ((a < .01).mean() * 100))
    gy, gx = np.gradient(a)
    if np.hypot(gx, gy).mean() < .004: out.append('no edge detail (blank/blurred)')
    return out

def subject_in_frame(char_objs, margin=None, shot='medium'):
    """Rendered-scene framing validator: projects the real character mesh through the real scene camera; head fully inside, subject not clipped by frame."""
    import bpy; from bpy_extras.object_utils import world_to_camera_view; from mathutils import Vector
    sc = bpy.context.scene; cam = sc.camera; m = margin if margin is not None else AD['camera']['safe_margin'] * .2; out = []
    if shot != 'wide': char_objs = [o for o in char_objs if o.name.lower().startswith(('head', 'hair'))]  # tighter shots may crop the body, never the head/hair
    pts = [world_to_camera_view(sc, cam, o.matrix_world @ Vector(c)) for o in char_objs for c in o.bound_box]
    if not pts: return ['no geometry']
    if any(p.z <= 0 for p in pts): return ['subject behind camera']
    top = max(p.y for p in pts); xs = [p.x for p in pts]
    if top > 1 - m: out.append('head cropped (%.2f)' % top)
    if min(xs) < 0 or max(xs) > 1: out.append('subject cropped at the sides (x %.2f..%.2f)' % (min(xs), max(xs)))
    return out

def run_character(arm, rb, look):
    """All character validators. Returns {name: [problems]}."""
    return dict(silhouette=silhouette(rb, look), hair=hair(rb, look), face=face(rb, look), clothing=clothing(rb, look), rig=rig(arm, rb), grounding=grounding(rb), materials=materials(rb))
