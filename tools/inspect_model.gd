extends SceneTree
func _initialize() -> void:
	var model=load("res://assets/models/char_01.glb").instantiate();root.add_child(model)
	var meshes=model.find_children("*","MeshInstance3D",true,false)
	for i in 4:
		var m: MeshInstance3D=meshes[i]
		print("MESH ",m.get_path()," T=",m.transform," skeleton=",m.skeleton," skin=",m.skin.get_bind_count()," surfaces=",m.mesh.get_surface_count()," format=",m.mesh.surface_get_format(0))
	quit()
