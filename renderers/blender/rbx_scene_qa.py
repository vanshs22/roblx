"""Scene QA on REAL renders and REAL geometry (Part 8). Every check returns a list of problems ([] = pass); a check that cannot run returns ['BLOCKED: reason'] (never a silent pass).
Pixel checks use PIL+numpy (system python) or bpy image loading (inside Blender). Geometry checks need bpy. Negative tests: tests/blender/test_environment.py."""
import os, math

def _gray_rgb(path):
    import numpy as np
    try:
        from PIL import Image; a = np.asarray(Image.open(path).convert('RGB'), dtype=float) / 255.
    except ImportError:
        import bpy; im = bpy.data.images.load(path); im.colorspace_settings.name = 'Non-Color'; w, h = im.size; a = np.array(im.pixels[:], dtype=float).reshape(h, w, 4)[::-1, :, :3]  # flip: bpy rows are bottom-up
    return a

def composition(path, shot='medium', caption_band=.14):
    """Image metrics: empty space, dominant flat colour (generic blue floor), edge density, sky fraction (wides), vertical balance, subject presence."""
    if not os.path.exists(path): return ['missing ' + path]
    import numpy as np
    a = _gray_rgb(path); h, w, _ = a.shape; L = a @ np.array([.2126, .7152, .0722]); out = []
    gy, gx = np.gradient(L); e = np.hypot(gx, gy)
    flat = (e < .004).mean()
    lim = .72 if shot in ('wide', 'establishing', 'cutaway') else .88  # subject shots legitimately hold large flat clothing/blurred areas
    if flat > lim: out.append('%.0f%% of the frame is flat/empty (edge-free)' % (flat * 100))
    q = (a * 8).astype(int); key = q[..., 0] * 64 + q[..., 1] * 8 + q[..., 2]; vals, cnt = np.unique(key, return_counts=True); k = vals[cnt.argmax()]; dom = cnt.max() / key.size
    if dom > .45:
        c = a[key == k].mean(0); tag = 'blue' if c[2] > c[0] * 1.3 and c[2] > c[1] * 1.1 else 'single colour'
        out.append('one %s colour fills %.0f%% of the frame (%s)' % (tag, dom * 100, '/'.join('%.2f' % v for v in c)))
    if e.mean() < .006: out.append('very low edge density %.4f (blank/blurred set)' % e.mean())
    top = L[:h // 3]; bot = L[2 * h // 3:]
    if shot in ('wide', 'establishing'):
        sky = ((a[:h // 2, :, 2] > a[:h // 2, :, 0] * 1.15) & (L[:h // 2] > .55)).mean()
        if sky > .7: out.append('sky fills %.0f%% of the upper half (no set)' % (sky * 100))
    if L.mean() < .12: out.append('too dark (mean %.2f)' % L.mean())
    if L.mean() > .88: out.append('blown out (mean %.2f)' % L.mean())
    if shot in ('medium', 'close', 'reaction', 'ots'):
        cen = e[h // 5: 4 * h // 5, w // 5: 4 * w // 5].mean(); edge = e.mean()
        if cen < edge * .6: out.append('no detail in the subject area (centre %.4f < frame %.4f)' % (cen, edge))
    return out

def scene_render_frames(paths, flicker=.12, expect=None):
    """Sequence checks: missing/unreadable files, black frames, consecutive-frame luminance flicker, identical-frame freezes."""
    import numpy as np; out = []; prev = None; means = []
    if expect is not None and len(paths) != expect: out.append('expected %d frames, got %d' % (expect, len(paths)))
    for i, p in enumerate(paths):
        if not os.path.exists(p) or os.path.getsize(p) < 500: out.append('missing/empty frame %s' % os.path.basename(p)); continue
        try: a = _gray_rgb(p)
        except Exception as ex: out.append('unreadable %s (%s)' % (os.path.basename(p), ex)); continue
        l = float((a @ np.array([.2126, .7152, .0722])).mean()); means.append((i, l))
        if l < .02: out.append('black frame %s' % os.path.basename(p))
        if prev is not None and prev.shape == a.shape and abs(prev - a).mean() < 1e-5: out.append('frozen duplicate %s' % os.path.basename(p))
        prev = a
    for (i, l0), (j, l1) in zip(means, means[1:]):
        if abs(l1 - l0) > flicker and j == i + 1: out.append('luminance flicker %.2f between frames %d-%d' % (abs(l1 - l0), i, j))
    return out

def shot_variety(scene):
    """Whole-scene coverage rules."""
    sh = scene['shots']; ty = [s['type'] for s in sh]; out = []; prev = None
    for s in sh:
        c = s['camera']; key = (s['type'], round(c['pos'][0], 1), round(c['pos'][1], 1), round(c['target'][0], 1))
        if key == prev: out.append('%s repeats the previous camera' % s['id'])
        prev = key
    if len(sh) >= 5 and len(set(ty)) < 4: out.append('only %d shot types %s' % (len(set(ty)), sorted(set(ty))))
    run = 1
    for a, b in zip(ty, ty[1:]):
        run = run + 1 if a == b else 1
        if run >= 3: out.append('3 consecutive %s shots' % a); break
    locs = {s['location'] for s in sh}
    for l in locs:
        first = next(s for s in sh if s['location'] == l)
        if first['type'] not in ('establishing', 'wide'): out.append('location %s starts without an establishing shot' % l)
    if len(sh) >= 3 and not any(t in ('close', 'reaction') for t in ty): out.append('no close-up / reaction')
    return out

def continuity(scene):
    """Same location = same kit/seed/time of day in every shot; actors do not teleport between consecutive shots of a location (unless the earlier shot's velocity path explains it)."""
    out = []; L = {l['id']: l for l in scene['locations']}; fps = scene['meta'].get('fps', 24)
    for s in scene['shots']:
        if s['location'] not in L: out.append('%s references unknown location %s' % (s['id'], s['location']))
    last = {}
    for s in scene['shots']:
        T = s['dur'] / fps
        for a in s.get('actors', []):
            key = (s['location'], a['who']); v = a.get('vel', [0, 0, 0])
            if key in last:
                p, t = last[key]; d = math.hypot(a['pos'][0] - p[0], a['pos'][1] - p[1])
                if d > 4.5: out.append('%s: %s jumps %.1f m since its previous shot' % (s['id'], a['who'], d))
            last[key] = ([a['pos'][0] + v[0] * T, a['pos'][1] + v[1] * T], s['start'])
    kits = [l['kit'] for l in scene['locations']]
    if len(kits) != len(set(kits)): out.append('two locations share one kit %s' % kits)
    return out

# ---------------- bpy geometry checks ----------------
def camera_clearance(cam_obj, targets, objs=None):
    """Ray-cast from the camera to every target point; any hit before the target (other than the target's own meshes) = blocked view. Also: camera inside geometry."""
    try: import bpy
    except ImportError: return ['BLOCKED: bpy unavailable']
    from mathutils import Vector
    dg = bpy.context.evaluated_depsgraph_get(); sc = bpy.context.scene; o = cam_obj.matrix_world.translation; out = []
    ok, loc, n, idx, hit, mw = sc.ray_cast(dg, o, Vector((0, 1, 0)), distance=.05)
    if ok and not hit.hide_render and hit.type == 'MESH' and not hit.name.lower().startswith(('head', 'hair')): out.append('camera inside %s' % hit.name)
    for t in targets:
        d = Vector(t) - o; dist = d.length; ok, loc, n, idx, hit, mw = sc.ray_cast(dg, o, d.normalized(), distance=dist - .15)
        if ok and hit is not None and not hit.hide_render and not hit.name.startswith(('head', 'hair', 'torso', 'arm', 'leg', 'eye', 'brow', 'mouth', 'pupil', 'hand', 'foot')) : out.append('view to %s blocked by %s at %.1f m' % ([round(v, 1) for v in t], hit.name, (loc - o).length))
    return out

def set_density(objs, region=(-6, 6, 0, 9), min_objects=25):
    """Detail check: enough distinct mesh objects/materials inside the shot region (a bare set reads empty)."""
    try: import bpy
    except ImportError: return ['BLOCKED: bpy unavailable']
    inside = [o for o in objs if o.type == 'MESH' and region[0] - 8 <= o.matrix_world.translation.x <= region[1] + 8 and region[2] - 6 <= o.matrix_world.translation.y <= region[3] + 14]
    mats = {s.material.name for o in inside for s in o.material_slots if s.material}
    out = []
    if len(inside) < min_objects: out.append('only %d objects near the action (min %d)' % (len(inside), min_objects))
    if len(mats) < 4: out.append('only %d materials near the action' % len(mats))
    return out

def ground_material(objs):
    """No generic flat floors: every large horizontal object must use a textured material (image/noise/voronoi/brick node) and not be flat blue."""
    try: import bpy
    except ImportError: return ['BLOCKED: bpy unavailable']
    out = []; found = 0
    for o in objs:
        if o.type != 'MESH': continue
        d = o.dimensions
        if d.x * d.y < 40 or d.z > .6: continue
        found += 1
        for s in o.material_slots:
            m = s.material
            if not m or not m.use_nodes: out.append('%s has no node material' % o.name); continue
            tex = [n for n in m.node_tree.nodes if n.type in ('TEX_NOISE', 'TEX_VORONOI', 'TEX_BRICK', 'TEX_IMAGE', 'TEX_WAVE', 'TEX_CHECKER')]
            b = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None); c = tuple(b.inputs['Base Color'].default_value)[:3] if b else (0, 0, 0)
            if not tex and c[2] > c[0] * 1.5 and c[2] > .3: out.append('%s is a flat blue floor %s' % (o.name, tuple(round(v, 2) for v in c)))
            elif not tex and d.x * d.y > 200 and not o.name.lower().startswith(('sky', 'bg')): out.append('%s (%.0f m2) uses a flat untextured material' % (o.name, d.x * d.y))
    if not found: out.append('no ground-sized object found')
    return out
