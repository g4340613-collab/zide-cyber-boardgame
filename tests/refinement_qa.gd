extends "res://tests/special_qa.gd"
func run(main: Node) -> void:
	app=main;OUT="res://qa/refinement_20261018/";DirAccess.make_dir_recursive_absolute(OUT);app.cloud.use_development();await settle(.3)
	test_rules();test_specials()
	# Uniform catalog-based purchase survives deck exhaustion, triggers and reset.
	check(app.catalog.pools.special.size()==15,"all fifteen special designs are in source catalog")
	for seed_ in 50:
		var s:=PrototypeSession.new(app.catalog);s.start("game1",5,2,seed_)
		var initial: String=s.snapshot.players[s.specials.chief()].specials[0].asset
		s.pools.special=[initial];s.specials.prepare()
		for i in 30:
			var c:=s.purchase_special_card();check(c.asset!=initial and c.asset in app.catalog.pools.special,"purchase excludes starting special even when deck contains only it")
		s.reset_demo();check(s.purchase_special_card().asset!=initial,"reset preserves initial-card exclusion")
	var s:=fresh("game1");var seen: Dictionary={}
	for i in 1000:seen[s.purchase_special_card().asset]=true
	check(seen.size()==14,"all fourteen eligible designs remain reachable")
	# Ransom is not a blocking queue; two choices replace rather than accumulate.
	for mode in ["game1","game2"]:
		s=fresh(mode);var a:=actor_for(s);var t: String=s.players[a].team
		trigger(s,"special_010",a);start_event(s)
		var methods: Array=s.event_rule()["attack" if t=="hacker" else "defense"]
		check(not s.specials.busy() and s.can_submit(a),"ransom does not prevent play "+mode)
		check(s.specials.choose_ransom(methods[0]) and s.specials.choose_ransom(methods[-1]),"choice can be changed while time remains "+mode)
		check(s.specials.requirements(methods,t).size()==methods.size()+1,"changing selection never stacks extra requirements")
		s.deadline_ms=Time.get_ticks_msec()-1
		check(not s.specials.choose_ransom(methods[0]),"expired choice rejected")
		s.specials.finalize_requirements(t);check(not s.specials.choose_ransom(methods[0]),"finalized choice cannot be rewritten")
		s=fresh(mode);a=actor_for(s);t=s.players[a].team;trigger(s,"special_010",a);start_event(s)
		s.deadline_ms=Time.get_ticks_msec()-1;s.expire_round()
		var effect: Dictionary=s.specials.effects.filter(func(e):return e.effect=="ransom")[0]
		check(effect.has("method") and effect.locked,"unselected requirement is assigned before timeout settlement "+mode)
	# All five can submit before the extra requirement is selected, without forcing immediate settlement.
	s=fresh("game1");trigger(s,"special_010",actor_for(s));start_event(s)
	for i in 5:s.play_for(i,s.players[i].hand[0].uid)
	check(s.round_state=="playing" and s.all_required_submitted(),"all cards can be submitted while extra requirement remains changeable")
	check(s.specials.choose_ransom(s.event_rule().defense[0]),"selection still available after all submissions before deadline")
	s.finish_phase(false);check(s.round_state in ["review","finished"],"explicit reveal completes the round")
	# First round bypasses the insufficient-score modal; subsequent rounds keep it for five seconds.
	get_window().size=Vector2i(1280,720)
	for mode in ["game1","game2"]:
		await visible_fixture(mode);app.session.specials.vote.clear();app.purchase_flow.show()
		check(app.session.round_state==("playing" if mode=="game1" else "selecting") and not is_instance_valid(app.overlay),"first round starts without insufficient modal "+mode)
		app.session.round_number=2;app.session.round_state="ready";app.session.specials.vote.clear();app.purchase_flow.show();await settle(2.1)
		check(app.session.round_state=="ready" and is_instance_valid(app.overlay),"insufficient modal still shown after two seconds "+mode)
		await shot("01_insufficient_"+mode);await settle(2.5)
		check(app.session.round_state=="ready","five-second message not dismissed early "+mode)
		await settle(.6);check(app.session.round_state in ["playing","selecting"],"message automatically starts round after five seconds")
	# A pre-round-only opening card retains a usable preparation window without an insufficient message.
	for mode in ["game1","game2"]:
		await visible_fixture(mode);var opener: int=app.session.specials.purchasing_actor()
		gift(app.session,"special_001",opener);app.session.specials.vote.clear();app.purchase_flow.show();await settle(.3)
		check(app.session.round_state=="ready" and app.special_ui.art.texture_normal==app.catalog.texture("special_001"),"opening pre-round card remains usable without insufficient modal "+mode)
		check(app.session.specials.special_reason(opener,"special_001").is_empty(),"opening card has legal use window "+mode)
		await click_button("開始本輪");check(app.session.round_state in ["playing","selecting"],"opening card can be retained by starting round")
	# Actual card UI, responsive proportions, fixed footer, actual play action.
	for mode in ["game1","game2"]:
		await visible_fixture(mode);app.start_prepared_round()
		if mode=="game2":app.session.select_event(0,app.session.local_index,true)
		app.session.deadline_ms=Time.get_ticks_msec()+300000
		var card_: Dictionary=app.session.players[app.session.local_index].hand[0]
		app.open_card(card_);await settle(.4)
		for size_ in [Vector2i(1280,720),Vector2i(793,680),Vector2i(844,390),Vector2i(667,375)]:
			get_window().size=size_;await settle(.35)
			check(get_viewport().get_visible_rect().encloses(app.overlay.get_child(0).get_child(0).get_global_rect()),"card comparison fits "+mode+str(size_))
			await shot("02_cards_"+mode+str(size_.x))
		await click_button("放回");check(not is_instance_valid(app.overlay),"return restores hand")
		app.open_card(card_);await settle(.4);await click_button("出牌")
		check(not app.session.players[app.session.local_index].hand.has(card_) and app.session.played.any(func(c):return c.uid==card_.uid),"actual redesigned play button moves exactly one card")
	# Clear special text sections plus real live choice / re-choice.
	get_window().size=Vector2i(1280,720);await visible_fixture("game1");app.start_prepared_round()
	var a:=actor_for(app.session);gift(app.session,"special_010",a);app.session.specials.activate_triggers(a,1);app.session.specials.acknowledge();app.special_ui.hub();await settle(.4)
	var remaining: float=app.session.seconds_left();await settle(.4);check(app.session.seconds_left()<remaining,"special choice UI does not pause play timer")
	await shot("03_special_sections")
	var methods: Array=app.session.event_rule().defense
	await click_button(app.catalog.method_label(methods[0])+" ＋1")
	await click_button(app.catalog.method_label(methods[-1])+" ＋1")
	check(app.session.specials.effects[0].method==methods[-1],"actual UI changes requirement during play")
	get_window().size=Vector2i(667,375);await settle(.35);await shot("04_special_landscape")
	check(get_viewport().get_visible_rect().encloses(app.overlay.get_child(0).get_child(0).get_global_rect()),"sectioned special panel fits landscape")
	# Lottery: only the local role is visible; the public chief appears only after seating.
	get_window().size=Vector2i(1280,720);app.show_lobby();app.choose_mode("game1");app.start_lottery();await settle(.2)
	var chief: int=app.session.specials.chief();var other: int=(chief+1)%5
	app.session.local_index=other
	app.reveal_draw(app.draw_buttons[0],"展示席\n資安長",chief)
	check(app.draw_buttons[0].get_node("RoleFace").get_meta("asset")=="" and not app.draw_buttons[0].tooltip_text.contains("資安長"),"chief face and tooltip remain hidden at lottery")
	await shot("05_hidden_chief_lottery")
	app.rebuild_table();app.enter_seat();await settle(.2)
	check(app.session.public_role(chief)=="資安長","chief becomes public after seating")
	app.purchase_flow.cancel();app.show_lobby()
	FileAccess.open(OUT+"results.json",FileAccess.WRITE).store_string(JSON.stringify({"checks":results.size(),"failed":failed,"results":results,"method":"Godot rules and rendered mouse-driven UI","physical_touch":false},"  "))
	print("REFINEMENT_QA ",results.size()," checks; failures=",failed);get_tree().quit(1 if failed else 0)
