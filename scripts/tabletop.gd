class_name TableLayout
extends Node3D
const Motion=preload("res://scripts/ui_motion.gd")
var marker_factions: Dictionary={}
var placed_root: Node3D
var markers: Dictionary={}
var catalog: AssetCatalog
var session: PrototypeSession
var event_root: Node3D
var play_center:=Vector3.ZERO
var board_size:=Vector2.ZERO
var score_labels: Dictionary={}
var deck_anchors: Dictionary={}
var discard_anchor: Node3D

func build(source: AssetCatalog, state: PrototypeSession) -> void:
	catalog=source;session=state;name="Tabletop"
	var board := Node3D.new();board.name="CDMBoard";add_child(board)
	var center: Array=catalog.room.board_center
	board.position=Vector3(center[0],center[1],center[2])
	var texture:=catalog.texture("res://assets/board/cdm.webp")
	var width: float=catalog.room.board_width;var height: float=width*texture.get_height()/float(texture.get_width())
	board_size=Vector2(width,height)
	Geo.image_plane(board,"OriginalBoardArtwork",texture,width,Vector3.ZERO)
	for region in catalog.room.regions:
		var r: Array=region.rect
		Geo.hitbox(board,Vector3(r[2]*width,.035,r[3]*height),Vector3((r[0]+r[2]/2-.5)*width,.02,(r[1]+r[3]/2-.5)*height),{"type":"region","id":region.id,"title":region.name})
		var anchor:=Node3D.new();anchor.name="Marker_"+region.id
		anchor.position=Vector3((region.uv[0]-.5)*width,.035,(region.uv[1]-.5)*height);board.add_child(anchor);markers[region.id]=anchor
		Geo.hitbox(anchor,Vector3(.095,.04,.095),Vector3.ZERO,{"type":"region","id":region.id,"title":region.name})
	event_root=Node3D.new();event_root.name="PublicEvents";add_child(event_root);refresh_events()
	var decks: Array=[['event','事件素材池',Vector3(-1.2,.76,-.43)],['defense','技術卡（含 ROOT）' if session.mode=="game1" else '防守技術卡',Vector3(-1.35,.76,.1)],['special','特殊素材池',Vector3(1.3,.76,-.34)]]
	if session.mode=="game2": decks.append(['attack','攻擊素材池',Vector3(1.4,.76,.17)])
	for deck in decks:
		var anchor:=Node3D.new();anchor.name=deck[0]+"DrawAnchor";add_child(anchor);anchor.position=deck[2]+Vector3(0,.034,0);deck_anchors[deck[0]]=anchor
		for j in 4: Geo.card_plane(self,deck[0]+"Deck",catalog.back(deck[0]),catalog.back(deck[0]),.22,deck[2]+Vector3(0,j*.008,0))
		var l:=Geo.label(self,deck[1],deck[2]+Vector3(0,.01,.23),18);l.rotation_degrees.x=-90
		Geo.hitbox(self,Vector3(.23,.06,.22*12.0/7.0),deck[2]+Vector3(0,.025,0),{"type":"info","title":deck[1],"body":"原型以真實卡面抽樣。\n圖片數不等於實體牌數。重複張數尚待確認。"})
	discard_anchor=Node3D.new();discard_anchor.name="DiscardAnchor";add_child(discard_anchor);discard_anchor.position=Vector3(1.05,.785,.63)
	var discard:=Geo.box(self,"DiscardZone",Vector3(.24,.012,.32),Vector3(1.05,.75,.63),Color("7c8a7b"))
	Geo.hitbox(self,Vector3(.24,.04,.32),discard.position,{"type":"info","title":"棄牌區","body":"保存前輪已結算出牌。\n換輪保留剩餘手牌，再追加抽牌。"})
	var dl:=Geo.label(self,"棄牌區",Vector3(1.05,.77,.66),20);dl.rotation_degrees.x=-90
	for i in (1 if session.mode=="game1" else 2):
		var x: float=-.85 if i==0 else .85
		Geo.cylinder(self,"RoundScoreChip",.09,.025,Vector3(x,.77,.92),Color("d8ac4b"))
		var mat:=Geo.material(Color.WHITE,true);mat.albedo_texture=catalog.texture("res://assets/board/score.png")
		var coin:=Geo.image_plane(self,"ScoreArtwork",catalog.texture("res://assets/board/score.png"),.16,Vector3(x,.786,.92))
		# Artwork is contained inside the circular chip; outer corners transparent in source.
		var team: String="security" if i==0 else "hacker"
		var l:=Geo.label(self,("資安" if i==0 else "駭客")+"  0 分",Vector3(x,.80,1.04),21);l.rotation_degrees.x=-90;score_labels[team]=l
		Geo.hitbox(self,Vector3(.22,.06,.22),coin.position,{"type":"score","title":"團隊分數","team":team})
	placed_root=Node3D.new();placed_root.name="RoundPlayedCards";add_child(placed_root)
	play_center=play_slot(0,1,.14)
	sync_result()

func refresh_events() -> void:
	for child in event_root.get_children():child.free()
	for i in session.events.size():
		var x: float=0 if session.mode=="game1" else (i-1.5)*.31
		var card: Dictionary=session.events[i]
		if i==session.selected_event:
			var tex:=catalog.texture(card.asset)
			Geo.box(event_root,"SelectedEventGlow",Vector3(.296,.006,.28*tex.get_height()/float(tex.get_width())+.016),Vector3(x,.762,-.87),Color("e8bf60"))
		Geo.card_plane(event_root,"PublicEvent_%d"%i,catalog.texture(card.asset),catalog.back(card.asset),.28,Vector3(x,.767,-.87))
		Geo.hitbox(event_root,Vector3(.28,.045,.28*12.0/7.0),Vector3(x,.78,-.87),{"type":"event","index":i,"asset":card.asset,"title":"公開事件 %d"%(i+1)})

