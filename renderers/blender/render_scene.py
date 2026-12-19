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
if eng == 'CYCLES':
    sc.cycles.samples = samples; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'
    if os.environ.get('CYCLES_DEVICE', 'CPU').upper() == 'GPU':  # GPU path (CUDA/OptiX/HIP/oneAPI). CPU stays the default and the fallback.
        _cp = bpy.context.preferences.addons['cycles'].preferences; _used = None
        for _t in ('OPTIX', 'CUDA', 'HIP', 'ONEAPI', 'METAL'):
            try: _cp.compute_device_type = _t; _cp.refresh_devices() if hasattr(_cp, 'refresh_devices') else _cp.get_devices()
            except Exception: continue
            _gpus = [d for d in _cp.devices if d.type == _t]
            if _gpus:
                for d in _cp.devices: d.use = d.type == _t
                sc.cycles.device = 'GPU'; _used = (_t, [d.name for d in _gpus]); break
        print('RENDER_DEVICE', _used or 'NO GPU FOUND - falling back to CPU')
        if sc.cycles.device == 'GPU': sc.cycles.denoiser = 'OPENIMAGEDENOISE'
else: sc.eevee.taa_render_samples = samples
if hasattr(sc.render, 'compositor_device'): sc.render.compositor_device = 'CPU'  # 5.x default is GPU: segfaults headless without a GL device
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
 'dusk': (3, 230, 3.0, (1, .45, .3), .35), 'night': (-8, 200, .0, (.5, .6, 1), .05),
 'clear': (50, 200, 3.5, (1, .95, .86), .6), 'cloudy': (45, 200, 3.0, (1, .95, .88), .7), 'overcast': (40, 200, .9, (.9, .93, 1), 1.3),
 'sunrise': (8, 110, 2.6, (1, .66, .45), .5), 'sunset': (6, 250, 2.6, (1, .56, .36), .45), 'evening': (14, 240, 2.2, (1, .76, .56), .5)}
GRAD = {  # camera-visible sky gradient (horizon, zenith), sRGB
 'clear': ((.72, .85, .97), (.25, .55, .92)), 'sunny': ((.72, .85, .97), (.25, .55, .92)), 'day': ((.72, .85, .97), (.25, .55, .92)),
 'cloudy': ((.74, .84, .94), (.36, .58, .88)), 'overcast': ((.8, .82, .85), (.62, .65, .7)), 'golden_hour': ((1, .85, .65), (.4, .6, .9)),
 'sunrise': ((1, .78, .6), (.45, .6, .85)), 'sunset': ((1, .62, .42), (.38, .42, .7)), 'evening': ((.95, .75, .6), (.35, .45, .72)),
 'dusk': ((.9, .5, .35), (.2, .22, .45)), 'night': ((.2, .25, .42), (.05, .08, .2))}
SKY = {  # cloud cover 0..1, haze 0..1 (mist-pass blend, 5.x only), cloud tint, haze colour (linear)
 'clear': (.12, .12, (1, 1, 1), (.55, .66, .82)), 'sunny': (.3, .15, (1, 1, 1), (.55, .66, .82)), 'day': (.3, .15, (1, 1, 1), (.55, .66, .82)),
 'cloudy': (.85, .2, (1, 1, 1), (.6, .66, .76)), 'overcast': (1., .35, (.72, .74, .78), (.6, .62, .66)),
 'sunrise': (.4, .3, (1, .82, .72), (.8, .62, .5)), 'sunset': (.5, .3, (1, .7, .55), (.8, .55, .42)), 'golden_hour': (.35, .25, (1, .88, .75), (.75, .62, .5)),
 'evening': (.35, .25, (1, .86, .76), (.6, .55, .6)), 'dusk': (.3, .25, (.9, .6, .55), (.45, .35, .4)), 'night': (.2, .1, (.25, .28, .38), (.05, .07, .12))}

