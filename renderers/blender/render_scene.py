# Blender adapter: canonical scene JSON -> frames.  blender -b -P render_scene.py -- scene.json outdir ENGINE SAMPLES [--stills | --frames a:b]
import bpy, sys, os, json, math
from mathutils import Vector
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
args = sys.argv[sys.argv.index('--') + 1:]
scene_path, out, eng, samples = args[0], args[1], args[2], int(args[3])
mode = args[4] if len(args) > 4 else '--stills'
S = json.load(open(scene_path)); REG = {a['id']: a for a in json.load(open(os.path.join(ROOT, 'asset_registry/registry.json')))['assets']}
fps = S['meta']['fps']
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.fps = fps
sc.render.resolution_x, sc.render.resolution_y = S['meta'].get('res', [540, 960])
sc.render.engine = 'CYCLES' if eng == 'CYCLES' else 'BLENDER_EEVEE_NEXT'
if eng == 'CYCLES': sc.cycles.samples = samples; sc.cycles.use_denoising = True
else: sc.eevee.taa_render_samples = samples
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'
# bloom: glare node on the render layer
if bpy.app.version >= (5, 0):  # 5.x: compositor is a node group; glare settings are input sockets
    _t = bpy.data.node_groups.new('comp', 'CompositorNodeTree'); sc.compositing_node_group = _t; _n, _l = _t.nodes, _t.links
    _t.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
    _rl = _n.new('CompositorNodeRLayers'); _gl = _n.new('CompositorNodeGlare'); _co = _n.new('NodeGroupOutput')
    _gl.inputs['Type'].default_value = 'Fog Glow'; _gl.inputs['Threshold'].default_value = 1.2; _gl.inputs['Strength'].default_value = .2; _gl.inputs['Size'].default_value = .5
    _l.new(_rl.outputs['Image'], _gl.inputs['Image']); _l.new(_gl.outputs['Image'], _co.inputs[0])
else:
    sc.use_nodes = True; _n = sc.node_tree.nodes; _l = sc.node_tree.links
    for _x in list(_n): _n.remove(_x)
    _rl = _n.new('CompositorNodeRLayers'); _gl = _n.new('CompositorNodeGlare'); _gl.glare_type = 'FOG_GLOW'; _gl.threshold = 1.2; _gl.size = 7; _gl.quality = 'MEDIUM'; _gl.mix = -0.6
    _co = _n.new('CompositorNodeComposite'); _l.new(_rl.outputs['Image'], _gl.inputs['Image']); _l.new(_gl.outputs['Image'], _co.inputs['Image'])
P = lambda rel: os.path.join(ROOT, rel)

def neutralize_vertex_color(objs):
    # Quaternius kits multiply albedo by a vertex-colour wear mask (red in Blender) -> white = unmasked albedo
    for o in objs:
        if o.type != 'MESH': continue
        for sl in o.material_slots:
            nt = sl.material and sl.material.node_tree
            if not nt: continue
            for n in [n for n in nt.nodes if n.type == 'VERTEX_COLOR']:
                w = nt.nodes.new('ShaderNodeRGB'); w.outputs[0].default_value = (1, 1, 1, 1)
                for ol in list(n.outputs[0].links): nt.links.new(w.outputs[0], ol.to_socket)
                for ol in list(n.outputs[1].links): nt.links.new(w.outputs[0], ol.to_socket) if ol.to_socket.type != 'VALUE' else None

def import_gltf(path):
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]; neutralize_vertex_color(new); return new

# --- animations: import once, keep actions, drop the carrier objects
anim = REG['anim.ual1']; carrier = import_gltf(P(anim['path']))
for o in carrier: bpy.data.objects.remove(o, do_unlink=True)
for a in bpy.data.actions: a.use_fake_user = True

def action_for(clip):
    a = bpy.data.actions.get(clip + '_Armature') or bpy.data.actions.get(clip)  # 4.x importer suffixes, 5.x does not
    if not a: raise SystemExit(f'ERROR clip {clip} missing (no silent fallback)')
    return a

TOD = {  # sun elevation(deg), azimuth, energy, colour, sky strength
 'golden_hour': (32, 160, 6.0, (1, .78, .55), .9), 'day': (55, 150, 6.5, (1, .95, .88), 1.4),
 'sunny': (48, 200, 3.5, (1, .94, .84), .6),  # sun down the street axis, from camera side: lit faces, clear shadows
 'dusk': (3, 230, 3.0, (1, .45, .3), .35), 'night': (-8, 200, .0, (.5, .6, 1), .05)}

