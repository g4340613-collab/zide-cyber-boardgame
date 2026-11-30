class_name HandView
extends Node3D
const Motion=preload("res://scripts/ui_motion.gd")
# Card meshes live at the animated sockets of the assigned character's original hands.
signal selected(card: Dictionary)
var catalog: AssetCatalog
var session: PrototypeSession
var camera: SeatCamera
var model: Node3D
var left_socket: BoneAttachment3D
var right_socket: BoneAttachment3D
var fan: Node3D
var special_fan: Node3D
var special_tag: Label3D
var zones: Array=[]
var card_nodes: Array=[]
var scroll:=0.0
var down:=false
var pointer:=-99
var distance:=0.0
var active_card: Dictionary={}
var model_id:=""
var hover_uid:=""
var interaction_enabled:=true
# Visual-only team card preview during the opening deal. Never changes ownership.
var opening_specials: Array=[]

func _ready() -> void:
	fan=Node3D.new();fan.name="TechnicalCardsHeld";add_child(fan)
	special_fan=Node3D.new();special_fan.name="SpecialCardsHeld";add_child(special_fan)
	special_tag=Geo.label(special_fan,"特殊卡",Vector3(0,.11,.01),18);special_tag.pixel_size=.001;special_tag.modulate=Color("ffda80")

func configure_character() -> void:
	var cfg: Dictionary=catalog.characters[session.players[session.local_index].appearance]
	if cfg.id==model_id:return
	model_id=cfg.id
	if is_instance_valid(model):model.free()
	model=load(cfg.path).instantiate();model.name="OriginalCharacterArms";add_child(model)
	# Original mesh, skeleton and weights remain intact; only visibility is changed in this instance.
	for mesh in model.find_children("*","MeshInstance3D",true,false):
		mesh.visible=("ArmHand" in mesh.name or "ArmsHands" in mesh.name or "Nail_" in mesh.name or "Watch" in mesh.name or "Bracelet" in mesh.name)
	var anim: AnimationPlayer=model.find_children("*","AnimationPlayer",true,false)[0]
	anim.get_animation(cfg.hold).loop_mode=Animation.LOOP_LINEAR;anim.play(cfg.hold);anim.advance(0)
	var skeleton: Skeleton3D=model.find_children("*","Skeleton3D",true,false)[0]
	var head: Vector3=skeleton.to_global(skeleton.get_bone_global_pose(skeleton.find_bone("head")).origin)
	var model_head: Vector3=model.to_local(head)
	model.rotation.y=PI
	var offset: Array=catalog.room.held_cards.arms_eye_offset
	model.position=-(model.basis*model_head)+Vector3(offset[0],offset[1],offset[2])
	left_socket=BoneAttachment3D.new();left_socket.bone_name="socket_cards.L";skeleton.add_child(left_socket)
	right_socket=BoneAttachment3D.new();right_socket.bone_name="socket_cards.R";skeleton.add_child(right_socket)
	var grip: Array=catalog.room.held_cards.left_grip_target
	var grip_now: Vector3=to_local(skeleton.to_global(skeleton.get_bone_global_pose(skeleton.find_bone("socket_cards.L")).origin))
	model.position+=Vector3(grip[0],grip[1],grip[2])-grip_now

func refresh(animate: bool=true, preserve_existing: bool=false) -> void:
	if session==null or session.players.is_empty():return
	configure_character();cancel_gesture();hover_uid=""
	if not preserve_existing:scroll=0
	var technical: Array=session.players[session.local_index].hand
	var specials: Array=session.special_hand() if opening_specials.is_empty() else opening_specials
	var retained: Dictionary={}
	for node in card_nodes:
		if not is_instance_valid(node):continue
		var uid: String=node.get_meta("card").uid
		if preserve_existing and (technical+specials).any(func(c):return c.uid==uid):retained[uid]=node
		else:node.free()
	card_nodes=[];zones=[]
	for i in technical.size():
		sync_card(technical[i],i,technical.size(),fan,animate,retained)
	special_tag.visible=not specials.is_empty();special_tag.text="團隊特殊卡" if not opening_specials.is_empty() else "共用特殊卡" if session.mode=="game2" else "特殊卡"
	for i in specials.size():sync_card(specials[i],i,specials.size(),special_fan,animate,retained)

