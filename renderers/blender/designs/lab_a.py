"""Render the design-A cast sheet.

blender -b -P lab_a.py -- <hero|rival|friend> [cells e.g. 0,3] [spp]
python3 lab_a.py --compose
"""
import sys, os, math

OUT = '/home/user/roblx/out/designs/A'
CHARS = [('hero', 'HERO  1.44 m'), ('rival', 'RIVAL  1.60 m'), ('friend', 'FRIEND  1.25 m')]
COLS = ['front', '3/4', 'back', 'face neutral', 'face angry', 'sway t=0', 'sway t=0.5', 'sway t=1.0']
CW, CH = 320, 427

if '--compose' in sys.argv:
    from PIL import Image, ImageDraw, ImageFont
    try: font = ImageFont.load_default(size=18)
    except TypeError: font = ImageFont.load_default()
    LW, HH = 150, 34
    sheet = Image.new('RGB', (LW + 8 * CW, HH + 3 * CH), (24, 27, 34)); d = ImageDraw.Draw(sheet)
    for j, c in enumerate(COLS): d.text((LW + j * CW + 10, 8), c, fill=(220, 224, 232), font=font)
    for i, (n, label) in enumerate(CHARS):
        d.text((10, HH + i * CH + CH // 2 - 10), label, fill=(240, 240, 240), font=font)
        for j in range(8):
            p = os.path.join(OUT, 'cells', '%s_%d.png' % (n, j))
            if os.path.exists(p): sheet.paste(Image.open(p).convert('RGB'), (LW + j * CW, HH + i * CH))
    d.text((10, 8), 'Design A', fill=(255, 190, 90), font=font)
    sheet.save(os.path.join(OUT, 'sheet.png')); print('sheet', sheet.size)
    sys.exit(0)

import bpy
import numpy as np
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import d_a

argv = sys.argv[sys.argv.index('--') + 1:]
NAME = argv[0]
CELLS = [int(c) for c in argv[1].split(',')] if len(argv) > 1 and argv[1] != 'all' else list(range(8))
SPP = int(argv[2]) if len(argv) > 2 else 28

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SPP
sc.cycles.use_denoising = True
try: sc.cycles.denoiser = 'OPENIMAGEDENOISE'
except Exception: pass
sc.cycles.max_bounces = 6; sc.cycles.transparent_max_bounces = 4
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = CW, CH, 100
sc.render.use_persistent_data = True
sc.render.threads_mode = 'FIXED'; sc.render.threads = 4
try: sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'Medium High Contrast'
except Exception: pass

w = bpy.data.worlds.new('w'); sc.world = w
bg = w.node_tree.nodes.get('Background')
bg.inputs['Color'].default_value = (0.16, 0.19, 0.25, 1); bg.inputs['Strength'].default_value = 0.55

# grey-blue cyc backdrop: floor sweeping up into a wall
prof = [(-9, 0), (1.0, 0), (2.2, 0.25), (2.9, 1.1), (3.1, 2.5), (3.15, 8)]
yz = d_a.cr(prof, 30)
X = np.linspace(-9, 9, 6)
V = np.stack([np.repeat(X[None], len(yz), 0), np.repeat(yz[:, 0:1], 6, 1), np.repeat(yz[:, 1:2], 6, 1)], -1)
cyc = bpy.data.objects.new('cyc', d_a.mesh('cyc', [d_a.gridpart(V)])); sc.collection.objects.link(cyc)
cyc.data.materials.append(d_a.mat('cyc', (0.2, 0.235, 0.3), 0.9))


def look(ob, target):
    ob.rotation_euler = (Vector(target) - ob.location).to_track_quat('-Z', 'Y').to_euler()


def light(name, loc, power, size, col=(1, 1, 1)):
    L = bpy.data.lights.new(name, 'AREA'); L.energy = power; L.size = size; L.color = col
    o = bpy.data.objects.new(name, L); sc.collection.objects.link(o); o.location = loc; return o


root = d_a.build(NAME)
H = d_a.SPECS[NAME]['z1']
HC = (d_a.SPECS[NAME]['z0'] + d_a.SPECS[NAME]['z1']) / 2
key = light('key', (-2.2, -3.2, H + 1.6), 600, 1.8, (1.0, 0.95, 0.88))
fill = light('fill', (2.8, -2.6, H * 0.6), 160, 3.0, (0.8, 0.88, 1.0))
rim = light('rim', (1.6, 2.6, H + 1.2), 520, 1.6, (0.95, 0.97, 1.0))
for o in (key, fill, rim): look(o, (0, 0, H * 0.6))

cam_d = bpy.data.cameras.new('cam'); cam_d.lens = 85; cam_d.sensor_fit = 'VERTICAL'; cam_d.sensor_height = 24
cam_d.clip_end = 100
cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam


def frame(zc, height, elev=0.04):
    dist = height / 2 / math.tan(math.atan(12 / 85))
    cam.location = (0, -dist, zc + dist * elev); look(cam, (0, 0, zc))


os.makedirs(os.path.join(OUT, 'cells'), exist_ok=True)
expr = 'neutral'
for k in CELLS:
    if k < 3:
        root.rotation_euler.z = [0, math.radians(35), math.pi][k]; frame(H * 0.52, H * 1.12)
    elif k < 5:
        want = 'neutral' if k == 3 else 'angry'
        if want != expr: d_a.set_expression(root, want); expr = want
        root.rotation_euler.z = math.radians(14); frame(HC + 0.01, 0.40, 0.02)
    else:
        if expr != 'neutral': d_a.set_expression(root, 'neutral'); expr = 'neutral'
        d_a.sway(root, [0.0, 0.5, 1.0][k - 5])
        root.rotation_euler.z = math.radians(145); frame(HC - 0.07, 0.62, 0.06)
    sc.render.filepath = os.path.join(OUT, 'cells', '%s_%d.png' % (NAME, k))
    bpy.ops.render.render(write_still=True)
    print('CELL', NAME, k, flush=True)
