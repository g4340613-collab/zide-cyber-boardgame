extends "res://tests/rules_qa.gd"
const Motion=preload("res://scripts/ui_motion.gd")

func shot(name_: String) -> void:
	await get_tree().process_frame;RenderingServer.force_draw()
	get_viewport().get_texture().get_image().save_png(OUT+name_+".png")

func click_control(control: Control) -> void:
	var parent:=control.get_parent()
	while parent!=null:
		if parent is ScrollContainer:parent.ensure_control_visible(control);await settle(.1)
		parent=parent.get_parent()
	var pos: Vector2=control.get_global_rect().get_center()
	var motion:=InputEventMouseMotion.new();motion.position=pos;motion.global_position=pos;Input.parse_input_event(motion);await get_tree().process_frame
	for pressed in [true,false]:
		var event:=InputEventMouseButton.new();event.position=pos;event.global_position=pos;event.button_index=MOUSE_BUTTON_LEFT;event.pressed=pressed;Input.parse_input_event(event);await get_tree().process_frame
	await settle(.15)

func face_down() -> bool:
	return app.tabletop.placed_root.get_children().all(func(n):return n.get_node("Card").get_meta("face_down"))

func check_board(context: String) -> void:
	var b: AABB=app.overview_bounds();var safe: Rect2=app.overview_safe_rect().grow(3)
	for x in [b.position.x,b.end.x]:
		for z in [b.position.z,b.end.z]:check(safe.has_point(app.camera.unproject_position(Vector3(x,b.get_center().y,z))),"whole CDM board remains visible: "+context)

func check_summary(context: String) -> void:
	check(app.round_banner.visible and not app.round_reveal_active,"visible completed result summary "+context)
	check(not is_instance_valid(app.overlay),"automatic result does not obscure the board "+context)
	check(get_viewport().get_visible_rect().encloses(app.round_banner.get_global_rect()),"summary fits screen "+context)
	check(not app.hud.get_global_rect().intersects(app.round_banner.get_global_rect()),"HUD and result do not overlap "+context)
	check_board(context)

func run(main: Node) -> void:
	app=main;OUT="res://qa/round_reveal_20261012/";DirAccess.make_dir_recursive_absolute(OUT);await settle(.4);app.cloud.use_development()
	test_rules()
	for mode in ["game1","game2"]:
		get_window().size=Vector2i(1280,720);await settle(.2);await prepare_visible(mode,5 if mode=="game1" else 4)
		app.camera.yaw=24;app.camera.pitch=-37;app.camera.apply_view()
		var seated: Transform3D=app.camera.transform
		if mode=="game1":g1(app.session,"event_003",["defense_001"])
		else:
			choose(app.session,"event_001");submit_team(app.session,app.catalog.card_rule("event_001").attack);app.session.finish_phase(false);app.sync_round_ui();await settle(.2)
			check(not app.camera.overview and not app.round_reveal_active and app.session.round_stage=="response","Game 2 first-side success does not prematurely reveal round result")
			submit_team(app.session,app.catalog.card_rule("event_001").defense);app.session.finish_phase(false)
		app.sync_round_ui()
		check(app.camera.overview and app.round_reveal_active,"completed round automatically travels to board "+mode)
		check(app.camera.saved_pose.is_equal_approx(seated),"original seated pose saved "+mode)
		check(app.round_banner.continue_button.is_disabled(),"next round unavailable during reveal "+mode)
		if mode=="game1":check(face_down(),"Game 1 cards stay concealed during camera approach")
		check(app.tabletop.markers.values().all(func(m):return not m.has_node("ControlToken")),"region token waits until reveal "+mode)
		var serial: int=app.reveal_serial;app.sync_round_ui();check(app.reveal_serial==serial,"duplicate sync does not restart reveal "+mode)
		await settle(.8);check(not face_down(),"faces revealed after camera arrives "+mode);await shot(mode+"_cards_revealed")
		await settle(1.1);check_summary(mode);await shot(mode+"_result_desktop")
		var region: String=app.session.last_result.region
		check(app.tabletop.markers[region].has_node("ControlToken"),"settled owner token appears on event region "+mode)
		for size_ in [Vector2i(844,390),Vector2i(667,375)]:
			get_window().size=size_;await settle(.4);check_summary(mode+str(size_));await shot(mode+"_result_%d"%size_.x)
		await click_control(app.round_banner.details_button);check(is_instance_valid(app.overlay),"details button opens full judgement "+mode)
		await click_button("查看桌面");check(app.camera.overview,"closing details keeps CDM view "+mode)
		await click_control(app.round_banner.continue_button);await settle(.7)
		check(app.camera.transform.is_equal_approx(seated) and not app.camera.overview,"next round restores exact seated look direction "+mode)
		check(not app.round_banner.visible and app.camera.hands.visible,"next round restores hand and removes summary "+mode)
		if mode=="game2":
			choose(app.session,"event_001");app.session.finish_phase(false);app.sync_round_ui();await settle(1.9)
			check(app.session.last_result.reason=="first_shortage" and app.camera.overview,"Game 2 first-side shortage also triggers auto reveal")
	# Cancel pending delayed effects on reset and exit.
	await prepare_visible("game1",5);g1(app.session,"event_003",["defense_001"]);app.sync_round_ui();await settle(.2);app.reset_demo();await settle(1.8)
	check(not app.round_reveal_active and not app.round_banner.visible and app.session.round_state=="playing","reset cancels pending reveal and result")
	check(app.tabletop.markers.values().all(func(m):return not m.has_node("ControlToken")),"canceled reveal cannot restore stale infection")
	g1(app.session,"event_003",["defense_001"]);app.sync_round_ui();app.show_lobby();await settle(1.8)
	check(not app.round_banner.visible and app.lobby.visible and not app.entered,"return to lobby cancels pending reveal")
	# Real timeout endpoint and reduced-motion presentation.
	await prepare_visible("game1",5);Motion.enabled=false
	prepare_g1(app.session,"event_003",["defense_001"]);app.session.deadline_ms=Time.get_ticks_msec()-1;await settle(.25)
	check(app.camera.overview and app.round_banner.visible and not app.round_reveal_active,"timeout with reduced motion reveals immediately")
	check(app.session.played.size()==5,"timeout auto-submissions still use production rules")
	app.advance_round();await settle(.65)
	app.session.regions={"user":"hacker","network":"hacker"}
	g1(app.session,"event_003",["defense_001"]);app.sync_round_ui();await settle(.2)
	check(app.session.round_state=="finished" and app.round_banner.finished and app.round_banner.continue_button.text=="全員身分","game-ending round shows final winner and role action")
	check(app.seating.role_labels.all(func(n):return not n.text.contains("未揭露")),"Game 1 identities revealed after final card presentation")
	Motion.enabled=true
	var report={"checks":results.size(),"failed":failed,"results":results,"method":"Actual Godot rendering and mouse input; production local rules, timeout and cancellation paths","physical_touch_device":false,"formal_server_results":false}
	FileAccess.open(OUT+"results.json",FileAccess.WRITE).store_string(JSON.stringify(report,"  "))
	print("REVEAL_QA ",results.size()," checks; failures=",failed);get_tree().quit(1 if failed else 0)
