extends "res://tests/reveal_qa.gd"

func prepare_team(team: String, round_no: int) -> void:
	await prepare_visible("game2",4)
	for i in app.session.players.size():
		if app.session.players[i].team==team:app.session.local_index=i;break
	app.session.round_number=round_no;app.session.round_state="ready";app.session.begin_round()
	app.hand.refresh();app.sync_round_ui();await settle(.4)

func layout(context: String) -> void:
	var guide: Control=app.turn_guide
	check(guide.size.y<110,"two-line phase guide stays compact: "+context)
	check(guide.visible,"phase guide visible: "+context)
	check(get_viewport().get_visible_rect().encloses(guide.get_global_rect()),"phase guide fits viewport: "+context)
	check(not guide.get_global_rect().intersects(app.hud.get_global_rect()),"guide does not overlap HUD: "+context)
	check(not guide.get_global_rect().intersects(app.event_display.get_global_rect()),"guide does not overlap event card: "+context)
	check(app.turn_guide.find_children("*","Control",true,false).all(func(n):return n.mouse_filter==Control.MOUSE_FILTER_IGNORE),"guide does not steal card or camera input: "+context)
	for label in [app.turn_guide.headline,app.turn_guide.meta]:check(guide.get_global_rect().encloses(label.get_global_rect()),"complete text fits panel: "+context)

func run(main: Node) -> void:
	app=main;OUT="res://qa/turn_guide_20261015/";DirAccess.make_dir_recursive_absolute(OUT);await settle(.3);app.cloud.use_development();Motion.enabled=true
	for size_ in [Vector2i(1280,720),Vector2i(688,680),Vector2i(844,390),Vector2i(667,375)]:
		get_window().size=size_;await settle(.2)
		for first in ["hacker","security"]:
			var round_no: int=1 if first=="hacker" else 2
			for mine in ["hacker","security"]:
				await prepare_team(mine,round_no);layout(str(size_)+first+mine)
				app.notice("新回合：保留手牌 ＋ 新抽牌");await settle(.35)
				check(not app.toast.get_global_rect().intersects(app.turn_guide.get_global_rect()),"draw notice never obscures turn guide")
				var own: bool=first==mine
				check(app.turn_guide.own_turn==own and app.turn_guide.step_index==0,"who selects is derived from actual faction")
				check(app.turn_guide.meta.text=="1 / 3","selection has compact stage indicator")
				check(app.turn_guide.headline.text.contains("輪到我方" if own else "對方先行"),"own/opponent selecting headline")
				check(app.phase_button.text==("選擇事件" if own else "模擬對方") and not app.phase_button.disabled,"clear enabled selecting action")
				if first=="hacker":await shot("select_%s_%d"%[mine,size_.x])
				choose(app.session,"event_001");app.sync_round_ui();await settle(.25)
				check(app.turn_guide.step_index==1 and app.turn_guide.headline.text.contains("出牌"),"selected event advances guide to play")
				check(app.event_display.heading.text.begins_with("已選事件 1"),"event card is identified as selected")
				submit_team(app.session,app.catalog.card_rule("event_001")["attack" if first=="hacker" else "defense"]);app.session.finish_phase(false);app.sync_round_ui();await settle(.3)
				check(app.turn_guide.step_index==2 and app.turn_guide.own_turn!=own,"response hands prompt to opposing faction")
				check(app.turn_guide.headline.text.contains("對方回應" if own else "輪到我方"),"response clearly indicates waiting or own action")
				layout("response "+str(size_)+first+mine)
				if first=="hacker":await shot("response_%s_%d"%[mine,size_.x])
				app.session.finish_phase(false);app.sync_round_ui();await settle(.1);check(not app.turn_guide.visible,"guide hides during reveal")
	# Actual mouse route: actionable choice -> four events -> confirm -> submit.
	get_window().size=Vector2i(1280,720);await prepare_team("hacker",1)
	await click_control(app.phase_button)
	check(is_instance_valid(app.overlay) and app.overlay.find_children("*","TextureButton",true,false).size()==4,"choose button opens all four event cards")
	await click_control(app.overlay.find_children("*","TextureButton",true,false)[0]);await click_button("選擇這張事件")
	check(app.session.round_state=="playing" and app.turn_guide.step_index==1,"actual event selection updates guide")
	await click_control(app.phase_button);await settle(.1);check(not app.turn_guide.visible,"actual submit exits active phase on shortage")
	await settle(3.5);app.advance_round()
	# Isolate guide/notice layout from the separate pre-round purchase decision.
	app.purchase_flow.cancel();app.close_overlay();app.session.begin_round();app.sync_round_ui();await settle(.4)
	check(app.turn_guide.visible and (not app.toast.visible or not app.toast.get_global_rect().intersects(app.turn_guide.get_global_rect())),"new-round draw notice is below reappearing guide")
	await prepare_team("security",1);await click_control(app.phase_button)
	check(app.session.round_state=="playing" and app.session.active_team=="hacker","simulate opponent advances actual opponent selection")
	check(not app.turn_guide.own_turn and not app.session.can_submit(app.session.local_index),"waiting prompt never grants opponent turn input")
	Motion.enabled=false;await prepare_team("hacker",2);check(app.turn_guide.visible and app.turn_guide.modulate.a==1,"reduced motion retains visible waiting message")
	app.show_lobby();check(not app.turn_guide.visible,"lobby clears phase guide")
	await prepare_visible("game1",5);await settle(.1);check(not app.turn_guide.visible,"Game 1 UI unaffected");Motion.enabled=true
	FileAccess.open(OUT+"results.json",FileAccess.WRITE).store_string(JSON.stringify({"checks":results.size(),"failed":failed,"results":results,"physical_touch":false},"  "))
	print("TURN_QA ",results.size()," checks; failures=",failed);get_tree().quit(1 if failed else 0)
