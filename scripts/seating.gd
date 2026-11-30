class_name SeatManager
extends Node3D
var anchors: Array[Node3D] = []
var avatars: Array[Node3D] = []
var eye_positions: Array[Vector3] = []
var model_report: Array = []
var held_back_roots: Dictionary = {}
var role_labels: Array[Label3D]=[]

func build(catalog: AssetCatalog, session: PrototypeSession) -> void:
	name="Seats"
	for i in 6:
		var anchor := Node3D.new();anchor.name="Seat_%02d"%i
		var p: Array = catalog.room.seats[i];anchor.position=Vector3(p[0],p[1],p[2]);add_child(anchor)
		anchor.look_at(Vector3(0,0,0),Vector3.UP,true);anchors.append(anchor)
		var player_index := -1
		for j in session.players.size():
			if session.players[j].seat == i: player_index=j
		var seat_y := .39
		if player_index >= 0: seat_y=catalog.characters[session.players[player_index].appearance].seat_surface_y
		var chair := Node3D.new();chair.name="Chair";anchor.add_child(chair)
		Geo.box(chair,"SeatWood",Vector3(.54,.065,.46),Vector3(0,seat_y-.052,-.025),Color("775037"))
		Geo.box(chair,"Cushion",Vector3(.50,.028,.42),Vector3(0,seat_y-.014,-.025),Color("416d66"))
		for x in [-.215,.215]:
			for z in [-.20,.16]: Geo.box(chair,"Leg",Vector3(.055,seat_y-.08,.055),Vector3(x,(seat_y-.08)/2,z),Color("775037"))
		Geo.box(chair,"Back",Vector3(.54,.37,.07),Vector3(0,seat_y+.27,-.27),Color("775037"))
		Geo.box(chair,"BackCushion",Vector3(.46,.27,.025),Vector3(0,seat_y+.27,-.221),Color("416d66"))
	for i in session.players.size():
		var p: Dictionary=session.players[i];var cfg: Dictionary=catalog.characters[p.appearance]
		var anchor: Node3D=anchors[p.seat]
		var model: Node3D
		if ResourceLoader.exists(cfg.path): model=load(cfg.path).instantiate()
		else:
			model=Node3D.new();Geo.box(model,"MissingAvatar",Vector3(.4,.8,.25),Vector3(0,.8,0),Color.MAGENTA)
			Geo.label(model,"缺少角色模型",Vector3(0,1.4,0))
		model.name=cfg.id;anchor.add_child(model);avatars.append(model)
		model.position=Vector3(cfg.model_offset[0],cfg.model_offset[1],cfg.model_offset[2]);model.rotation.y=deg_to_rad(cfg.model_yaw)
		var anims:=model.find_children("*","AnimationPlayer",true,false)
		var available: Array=[]
		if not anims.is_empty():
			var anim: AnimationPlayer=anims[0]
			available=Array(anim.get_animation_list())
			if anim.has_animation(cfg.hold):
				anim.get_animation(cfg.hold).loop_mode=Animation.LOOP_LINEAR;anim.play(cfg.hold);anim.advance(0)
			elif anim.has_animation(cfg.idle): anim.play(cfg.idle);anim.advance(0)
			else: Geo.label(anchor,"缺少坐姿動畫",Vector3(0,1.5,0))
		var skeletons:=model.find_children("*","Skeleton3D",true,false)
		var eye:=anchor.to_global(Vector3(0,1.20,.1));var bone_count:=0
		if not skeletons.is_empty():
			var skeleton: Skeleton3D=skeletons[0];bone_count=skeleton.get_bone_count()
			var head:=skeleton.find_bone("head")
			if head>=0:
				var head_pos: Vector3=skeleton.to_global(skeleton.get_bone_global_pose(head).origin)
				var off: Array=cfg.eye_offset_from_head
				eye=head_pos+anchor.global_basis*Vector3(off[0],off[1],off[2])
			var hand_bone:=skeleton.find_bone("socket_cards.L")
			if hand_bone>=0:
				var hand:=BoneAttachment3D.new();hand.bone_name="socket_cards.L";skeleton.add_child(hand)
				held_back_roots[i]=hand
		eye_positions.append(eye)
		var tag := Geo.label(anchor,session.seat_name(i)+"　"+session.public_role(i),Vector3(0,1.53,0),23);tag.billboard=BaseMaterial3D.BILLBOARD_ENABLED;role_labels.append(tag)
		Geo.label(anchor,"%02d"%(p.seat+1),Vector3(0,.84,-.32),25).rotation.y=PI
		if session.mode=="game2":
			Geo.image_plane(anchor,"LotteryToken",catalog.texture("res://assets/board/%s.png"%p.team),.13,Vector3(0,.77,.40))
			Geo.hitbox(anchor,Vector3(.15,.04,.15),Vector3(0,.78,.40),{"type":"info","title":"抽籤標記　"+session.public_role(i),"body":"同樣標記為同一隊。\n駭客標記即設計者所稱內鬼感染標記。\nGame 2 不使用 Game 1 的隱藏內鬼機制。"})
		var batching:=AvatarBatcher.apply(model)
		model_report.append({"batching":batching,"id":cfg.id,"animations":available,"bones":bone_count,"seat_surface_y":cfg.seat_surface_y,"eye":str(eye),"seat":p.seat})
	refresh_roles(session)
	refresh_hands(catalog,session)

func refresh_hands(catalog: AssetCatalog, session: PrototypeSession) -> void:
	for index in held_back_roots:
		var root: Node3D=held_back_roots[index]
		var count: int=session.players[index].get("hand_count",session.players[index].hand.size())
		if root.get_child_count()==count:continue
		for child in root.get_children():child.free()
		for j in count:
			var offset: float=j-(count-1)*.5
			var kind: String="attack" if session.mode=="game2" and session.players[index].team=="hacker" else "defense"
			var card:=Geo.card_plane(root,"OpponentCardBack",catalog.back(kind),catalog.back(kind),.063,Vector3(offset*.012,.044+j*.0006,0))
			card.rotation_degrees=Vector3(90,0,offset*9)

func set_local(index: int, overview: bool = false) -> void:
	for i in avatars.size(): avatars[i].visible=overview or i!=index

func refresh_roles(session: PrototypeSession) -> void:
	for i in role_labels.size():
		role_labels[i].text=session.seat_name(i)+"　"+session.public_role(i)
		role_labels[i].font_size=30 if session.round_state=="finished" else 23
		role_labels[i].pixel_size=.004 if session.round_state=="finished" else .003
		role_labels[i].modulate=Color("f29a7c") if session.round_state=="finished" and session.players[i].role=="insider" else Color("f4e7c9")