def build_world(tod):
    el, az, en, col, sk = TOD[tod]
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; n = w.node_tree.nodes; l = w.node_tree.links
    for x in list(n): n.remove(x)
    t = n.new('ShaderNodeTexSky'); t.sky_type = 'NISHITA' if bpy.app.version < (5, 0) else 'MULTIPLE_SCATTERING'; t.sun_elevation = math.radians(max(el, -2)); t.sun_rotation = math.radians(az); t.sun_disc = False  # the sun lamp is the sun; the disc doubled it and washed scenes out
    bg = n.new('ShaderNodeBackground'); bg.inputs['Strength'].default_value = sk; o = n.new('ShaderNodeOutputWorld')
    l.new(t.outputs[0], bg.inputs[0]); l.new(bg.outputs[0], o.inputs[0])
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = en; sun.data.color = col; sun.data.angle = math.radians(2.5)
    sun.rotation_euler = (math.radians(90 - el), 0, math.radians(az + 180)); bpy.context.collection.objects.link(sun)

loc_objs = {}
def build_location(loc):
    kit = REG[loc['kit']]; objs = []
    if kit.get('format') == 'procedural':
        import rbx_env; loc_objs[loc['id']] = rbx_env.build(loc); return
    for p in loc['layout']:
        f = os.path.join(P(kit['path']), p['piece'] + '.gltf')
        if not os.path.exists(f): raise SystemExit(f'ERROR piece {p["piece"]} not in kit {loc["kit"]}')
        new = import_gltf(f); root = bpy.data.objects.new('r_' + p['piece'], None); bpy.context.collection.objects.link(root)
        for o in new:
            if o.parent is None: o.parent = root
        root.location = p['pos']; root.rotation_euler = (0, 0, math.radians(p.get('yaw', 0))); s = p.get('scale', 1); root.scale = (s, s, s)
        objs.append(root); objs += new
    loc_objs[loc['id']] = objs

chars = {}
FACE_OF = {}
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import roblox_rig, rbx_char
FACES = {}
def face_img(name):
    if name not in FACES:
        f = os.path.join(ROOT, 'assets_cache/faces', name + '.png')
        if not os.path.exists(f): raise SystemExit(f'ERROR face {name} missing (no silent fallback)')
        FACES[name] = bpy.data.images.load(f)
    return FACES[name]

def build_char(c):
    base = REG[c['asset']]; new = import_gltf(P(base['path']))
    if c.get('look'):
        kill = [o for o in new if o.type == 'MESH']; new = [o for o in new if o.type != 'MESH']
        for o in kill: bpy.data.objects.remove(o, do_unlink=True)
        arm = next(o for o in new if o.type == 'ARMATURE'); arm.animation_data_create()
        root = bpy.data.objects.new('c_' + c['id'], None); bpy.context.collection.objects.link(root)
        rb = (rbx_char if c['look'].get('v', 1) >= 2 else roblox_rig).build(arm, c['look'], root); new += rb['parts']
        for o in new:
            if o.parent is None: o.parent = root
        chars[c['id']] = (root, arm, [o for o in new if o.name in bpy.data.objects])
        FACE_OF[c['id']] = rb; return
    arm = next(o for o in new if o.type == 'ARMATURE'); arm.animation_data_create()
    root = bpy.data.objects.new('c_' + c['id'], None); bpy.context.collection.objects.link(root)
    for o in new:
        if o.parent is None: o.parent = root
    # modular parts (clothing / hair): rebind to the main armature, drop their own armature (same 65-bone UE skeleton)
    for pid in c.get('parts', []) + ([c['hair']] if c.get('hair') else []):
        if pid not in REG: raise SystemExit(f'ERROR part {pid} not in registry')
        pn = import_gltf(P(REG[pid]['path']))
        for o in pn:
            if o.type == 'MESH':
                for m in o.modifiers:
                    if m.type == 'ARMATURE': m.object = arm
                o.parent = root; o.matrix_parent_inverse = root.matrix_world.inverted()
                if pid == c.get('hair') and c.get('hair_color'):
                    for sl in o.material_slots:
                        mm = sl.material.copy(); sl.material = mm; nt = mm.node_tree; b = nt.nodes.get('Principled BSDF')
                        if not b: continue
                        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1
                        mx.inputs[7].default_value = (*c['hair_color'], 1)  # tint multiplies the greyscale hair texture
                        lk = b.inputs['Base Color'].links
                        if lk: nt.links.new(lk[0].from_socket, mx.inputs[6])
                        else: mx.inputs[6].default_value = (1, 1, 1, 1)
                        nt.links.new(mx.outputs[2], b.inputs['Base Color'])
                new.append(o)
        for o in pn:
            if o.type in ('ARMATURE', 'EMPTY') and o not in new: bpy.data.objects.remove(o, do_unlink=True)
    for o in new:
        if o.type == 'MESH' and o.name.startswith('Icosphere'): o.hide_render = True
    if c.get('parts'):
        KEEP = ('head', 'neck', 'hand', 'thumb', 'index', 'middle', 'ring', 'pinky')
        for o in new:
            if o.type == 'MESH' and o.name.lower().startswith('superhero'):
                import bmesh
                bm = bmesh.new(); bm.from_mesh(o.data); dl = bm.verts.layers.deform.active; names = {g.index: g.name.lower() for g in o.vertex_groups}
                def keep(v):
                    if not dl or not v[dl]: return False
                    gi = max(v[dl].items(), key=lambda kv: kv[1])[0]; return names[gi].startswith(KEEP)
                kill = [f for f in bm.faces if not all(keep(v) for v in f.verts)]
                bmesh.ops.delete(bm, geom=kill, context='FACES'); bm.to_mesh(o.data); bm.free()
    chars[c['id']] = (root, arm, [o for o in new if o.name in bpy.data.objects])

