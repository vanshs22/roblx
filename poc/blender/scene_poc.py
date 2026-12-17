# PoC: same scene spec rendered in Blender. Usage: blender -b -P scene_poc.py -- OUTDIR ENGINE(CYCLES|EEVEE) SAMPLES
import bpy,sys,math,random,os
from mathutils import Vector
out,eng,samples=sys.argv[-3],sys.argv[-2],int(sys.argv[-1])
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.resolution_x,sc.render.resolution_y=540,960
sc.render.engine='CYCLES' if eng=='CYCLES' else 'BLENDER_EEVEE_NEXT'
if eng=='CYCLES':
    sc.cycles.samples=samples; sc.cycles.use_denoising=True; sc.cycles.device='CPU'
else: sc.eevee.taa_render_samples=samples
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
def mat(name,col,rough=.6,metal=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; return m
# world: sky gradient
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; n=w.node_tree.nodes; l=w.node_tree.links
for x in list(n): n.remove(x)
sky=n.new('ShaderNodeTexSky'); sky.sky_type='NISHITA'; sky.sun_elevation=math.radians(14); sky.sun_rotation=math.radians(200)
bg=n.new('ShaderNodeBackground'); bg.inputs['Strength'].default_value=.6; o=n.new('ShaderNodeOutputWorld')
l.new(sky.outputs[0],bg.inputs[0]); l.new(bg.outputs[0],o.inputs[0])
sun=bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN')); sun.data.energy=7; sun.data.color=(1,.82,.62); sun.rotation_euler=(math.radians(68),0,math.radians(200)); bpy.context.collection.objects.link(sun)
# ground + street
bpy.ops.mesh.primitive_plane_add(size=120); g=bpy.context.object; g.data.materials.append(mat('grass',(.05,.16,.04),.9))
bpy.ops.mesh.primitive_plane_add(size=1); r=bpy.context.object; r.scale=(4,60,1); r.location.z=.01; r.data.materials.append(mat('road',(.08,.08,.09),.85))
random.seed(4)
cols=[(.65,.25,.2),(.8,.7,.5),(.35,.45,.6),(.75,.5,.3)]
for side in (-1,1):
    for i in range(9):
        h=random.uniform(5,12); wd=random.uniform(4,6)
        bpy.ops.mesh.primitive_cube_add(size=1); b=bpy.context.object; b.scale=(wd,5,h); b.location=(side*(8+wd/2),-30+i*7.2,h/2); b.data.materials.append(mat('b%d%d'%(side,i),random.choice(cols),.7))
        bpy.ops.mesh.primitive_cube_add(size=1); rf=bpy.context.object; rf.scale=(wd*1.1,5.4,.5); rf.location=(b.location.x,b.location.y,h+.25); rf.data.materials.append(mat('rf',(.25,.1,.08),.6))
        bpy.ops.mesh.primitive_cone_add(radius1=1.6,depth=3.5,location=(side*(6.2),-27+i*7.2,1.8)); t=bpy.context.object; t.data.materials.append(mat('tree',(.04,.2,.05),.8))
        bpy.ops.mesh.primitive_cylinder_add(radius=.12,depth=6,location=(side*5,-26+i*7.2,3)); bpy.context.object.data.materials.append(mat('pole',(.1,.1,.1),.4,1))
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.35,location=(side*5,-26+i*7.2,6.2)); lp=bpy.context.object; lp.data.materials.append(mat('lamp',(1,.8,.5))); 
# robots
def spawn(name,tint,loc,rot,action):
    before=set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath='assets/RobotExpressive.glb')
    new=[o for o in bpy.data.objects if o not in before]
    arm=[o for o in new if o.type=='ARMATURE'][0]
    root=bpy.data.objects.new(name,None); bpy.context.collection.objects.link(root)
    for o in new:
        if o.parent is None: o.parent=root
    bpy.context.view_layer.update()
    zs=[(o.matrix_world@Vector(c)).z for o in new if o.type=='MESH' for c in o.bound_box]
    hgt=max(zs)-min(zs); k=2.0/hgt
    root.location=loc; root.rotation_euler=(0,0,rot); root.scale=(k,k,k)
    for o in new:
        if o.type=='MESH':
            for s in o.material_slots:
                m=s.material.copy(); s.material=m
                bsdf=m.node_tree.nodes.get('Principled BSDF')
                if bsdf and name=='Kip' and m.name.startswith('Main'): bsdf.inputs['Base Color'].default_value=tint
    a=bpy.data.actions.get(action+'_RobotArmature'); arm.animation_data_create(); arm.animation_data.action=a
    return root,arm
kip,ak=spawn('Kip',(.9,.1,.05,1),(0,6,0),math.radians(180),'Punch')
wren,aw=spawn('Wren',(.1,.3,.9,1),(0,3,0),0,'Idle')
def cam(name,loc,look,lens,dof=None):
    c=bpy.data.cameras.new(name); c.lens=lens
    if dof: c.dof.use_dof=True; c.dof.focus_distance=dof; c.dof.aperture_fstop=1.8
    o=bpy.data.objects.new(name,c); bpy.context.collection.objects.link(o); o.location=loc
    d=Vector(look)-Vector(loc); o.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); return o
shots=[('wide',cam('c1',(7,-14,3.2),(0,5,1.8),28),(0,0)),
       ('low_giant',cam('c2',(1.5,0.5,.25),(0,6,2.4),22,5.8),(1,16)),
       ('ots_punch',cam('c3',(-1.4,1.3,2.2),(0,5.2,1.8),50,4.2),(2,12)),
       ('run_side',cam('c4',(5,4,1.4),(0,4,1.4),40,5),(3,8))]
os.makedirs(out,exist_ok=True)
for nm,c,(i,f) in shots:
    sc.camera=c
    if nm=='run_side':
        aw.animation_data.action=bpy.data.actions['Running_RobotArmature']; ak.animation_data.action=bpy.data.actions['Idle_RobotArmature']
    if nm=='ots_punch': aw.animation_data.action=bpy.data.actions['Standing_RobotArmature']; ak.animation_data.action=bpy.data.actions['Punch_RobotArmature']
    sc.frame_set(f); sc.render.filepath=os.path.join(out,nm+'.png'); bpy.ops.render.render(write_still=True)
print('DONE')