def build_world(tod, layer=8, comp=True):  # layer: 8-stage build gate (1-5 clay/model/colour/texture/materials, 6 sky, 7 sun, 8 air)
    el, az, en, col, sk = TOD[tod]
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; n = w.node_tree.nodes; l = w.node_tree.links
    for x in list(n): n.remove(x)
    t = n.new('ShaderNodeTexSky'); t.sky_type = 'NISHITA' if bpy.app.version < (5, 0) else 'MULTIPLE_SCATTERING'; t.sun_elevation = math.radians(max(el, -2)); t.sun_rotation = math.radians(az); t.sun_disc = False; [setattr(t, k, v) for k, v in (('dust_density', .3), ('aerosol_density', .3), ('ozone_density', 2.)) if hasattr(t, k)]  # bluer, less milky; the sun lamp is the sun; the disc doubled it and washed scenes out
    bg = n.new('ShaderNodeBackground'); bg.inputs['Strength'].default_value = sk; o = n.new('ShaderNodeOutputWorld')
    l.new(t.outputs[0], bg.inputs[0]); l.new(bg.outputs[0], o.inputs[0])
    if layer < 6: bg.inputs['Color'].default_value = (.45, .46, .48, 1); l.remove(bg.inputs[0].links[0]); bg.inputs['Strength'].default_value = .8
    elif tod in GRAD:  # camera sees a stylized horizon->zenith gradient; lighting still comes from the physical sky
        hz, zn = GRAD[tod]; lin = lambda c: (*(v ** 2.2 for v in c), 1)
        tc = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Generated'], sp.inputs[0])
        rp = n.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements; e[0].color = lin(hz); e[1].position = .55; e[1].color = lin(zn)
        l.new(sp.outputs['Z'], rp.inputs['Fac'])
        bg2 = n.new('ShaderNodeBackground'); bg2.inputs['Strength'].default_value = 1.1; l.new(rp.outputs[0], bg2.inputs[0])
        lp = n.new('ShaderNodeLightPath'); ms = n.new('ShaderNodeMixShader')
        l.new(lp.outputs['Is Camera Ray'], ms.inputs[0]); l.new(bg.outputs[0], ms.inputs[1]); l.new(bg2.outputs[0], ms.inputs[2]); l.new(ms.outputs[0], o.inputs[0])
        if el < 0: l.new(bg2.outputs[0], o.inputs[0]); bg2.inputs['Strength'].default_value = 1.6  # sun below horizon: physical sky is black, light from the gradient
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = en; sun.data.color = col; sun.data.angle = math.radians(2.5 if layer >= 7 else 25)  # stage 6: soft sky light only
    sun.rotation_euler = (math.radians(90 - el), 0, math.radians(az + 180)); bpy.context.collection.objects.link(sun)
    if el < 0:  # moonlight so night is readable
        moon = bpy.data.objects.new('moon', bpy.data.lights.new('moon', 'SUN')); moon.data.energy = 1.2; moon.data.color = (.6, .7, 1)
        moon.rotation_euler = (math.radians(45), 0, math.radians(az + 180)); bpy.context.collection.objects.link(moon)
    cover, haze, tint, hcol = SKY.get(tod, (.3, .15, (1, 1, 1), (.55, .66, .82)))
    if cover > 0 and layer >= 6:
        import rbx_nature; rbx_nature.clouds(cover, tint)
    global LAST_HAZE; LAST_HAZE = (haze if layer >= 8 else 0., hcol)
    if haze and layer >= 8 and COMPN[0] is None and bpy.app.version >= (5, 0):  # atmospheric depth: blend distant pixels toward the haze colour by the mist pass
        sc.view_layers[0].use_pass_mist = True; w.mist_settings.start = 12; w.mist_settings.depth = 140; w.mist_settings.falloff = 'QUADRATIC'
        mm = _n.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; mm.inputs[1].default_value = haze
        mx = _n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs['B'].default_value = (*hcol, 1)
        geo = _n.new('ShaderNodeMath'); geo.operation = 'LESS_THAN'; geo.inputs[1].default_value = .999  # sky has mist 1: keep it clean
        g2 = _n.new('ShaderNodeMath'); g2.operation = 'MULTIPLY'
        _l.new(_rl.outputs['Mist'], mm.inputs[0]); _l.new(_rl.outputs['Mist'], geo.inputs[0])
        _l.new(mm.outputs[0], g2.inputs[0]); _l.new(geo.outputs[0], g2.inputs[1]); _l.new(g2.outputs[0], mx.inputs['Factor'])
        _l.new(_rl.outputs['Image'], mx.inputs['A']); _l.new(mx.outputs['Result'], _gl.inputs['Image']); COMPN[0] = (mm, mx)

COMPN = [None]; LAST_HAZE = (0., (.5, .6, .8)); HAZE = {}  # compositor haze nodes are shared; strength/colour are switched per location in show_location
loc_objs = {}
def build_location(loc):
    kit = REG[loc['kit']]; objs = []
    if kit.get('format') == 'procedural':
        import rbx_env; loc_objs[loc['id']] = rbx_env.build(loc, kit); return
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
import roblox_rig, rbx_char, rbx_design, rbx_qa, rbx_anim
FACES = {}
def face_img(name):
    if name not in FACES:
        f = os.path.join(ROOT, 'assets_cache/faces', name + '.png')
        if not os.path.exists(f): raise SystemExit(f'ERROR face {name} missing (no silent fallback)')
        FACES[name] = bpy.data.images.load(f)
    return FACES[name]

