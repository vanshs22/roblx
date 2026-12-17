import bpy,sys
bpy.ops.wm.read_factory_settings(use_empty=True)
A=sys.argv[-2]; C=sys.argv[-1]
bpy.ops.import_scene.gltf(filepath=A)
acts=[a.name for a in bpy.data.actions]; print("NACT",len(acts)); print("ACT",acts)
ua=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; print("UABONES",len(ua.data.bones),[b.name for b in ua.data.bones][:8])
before=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=C)
new=[o for o in bpy.data.objects if o not in before]
ca=[o for o in new if o.type=='ARMATURE'][0]; print("CBONES",len(ca.data.bones),[b.name for b in ca.data.bones][:8])
print("MESH",[(o.name,len(o.data.polygons)) for o in new if o.type=='MESH'])
print("MATCH",len({b.name for b in ca.data.bones}&{b.name for b in ua.data.bones}))