for l in S['locations']: build_location(l)
for c in S['characters']: build_char(c)
build_world(S['locations'][0]['time_of_day'])
cam_data = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cam_data); bpy.context.collection.objects.link(cam); sc.camera = cam

def show_location(lid):
    for k, v in loc_objs.items():
        for o in v: o.hide_render = o.hide_viewport = (k != lid)

FX = {}
def fx_objects():
    if FX: return FX
    def emit(name, rgb, strength):
        m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; n.remove(n['Principled BSDF']); e = n.new('ShaderNodeEmission')
        e.inputs['Color'].default_value = (*rgb, 1); e.inputs['Strength'].default_value = strength; m.node_tree.links.new(e.outputs[0], n['Material Output'].inputs[0]); return m
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1); f = bpy.context.object; f.data.materials.append(emit('flash', (1, .75, .3), 25))
    bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=.04); r = bpy.context.object; r.data.materials.append(emit('ring', (1, .9, .6), 12)); r.rotation_euler = (math.pi / 2, 0, 0)
    sparks = []
    for i in range(14):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=.03); o = bpy.context.object; o.data.materials.append(emit('spark', (1, .7, .2), 20)); sparks.append(o)
    FX.update(flash=f, ring=r, sparks=sparks); return FX

def apply_fx(sh, lf):
    X = fx_objects()
    for o in [X['flash'], X['ring']] + X['sparks']: o.hide_render = o.hide_viewport = True
    for fx in sh.get('fx', []):
        k = lf - fx['t']
        if fx['kind'] != 'impact' or not (0 <= k < 10): continue
        u = k / 9; pos = Vector(fx['pos']); sc_ = fx.get('power', 1)
        f = X['flash']; f.hide_render = f.hide_viewport = k > 4; f.location = pos; f.scale = [sc_ * (.12 + .5 * u)] * 3
        r = X['ring']; r.hide_render = r.hide_viewport = False; r.location = pos; r.scale = [sc_ * (.15 + 1.4 * u)] * 3
        for i, o in enumerate(X['sparks']):
            a = i / len(X['sparks']) * 2 * math.pi; o.hide_render = o.hide_viewport = False; sp = (.6 + .5 * ((i * 7) % 5) / 5) * sc_ * u
            o.location = pos + Vector((math.cos(a) * sp, math.sin(a) * sp * .6, math.sin(a * 2.3) * sp * .8 - 0.25 * u * u))

PEAK = {}
FILL = []
def fill_light():
    if not FILL:
        l = bpy.data.lights.new('fill', 'AREA'); l.size = 2.0; l.color = (1, .97, .94); o = bpy.data.objects.new('fill', l); bpy.context.collection.objects.link(o); FILL.append(o)
    return FILL[0]
EVAL_F = 5000
def peak_frame(arm, a, bone):
    # frame where the bone is furthest (horizontally, world space) from the chest = full extension of a punch / point
    k = (a.name, bone)
    if k not in PEAK:
        best = None; M = arm.matrix_world
        for f in range(int(a.frame_range[0]), int(a.frame_range[1]) + 1):
            sc.frame_set(f); d = (M @ arm.pose.bones[bone].tail) - (M @ arm.pose.bones['spine_03'].head); r = d.x * d.x + d.y * d.y
            if best is None or r > best[0]: best = (r, f)
        PEAK[k] = best[1]
    return PEAK[k]