def build_char(c):
    if 'design' in c or c.get('look', {}).get('v', 1) >= 2: c['look'] = rbx_design.resolve(c)  # design seed -> look; explicit looks are art-direction clamped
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

import rbx_clear
for l in S['locations']:
    _c, _t, _p, _sg = rbx_clear.shots_geometry(S, l['id']); l.setdefault('cams', [c[:2] for c in _c]); l['paths'] = (l.get('paths') or []) + _p
    build_location(l)
    _hid = rbx_clear.clear_view(loc_objs.get(l['id'], []), _c, _t, segs=_sg) if loc_objs.get(l['id']) else []
    print('clearance', l['id'], 'hid', len(_hid), _hid[:6])
for c in S['characters']: build_char(c)
WORLDS = {}  # per-location sky/sun/moon/clouds so each location keeps its own time of day (haze compositing only for the first location)
for _i, _loc in enumerate(S['locations']):
    _before = set(bpy.data.objects); build_world(_loc['time_of_day'], _loc.get('layer', 8), comp=True); HAZE[_loc['id']] = LAST_HAZE; WORLDS[_loc['id']] = (sc.world, [o for o in bpy.data.objects if o not in _before])
cam_data = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cam_data); bpy.context.collection.objects.link(cam); sc.camera = cam

def show_location(lid):
    if lid in WORLDS:
        sc.world = WORLDS[lid][0]
        _tod = next((l['time_of_day'] for l in S['locations'] if l['id'] == lid), 'day'); sc.view_settings.exposure = {'night': 1.3, 'dusk': .7, 'sunset': .35, 'evening': .5}.get(_tod, 0.)  # keep night/dusk readable
        if COMPN[0]: _h, _c = HAZE.get(lid, (0., (.5, .6, .8))); COMPN[0][0].inputs[1].default_value = _h; COMPN[0][1].inputs['B'].default_value = (*_c, 1)
        sc.world.mist_settings.start = 12; sc.world.mist_settings.depth = 140; sc.world.mist_settings.falloff = 'QUADRATIC'
        for k, (_w, objs) in WORLDS.items():
            for o in objs: o.hide_render = o.hide_viewport = (k != lid)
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
RIM = []
def rim_light():
    if not RIM:
        l = bpy.data.lights.new('rim', 'AREA'); l.size = 1.0; l.color = (1, .96, .9); o = bpy.data.objects.new('rim', l); bpy.context.collection.objects.link(o); RIM.append(o)
    return RIM[0]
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
        root.location = [ac['pos'][i] + v[i] * t for i in range(3)]; root.scale = [c.get('look', {}).get('height', 1.)] * 3; root.rotation_euler = (0, 0, math.radians((rbx_anim.yaw_at(ac.get('yaw', 0), ac['yaw_end'], lf / max(1, sh['dur'] - 1)) if 'yaw_end' in ac else ac.get('yaw', 0)) + 180))  # yaw 0 = facing +Y (assets face -Y)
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
            rbx_char.arms_down(rb, ac.get('arms_down', .85 if ac['clip'].startswith('Idle') else 0), pose=rbx_anim.pose_for(ac.get('gesture')))
    cm = sh['camera']; cam_data.lens = cm['lens']
    if cm.get('dof'): cam_data.dof.use_dof = True; cam_data.dof.focus_distance = cm['dof']; cam_data.dof.aperture_fstop = cm.get('fstop', 2.0)
    else: cam_data.dof.use_dof = False
    mv = cm.get('move', 'static'); pos = Vector(cm['pos']); tgt = Vector(cm['target'])
    if mv in ('dolly', 'track') and 'pos_end' in cm:
        k = lf / max(1, sh['dur'] - 1); pos = pos.lerp(Vector(cm['pos_end']), k); tgt = tgt.lerp(Vector(cm.get('target_end', cm['target'])), k)
    pos = clear_camera(pos, tgt, establishing=sh.get('type') == 'establishing')  # only establishing shots may slide through set walls; others only escape geometry they sit in
    cam.location = pos; cam.rotation_euler = (tgt - pos).to_track_quat('-Z', 'Y').to_euler()
    # soft fill from the camera side, above and left: keeps faces readable like the references' even key/fill (no effect on shadows' direction)
    f = fill_light(); f.location = pos + Vector((0, 0, .6)) + (tgt - pos).cross(Vector((0, 0, 1))).normalized() * -.8
    f.rotation_euler = (tgt - f.location).to_track_quat('-Z', 'Y').to_euler(); f.data.energy = S['meta'].get('fill', 60)
    # rim from behind the subject, opposite the camera and high: a light edge on hair and shoulders separates them from the background
    r = rim_light(); back = (tgt - pos); back.z = 0; back = back.normalized() if back.length > 1e-6 else Vector((0, 1, 0))
    r.location = tgt + back * 1.6 + Vector((0, 0, 1.0)) + back.cross(Vector((0, 0, 1))).normalized() * .5
    r.rotation_euler = (tgt - r.location).to_track_quat('-Z', 'Y').to_euler(); r.data.energy = S['meta'].get('rim', 45)

