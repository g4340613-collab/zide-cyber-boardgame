extends "res://tests/special_qa.gd"

func move_mouse(pos: Vector2) -> void:
	var e:=InputEventMouseMotion.new();e.position=pos;e.global_position=pos;Input.parse_input_event(e);await settle(.4)

func run(main: Node) -> void:
	app=main;OUT="res://qa/hand_flow_20261017/";DirAccess.make_dir_recursive_absolute(OUT);await settle(.3);app.cloud.use_development()
	get_window().size=Vector2i(1280,720)
	await visible_fixture("game1");app.start_prepared_round();app.session.deadline_ms=Time.get_ticks_msec()+300000;await settle(.5)
	await shot("01_hand_rest")
	# Find an actually exposed strip of a middle card, then deliver actual mouse input.
	var target: MeshInstance3D=app.hand.card_nodes[2];var uid: String=target.get_meta("card").uid
	var point:=Vector2(-1,-1)
	for y in range(350,700,3):
		for x in range(100,1000,3):
			if app.hand.hover_hit(Vector2(x,y)).get("uid","")==uid:point=Vector2(x,y);break
		if point.x>=0:break
	check(point.x>=0,"middle hand card has an exposed hover target")
	var camera_pose: Transform3D=app.camera.transform
	await move_mouse(point)
	check(app.hand.hover_uid==uid,"mouse motion selects exposed middle card")
	check(target.position.y-target.get_meta("base").y>.065 and target.scale.x>1.1,"hover lifts and enlarges card")
	check(target.position.z-target.get_meta("base").z>.03,"hover brings selected card in front of neighbors")
	check(app.camera.transform.is_equal_approx(camera_pose),"hover does not turn camera")
	await shot("02_hand_hover")
	await move_mouse(point);check(app.hand.hover_uid==uid,"raised card retains stable original hover area")
	var center: Vector2=app.camera.unproject_position(target.global_position)
	check(app.hand.hit(center).get("uid","")==uid,"lifted card wins click over overlapping cards")
	for pressed in [true,false]:
		var click:=InputEventMouseButton.new();click.position=point;click.button_index=MOUSE_BUTTON_LEFT;click.pressed=pressed;Input.parse_input_event(click);await get_tree().process_frame
	await settle(.2);check(is_instance_valid(app.overlay) and app.selected_card.uid==uid,"click at original hover position opens the raised card")
	app.close_overlay();await move_mouse(Vector2(600,300));check(app.hand.hover_uid.is_empty(),"leaving fan clears hover")
	var touch_point: Vector2=app.camera.unproject_position(target.global_position)
	var old_scroll: float=app.hand.scroll
	var touch:=InputEventScreenTouch.new();touch.index=0;touch.position=touch_point;touch.pressed=true;Input.parse_input_event(touch);await get_tree().process_frame
	var drag:=InputEventScreenDrag.new();drag.index=0;drag.position=touch_point+Vector2(35,0);drag.relative=Vector2(35,0);Input.parse_input_event(drag);await get_tree().process_frame
	touch.pressed=false;touch.position=drag.position;Input.parse_input_event(touch);await settle(.2)
	check(app.hand.scroll!=old_scroll and not is_instance_valid(app.overlay),"touch drag scrolls fan without opening a card")
	check(app.camera.transform.is_equal_approx(camera_pose),"touch drag on hand does not rotate camera")
	# Actual round advance keeps old instances and moves only appended cards from their deck.
	for mode in ["game1","game2"]:
		for team_ in (["security"] if mode=="game1" else ["hacker","security"]):
			await visible_fixture(mode)
			app.session.local_index=actor_for(app.session,team_);app.enter_seat();await settle(.35)
			app.session.round_state="review";app.session.round_stage="settled"
			if mode=="game2":app.session.players[app.session.local_index].hand.pop_back();app.session.players[app.session.local_index].hand.pop_back();app.hand.refresh(false)
			var retained: Array=app.hand.card_nodes.duplicate();var old_ids: Array=app.session.players[app.session.local_index].hand.map(func(c):return c.uid)
			app.advance_round()
			var flights: Array=app.hand.card_nodes.filter(func(n):return n.has_meta("deal"))
			check(flights.size()==(1 if mode=="game1" else 2),"only round supplement flies "+mode+team_)
			check(retained.all(func(n):return is_instance_valid(n) and n in app.hand.card_nodes),"old cards retain mesh instances "+mode+team_)
			for n in flights:check(n.get_meta("deal").start.is_equal_approx(app.tabletop.draw_origin("attack" if team_=="hacker" else "defense")),"flight originates at correct table deck "+team_)
			await settle(.38);await shot("03_deal_"+mode+team_)
			check(flights.all(func(n):return n.has_meta("deal") and n.visible),"new cards visible during flight")
			await settle(1.1)
			check(flights.all(func(n):return not n.has_meta("deal") and n.position.is_equal_approx(n.get_meta("base"))),"flights arrive at hand slots")
			check(old_ids.all(func(id):return app.session.players[app.session.local_index].hand.any(func(c):return c.uid==id)),"round supplement preserves original cards")
			check(app.hand.card_nodes.size()==app.session.players[app.session.local_index].hand.size()+app.session.special_hand().size(),"one physical mesh per card after deal")
	# Trigger display auto-applies but full-card zoom gives unlimited reading time.
	await visible_fixture("game1");var a:=actor_for(app.session)
	gift(app.session,"special_009",a);app.session.specials.activate_triggers(a,1);await settle(.2)
	await click_control(app.special_ui.art);await settle(2.0)
	check(app.session.specials.busy(),"zoom pauses automatic trigger to allow reading")
	await click_button("返回操作");await settle(2.1)
	check(not app.session.specials.busy() and app.session.specials.has_effect("security","penalty"),"trigger auto-applies exactly after returning from zoom")
	gift(app.session,"special_008",a);app.special_ui.hub();await settle(.25);await shot("04_inline_special")
	for size_ in [Vector2i(688,680),Vector2i(844,390),Vector2i(667,375)]:
		get_window().size=size_;await settle(.35)
		var viewport: Rect2=get_viewport().get_visible_rect()
		check(viewport.encloses(app.special_ui.art.get_global_rect()),"full art fits "+str(size_))
		check(viewport.encloses(app.special_ui.footer.get_global_rect()),"persistent footer fits "+str(size_))
		await shot("05_special_"+str(size_.x))
	# No animations mode has complete usable cards immediately.
	app.close_overlay();Motion.enabled=false;app.session.round_state="review";app.advance_round();await settle(.1)
	check(app.hand.card_nodes.all(func(n):return n.visible and not n.has_meta("deal")),"reduced motion keeps all cards immediately visible")
	Motion.enabled=true
	FileAccess.open(OUT+"results.json",FileAccess.WRITE).store_string(JSON.stringify({"checks":results.size(),"failed":failed,"results":results,"method":"Godot native rendering, mouse input and production round transition","physical_touch":false},"  "))
	print("HAND_FLOW_QA ",results.size()," checks; failures=",failed);get_tree().quit(1 if failed else 0)
