"""Design B lab: studio cast sheet. blender -b -P lab_b.py -- [--only hero,rival] [--cells 0,3] [--out DIR]"""
import bpy, sys, os, math
import numpy as np
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import d_b

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(k, d):
    return argv[argv.index(k) + 1] if k in argv else d
NAMES = arg('--only', 'hero,rival,friend').split(',')
OUT = arg('--out', os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../out/designs/B')))
CELLS = [int(c) for c in arg('--cells', '0,1,2,3,4,5,6,7').split(',')]
W, H = int(arg('--w', 480)), int(arg('--h', 640))

for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.samples = int(arg('--spp', 10)); sc.cycles.use_denoising = False
sc.cycles.max_bounces = 0; sc.cycles.transparent_max_bounces = 48; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2
sc.render.resolution_x, sc.render.resolution_y = W, H; sc.view_settings.view_transform = 'Standard'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'
wd = bpy.data.worlds.new('W'); sc.world = wd; wd.use_nodes = True; nt = wd.node_tree
tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); cr = nt.nodes.new('ShaderNodeValToRGB')
cr.color_ramp.elements[0].color = (*d_b.lin('#c9d0de'), 1); cr.color_ramp.elements[1].color = (*d_b.lin('#f4f0ea'), 1)
nt.links.new(tc.outputs['Window'], sp.inputs[0]); nt.links.new(sp.outputs[1], cr.inputs[0])
nt.links.new(cr.outputs[0], nt.nodes['Background'].inputs['Color'])
# floor + contact shadow
fl = bpy.data.meshes.new('floor'); fl.from_pydata([(-50, -50, 0), (50, -50, 0), (50, 50, 0), (-50, 50, 0)], [], [(0, 1, 2, 3)])
fo = bpy.data.objects.new('floor', fl); sc.collection.objects.link(fo)
m = bpy.data.materials.new('floor'); m.use_nodes = True; n = m.node_tree.nodes; n.clear()
e = n.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*d_b.lin('#dcd8d2'), 1); o = n.new('ShaderNodeOutputMaterial')
m.node_tree.links.new(e.outputs[0], o.inputs[0]); fl.materials.append(m)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.clip_end = 100

chars = []
for i, nm in enumerate(NAMES):
    r = d_b.build(nm, nm); r.location.x = i * 4.0; chars.append((nm, r, d_b.SPECS[nm]))
    sh = bpy.data.meshes.new('sh'); k = 40
    sh.from_pydata([(0, 0, .001)] + [(.32 * math.cos(2 * math.pi * j / k), .22 * math.sin(2 * math.pi * j / k), .001) for j in range(k)], [],
                   [(0, j + 1, (j + 1) % k + 1) for j in range(k)])
    so = bpy.data.objects.new('shadow', sh); sc.collection.objects.link(so); so.location.x = i * 4.0
    ms = bpy.data.materials.new('sh'); ms.use_nodes = True; nn = ms.node_tree.nodes; nn.clear()
    e = nn.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*d_b.lin('#b9b2ac'), 1); oo = nn.new('ShaderNodeOutputMaterial')
    ms.node_tree.links.new(e.outputs[0], oo.inputs[0]); sh.materials.append(ms)

def shoot(target, az, scale, path, el=0.):
    a = math.radians(az); d = Vector((math.sin(a), -math.cos(a), math.tan(math.radians(el)))).normalized()
    cam.location = target + d * 8; cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    cam.data.ortho_scale = scale; sc.render.filepath = path; bpy.ops.render.render(write_still=True)

os.makedirs(OUT + '/cells', exist_ok=True)
rows = []
for nm, r, sp_ in chars:
    x = r.location.x; R = sp_['R']; L = d_b._lm(sp_); hc = Vector((x, 0, L['hc']))
    big = 11 * R if sp_['hair'] == 'twintail' else 8 * R
    cells = [('front', lambda p: shoot(Vector((x, 0, sp_['H'] / 2)), 0, sp_['H'] * 1.1, p)),
             ('q34', lambda p: shoot(Vector((x, 0, sp_['H'] / 2)), -35, sp_['H'] * 1.1, p)),
             ('back', lambda p: shoot(Vector((x, 0, sp_['H'] / 2)), 180, sp_['H'] * 1.1, p)),
             ('face', lambda p: (d_b.set_expression(r, 'neutral'), shoot(hc + Vector((0, 0, -.15 * R)), -12, 4.6 * R, p))),
             ('angry', lambda p: (d_b.set_expression(r, 'angry'), shoot(hc + Vector((0, 0, -.15 * R)), -12, 4.6 * R, p), d_b.set_expression(r, 'neutral'))),
             ('sway0', lambda p: (d_b.sway(r, 0.), shoot(hc + Vector((0, 0, -big * .28)), -130, big, p))),
             ('sway5', lambda p: (d_b.sway(r, .5), shoot(hc + Vector((0, 0, -big * .28)), -130, big, p))),
             ('sway1', lambda p: (d_b.sway(r, 1.), shoot(hc + Vector((0, 0, -big * .28)), -130, big, p), d_b.sway(r, 0.)))]
    row = []
    for ci in CELLS:
        p = '%s/cells/%s_%s.png' % (OUT, nm, cells[ci][0]); cells[ci][1](p); row.append(p)
    rows.append(row)

# compose sheet
nr, nc = len(rows), len(rows[0]); G = 6
sheet = np.ones((nr * (H + G) + G, nc * (W + G) + G, 4), np.float32) * .12
for ri, row in enumerate(rows):
    for ci, p in enumerate(row):
        im = bpy.data.images.load(p); a = np.array(im.pixels[:], np.float32).reshape(H, W, 4)
        y0 = (nr - 1 - ri) * (H + G) + G; x0 = ci * (W + G) + G
        sheet[y0:y0 + H, x0:x0 + W] = a; bpy.data.images.remove(im)
img = bpy.data.images.new('sheet', sheet.shape[1], sheet.shape[0])
img.pixels.foreach_set(sheet.ravel()); img.filepath_raw = OUT + '/sheet.png'; img.file_format = 'PNG'; img.save()
print('SHEET', OUT + '/sheet.png', sheet.shape)