func cdm_bounds() -> AABB:
	var c: Array=catalog.room.board_center
	return AABB(Vector3(c[0]-board_size.x/2-.035,c[1],c[2]-board_size.y/2-.035),Vector3(board_size.x+.07,0,board_size.y+.07))

func overview_bounds() -> AABB:
	var c: Array=catalog.room.board_center
	var bounds:=AABB(Vector3(c[0]-board_size.x/2,c[1],c[2]-board_size.y/2),Vector3(board_size.x,0,board_size.y))
	for mesh in event_root.get_children():
		if mesh is MeshInstance3D and mesh.mesh is PlaneMesh:
			var half_size: Vector2=mesh.mesh.size/2
			bounds=bounds.expand(mesh.position-Vector3(half_size.x,0,half_size.y))
			bounds=bounds.expand(mesh.position+Vector3(half_size.x,0,half_size.y))
	# Small framing margin preserves all corners and the public event row.
	return AABB(bounds.position-Vector3(.08,0,.08),bounds.size+Vector3(.16,0,.16))

func play_slot(index: int, total: int, card_width: float) -> Vector3:
	var uv: Array=catalog.room.play_area_uv
	var board_width: float=catalog.room.board_width
	var board_height: float=board_size.y
	var cols: int=mini(maxi(total,1),6)
	var rows: int=ceili(float(total)/cols)
	var center: Array=catalog.room.board_center
	var span_x: float=uv[2]*board_width
	var span_z: float=uv[3]*board_height
	return Vector3(center[0]+(uv[0]+uv[2]/2-.5)*board_width+(index%cols-(cols-1)*.5)*minf(card_width*1.11,span_x/cols),center[1]+.012,center[2]+(uv[1]+uv[3]/2-.5)*board_height+(floori(float(index)/cols)-(rows-1)*.5)*span_z/rows)

func refresh_played(flying_uid: String="", from: Vector3=Vector3.ZERO, conceal: bool=false, animate: bool=true) -> void:
	for child in placed_root.get_children():child.free()
	var total: int=session.played.size()
	if total==0:return
	var rows: int=ceili(float(total)/6)
	var cols: int=mini(total,6)
	var uv: Array=catalog.room.play_area_uv
	var width: float=minf(float(catalog.room.get("played_card_max_width",.14)),minf(uv[2]*board_size.x/(cols*1.11),uv[3]*board_size.y/(rows*1.10)*7.0/12.0))
	for i in total:
		var card: Dictionary=session.played[i]
		var face_down: bool=conceal or (session.mode=="game1" and session.round_state not in ["review","finished"])
		var tex:=catalog.back(card.asset) if face_down else catalog.texture(card.asset)
		var target:=play_slot(i,total,width)
		var holder:=Node3D.new();holder.name=card.uid;placed_root.add_child(holder)
		# A concealed card does not instantiate its private face on the underside.
		var mesh:=Geo.card_plane(holder,"Card",tex,catalog.back(card.asset),width,target);mesh.set_meta("face_down",face_down)
		var data: Dictionary={"type":"info","title":"等待收齊","body":"所有玩家交牌後會洗混、一起翻開。"} if face_down else {"type":"card","asset":card.asset,"title":"本輪出牌"}
		# No player/seat identity is attached to Game 1's anonymous table cards.
		Geo.hitbox(holder,Vector3(width,.018,width*tex.get_height()/float(tex.get_width())),target+Vector3(0,.009,0),data)
		if card.uid==flying_uid and animate:
			mesh.global_position=from
			var middle: Vector3=(from+target)*.5+Vector3(0,.22,0)
			var tween:=create_tween().set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
			tween.tween_property(mesh,"position",middle,.16);tween.tween_property(mesh,"position",target,.22)
		elif animate and Motion.enabled and not face_down and session.round_state in ["review","finished"]:
			mesh.scale.x=.015
			create_tween().tween_property(mesh,"scale:x",1.0,.30).set_delay(i*.055).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)

func show_played(card: Dictionary, _index: int) -> void:
	refresh_played(card.uid,Vector3(0,1,.5))

func reset_demo() -> void:
	marker_factions.clear()
	for child in placed_root.get_children(): child.free()
	for anchor in markers.values():
		for c in anchor.get_children():
			if c is MeshInstance3D: c.free()

func cycle_marker(id: String, step: int) -> void:
	var anchor: Node3D=markers[id]
	for c in anchor.get_children():
		if c is MeshInstance3D: c.free()
	if step>0:
		var faction: String="hacker" if session.mode=="game1" or step==2 else "security"
		var token:=Geo.image_plane(anchor,"ControlToken",catalog.texture("res://assets/board/%s.png"%faction),float(catalog.room.get("region_token_width",.074)),Vector3.ZERO)
		Motion.token(token)

func sync_result() -> void:
	for id in markers:
		var team: String=session.regions.get(id,"")
		if marker_factions.get(id,"")!=team:
			cycle_marker(id,0 if team.is_empty() else (1 if team=="security" else 2));marker_factions[id]=team
	for team in score_labels:score_labels[team].text=("資安" if team=="security" else "駭客")+"  %d 分"%session.scores[team]

func draw_origin(kind: String) -> Vector3:
	var key: String="defense" if kind=="game1_technical" else kind
	return deck_anchors[key].global_position if deck_anchors.has(key) else global_position
