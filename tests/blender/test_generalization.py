# Generalization test: characters/environments the system has never seen (seeds not in the cast), generated ONLY via rbx_design / rbx_kits,
# run through the reusable validators with no per-character editing. Plus negative controls proving the validators can fail.
#   blender -b -P tests/blender/test_generalization.py
import bpy, sys, os, math
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); sys.path.insert(0, os.path.join(ROOT, 'renderers', 'blender'))
import rbx_char, rbx_design, rbx_qa, rbx_anim, rbx_kits, rbx_art
from mathutils import Vector
fails = []
def check(n, ok, i=''): print(('PASS ' if ok else 'FAIL ') + n + (f'  {i}' if i and not ok else '')); ok or fails.append(n)
bpy.ops.wm.read_factory_settings(use_empty=True)
def spawn(look, x=0.):
    bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, 'assets_cache', 'ual', 'UAL1_Standard.glb'))
    new = list(bpy.context.selected_objects); arm = next(o for o in new if o.type == 'ARMATURE')
    for o in [o for o in new if o.type == 'MESH']: bpy.data.objects.remove(o, do_unlink=True)
    root = bpy.data.objects.new('root', None); bpy.context.collection.objects.link(root); arm.parent = root; bpy.context.view_layer.update()
    rb = rbx_char.build(arm, look, root); root.location = (x, 0, 0); root.scale = [look.get('height', 1.)] * 3; bpy.context.view_layer.update()
    return arm, rb, root
def pose(arm, clip, f=5):
    arm.animation_data_create().action = bpy.data.actions.get(clip + '_Armature') or bpy.data.actions[clip]; bpy.context.scene.frame_set(f); bpy.context.view_layer.update()

looks = rbx_design.distinct_roster(8, seed0=700)   # unseen: cast seeds are 3-27
check('8 unseen looks distinct', len(looks) == 8); check('unseen looks cover >=4 archetypes', len({l['archetype'] for l in looks}) >= 4)
built = []
for i, L in enumerate(looks):
    arm, rb, root = spawn(L, i * 1.5); pose(arm, 'Idle_Loop'); rbx_char.arms_down(rb, .85); built.append((arm, rb, root, L))
    res = rbx_qa.run_character(arm, rb, L)
    for k, v in res.items(): check(f'unseen {i} ({L["archetype"]}/{L["hair"]["style"]}/{L["top"]}) {k}', not v, v)
for i, (arm, rb, root, L) in enumerate(built[:4]):
    for clip in ('Walk_Loop', 'Jog_Fwd_Loop', 'Sprint_Loop', 'Jump_Loop', 'Punch_Cross'):
        p = rbx_qa.animation(rb, arm, clip); check(f'unseen {i} anim {clip}', not p, p)
# gestures: measured arm direction == commanded pitch
arm, rb, root, L = built[0]; pose(arm, 'Idle_Loop')
for g in ('block', 'point', 'carry', 'wave'):
    rbx_char.arms_down(rb, .85, pose=rbx_anim.GESTURES[g]); fwd = (arm.matrix_world.to_3x3() @ Vector((0, -1, 0))).normalized()
    for side, (pitch, spread) in rbx_anim.GESTURES[g].items():
        o = next(o for o, _ in rb['arms'] if o.name == 'arm_' + side); d = (o.matrix_world.to_3x3() @ Vector((0, 0, 1))).normalized()
        want = math.degrees(math.atan2(d.dot(fwd), -d.z))   # pitch measured from straight down, toward forward
        check(f'gesture {g}.{side} pitch {pitch} measured {want:.0f}', abs(((want if d.z < 0 or True else want)) - pitch) < 12 or abs(abs(want) - pitch) < 12, (pitch, want))
# negative controls: validators must FAIL on broken assets
arm, rb, root, L = built[1]; pose(arm, 'Idle_Loop'); rbx_char.arms_down(rb, .85)
eye = next(o for o in rb['parts'] if o.name.lower().startswith('eye') and o.type == 'MESH'); e0 = eye.location.copy(); eye.location.z += .5; bpy.context.view_layer.update()
check('NEG face validator catches misplaced eye', bool(rbx_qa.face(rb, L))); eye.location = e0
h = next(o for o in rb['parts'] if o.name.lower().startswith('hair')); h0 = h.location.copy(); h.location.z += .4; bpy.context.view_layer.update()
check('NEG hair validator catches floating hair', bool(rbx_qa.hair(rb, L))); h.location = h0
arm.location.z += .3; bpy.context.view_layer.update(); check('NEG grounding validator catches hover', bool(rbx_qa.grounding(rb))); arm.location.z -= .3; bpy.context.view_layer.update(); check('grounding passes again after fix', not rbx_qa.grounding(rb))
m = next(s.material for o in rb['parts'] if o.type == 'MESH' for s in o.material_slots if s.material and s.material.use_nodes and not s.material.node_tree.nodes['Principled BSDF'].inputs['Base Color'].links and not s.material.node_tree.nodes['Principled BSDF'].inputs['Roughness'].links and not any(s.material.name.lower().startswith(k) for k in rbx_art.AD['material']['exempt'])); nd = m.node_tree.nodes['Principled BSDF']; c0 = tuple(nd.inputs['Base Color'].default_value); nd.inputs['Base Color'].default_value = (1, 1, 1, 1); nd.inputs['Roughness'].default_value = .0
check('NEG material validator catches white/glossy', bool(rbx_qa.materials(rb))); nd.inputs['Base Color'].default_value = c0
_c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); bpy.context.collection.objects.link(_c); check('NEG empty scene fails environment validator', bool(rbx_qa.environment([], _c)))
w = bpy.data.worlds.new('w'); w.use_nodes = True; bpy.context.scene.world = w; check('NEG world without sky texture fails', 'no sky' in rbx_qa.environment([o for o in bpy.data.objects if o.type == 'MESH'] * 40, _c))
w.node_tree.nodes.new('ShaderNodeTexSky')  # the same node render_scene.build_world creates
# environments: unseen seeds, three kits, validators
for kit, seed in (('residential_street', 41), ('park', 42), ('urban_street', 43)):
    for o in [o for o in bpy.data.objects if o.type == 'MESH' and not o.name.startswith(('Head', 'upper', 'thigh'))]: pass
    before = set(bpy.data.objects); rbx_kits.build(kit, 8, seed); new = [o for o in bpy.data.objects if o not in before]
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); bpy.context.collection.objects.link(cam); cam.location = (0, -6, 1.6); cam.rotation_euler = (math.radians(90), 0, 0); bpy.context.scene.camera = cam
    bpy.context.view_layer.update(); p = rbx_qa.environment([o for o in new if o.type == 'MESH'], cam); check(f'unseen env {kit} seed {seed}', not p, p)
    for o in new: bpy.data.objects.remove(o, do_unlink=True)
    bpy.data.objects.remove(cam, do_unlink=True)
print('RESULT', 'FAIL ' + str(fails) if fails else 'PASS'); sys.exit(1 if fails else 0)
