# Persistent-world film renderer (Blender 5.x, headless).
#   blender -b -P render_film.py -- film.json outdir SPP [--frames a:b | --stills f1,f2,... | --animatic] [--scale 0.5]
# film.json is written by scenes/produce2.py (rbx_bake + rbx_cine). Everything is built ONCE: site, cast, background people, props. Each frame only applies baked data.
# No shot hides or re-poses anyone; there is no frame interpolation and no motion blur (docs/FINAL_VIDEO_FAILURE_AUDIT.md items 2, 8, 11, 12).
import bpy, sys, os, json, math, time, random
from mathutils import Vector, Matrix, Quaternion
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
args = sys.argv[sys.argv.index('--') + 1:]; film_path, out, SPP = args[0], args[1], int(args[2]); mode = next((a for a in args[3:] if a.startswith('--frames') or a.startswith('--stills')), '--frames=0:0')
ANIMATIC = '--animatic' in args; SCALE = float(args[args.index('--scale') + 1]) if '--scale' in args else (.5 if ANIMATIC else 1.)
F = json.load(open(film_path)); fps = F['fps']; os.makedirs(out, exist_ok=True)
import rbx_look, rbx_char, rbx_design, rbx_nature, rbx_motion as M, rbx_sitebuild, rbx_prop3d, rbx_cam
REG = {a['id']: a for a in json.load(open(os.path.join(ROOT, 'asset_registry/registry.json')))['assets']}
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.fps = fps
sc.render.resolution_x, sc.render.resolution_y = [int(v * SCALE) for v in F.get('res', [540, 960])]; sc.render.resolution_percentage = 100
sc.render.engine = 'CYCLES'; sc.cycles.samples = SPP; sc.cycles.use_denoising = not ANIMATIC or SPP >= 4; sc.cycles.device = 'CPU'; sc.cycles.denoiser = 'OPENIMAGEDENOISE'; sc.render.use_motion_blur = False
sc.cycles.max_bounces = 6; sc.cycles.diffuse_bounces = 3; sc.cycles.glossy_bounces = 3; sc.cycles.transmission_bounces = 4; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .03
sc.render.use_persistent_data = True
if '--threads' in args: sc.render.threads_mode = 'FIXED'; sc.render.threads = int(args[args.index('--threads') + 1])
if hasattr(sc.render, 'compositor_device'): sc.render.compositor_device = 'CPU'   # 5.x default is GPU: segfaults headless
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'
if bpy.app.version >= (5, 0):
    t = bpy.data.node_groups.new('comp', 'CompositorNodeTree'); sc.compositing_node_group = t; t.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
    rl = t.nodes.new('CompositorNodeRLayers'); gl = t.nodes.new('CompositorNodeGlare'); co = t.nodes.new('NodeGroupOutput')
    gl.inputs['Type'].default_value = 'Fog Glow'; gl.inputs['Threshold'].default_value = 1.3; gl.inputs['Strength'].default_value = .18; gl.inputs['Size'].default_value = .5
    hs = t.nodes.new('CompositorNodeHueSat'); hs.inputs['Saturation'].default_value = 1.16; hs.inputs['Value'].default_value = 1.04   # reference videos are bright and saturated
    t.links.new(rl.outputs['Image'], gl.inputs['Image']); t.links.new(gl.outputs['Image'], hs.inputs['Image']); t.links.new(hs.outputs['Image'], co.inputs[0])
T0 = time.time()
def log(*a): print('[film %.1fs]' % (time.time() - T0), *a, flush=True)