func sync_card(card: Dictionary, index: int, total: int, parent: Node3D, animate: bool, retained: Dictionary) -> void:
	if not retained.has(card.uid):create_card(card,index,total,parent,animate);return
	var node: Node3D=retained[card.uid]
	var delta: float=index-(total-1)*.5
	var target:=Vector3(delta*catalog.room.held_cards.spacing,-absf(delta)*.008,index*.002)
	node.set_meta("base",target);node.set_meta("rest_angle",deg_to_rad(-delta*catalog.room.held_cards.fan_degrees));node.set_meta("card",card)
	# Existing cards stay in the hand and only slide aside; only the appended cards are dealt in.
	node.set_meta("settling",true)
	var slide:=Motion.begin(node,"layout")
	slide.tween_property(node,"position",target,.25 if Motion.enabled else .01)
	slide.parallel().tween_property(node,"rotation:z",deg_to_rad(-delta*catalog.room.held_cards.fan_degrees),.25 if Motion.enabled else .01)
	slide.tween_callback(func():node.set_meta("settling",false))
	update_new_badge(node,card);card_nodes.append(node)

func update_new_badge(node: Node3D, card: Dictionary) -> void:
	var badge:=node.get_node_or_null("NewCardBadge")
	if session.new_card_uids.has(card.uid):
		if not is_instance_valid(badge):
			var size_: Vector2=node.get_meta("card_size")
			badge=Geo.label(node,"新抽",Vector3(0,size_.y/2+.012,.003),16);badge.name="NewCardBadge"
			badge.pixel_size=.0008;badge.modulate=Color("ffdc76")
	elif is_instance_valid(badge):badge.free()

func create_card(card: Dictionary, index: int, total: int, parent: Node3D, animate: bool) -> void:
	var texture:=catalog.texture(card.asset)
	var width: float=catalog.room.held_cards.width
	var size_:=Vector2(width,width*texture.get_height()/float(texture.get_width()))
	var shape:=QuadMesh.new();shape.size=size_
	var mat:=Geo.material(Color.WHITE,true);mat.albedo_texture=texture;mat.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR;mat.alpha_scissor_threshold=.35;mat.cull_mode=BaseMaterial3D.CULL_BACK
	mat.texture_filter=BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	var node:=Geo.mesh(parent,card.uid,shape,Vector3.ZERO,mat)
	var back_mat: StandardMaterial3D=mat.duplicate();back_mat.albedo_texture=catalog.back(card.asset)
	var reverse:=Geo.mesh(node,"CardBack",shape,Vector3(0,0,-.0003),back_mat);reverse.rotation.y=PI
	var delta: float=index-(total-1)*.5
	var target:=Vector3(delta*catalog.room.held_cards.spacing,-absf(delta)*.008,index*.002)
	node.rotation.z=deg_to_rad(-delta*catalog.room.held_cards.fan_degrees)
	node.position=target+Vector3(0,-.18,0) if animate and Motion.enabled else target
	node.set_meta("base",target);node.set_meta("rest_angle",deg_to_rad(-delta*catalog.room.held_cards.fan_degrees));node.set_meta("card",card);node.set_meta("card_size",size_)
	update_new_badge(node,card)
	card_nodes.append(node)
	if animate and Motion.enabled:
		node.set_meta("settling",true)
		var tween:=Motion.begin(node,"layout").set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		tween.tween_property(node,"position",target,.35).set_delay(index*.045)
		tween.tween_callback(func():node.set_meta("settling",false))

