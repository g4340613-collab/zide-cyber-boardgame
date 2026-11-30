extends "res://tests/rules_qa.gd"
const CENTERS={"user":Vector2(531,289),"app":Vector2(1164,291),"network":Vector2(1609,287),"device":Vector2(295,777),"data":Vector2(1584,778)}

func click_point(pos: Vector2) -> void:
	for pressed in [true,false]:
		var e:=InputEventMouseButton.new();e.position=pos;e.global_position=pos;e.button_index=MOUSE_BUTTON_LEFT;e.pressed=pressed;Input.parse_input_event(e);await get_tree().process_frame
	await settle(.2)

func check_placement(count: int) -> void:
	app.session.played=[]
	for i in count:app.session.played.append(card("defense_%03d"%(i%12+1)))
	app.tabletop.refresh_played("",Vector3.ZERO,false,false)
	var board: Vector2=app.tabletop.board_size
	var c: Array=app.catalog.room.board_center
	# Independent measured safe interior in the supplied image; not the layout formula.
	var safe:=Rect2(Vector2(c[0]+(460.0/1738-.5)*board.x,c[2]+(490.0/905-.5)*board.y),Vector2(816.0/1738*board.x,297.0/905*board.y))
	var rects: Array[Rect2]=[]
	for holder in app.tabletop.placed_root.get_children():
		var mesh: MeshInstance3D=holder.get_node("Card")
		var size_: Vector2=mesh.mesh.size
		var rect:=Rect2(Vector2(mesh.position.x,mesh.position.z)-size_/2,size_)
		check(safe.grow(.00001).encloses(rect),"all corners inside new fence for %d cards"%count)
		check(is_equal_approx(size_.x/size_.y,7.0/12.0),"card proportions preserved")
		check(rects.all(func(other):return not other.intersects(rect)),"no overlap for %d cards"%count);rects.append(rect)

func run(main: Node) -> void:
	app=main;OUT="res://qa/board_20261015/";DirAccess.make_dir_recursive_absolute(OUT);await settle(.3);app.cloud.use_development()
	var tex: Texture2D=app.catalog.texture("res://assets/board/cdm.webp")
	check(is_equal_approx(tex.get_width()/float(tex.get_height()),1738.0/905),"new board image ratio")
	for cfg in [["game1",5,2],["game2",4,2],["game2",5,2],["game2",5,3],["game2",6,3]]:
		get_window().size=Vector2i(1280,720);await prepare_visible(cfg[0],cfg[1],cfg[2])
		app.toggle_overview();await settle(.7);check_board(str(cfg))
		check(is_equal_approx(app.tabletop.board_size.y,1.6*905/1738),"3D board preserves image ratio")
		for id in CENTERS:
			var anchor: Node3D=app.tabletop.markers[id]
			var px: Vector2=(Vector2(anchor.position.x,anchor.position.z)/app.tabletop.board_size+Vector2(.5,.5))*Vector2(1738,905)
			check(px.distance_to(CENTERS[id])<.01,"marker matches printed circle: "+id)
			var screen: Vector2=app.camera.unproject_position(anchor.global_position)
			check(app.camera.pick_at(screen).get("id","")==id,"raycast hits correct new region: "+id)
			await click_point(screen)
			check(is_instance_valid(app.overlay),"actual click opens region info: "+id);app.close_overlay()
			app.tabletop.cycle_marker(id,2 if cfg[0]=="game1" else (1 if id in ["user","device"] else 2))
		await settle(.5);await shot("%s_%d_security%d_markers"%[cfg[0],cfg[1],cfg[2]])
		for count in [1,5,6,12,24,36]:check_placement(count)
		check_placement(5 if cfg[0]=="game1" else 12)
		for size_ in [Vector2i(1280,720),Vector2i(844,390),Vector2i(667,375)]:
			get_window().size=size_;await settle(.4);check_board(str(cfg)+str(size_))
			if cfg[1]==5 and cfg[0]=="game1" or cfg[1]==6:await shot("%s_%d_%dx%d_cards"%[cfg[0],cfg[1],size_.x,size_.y])
	# Use actual resolution to verify the automatic CDM reveal on the new dimensions.
	get_window().size=Vector2i(1280,720);await prepare_visible("game1",5)
	g1(app.session,"event_003",["defense_001"]);app.sync_round_ui();await settle(2)
	check(app.camera.overview and app.round_banner.visible,"actual round switches to new CDM board")
	check_board("round reveal");await shot("game1_actual_round_result")
	check(app.tabletop.markers.data.has_node("ControlToken"),"actual failed event places data infection on new circle")
	app.show_lobby();await settle(.3)
	# The seven-shot entrance uses the same updated board resource.
	check(app.lobby.tour.tabletop.get_node("CDMBoard/OriginalBoardArtwork").material_override.albedo_texture==tex,"entrance tour uses new board")
	var report={"checks":results.size(),"failed":failed,"results":results,"marker_screenshots":"isolated QA placement fixtures, not a finished match","physical_touch_device":false}
	FileAccess.open(OUT+"results.json",FileAccess.WRITE).store_string(JSON.stringify(report,"  "))
	print("BOARD_QA ",results.size()," checks; failures=",failed);get_tree().quit(1 if failed else 0)