# ------------------------------------------------------------ sky / sun
TOD = {'golden_hour': (26, 150, 5.5, (1, .76, .5), 1.0), 'sunny': (52, 200, 4.2, (1, .95, .86), 1.15), 'sunset': (7, 250, 3., (1, .55, .35), .5), 'night': (-8, 200, 0., (.5, .6, 1), .05), 'cloudy': (45, 200, 3., (1, .95, .88), .8)}
GRAD = {'golden_hour': ((1., .82, .6), (.32, .55, .9)), 'sunny': ((.66, .84, .99), (.1, .46, .96)), 'sunset': ((1, .62, .42), (.38, .42, .7)), 'cloudy': ((.74, .84, .94), (.4, .6, .88)), 'night': ((.2, .25, .42), (.05, .08, .2))}
def build_world(tod):
    el, az, en, col, sk = TOD[tod]; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; n = w.node_tree.nodes; l = w.node_tree.links
    for x in list(n): n.remove(x)
    tx = n.new('ShaderNodeTexSky'); tx.sky_type = 'MULTIPLY' if False else ('NISHITA' if bpy.app.version < (5, 0) else 'MULTIPLE_SCATTERING'); tx.sun_elevation = math.radians(max(el, -2)); tx.sun_rotation = math.radians(az); tx.sun_disc = False
    for k, v in (('dust_density', .3), ('aerosol_density', .3), ('ozone_density', 2.)):
        if hasattr(tx, k): setattr(tx, k, v)
    bg = n.new('ShaderNodeBackground'); bg.inputs['Strength'].default_value = sk; o = n.new('ShaderNodeOutputWorld'); l.new(tx.outputs[0], bg.inputs[0])
    hz, zn = GRAD[tod]; lin = lambda c: (*(v ** 2.2 for v in c), 1)
    tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Generated'], sp.inputs[0]); rp = n.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements; e[0].color = lin(hz); e[1].position = .55; e[1].color = lin(zn)
    l.new(sp.outputs['Z'], rp.inputs['Fac']); bg2 = n.new('ShaderNodeBackground'); bg2.inputs['Strength'].default_value = 1.1; l.new(rp.outputs[0], bg2.inputs[0])
    lp = n.new('ShaderNodeLightPath'); ms = n.new('ShaderNodeMixShader'); l.new(lp.outputs['Is Camera Ray'], ms.inputs[0]); l.new(bg.outputs[0], ms.inputs[1]); l.new(bg2.outputs[0], ms.inputs[2]); l.new(ms.outputs[0], o.inputs[0])
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = en; sun.data.color = col; sun.data.angle = math.radians(2.5)
    sun.rotation_euler = (math.radians(90 - el), 0, math.radians(az + 180)); bpy.context.collection.objects.link(sun)
    rbx_nature.clouds(.35, (1, .9, .8) if tod == 'golden_hour' else (1, 1, 1), center=(10, 12))
    return sun
sun = build_world(F['time_of_day']); SUN_E = sun.data.energy; log('world', F['time_of_day'])

# ------------------------------------------------------------ site
site_objs = rbx_sitebuild.build(F['layout'], F['time_of_day']); log('site built', len(site_objs), 'objects')

# ------------------------------------------------------------ characters
def import_glb(path):
    before = set(bpy.data.objects); acts = set(bpy.data.actions); bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    for a in list(bpy.data.actions):
        if a not in acts and a.users == 0: bpy.data.actions.remove(a)
    return new
anim = import_glb(os.path.join(ROOT, REG['anim.ual1']['path']))   # first import keeps the clips
for o in anim:
    if o.type != 'ARMATURE': bpy.data.objects.remove(o, do_unlink=True)
arm0 = next(o for o in anim if o.type == 'ARMATURE'); rbx_char.reproportion(arm0); BONE_NAMES = [b.name for b in arm0.data.bones]
for a in bpy.data.actions: a.use_fake_user = True
bpy.data.objects.remove(arm0, do_unlink=True)
M.build_tables(BONE_NAMES); log('clip tables', len(M.TABLE))

