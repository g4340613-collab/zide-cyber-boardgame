class_name Geo
extends RefCounted

static func font() -> Font:
	return load("res://assets/fonts/GenSenRounded2TW-B.otf")

static func material(color: Color, unshaded: bool = false) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = color; m.roughness = 0.85
	if unshaded: m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	return m

static func mesh(parent: Node, name_: String, shape: Mesh, pos: Vector3, mat: Material) -> MeshInstance3D:
	var node := MeshInstance3D.new(); node.name = name_; node.mesh = shape; node.position = pos
	node.material_override = mat; parent.add_child(node)
	return node

static func box(parent: Node, name_: String, size_: Vector3, pos: Vector3, color: Color) -> MeshInstance3D:
	var shape := BoxMesh.new(); shape.size = size_
	return mesh(parent,name_,shape,pos,material(color))

static func cylinder(parent: Node, name_: String, radius: float, height: float, pos: Vector3, color: Color) -> MeshInstance3D:
	var shape := CylinderMesh.new(); shape.top_radius = radius; shape.bottom_radius = radius; shape.height = height; shape.radial_segments = 64
	return mesh(parent,name_,shape,pos,material(color))

static func image_plane(parent: Node, name_: String, texture: Texture2D, width: float, pos: Vector3) -> MeshInstance3D:
	var shape := PlaneMesh.new();shape.size = Vector2(width,width * texture.get_height()/float(texture.get_width()))
	var mat := material(Color.WHITE,true);mat.albedo_texture=texture;mat.texture_filter=BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC;mat.cull_mode=BaseMaterial3D.CULL_DISABLED
	# Binary outside-card cutout writes depth. Alpha-blend sorting can hide edge cards behind the board.
	mat.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR;mat.alpha_scissor_threshold=.35
	return mesh(parent,name_,shape,pos,mat)

static func label(parent: Node, text: String, pos: Vector3, size_: int = 32) -> Label3D:
	var l := Label3D.new();l.text=text;l.position=pos;l.font=font()
	l.font_size=size_;l.pixel_size=0.003;l.outline_size=5;l.modulate=Color("f4e7c9");parent.add_child(l)
	return l

static func card_plane(parent: Node, name_: String, face: Texture2D, back: Texture2D, width: float, pos: Vector3) -> MeshInstance3D:
	var front:=image_plane(parent,name_,face,width,pos)
	front.material_override.cull_mode=BaseMaterial3D.CULL_BACK
	var reverse:=image_plane(front,"CardBack",back,width,Vector3(0,-.0003,0))
	reverse.rotation.x=PI;reverse.material_override.cull_mode=BaseMaterial3D.CULL_BACK
	return front

static func hitbox(parent: Node3D, size_: Vector3, pos: Vector3, data: Dictionary) -> Area3D:
	var a := Area3D.new();a.position=pos;a.collision_layer=1;a.collision_mask=0
	var collision := CollisionShape3D.new();var shape := BoxShape3D.new();shape.size=size_;collision.shape=shape
	a.add_child(collision);a.set_meta("info",data);parent.add_child(a)
	return a
