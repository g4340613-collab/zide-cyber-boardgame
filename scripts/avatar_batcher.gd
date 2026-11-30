class_name AvatarBatcher
extends RefCounted
# Merge only compatible skinned meshes; append_from preserves indices, bones and weights.
# Original imported resources are never edited. One output draw per material/skin.
static func apply(model: Node3D) -> Dictionary:
	var meshes:=model.find_children("*","MeshInstance3D",true,false)
	var groups: Dictionary={}
	for mesh_node in meshes:
		var m: MeshInstance3D=mesh_node
		if m.skin==null or m.transform!=Transform3D.IDENTITY:continue
		for surface in m.mesh.get_surface_count():
			var material_: Material=m.get_active_material(surface)
			var key: String=str(material_.get_instance_id())+"/"+str(m.skin.get_rid())+"/"+str(m.get_parent().get_instance_id())
			if not groups.has(key):groups[key]={"source":m,"material":material_,"parts":[]}
			groups[key].parts.append([m,surface])
	for group in groups.values():
		var surface_tool:=SurfaceTool.new();surface_tool.begin(Mesh.PRIMITIVE_TRIANGLES)
		for part in group.parts:surface_tool.append_from(part[0].mesh,part[1],Transform3D.IDENTITY)
		surface_tool.set_material(group.material)
		var source: MeshInstance3D=group.source
		var merged:=MeshInstance3D.new();merged.name="Batched_"+str(source.name);merged.mesh=surface_tool.commit();merged.skin=source.skin;merged.skeleton=source.skeleton
		merged.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		source.get_parent().add_child(merged)
		for part in group.parts:part[0].visible=false
	return {"original_meshes":meshes.size(),"draw_batches":groups.size()}