def render_shot_frame(sh, lf):
    apply_fx(sh, lf)
    show_location(sh['location'])
    for c in S['characters']:
        root, arm, objs = chars[c['id']]; ac = next((a for a in sh.get('actors', []) if a['who'] == c['id']), None)
        for o in objs: o.hide_render = o.hide_viewport = ac is None
        if not ac: continue
        # position = start pos + optional velocity (world units/s) * time
        t = lf / fps; v = ac.get('vel', [0, 0, 0])
        root.location = [ac['pos'][i] + v[i] * t for i in range(3)]; root.rotation_euler = (0, 0, math.radians(ac.get('yaw', 0) + 180))  # yaw 0 = facing +Y (assets face -Y)
        if c['id'] in FACE_OF:
            em = ac.get('emotion', 'neutral'); rb = FACE_OF[c['id']]
            if 'face' in rb: rbx_char.set_face(rb, em, lf, ac.get('talk', False), sum(map(ord, c['id'])) % 7, ac.get('gaze', (0, 0)))
            else:
                if ac.get('talk') and (lf // 4) % 2 == 0: em = 'talk'
                rb['facemat'].node_tree.nodes['facetex'].image = face_img(em)
        a = action_for(ac['clip']); ad = arm.animation_data
        for tr in list(ad.nla_tracks): ad.nla_tracks.remove(tr)
        ad.action = a
        n = a.frame_range[1] - a.frame_range[0] + 1; f0 = a.frame_range[0]
        loopf = (lf - ac.get('t', 0) * 0) * (a.get('fps_scale', 1) if hasattr(a, 'get') else 1)
        local = f0 + (loopf % n if ac.get('loop', True) else min(loopf, n - 1))
        if ac.get('phase') == 'peak': local = peak_frame(arm, a, ac.get('peak_bone', 'hand_r'))
        elif 'phase' in ac: local = f0 + ac['phase'] * (n - 1)  # freeze a clip at a chosen point (e.g. punch at full extension)
        # scene frame is global: pin each actor's own clip frame with an NLA strip so actors don't override each other
        ad.action = None; st = ad.nla_tracks.new().strips.new('pin', EVAL_F, a)
        st.action_frame_start = local; st.action_frame_end = local + 1; st.frame_start = EVAL_F; st.extrapolation = 'HOLD'
    sc.frame_set(EVAL_F)
    for c in S['characters']:  # R6 arms hang straight in idles (UAL idles hold an A-pose)
        rb = FACE_OF.get(c['id']); ac = next((a for a in sh.get('actors', []) if a['who'] == c['id']), None)
        if rb and 'arms' in rb and ac:
            rbx_char.arms_down(rb, ac.get('arms_down', .85 if ac['clip'].startswith('Idle') else 0))
    cm = sh['camera']; cam_data.lens = cm['lens']
    if cm.get('dof'): cam_data.dof.use_dof = True; cam_data.dof.focus_distance = cm['dof']; cam_data.dof.aperture_fstop = cm.get('fstop', 2.0)
    else: cam_data.dof.use_dof = False
    mv = cm.get('move', 'static'); pos = Vector(cm['pos']); tgt = Vector(cm['target'])
    if mv in ('dolly', 'track') and 'pos_end' in cm:
        k = lf / max(1, sh['dur'] - 1); pos = pos.lerp(Vector(cm['pos_end']), k); tgt = tgt.lerp(Vector(cm.get('target_end', cm['target'])), k)
    cam.location = pos; cam.rotation_euler = (tgt - pos).to_track_quat('-Z', 'Y').to_euler()
    # soft fill from the camera side, above and left: keeps faces readable like the references' even key/fill (no effect on shadows' direction)
    f = fill_light(); f.location = pos + Vector((0, 0, .6)) + (tgt - pos).cross(Vector((0, 0, 1))).normalized() * -.8
    f.rotation_euler = (tgt - f.location).to_track_quat('-Z', 'Y').to_euler(); f.data.energy = S['meta'].get('fill', 60)

os.makedirs(out, exist_ok=True)
if mode == '--stills':
    for sh in S['shots']:
        if os.environ.get('ONLY') and sh['id'] not in os.environ['ONLY'].split(','): continue
        lf = sh['dur'] // 2; render_shot_frame(sh, lf); sc.render.filepath = os.path.join(out, sh['id'] + '.png'); bpy.ops.render.render(write_still=True)
else:
    a, b = map(int, mode[len('--frames='):].split(':')) if mode.startswith('--frames=') else (0, S['meta'].get('duration_frames', 0))
    for g in range(a, b):
        sh = next(s for s in S['shots'] if s['start'] <= g < s['start'] + s['dur'])
        fn = os.path.join(out, f'f{g:05d}.png')
        if os.path.exists(fn): continue
        render_shot_frame(sh, g - sh['start']); sc.render.filepath = fn; bpy.ops.render.render(write_still=True)
print('DONE')