RIGS = {}; NPC = []
def build_char(cid, look, height=None):
    new = import_glb(os.path.join(ROOT, REG['char.roblox_r15']['path']))
    kill = [o for o in new if o.type == 'MESH']; new = [o for o in new if o.type != 'MESH']
    for o in kill: bpy.data.objects.remove(o, do_unlink=True)
    arm = next(o for o in new if o.type == 'ARMATURE'); arm.animation_data_create()
    root = bpy.data.objects.new('c_' + cid, None); bpy.context.collection.objects.link(root)
    rb = rbx_char.build(arm, look, root); arm.parent = root
    for o in rb['parts']:
        if o.parent is None: o.parent = root
    for o in new:
        if o.parent is None: o.parent = root
    s = look.get('height', 1.); root.scale = (s, s, s)
    if not M.AXES: M.calibrate(arm)
    return M.Rig(cid, root, arm, rb, s), [arm]

for c in F['characters']:
    rig, objs = build_char(c['id'], c['look']); RIGS[c['id']] = rig; log('built', c['id'])
for k, nd in enumerate(F['npc_looks']):
    rig, objs = build_char(f'npc{k}', nd); RIGS[f'npc{k}'] = rig; NPC.append(f'npc{k}')
log('cast built', len(RIGS), 'rigs; axes', M.AXES)

# ------------------------------------------------------------ props
PROPS = {}
for pid, pd in F['props'].items():
    b = rbx_prop3d.build(pd['kind'], pd['style']); PROPS[pid] = b
SMOKE = []
def mat_smoke(i):
    m = bpy.data.materials.new('smoke%d' % i); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); df = nt.nodes.new('ShaderNodeBsdfDiffuse'); df.inputs['Color'].default_value = (.95, .95, .95, 1)
    mx = nt.nodes.new('ShaderNodeMixShader'); out_ = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(df.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out_.inputs[0]); mx.inputs[0].default_value = .0; return m
for i in range(22):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=.18, location=(0, 0, -50)); o = bpy.context.object; o.data.materials.append(mat_smoke(i)); o.hide_render = True; o.data.shade_smooth(); SMOKE.append(o)

# ------------------------------------------------------------ camera + lights
cam_data = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cam_data); bpy.context.collection.objects.link(cam); sc.camera = cam
def mk_light(name, size, color):
    l = bpy.data.lights.new(name, 'AREA'); l.size = size; l.color = color; o = bpy.data.objects.new(name, l); bpy.context.collection.objects.link(o); return o
FILL = mk_light('fill', 2.2, (1, .96, .9)); RIM = mk_light('rim', 1.2, (1, .93, .8))

def look_at(o, frm, to, roll=0.):
    d = Vector(to) - Vector(frm); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    if roll: o.rotation_euler.rotate_axis('Z', math.radians(roll)) if False else None

CAMS = F['cams']; mains = [c['id'] for c in F['characters']]
def project(p, c):
    return rbx_cam.project(dict(pos=c['pos'], target=c['target'], lens=c['lens']), p)

def mood_of(i):
    sh = next((x for x in F.get('shots', []) if x.get('f0', 0) <= i < x.get('f1', 1 << 30)), None)
    return rbx_look.mood_for(sh, F['time_of_day'], (sh or {}).get('emotion'))

def set_cam(i):
    c = CAMS[i]; mood = mood_of(i); cam_data.lens = c['lens']; cam.location = c['pos']
    q = (Vector(c['target']) - Vector(c['pos'])).to_track_quat('-Z', 'Y'); cam.rotation_euler = q.to_euler()
    if c.get('roll'): cam.rotation_euler = (q @ Quaternion((0, 0, 1), math.radians(c['roll']))).to_euler()   # roll about the view axis: dutch tilt + shake
    d = c['dof']; cam_data.dof.use_dof = True; cam_data.dof.focus_distance = d; cam_data.dof.aperture_fstop = rbx_look.fstop(d, c['lens'], mood)
    pos = Vector(c['pos']); tgt = Vector(c['target']); f = (tgt - pos).normalized(); side = f.cross(Vector((0, 0, 1))).normalized()
    FILL.location = pos + Vector((0, 0, .8)) - side * .8; FILL.rotation_euler = (tgt - FILL.location).to_track_quat('-Z', 'Y').to_euler(); FILL.data.energy = F.get('fill', 70) * mood['fill']; FILL.data.color = (1, .96, .9); sun.data.energy = SUN_E * mood['key']
    back = Vector((f.x, f.y, 0)); back = back.normalized() if back.length > 1e-6 else Vector((0, 1, 0)); RIM.location = tgt + back * 1.8 + Vector((0, 0, 1.2)) + side * .6; RIM.rotation_euler = (tgt - RIM.location).to_track_quat('-Z', 'Y').to_euler(); RIM.data.energy = F.get('rim', 40) * mood['rim']; RIM.data.color = mood['rim_col']

