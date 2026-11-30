extends "res://tests/special_qa.gd"
func run(main: Node) -> void:
	app=main;OUT="res://qa/presentation_20261018/";DirAccess.make_dir_recursive_absolute(OUT);app.cloud.use_development();await settle(.3)
	get_window().size=Vector2i(793,680)
	# Real trigger introduction stays visible while the underlying play clock is paused.
	for mode in ["game1","game2"]:
		await visible_fixture(mode);app.start_prepared_round()
		if mode=="game2":app.session.select_event(0,app.session.local_index,true)
		var a: int=actor_for(app.session);gift(app.session,"special_009",a);app.session.specials.activate_triggers(a,1);app.special_ui.pending()
		var left: float=app.session.seconds_left()
		await settle(2.0);check(app.session.specials.busy(),"trigger introduction survives old short timeout "+mode)
		await shot("01_trigger_"+mode)
		await settle(7.3);check(app.session.specials.busy(),"trigger introduction still visible before ten seconds "+mode)
		check(absf(left-app.session.seconds_left())<.15,"trigger reading pauses play clock "+mode)
		await settle(.9);check(not app.session.specials.busy() and app.session.specials.has_effect(app.session.players[a].team,"penalty"),"trigger applies after ten seconds "+mode)
	# Two HUD lines have visible separation and remain inside a compact bar at multiple sizes.
	await visible_fixture("game1");app.start_prepared_round();app.session.deadline_ms=Time.get_ticks_msec()+300000
	for size_ in [Vector2i(1280,720),Vector2i(793,680),Vector2i(667,375)]:
		get_window().size=size_;await settle(.35)
		var top: Rect2=app.status_label.get_global_rect();var score: Rect2=app.score_label.get_global_rect()
		check(score.position.y-top.end.y>=6,"HUD labels have at least six pixels of separation "+str(size_))
		check(app.hud.get_global_rect().encloses(top) and app.hud.get_global_rect().encloses(score),"HUD contains both labels "+str(size_))
		check(app.hud.get_global_rect().end.y<=82,"HUD does not collide with event panel "+str(size_))
		await shot("02_hud_"+str(size_.x))
	get_window().size=Vector2i(793,680)
	for id in ["event_001","event_010","event_018","event_031"]:
		app.session.events=[card(id)];app.session.selected_event=0;app.refresh_event_display();app.open_card(app.session.players[app.session.local_index].hand[0]);await settle(.3)
		var panel: PanelContainer=app.card_inspector.panes[1].get_child(1)
		check(panel.get_theme_stylebox("panel").bg_color==app.catalog.event_background(id),"comparison uses event hue "+id)
		check(app.event_display.get_theme_stylebox("panel").bg_color==app.catalog.event_background(id),"table event preview uses same hue "+id)
		check(get_viewport().get_visible_rect().encloses(app.overlay.get_child(0).get_child(0).get_global_rect()),"event comparison remains within viewport")
		await shot("03_color_"+id)
	# Game 2 browsing changes tint alongside the card, without changing selected event.
	await visible_fixture("game2");app.start_prepared_round();app.session.select_event(0,app.session.local_index,true)
	app.session.events=[card("event_001"),card("event_010"),card("event_018"),card("event_031")]
	app.open_card(app.session.players[app.session.local_index].hand[0]);await settle(.3);await click_button("›")
	check(app.card_inspector.event_index==1 and app.session.selected_event==0,"browsing changes preview only")
	var panel: PanelContainer=app.card_inspector.panes[1].get_child(1)
	check(panel.get_theme_stylebox("panel").bg_color==app.catalog.event_background("event_010"),"browsing also updates background")
	await shot("04_game2_browsing")
	app.show_lobby()
	FileAccess.open(OUT+"results.json",FileAccess.WRITE).store_string(JSON.stringify({"checks":results.size(),"failed":failed,"results":results,"physical_touch":false},"  "))
	print("PRESENTATION_QA ",results.size()," checks; failures=",failed);get_tree().quit(1 if failed else 0)