QA = {}
def qa_shot(sh):
    """QA=1: run the reusable validators on the real posed scene + the rendered pixels; report -> out/qa_report.json"""
    r = {}
    for ac in sh.get('actors', []):
        cid = ac['who']; rb = FACE_OF.get(cid)
        if rb and 'arms' in rb:
            c = next(x for x in S['characters'] if x['id'] == cid); res = rbx_qa.run_character(chars[cid][1], rb, c['look'])
            res['framing'] = rbx_qa.subject_in_frame([o for o in rb['parts'] if o.type == 'MESH'], shot=sh.get('type', 'medium'))
            r[cid] = res
    r['environment'] = rbx_qa.environment(); r['image'] = rbx_qa.render_image(os.path.join(out, sh['id'] + '.png'))
    QA[sh['id']] = r; json.dump(QA, open(os.path.join(out, 'qa_report.json'), 'w'), indent=1)
os.makedirs(out, exist_ok=True)
def clear_camera(pos, tgt, step=.6, establishing=False):
    """Camera collision: if set geometry sits between camera and target (camera behind/inside a wall), slide the camera toward the target until the view is clear."""
    dg = bpy.context.evaluated_depsgraph_get(); d = tgt - pos; L = d.length; u = d.normalized(); p = pos.copy(); moved = 0.
    while moved < L - 2.5:
        ok, loc, n, i, hit, mw = sc.ray_cast(dg, p, u, distance=L - moved)
        if not ok or (loc - p).length > (.75 * (L - moved) if establishing else .5) or hit.name.startswith(('head', 'hair', 'torso', 'arm', 'leg', 'eye', 'brow', 'mouth', 'pupil', 'hand', 'foot')): break
        p = p + u * step; moved += step
    if moved: print('CAMERA_CLEARED moved %.1f m' % moved)
    return p
FAILED = []
if mode == '--stills':
    for sh in S['shots']:
        if os.environ.get('ONLY') and sh['id'] not in os.environ['ONLY'].split(','): continue
        if os.path.exists(os.path.join(out, sh['id'] + '.png')) and not os.environ.get('FORCE'): continue
        lf = sh['dur'] // 2; render_shot_frame(sh, lf); sc.render.filepath = os.path.join(out, sh['id'] + '.png'); bpy.ops.render.render(write_still=True)
        if os.environ.get('QA'): qa_shot(sh)
else:
    a, b = map(int, mode[len('--frames='):].split(':')) if mode.startswith('--frames=') else (0, S['meta'].get('duration_frames', 0))
    for g in range(a, b):
        sh = next(s for s in S['shots'] if s['start'] <= g < s['start'] + s['dur'])
        fn = os.path.join(out, f'f{g:05d}.png')
        if os.path.exists(fn) and os.path.getsize(fn) > 500: continue  # resumable: finished frames are never redone
        ok = False
        for attempt in range(3):  # failed-frame recovery: retry, then record and move on (rerun the same command to fill gaps)
            try:
                render_shot_frame(sh, g - sh['start']); sc.render.filepath = fn + '.part.png'; bpy.ops.render.render(write_still=True)
                if os.path.exists(fn + '.part.png') and os.path.getsize(fn + '.part.png') > 500: os.replace(fn + '.part.png', fn); ok = True; break
            except Exception as ex: print('FRAME_RETRY', g, attempt, ex)
        if not ok: FAILED.append(g)
        if g % 10 == 0 or not ok: json.dump(dict(done_up_to=g, range=[a, b], failed=FAILED), open(os.path.join(out, 'progress.json'), 'w'))
    json.dump(dict(done_up_to=b - 1, range=[a, b], failed=FAILED), open(os.path.join(out, 'progress.json'), 'w'))
print('DONE', 'failed frames: %s' % FAILED if FAILED else 'all frames ok')
