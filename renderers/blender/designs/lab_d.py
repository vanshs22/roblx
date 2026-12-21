"""Lab for design D: studio cyclorama + key/fill/rim, renders the cast sheet.
blender -b -P lab_d.py -- [out_dir] [quick]
"""
import bpy, sys, os, math
import numpy as np
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import d_d

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../out/designs/D'))
QUICK = 'quick' in argv
W, Hh = (240, 320) if QUICK else (480, 640)
os.makedirs(os.path.join(OUT, 'cells'), exist_ok=True)

for o in list(bpy.data.objects): bpy.data.objects.remove(o)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.samples = 12 if QUICK else 28; sc.cycles.use_denoising = True
sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 2; sc.cycles.glossy_bounces = 2
sc.render.threads_mode = 'FIXED'; sc.render.threads = 3
sc.render.resolution_x, sc.render.resolution_y = W, Hh; sc.render.resolution_percentage = 100
sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = -0.35

wd = bpy.data.worlds.new('w'); sc.world = wd
try: wd.use_nodes = True
except Exception: pass
wd.node_tree.nodes['Background'].inputs[0].default_value = (0.05, 0.06, 0.08, 1)
wd.node_tree.nodes['Background'].inputs[1].default_value = 0.6

CAST = {
    'hero': dict(h=1.72, heads=5.5, sh=0.2, hip=0.15, skin=(0.84, 0.6, 0.46), eye=(0.55, 0.33, 0.12), seed=3,
                 hair=dict(style='spiky', root=(0.07, 0.04, 0.03), mid=(0.28, 0.15, 0.08), tip=(0.62, 0.38, 0.18)),
                 top=dict(kind='hoodie', col=(0.98, 0.45, 0.1), acc=(0.15, 0.15, 0.17), rib=(0.85, 0.36, 0.07), stitch=(0.98, 0.88, 0.7)),
                 pants=dict(col=(0.16, 0.17, 0.2), cargo=True), boots=dict(col=(0.92, 0.9, 0.86), acc=(0.98, 0.45, 0.1), sole=(0.25, 0.25, 0.27))),
    'rival': dict(h=1.9, heads=5.7, sh=0.245, hip=0.135, skin=(0.92, 0.76, 0.68), eye=(0.35, 0.7, 0.95), seed=7,
                  eye_size=0.18, eye_h=0.8, lid=-26, wing=1.4, brow_n=[-0.2, 0.15, 0.3, 0.25], brow_w=0.85, depth=0.6,
                  hair=dict(style='slick', root=(0.45, 0.45, 0.52), mid=(0.8, 0.8, 0.86), tip=(0.97, 0.97, 1.0)),
                  top=dict(kind='jacket', col=(0.08, 0.12, 0.3), acc=(0.95, 0.7, 0.22), accmetal=0.8, stitch=(0.95, 0.75, 0.35), sleeve=0.92, rough=0.55),
                  metal=(0.95, 0.72, 0.3),
                  pants=dict(col=(0.07, 0.07, 0.09), fit=0.9), boots=dict(col=(0.06, 0.06, 0.07), acc=(0.1, 0.1, 0.12), sole=(0.04, 0.04, 0.04), tall=True, coat=0.6, rough=0.35, scale=0.95)),
    'friend': dict(h=1.5, heads=4.9, sh=0.19, hip=0.165, girth=1.12, skin=(0.5, 0.31, 0.2), eye=(0.3, 0.75, 0.4), seed=11,
                   eye_size=0.23, eye_h=1.12, lid=-48, brow_n=[0.15, 0.35, 0.35, 0.1], brow_w=0.9, lip=(0.42, 0.2, 0.17),
                   hair=dict(style='pigtails', root=(0.05, 0.02, 0.04), mid=(0.35, 0.06, 0.25), tip=(0.95, 0.35, 0.7), tie=(1.0, 0.85, 0.2)),
                   top=dict(kind='puffer', col=(0.35, 0.8, 0.7), acc=(1.0, 0.5, 0.38), rib=(0.3, 0.7, 0.62), sleeve=1.2, stitch=(0.2, 0.5, 0.45)),
                   pants=dict(col=(0.58, 0.48, 0.85), cuffed=True), boots=dict(col=(0.97, 0.97, 0.97), acc=(1.0, 0.5, 0.38), sole=(1.0, 0.6, 0.55), scale=1.1)),
}
names = [n for n in CAST if n in argv] or list(CAST)

