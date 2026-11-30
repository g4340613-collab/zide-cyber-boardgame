extends "res://tests/rules_qa.gd"

func run(main: Node) -> void:
	app=main;OUT="res://qa/cards_20261014/runtime/";DirAccess.make_dir_recursive_absolute(OUT)
	await settle(.4);get_window().size=Vector2i(1280,720);app.cloud.use_development()
	var cat: AssetCatalog=app.catalog
	check(cat.manifest.version==2 and cat.cards.size()==88,"88 reviewed PDF faces active")
	check(cat.manifest.backs.size()==6,"all six PDFs supply page-one backs")
	for id in cat.cards:
		var tex: Texture2D=cat.texture(id)
		check(tex.get_size()==Vector2(840,1440),"70:120 face ratio: "+id)
		check(cat.cards[id].source_page>=2,"front never uses first PDF page: "+id)
	for kind in cat.manifest.backs:
		check(cat.back(kind).get_size()==Vector2(840,1440),"70:120 back ratio: "+kind)
		check(cat.manifest.backs[kind].page==1,"back is first PDF page: "+kind)
	check(cat.manifest.backs.attack.sha256==cat.manifest.backs.defense.sha256 and cat.manifest.backs.root.sha256==cat.manifest.backs.defense.sha256,"ROOT indistinguishable from other technical backs")
	check(cat.pools.event.size()==45 and cat.pools.defense.size()==12,"duplicate PDF illustrations do not alter card pools")
	test_rules()
	# Actual role lottery input, then inspect only publicly permitted faces.
	app.choose_mode("game1");await click_button("開始抽選");await settle(.3)
	check(app.draw_buttons.all(func(b):return b.get_node("RoleFace").texture==cat.back("role")),"all unselected role cards use supplied back")
	await shot("01_role_backs")
	var b: Button=app.draw_buttons[2]
	for pressed in [true,false]:
		var e:=InputEventMouseButton.new();e.position=b.get_global_rect().get_center();e.global_position=e.position;e.button_index=MOUSE_BUTTON_LEFT;e.pressed=pressed;Input.parse_input_event(e);await get_tree().process_frame
	await settle(1.15)
	var expected: Array=[]
	for i in app.session.players.size():
		if i!=app.session.local_index:expected.append(i)
	expected.insert(2,app.session.local_index)
	for i in expected.size():
		var player: int=expected[i]
		var allowed: String=cat.role_card(app.session.players[player].role) if player==app.session.local_index or app.session.players[player].role=="chief" else ""
		check(app.draw_buttons[i].get_node("RoleFace").get_meta("asset")==allowed,"lottery protects hidden role at position %d"%i)
	await shot("02_role_reveal");await click_button("入座 · 開始倒數");await settle(.6)
	app.session.deadline_ms=Time.get_ticks_msec()+3600000
	# Include ROOT to verify its ordinary technical back without changing draw rules.
	var root:=card("root_001");app.session.players[app.session.local_index].hand[0]=root;app.hand.refresh(false);await settle(.5)
	for node in app.hand.card_nodes:
		var data: Dictionary=node.get_meta("card")
		check(node.material_override.albedo_texture==cat.texture(data.asset),"held front matches stable ID")
		check(node.get_node("CardBack").material_override.albedo_texture==cat.back(data.asset),"held reverse uses supplied back")
		check(node.material_override.cull_mode==BaseMaterial3D.CULL_BACK,"held face does not mirror through reverse")
	await shot("03_held_cards")
	app.open_card(root);await settle(.4);await shot("04_root_inspector");app.close_overlay()
	app.session.play_for(app.session.local_index,root.uid,true);app.tabletop.refresh_played("",Vector3.ZERO,false,false);app.hand.refresh(false)
	var played: MeshInstance3D=app.tabletop.placed_root.get_child(0).get_node("Card")
	check(played.material_override.albedo_texture==cat.back("root"),"Game1 played ROOT is face down")
	check(played.get_node("CardBack").material_override.albedo_texture==cat.back("root"),"concealed underside never exposes private face")
	app.toggle_overview();await settle(.65);await shot("05_concealed_play")
	app.session.expire_round();app.sync_round_ui();await settle(2);await shot("06_revealed_round")
	for holder in app.tabletop.placed_root.get_children():
		var mesh: MeshInstance3D=holder.get_node("Card")
		check(not mesh.get_meta("face_down"),"round reveal exposes new fronts")
		check(is_equal_approx(mesh.mesh.size.x/mesh.mesh.size.y,7.0/12.0),"played card retains aspect")
		check(mesh.mesh.size.y<=app.tabletop.board_size.y*cat.room.play_area_uv[3]+.00001,"new tall card fits printed play zone")
	# Every Game2 configuration uses four new events and distinct attack/defense deck nodes.
	for cfg in [[4,2],[5,2],[5,3],[6,3]]:
		app.session.start("game2",cfg[0],cfg[1],714);app.rebuild_table();app.enter_seat();app.session.deadline_ms=Time.get_ticks_msec()+3600000;await settle(.5)
		check(app.tabletop.event_root.get_children().filter(func(n):return n is MeshInstance3D and n.mesh is PlaneMesh).size()==4,"four public event fronts: "+str(cfg))
		for kind in ["event","attack","defense","special"]:
			check(app.tabletop.get_node(kind+"Deck").material_override.albedo_texture==cat.back(kind),"correct deck back: "+str(cfg)+kind)
		for index in app.seating.held_back_roots:
			var kind: String="attack" if app.session.players[index].team=="hacker" else "defense"
			for mesh in app.seating.held_back_roots[index].get_children():
				check(mesh.material_override.albedo_texture==cat.back(kind),"opponents show only technical backs")
	app.toggle_overview();await settle(.7);await shot("07_game2_four_events")
	app.inspect_event(0);await settle(.3);await shot("08_event_inspector");app.close_overlay()
	var f:=FileAccess.open(OUT+"results.json",FileAccess.WRITE);f.store_string(JSON.stringify({"checks":results.size(),"failed":failed,"results":results,"real_touch_device":false},"  "));f.close()
	print("CARD_ART_QA ",results.size()," checks; failures=",failed);get_tree().quit(1 if failed else 0)