func _process(delta: float) -> void:
	if not visible or not is_instance_valid(left_socket):return
	# Follow animated hands, while keeping the cards naturally facing the player's eyes.
	var off: Array=catalog.room.held_cards.offset
	fan.position=to_local(left_socket.global_position)+Vector3(off[0]+scroll,off[1],off[2])
	# Special cards occupy the separated, gold-labelled edge of the same physically held fan.
	var technical_count: int=session.players[session.local_index].hand.size()
	special_fan.position=fan.position+Vector3((technical_count*.5+.95)*catalog.room.held_cards.spacing,-.008,.016)
	fan.rotation_degrees=Vector3(-8,0,0);special_fan.rotation_degrees=Vector3(-8,0,-15)
	if camera.locked or camera.overview or not interaction_enabled:hover_uid=""
	var hovered: MeshInstance3D
	for n in card_nodes:
		if is_instance_valid(n) and n.get_meta("card").uid==hover_uid:hovered=n
	for node in card_nodes:
		if not is_instance_valid(node):continue
		if node.has_meta("deal"):
			advance_deal(node,delta);continue
		if node.get_meta("settling",false):continue
		var base: Vector3=node.get_meta("base")
		var active: bool=node==hovered
		var target:=base
		if active:target+=Vector3(0,catalog.room.held_cards.hover_raise,catalog.room.held_cards.hover_forward)
		elif is_instance_valid(hovered):
			target.x+=signf(base.x-hovered.get_meta("base").x)*catalog.room.held_cards.hover_spread if node.get_parent()==hovered.get_parent() else catalog.room.held_cards.hover_spread
		var weight: float=1-exp(-19*delta) if Motion.enabled else 1.0
		node.position=node.position.lerp(target,weight)
		node.scale=node.scale.lerp(Vector3.ONE*(float(catalog.room.held_cards.hover_scale) if active else 1.0),weight)
		node.rotation.z=lerp_angle(node.rotation.z,float(node.get_meta("rest_angle"))*(.18 if active else 1.0),weight)
	update_zones()

func deal_new_cards(table: TableLayout, delay: float=0.0) -> void:
	var order:=0
	for node in card_nodes:
		var c: Dictionary=node.get_meta("card")
		if not session.new_card_uids.has(c.uid):continue
		Motion.stop(node,"layout");node.set_meta("settling",false)
		if not Motion.enabled:get_tree().call_group("game_sfx","play_cue","deal");continue
		var origin: Vector3=table.draw_origin(c.kind)
		node.set_meta("deal",{"start":origin,"elapsed":-delay-order*float(catalog.room.held_cards.deal_stagger),"source_kind":c.kind})
		node.visible=false;order+=1
	update_zones()

func deal_duration(count: int, delay: float=0.0) -> float:
	return delay+float(catalog.room.held_cards.deal_seconds)+maxi(0,count-1)*float(catalog.room.held_cards.deal_stagger)+.2

func advance_deal(node: MeshInstance3D, delta: float) -> void:
	var flight: Dictionary=node.get_meta("deal");flight.elapsed+=delta
	if flight.elapsed<0:return
	if not flight.get("sounded",false):
		flight["sounded"]=true;get_tree().call_group("game_sfx","play_cue","special" if node.get_meta("card").kind=="special" else "deal")
	node.show()
	var t: float=clampf(flight.elapsed/float(catalog.room.held_cards.deal_seconds),0,1)
	if not Motion.enabled:t=1.0
	var eased: float=t*t*(3.0-2.0*t)
	var end: Transform3D=node.get_parent().global_transform*Transform3D(Basis(Vector3.BACK,float(node.get_meta("rest_angle"))),node.get_meta("base"))
	var origin: Vector3=flight.start
	var pos: Vector3=origin.lerp(end.origin,eased)+Vector3.UP*sin(PI*eased)*float(catalog.room.held_cards.deal_arc_height)
	var from:=Quaternion.from_euler(Vector3(PI/2,0,0))
	var to:=end.basis.get_rotation_quaternion()
	var size_: float=lerpf(.22/float(catalog.room.held_cards.width),1.0,eased)
	node.global_transform=Transform3D(Basis(from.slerp(to,eased)).scaled(Vector3.ONE*size_),pos)
	if t>=1:
		node.remove_meta("deal");node.position=node.get_meta("base");node.rotation=Vector3(0,0,node.get_meta("rest_angle"));node.scale=Vector3.ONE