# cyclorama backdrop
vs, fs = [], []
prof = [(y, 0.0) for y in (-6, -2, 0, 1.5)] + [(1.5 + 1.2 * math.sin(a), 1.2 - 1.2 * math.cos(a)) for a in (0.4, 0.8, 1.2)] + [(2.7, 1.2), (2.7, 6)]
for i, (y, z) in enumerate(prof):
    for x in (-6, 16): vs.append((x, y, z))
fs = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(prof) - 1)]
me = bpy.data.meshes.new('cyc'); me.from_pydata(vs, [], fs); me.shade_smooth()
cyc = bpy.data.objects.new('cyc', me); sc.collection.objects.link(cyc)
cyc.data.materials.append(d_d.pmat('cyc', (0.32, 0.36, 0.42), rough=0.9, var=0.1, bump=0, ao=0))

rig = bpy.data.objects.new('rig', None); sc.collection.objects.link(rig)
def light(nm, loc, energy, size, col):
    L = bpy.data.lights.new(nm, 'AREA'); L.energy = energy; L.size = size; L.color = col
    o = bpy.data.objects.new(nm, L); sc.collection.objects.link(o); o.parent = rig; o.location = loc
    o.rotation_euler = (Vector((0, 0, 1.1)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
light('key', (-2.4, -2.6, 3.0), 1100, 2.0, (1.0, 0.93, 0.85))
light('fill', (2.8, -2.2, 1.4), 110, 3.0, (0.75, 0.85, 1.0))
light('rimL', (-2.2, 2.2, 2.4), 700, 1.0, (0.6, 0.8, 1.0))
light('rimR', (2.2, 2.0, 2.2), 650, 1.0, (1.0, 0.75, 0.5))

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
def aim(loc, tgt, lens):
    cam.location = loc; cam.data.lens = lens
    cam.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()

roots = {}
for i, n in enumerate(names):
    r = d_d.build(n, CAST[n]); r.location.x = i * 5.0; roots[n] = r

def render(path):
    sc.render.filepath = path; bpy.ops.render.render(write_still=True)

COLS = ['front', '3q', 'back', 'face', 'angry', 'sway0', 'sway05', 'sway1']
cells = {}
for n in names:
    r = roots[n]; x = r.location.x; h = r['h']; zc = r['zc']; rig.location.x = x
    for c in COLS:
        d_d.set_expression(r, 'angry' if c == 'angry' else 'neutral')
        if c.startswith('sway'): d_d.sway(r, {'sway0': 0.0, 'sway05': 0.5, 'sway1': 1.0}[c])
        else: d_d.sway(r, 0.0)
        rot = {'front': 0, '3q': -35, 'back': 180, 'face': -18, 'angry': -18}.get(c, -70)
        r.rotation_euler.z = math.radians(rot)
        if c in ('front', '3q', 'back'):
            aim((x, -1.95 * h, 0.55 * h), (x, 0, 0.5 * h), 60)
        elif c in ('face', 'angry'):
            aim((x, -1.3, zc + 0.01), (x, 0, zc - 0.01), 85)
        else:
            aim((x, -1.9, zc - 0.05), (x, 0, zc - 0.12), 85)
        p = os.path.join(OUT, 'cells', f'{n}_{c}.png'); render(p); cells[(n, c)] = p
        if QUICK and c == 'face' and 'all' not in argv: break

# compose the sheet (rows = characters, cols = views)
g = 6; cols = max(sum(1 for k in cells if k[0] == n) for n in names)
sheet = np.full(((Hh + g) * len(names) + g, (W + g) * cols + g, 4), 0.08, dtype=np.float32); sheet[..., 3] = 1
for ri, n in enumerate(names):
    for ci, c in enumerate([c for c in COLS if (n, c) in cells]):
        im = bpy.data.images.load(cells[(n, c)]); a = np.empty(W * Hh * 4, dtype=np.float32)
        im.pixels.foreach_get(a); a = a.reshape(Hh, W, 4)[::-1]
        y0 = g + ri * (Hh + g); x0 = g + ci * (W + g); sheet[y0:y0 + Hh, x0:x0 + W] = a
SH, SW = sheet.shape[:2]
out = bpy.data.images.new('sheet', SW, SH); out.pixels.foreach_set(sheet[::-1].ravel())
out.filepath_raw = os.path.join(OUT, 'sheet_quick.png' if QUICK else 'sheet.png'); out.file_format = 'PNG'; out.save()
print('SHEET', out.filepath_raw)