def in_view(i, p, margin=.35):
    c = CAMS[i]; q = project(p, c); return q is not None and -margin < q[0] < 1 + margin and -margin < q[1] < 1 + margin

def apply_frame(i):
    set_cam(i); posed = []
    ch = F['chars']
    for cid in mains:
        d = ch[cid]; rig = RIGS[cid]; p = d['pos'][i]; rig.root.location = (p[0], p[1], p[2]); rig.root.rotation_euler = (0, 0, math.radians(d['yaw'][i] + 180))
        rig.pose_clip([(a, f, w) for a, f, w in d['clips'][i]], d['lean'][i], d['side'][i], d['twist'][i], d['head'][i], d['crouch'][i]); posed.append((cid, rig, d, p, False))
    npc_data = F['npcs']
    for k, nid in enumerate(NPC):
        n = npc_data[k][i]; rig = RIGS[nid]; vis = in_view(i, (n[0], n[1], 1.0), .55) or in_view(i, (n[0], n[1], 0.), .55)
        for o in rig.rb['parts'] + [rig.arm]: o.hide_render = not vis
        if not vis: continue
        rig.root.location = (n[0], n[1], n[6]); rig.root.rotation_euler = (0, 0, math.radians(n[2] + 180)); walking = 'Walk' in n[3]
        rig.pose_clip([(n[3], n[4], 1.)], 0., 0., 0., (0, 0, 0), 0.); posed.append((nid, rig, dict(npc=n), (n[0], n[1], n[6]), True))
    bpy.context.view_layer.update()
    tips_all = {}
    for cid, rig, d, p, is_npc in posed:
        if is_npc:
            n = d['npc']; up = n[5]; armL = (165., 14., 1.) if up else ((3., 3., 0.) if 'Walk' in n[3] else (4., 3., 1.)); armR = armL if up else ((3., 3., 0.) if 'Walk' in n[3] else (4., 3., 1.)); lean = 0.; yaw = n[2]
        else: armL, armR, lean, yaw = d['armL'][i], d['armR'][i], d['lean'][i], d['yaw'][i]
        tips, shift = M.apply_arms_and_ground(rig, yaw, armL, armR, lean, p[2]); rig.root.location.z = p[2] + shift; tips_all[cid] = tips
        if not is_npc:
            em = d['emo'][i]; M.set_face2(rig.rb, em[0], em[1], em[2], d['mouth'][i], i, sum(map(ord, cid)) % 7, d['gaze'][i], d['talk'][i])
        else: M.set_face2(rig.rb, 'happy' if d['npc'][5] else 'neutral', 'happy' if d['npc'][5] else 'neutral', 1., 0., i, sum(map(ord, cid)) % 7, (0., 0.), False)
    bpy.context.view_layer.update()
    place_props(i, tips_all)