func update_zones() -> void:
	zones=[]
	if not visible or camera.locked or camera.overview:return
	for node in card_nodes:
		if not is_instance_valid(node) or node.has_meta("deal"):continue
		var s: Vector2=node.get_meta("card_size")
		var polygon:=PackedVector2Array()
		var rest:=PackedVector2Array()
		var pose: Transform3D=node.get_parent().global_transform*Transform3D(Basis(Vector3.BACK,float(node.get_meta("rest_angle"))),node.get_meta("base"))
		for corner in [Vector3(-s.x/2,s.y/2,0),Vector3(s.x/2,s.y/2,0),Vector3(s.x/2,-s.y/2,0),Vector3(-s.x/2,-s.y/2,0)]:
			polygon.append(camera.unproject_position(node.to_global(corner)))
			rest.append(camera.unproject_position(pose*corner))
		zones.append({"polygon":polygon,"rest":rest,"card":node.get_meta("card"),"center":camera.unproject_position(node.global_position)})

func hit(pos: Vector2) -> Dictionary:
	for zone in zones:
		if zone.card.uid==hover_uid and (Geometry2D.is_point_in_polygon(pos,zone.polygon) or Geometry2D.is_point_in_polygon(pos,zone.rest)):return zone.card
	for i in range(zones.size()-1,-1,-1):
		if Geometry2D.is_point_in_polygon(pos,zones[i].polygon):return zones[i].card
	return {}

func hover_hit(pos: Vector2) -> Dictionary:
	for i in range(zones.size()-1,-1,-1):
		if Geometry2D.is_point_in_polygon(pos,zones[i].rest):return zones[i].card
	for zone in zones:
		if zone.card.uid==hover_uid and Geometry2D.is_point_in_polygon(pos,zone.polygon):return zone.card
	return {}

func card_world_position(uid: String) -> Vector3:
	for node in card_nodes:
		if node.get_meta("card").uid==uid:return node.global_position
	return global_position

func cancel_gesture() -> void:
	down=false;pointer=-99;active_card={};distance=0

func handle(event: InputEvent) -> bool:
	if not visible or not interaction_enabled or camera.overview or camera.locked:return false
	var pos:=Vector2.ZERO;var begin:=false;var end:=false;var moving:=false;var dx:=0.0;var who:=-1
	if event is InputEventMouseButton:
		pos=event.position
		if event.button_index in [MOUSE_BUTTON_WHEEL_UP,MOUSE_BUTTON_WHEEL_DOWN]:
			if hit(pos).is_empty():return false
			scroll=clampf(scroll+(.025 if event.button_index==MOUSE_BUTTON_WHEEL_UP else -.025),-.07,.07);return true
		if event.button_index!=MOUSE_BUTTON_LEFT:return false
		begin=event.pressed;end=not event.pressed
	elif event is InputEventMouseMotion:pos=event.position;moving=true;dx=event.relative.x
	elif event is InputEventScreenTouch:
		pos=event.position;begin=event.pressed;end=not event.pressed;who=event.index;hover_uid=""
	elif event is InputEventScreenDrag:pos=event.position;moving=true;dx=event.relative.x;who=event.index
	else:return false
	if moving and not down:hover_uid=hover_hit(pos).get("uid","")
	if begin and pointer==-99:
		active_card=hit(pos)
		if active_card.is_empty():return false
		down=true;distance=0;pointer=who;camera.cancel_gesture()
	if pointer!=who:return false
	if moving and down:distance+=absf(dx);scroll=clampf(scroll+dx*.0004,-.07,.07)
	if end and down:
		var chosen:=active_card.duplicate();var tapped: bool=distance<12
		cancel_gesture()
		if tapped:selected.emit(chosen)
	return true
