# Character lab (Phase 3 evidence): the distinct 8-cast roster, rendered from front / 3-4 / side / back, a face close-up, and an expression strip.
#   blender -b -P lab_char.py -- outdir SPP [--cast 0,1,2] [--views front,q34,side,back,face] [--emos neutral,angry,...] [--scale 0.6] [--tod overcast]
import bpy, sys, os, json, math, time
from mathutils import Vector
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
args = sys.argv[sys.argv.index('--') + 1:]; out, SPP = args[0], int(args[1]); os.makedirs(out, exist_ok=True)
opt = lambda k, d: args[args.index(k) + 1] if k in args else d
CAST = [int(x) for x in opt('--cast', '0,1,2,3,4,5,6,7').split(',')]; VIEWS = opt('--views', 'front,q34,side,back,face').split(','); EMOS = opt('--emos', 'neutral,happy,angry,sad,shocked,smug').split(',') if opt('--emos', 'x') != 'none' else []
SCALE = float(opt('--scale', .6)); TOD = opt('--tod', 'blue_hour')
import rbx_char, rbx_design, rbx_motion as M, rbx_light
REG = {a['id']: a for a in json.load(open(os.path.join(ROOT, 'asset_registry/registry.json')))['assets']}
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
sc.render.resolution_x, sc.render.resolution_y = int(540 * SCALE), int(960 * SCALE); sc.render.engine = 'CYCLES'; sc.cycles.samples = SPP; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'
if hasattr(sc.render, 'compositor_device'): sc.render.compositor_device = 'CPU'
sc.render.use_persistent_data = True
sun = rbx_light.build_world(sc, TOD); rbx_light.compositor(sc, TOD)
bpy.ops.mesh.primitive_plane_add(size=40); g = bpy.context.object; gm = bpy.data.materials.new('g'); gm.use_nodes = True; gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.32, .34, .38, 1); g.data.materials.append(gm)
def mk(name, size, col, energy, loc, tgt):
    l = bpy.data.lights.new(name, 'AREA'); l.size = size; l.color = col; l.energy = energy; o = bpy.data.objects.new(name, l); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
cam_d = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam

def import_glb(path):
    before = set(bpy.data.objects); acts = set(bpy.data.actions); bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    for a in list(bpy.data.actions):
        if a not in acts and a.users == 0: bpy.data.actions.remove(a)
    return new
anim = import_glb(os.path.join(ROOT, REG['anim.ual1']['path']))
for o in anim:
    if o.type != 'ARMATURE': bpy.data.objects.remove(o, do_unlink=True)
arm0 = next(o for o in anim if o.type == 'ARMATURE'); rbx_char.reproportion(arm0); BN = [b.name for b in arm0.data.bones]
for a in bpy.data.actions: a.use_fake_user = True
bpy.data.objects.remove(arm0, do_unlink=True); M.build_tables(BN)

def build_char(cid, look):
    new = import_glb(os.path.join(ROOT, REG['char.roblox_r15']['path']))
    kill = [o for o in new if o.type == 'MESH']; new = [o for o in new if o.type != 'MESH']
    for o in kill: bpy.data.objects.remove(o, do_unlink=True)
    arm = next(o for o in new if o.type == 'ARMATURE'); arm.animation_data_create()
    root = bpy.data.objects.new('c_' + cid, None); sc.collection.objects.link(root); rb = rbx_char.build(arm, look, root); arm.parent = root
    for o in rb['parts']:
        if o.parent is None: o.parent = root
    for o in new:
        if o.parent is None: o.parent = root
    s = look.get('height', 1.); root.scale = (s, s, s)
    if not M.AXES: M.calibrate(arm)
    return root, rb

ROSTER = rbx_design.distinct_roster(8, seed0=100)
FRONT = Vector((0, -1, 0))
def shot(name, root, rb, view, emo):
    s = root.scale.x; head = Vector((0, 0, rb['hc'].z * s - .02)); ang = {'front': 0, 'q34': 38, 'side': 90, 'back': 180, 'face': 18}[view]
    a = math.radians(ang); face = view == 'face'
    d = (1.35 if face else 3.5) * (1 if face else 1.0); tgt = head if face else Vector((0, 0, .82 * s)); lens = 85 if face else 50
    pos = tgt + Vector((math.sin(a) * d, -math.cos(a) * d, .03 if face else .2)); cam_d.lens = lens; cam.location = pos
    cam.rotation_euler = (tgt - pos).to_track_quat('-Z', 'Y').to_euler(); cam_d.dof.use_dof = face; cam_d.dof.focus_object = None; cam_d.dof.focus_distance = (tgt - pos).length; cam_d.dof.aperture_fstop = 4.
    key = mk('key', 2.5, (1, .95, .88), 220, pos + Vector((-1.6, -.4, 1.4)), tgt); fill = mk('fill', 3., (.8, .88, 1), 60, pos + Vector((1.8, 0, .3)), tgt)
    rim = mk('rim', 1.2, (1, .9, .8), 160, tgt + Vector((-math.sin(a) * 1.8, math.cos(a) * 1.8, 1.0)), tgt)
    rbx_char.set_face(rb, emo, 10)
    sc.render.filepath = os.path.join(out, name + '.png'); bpy.ops.render.render(write_still=True)
    for l in (key, fill, rim): bpy.data.objects.remove(l, do_unlink=True)

T0 = time.time()
for ci in CAST:
    look = ROSTER[ci]; root, rb = build_char(f'lab{ci}', look); root.location = (0, 0, 0); root.rotation_euler = (0, 0, 0)
    rbx_char.arms_down(rb, 1.0, 1.0); bpy.context.view_layer.update()
    for v in VIEWS: shot(f'c{ci}_{v}', root, rb, v, 'neutral')
    for e in EMOS: shot(f'c{ci}_e_{e}', root, rb, 'face', e)
    print('[lab %.0fs] cast %d done: %s' % (time.time() - T0, ci, json.dumps({k: look[k] for k in ('archetype', 'top', 'bottom')} | {'hair': look['hair']['style']})), flush=True)
    root.hide_render = True
    for o in list(root.children_recursive): o.hide_render = True
json.dump(ROSTER, open(os.path.join(out, 'roster.json'), 'w'))
