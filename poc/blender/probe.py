import bpy,sys
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=sys.argv[-1])
print("ACTIONS",[a.name for a in bpy.data.actions])
print("OBJ",[(o.name,o.type) for o in bpy.data.objects][:12])