def place_props(i, tips_all):
    for pid, P in F['props'].items():
        o = PROPS[pid]['root']; mode = P['mode'][i]; p = P['pos'][i]; r = P['rot'][i]; half = PROPS[pid]['height'] / 2; fl = PROPS[pid]['flame']
        if fl: fl.hide_render = fl.hide_viewport = mode != 'launch'
        if mode == 'held' and P['who'][i] in tips_all:
            t = tips_all[P['who'][i]]; who = P['who'][i]; yaw = F['chars'][who]['yaw'][i]; hand = P['hand'][i]; fwd = Vector((-math.sin(math.radians(yaw)), math.cos(math.radians(yaw)), 0))
            if hand == 'both': pos = (t['l'] + t['r']) / 2 + Vector((0, 0, .12)) + fwd * .02
            else: pos = t['r'] + Vector((0, 0, half * .65)) + fwd * .03
            o.location = pos; o.rotation_euler = (math.radians(-6), 0, math.radians(yaw))
        elif mode == 'world':
            on_table = P.get('on', None); z = p[2]
            o.location = (p[0], p[1], z + (.9 + half * .7 if abs(p[2]) < .01 and F['layout_tables'] and any(math.hypot(p[0] - tx, p[1] - ty) < 1.4 for tx, ty in F['layout_tables']) else .1 + half * .85 if abs(p[2]) < .01 else 0)); o.rotation_euler = (0, 0, math.radians(r[2]))
        elif mode == 'launch': o.location = (p[0], p[1], p[2] + half); o.rotation_euler = (math.radians(r[0] * .3), 0, math.radians(r[2]))
        else: o.location = tuple(p); o.rotation_euler = (math.radians(r[0]), math.radians(r[1]), math.radians(r[2]))
        if o.location.z < half * .9 and mode in ('drop', 'flight'): o.location.z = half * .9
        if mode == 'launch':   # exhaust flame flicker + smoke trail from past rocket positions
            fl.scale = (1, 1, .7 + .5 * abs(math.sin(i * 1.7)) + .25 * math.sin(i * 4.1))
        for k, s in enumerate(SMOKE):
            j = i - 1 - k * 2
            if mode == 'launch' and j >= 0 and P['mode'][j] == 'launch':
                age = (i - j) / fps; q = P['pos'][j]; s.hide_render = False; s.location = (q[0] + math.sin(k * 2.1) * .12 * age, q[1] + math.cos(k * 1.3) * .1 * age, q[2] + half * .2 - .12 * age); sc_ = .5 + age * 2.8; s.scale = (sc_, sc_, sc_)
                s.data.materials[0].node_tree.nodes['Mix Shader'].inputs[0].default_value = max(.0, min(.97, .25 + age * .85))
            else: s.hide_render = True

ANIMATIC_COLORS = {}
def make_animatic():
    """Clay pass: grey set, flat unlit colour per main character (red/blue/green), yellow props. Rendered pixels then PROVE who is visible in each shot (rbx_storyboard animatic gate)."""
    def flat(name, rgb):
        m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*rgb, 1); e.inputs['Strength'].default_value = 1.
        o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0]); return m
    clay = bpy.data.materials.new('clay'); clay.use_nodes = True; b = clay.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.55, .55, .55, 1); b.inputs['Roughness'].default_value = 1.
    cols = [(.9, .05, .05), (.05, .15, .95), (.05, .85, .1)]
    def kids(o):
        for c in o.children:
            yield c; yield from kids(c)
    own = {}
    for cid, col in zip(mains, cols):
        ANIMATIC_COLORS[cid] = col; mt = flat('flat_' + cid, col)
        for o in list(kids(RIGS[cid].root)): own[o.name] = mt
    pm = flat('flat_prop', (.95, .85, .05))
    for pid, b in PROPS.items():
        for o in [b['root']] + list(kids(b['root'])): own[o.name] = pm
    for o in bpy.data.objects:
        if o.type != 'MESH': continue
        m = own.get(o.name, clay); o.data.materials.clear(); o.data.materials.append(m)
        for sl in o.material_slots: sl.material = m
    for o in bpy.data.objects:
        if o.type == 'CURVE' and o.data.materials: o.data.materials[0] = clay
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.cycles.use_denoising = False
    w = sc.world; w.node_tree.nodes.clear(); bg = w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs['Color'].default_value = (.8, .85, .95, 1); bg.inputs['Strength'].default_value = 1.1; o_ = w.node_tree.nodes.new('ShaderNodeOutputWorld'); w.node_tree.links.new(bg.outputs[0], o_.inputs[0])
    if sc.compositing_node_group: sc.compositing_node_group = None
