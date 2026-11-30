extends "res://tests/reveal_qa.gd"

func check_effect(context: String) -> void:
	check(app.result_fx.active and app.result_fx.visible,"outcome animation active: "+context)
	check(get_viewport().get_visible_rect().encloses(app.result_fx.panel.get_global_rect()),"outcome panel fits: "+context)
	check(app.result_fx.find_children("*","Control",true,false).all(func(n):return n.mouse_filter==Control.MOUSE_FILTER_IGNORE),"all effect controls pass input through: "+context)
	check(app.result_fx.target==app.tabletop.markers[app.session.last_result.region],"pulse follows actual region marker: "+context)
	check(app.result_fx.positive==(app.session.last_result.winning_team=="security"),"effect palette follows actual winner: "+context)
	check_summary(context)
	check(app.round_banner.details_button.size.y>=44 and app.round_banner.continue_button.size.y>=44,"touch-sized actions: "+context)
	check(not app.result_fx.panel.get_global_rect().intersects(app.round_banner.get_global_rect()),"stamp and footer do not overlap: "+context)

func reveal() -> void:
	app.sync_round_ui();await settle(1.95)

func run(main: Node) -> void:
	app=main;OUT="res://qa/outcome_20261015/";DirAccess.make_dir_recursive_absolute(OUT);await settle(.4);app.cloud.use_development();Motion.enabled=true
	for size_ in [Vector2i(1280,720),Vector2i(688,680),Vector2i(844,390),Vector2i(667,375)]:
		get_window().size=size_;await settle(.2);await prepare_visible("game1",5)
		g1(app.session,"event_003",["defense_001"]);await reveal();check_effect("G1 infection "+str(size_))
		check(app.result_fx.title.text=="失敗感染！" and app.result_fx.reward.text=="新增感染","failure message explains region change")
		await shot("infection_%d"%size_.x)
		var count: int=app.result_fx.presentations;app.sync_round_ui();check(app.result_fx.presentations==count,"duplicate sync cannot restart effect")
		await click_control(app.round_banner.details_button);check(is_instance_valid(app.overlay) and not app.result_fx.active,"details remain clickable during effect")
		await click_button("查看桌面");await click_control(app.round_banner.continue_button)
		check(not app.result_fx.active and app.session.round_number==2 and not app.round_banner.visible,"next round clears presentation")
	get_window().size=Vector2i(1280,720);await settle(.2)
	await prepare_visible("game1",5);g1(app.session,"event_001",app.catalog.card_rule("event_001").defense+["defense_001"]);await reveal()
	check_effect("G1 success");check(app.result_fx.title.text=="成功守住！" and app.result_fx.reward.text=="＋4 分","success shows actual event reward");await shot("success_desktop")
	var snapshot: String=JSON.stringify([app.session.scores,app.session.regions,app.session.last_result,app.session.actions])
	await settle(3.3);check(not app.result_fx.active and app.round_banner.visible,"temporary effect ends; result stays readable")
	check(snapshot==JSON.stringify([app.session.scores,app.session.regions,app.session.last_result,app.session.actions]),"effects never mutate rules or records");await shot("success_persistent_summary")
	for team in ["security","hacker"]:
		await prepare_visible("game2",4)
		var region: String=app.catalog.card_rule("event_001").region
		app.session.regions[region]=app.session.other_team(team)
		g2_winner(app.session,"event_001",team);await reveal();check_effect("G2 "+team)
		check(app.result_fx.title.text==app.session.team_name(team)+"勝出！" and app.result_fx.subtitle.text.contains("奪取控制權"),"Game 2 actual winner and control transfer")
		await shot("game2_"+team)
		await click_control(app.round_banner.continue_button);check(not app.result_fx.active and app.session.round_number==2,"next button works during animation: "+team)
	await prepare_visible("game1",5);app.session.scores.security=14
	g1(app.session,"event_001",app.catalog.card_rule("event_001").defense+["defense_001"]);await reveal();check_effect("final security")
	check(app.result_fx.final_result and app.result_fx.title.text=="資安團隊獲勝","final victory has distinct headline");await shot("final_victory")
	await click_control(app.round_banner.continue_button);check(app.showing_roles and not app.result_fx.active,"all-role action clears final effect")
	await prepare_visible("game1",5);g1(app.session,"event_003",["defense_001"]);await reveal();app.reset_demo();await settle(.3)
	check(not app.result_fx.active and not app.round_banner.visible,"reset clears active effects")
	g1(app.session,"event_003",["defense_001"]);await reveal();app.show_lobby();await settle(.2)
	check(not app.result_fx.active and app.lobby.visible,"lobby clears active effects")
	await prepare_visible("game1",5);Motion.enabled=false
	prepare_g1(app.session,"event_003",["defense_001"]);app.session.deadline_ms=Time.get_ticks_msec()-1;await settle(.3)
	check(not app.result_fx.active and app.round_banner.visible and app.session.played.size()==5,"reduced motion preserves timeout settlement without animated burst");await shot("reduced_motion")
	Motion.enabled=true;await prepare_visible("game1",5);g1(app.session,"event_003",["defense_001"]);await reveal();Motion.enabled=false;await settle(.1)
	check(not app.result_fx.active and app.round_banner.visible,"turning off motion mid-effect immediately stops animation");Motion.enabled=true
	var report={"checks":results.size(),"failed":failed,"results":results,"method":"Actual Godot rendering and injected mouse input; controlled hands through production local settlement functions","physical_touch_device":false,"formal_server_results":false}
	FileAccess.open(OUT+"results.json",FileAccess.WRITE).store_string(JSON.stringify(report,"  "))
	print("OUTCOME_QA ",results.size()," checks; failures=",failed);get_tree().quit(1 if failed else 0)
