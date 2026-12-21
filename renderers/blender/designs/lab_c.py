# Design C lab: studio cast sheet. Rows = hero, rival, friend.
# Cols = front, 3/4, back, face neutral, face angry, hair sway t=0, .5, 1.0
#   blender -b -P lab_c.py -- [--spp 16] [--rows hero,rival,friend] [--cols front,q34,...] [--cells DIR] [--out DIR]
import bpy, sys, os, math, subprocess
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import d_c
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
opt = lambda k, d: args[args.index(k) + 1] if k in args else d
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
OUT = opt('--out', os.path.join(ROOT, 'out/designs/C')); CELLS = opt('--cells', os.path.join(OUT, 'cells')); os.makedirs(CELLS, exist_ok=True)
ROWS = opt('--rows', 'hero,rival,friend').split(','); ALLC = 'front,q34,back,face_n,face_a,sw0,sw1,sw2'.split(','); COLS = opt('--cols', ','.join(ALLC)).split(',')

bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(opt('--spp', 16)); sc.cycles.use_denoising = True
sc.cycles.max_bounces = 4; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2
sc.render.resolution_x, sc.render.resolution_y = 480, 640
try: sc.view_settings.look = 'AgX - Punchy'
except Exception: pass
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.32, .34, .38, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .25
rig = bpy.data.objects.new('rig', None); sc.collection.objects.link(rig)
# cyclorama backdrop (floor curving into wall), rotates with the camera rig
import bmesh
bm = bmesh.new(); prof = [(-8, 0)] + [(3 + 1.5 * math.sin(a), 1.5 - 1.5 * math.cos(a)) for a in [i * math.pi / 2 / 8 for i in range(9)]] + [(4.5, 8)]
rows = [[bm.verts.new((x, y, z)) for (y, z) in prof] for x in (-12, 12)]
for i in range(len(prof) - 1): bm.faces.new((rows[0][i], rows[1][i], rows[1][i + 1], rows[0][i + 1]))
me = bpy.data.meshes.new('cyc'); bm.to_mesh(me); me.shade_smooth(); cyc = bpy.data.objects.new('cyc', me); sc.collection.objects.link(cyc); cyc.parent = rig
cm = bpy.data.materials.new('cyc'); cm.use_nodes = True; b = cm.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.3, .32, .36, 1); b.inputs['Roughness'].default_value = .7; me.materials.append(cm)
cam_d = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); cam.parent = rig; sc.camera = cam


def light(nm, size, e, loc, col=(1, 1, 1)):  # lights hidden from camera
    l = bpy.data.lights.new(nm, 'AREA'); l.size = size; l.energy = e; l.color = col; o = bpy.data.objects.new(nm, l); sc.collection.objects.link(o); o.parent = rig; o.location = loc; o.visible_camera = False
    o.rotation_euler = (Vector((0, 0, 1.3)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
light('key', 3, 320, (-2.5, -3, 3.5), (1, .95, .88)); light('fill', 4, 70, (3, -2.5, 1.5), (.85, .9, 1)); light('rim', 2, 380, (1.5, 3, 3), (1, .92, .85))

CH = {n: d_c.build(n, n) for n in ROWS}


def cell(n, col):
    for k, r in CH.items():
        for o in [r] + list(r.children_recursive): o.hide_render = k != n
    r = CH[n]; h = r.scale.x; hz = d_c.HEAD['c'].z * h
    d_c.set_expression(r, 'angry' if col == 'face_a' else 'neutral'); d_c.sway(r, {'sw1': .5, 'sw2': 1.}.get(col, 0.))
    ang = {'front': 0, 'q34': 35, 'back': 180, 'face_n': 14, 'face_a': 14, 'sw0': 55, 'sw1': 55, 'sw2': 55}[col]
    rig.rotation_euler = (0, 0, math.radians(ang))
    if col in ('front', 'q34', 'back'):
        tgt, dist, cam_d.lens = Vector((0, 0, 1.12 * h)), 4.6 * h, 50
    else:
        tgt, dist, cam_d.lens = Vector((0, 0, hz + .06)), (2.3 if col.startswith('face') else 2.6) * h, 85
    pos = tgt + Vector((0, -dist, .12)); cam.location = pos; cam.rotation_euler = (tgt - pos).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = os.path.join(CELLS, '%s_%s.png' % (n, col)); bpy.ops.render.render(write_still=True)


for n in ROWS:
    for c in COLS: cell(n, c)
# compose with system python + PIL (labels)
sheet = os.path.join(OUT, 'sheet.png')
code = r'''
import sys, os
from PIL import Image, ImageDraw
cells, out, rows, cols = sys.argv[1], sys.argv[2], sys.argv[3].split(','), sys.argv[4].split(',')
W, H = 480, 640; im = Image.new('RGB', (W * len(cols), H * len(rows)), (20, 20, 24)); dr = ImageDraw.Draw(im)
for i, r in enumerate(rows):
    for j, c in enumerate(cols):
        p = os.path.join(cells, '%s_%s.png' % (r, c))
        if os.path.exists(p): im.paste(Image.open(p).convert('RGB').resize((W, H)), (j * W, i * H))
        dr.text((j * W + 8, i * H + 6), '%s / %s' % (r, c), fill=(255, 255, 255))
im.save(out)
'''
subprocess.run(['/usr/bin/python3', '-c', code, CELLS, sheet, opt('--sheet_rows', 'hero,rival,friend'), ','.join(ALLC)], check=True)
print('SHEET', sheet)