if ANIMATIC: make_animatic()

F['layout_tables'] = [(d['x'], d['y']) for d in F['layout']['dressing'] if d['kind'] == 'table']

FXO = []
def fx_objs():
    if FXO: return FXO
    def emit(rgb, st):
        m = bpy.data.materials.new('fx'); m.use_nodes = True; n = m.node_tree.nodes; n.remove(n['Principled BSDF']); e = n.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*rgb, 1); e.inputs['Strength'].default_value = st; m.node_tree.links.new(e.outputs[0], n['Material Output'].inputs[0]); return m
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1); f = bpy.context.object; f.data.materials.append(emit((1, .8, .35), 30))
    bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=.05); r = bpy.context.object; r.data.materials.append(emit((1, .95, .7), 14))
    sp = []
    for k in range(16): bpy.ops.mesh.primitive_cube_add(size=.06); o = bpy.context.object; o.data.materials.append(emit((1, .7, .2), 25)); sp.append(o)
    FXO.extend([f, r] + sp)
    for o in FXO: o.hide_render = o.hide_viewport = True
    return FXO
def apply_fx(i):
    X = fx_objs()
    for o in X: o.hide_render = o.hide_viewport = True
    sh = next((x for x in F.get('shots', []) if x.get('f0', 0) <= i < x.get('f1', 1 << 30)), None)
    for fx in (sh or {}).get('fx', []):
        k = i - fx['frame']
        if fx['kind'] != 'impact' or not (0 <= k < 10) or fx.get('who') not in F['chars']: continue
        p = F['chars'][fx['who']]['pos'][i]; ctr = Vector((p[0], p[1], p[2] + 1.1)); u = k / 9.
        X[0].hide_render = X[0].hide_viewport = k > 3; X[0].location = ctr; X[0].scale = [.1 + .35 * u] * 3
        X[1].hide_render = X[1].hide_viewport = False; X[1].location = ctr; X[1].scale = [.2 + 1.3 * u] * 3; X[1].rotation_euler = (math.pi / 2 - cam.rotation_euler.x * 0, 0, 0)
        for j, o in enumerate(X[2:]):
            a = j / 16 * 2 * math.pi; r_ = (.4 + .5 * ((j * 7) % 5) / 5) * u * 1.4; o.hide_render = o.hide_viewport = False; o.location = ctr + Vector((math.cos(a) * r_, math.sin(a) * r_ * .6, math.sin(a * 2.3) * r_ * .8 - .3 * u * u))

def render_frame(i, path):
    apply_frame(i); apply_fx(i); sc.render.filepath = path; bpy.ops.render.render(write_still=True)

if mode.startswith('--stills'):
    for tok in mode.split('=')[1].split(','):
        i = int(tok); t = time.time(); render_frame(i, os.path.join(out, f's{i:05d}.png')); log('still', i, '%.1fs' % (time.time() - t))
else:
    a, b = map(int, mode.split('=')[1].split(':')); b = b or F['n']; step = int(args[args.index('--step') + 1]) if '--step' in args else 1; times = []
    for i in range(a, b, step):
        fn = os.path.join(out, f'f{i:05d}.png')
        if os.path.exists(fn) and os.path.getsize(fn) > 500: continue
        t = time.time()
        for attempt in range(3):
            try: render_frame(i, fn + '.part.png'); os.replace(fn + '.part.png', fn); break
            except Exception as ex: log('RETRY', i, attempt, repr(ex))
        times.append(time.time() - t)
        if len(times) % 10 == 1: log('frame', i, '%.1fs' % times[-1], 'avg %.1fs' % (sum(times) / len(times)))
    json.dump(dict(range=[a, b], frames=len(times), avg=sum(times) / max(1, len(times)), total=sum(times)), open(os.path.join(out, f'timing_{a}_{b}.json'), 'w'))
log('DONE')
