extends "res://tests/special_qa.gd"
func setup_opening(mode: String, special: String="special_007", nonchief: bool=false) -> void:
	app.show_lobby();app.session=fresh(mode);app.session.specials.initial_checked=false
	var owner:=actor_for(app.session);app.session.local_index=(owner+1)%5 if nonchief else owner
	app.hand.session=app.session;gift(app.session,special,owner)
	app.rebuild_table();app.enter_seat();await settle(.1)
func run(main: Node) -> void:
	app=main;OUT="res://qa/transfers_20261022/";DirAccess.make_dir_recursive_absolute(OUT);app.cloud.use_development();Motion.enabled=true;await settle(.3)
	get_window().size=Vector2i(793,678)
	for mode in ["game1","game2"]:
		await setup_opening(mode,"special_007",mode=="game1")
		var owner:=actor_for(app.session);var special_uid: String=app.session.specials.hand(owner)[0].uid
		var before: Array=app.session.players[app.session.local_index].hand.duplicate(true)
		check(app.opening.phase=="dealing" and not is_instance_valid(app.overlay),"opening flies before introduction "+mode)
		check(not app.session.specials.initial_checked and app.session.deadline_ms==0,"no trigger or clock before flight")
		var flying: Array=app.hand.card_nodes.filter(func(n):return n.has_meta("deal"))
		check(flying.size()==before.size()+1,"all technical cards plus team special fly")
		for n in flying:check(n.get_meta("deal").start==app.tabletop.draw_origin(n.get_meta("card").kind),"correct source pool "+n.get_meta("card").kind)
		check(flying.any(func(n):return n.get_meta("card").uid==special_uid),"special card has flight instance")
		await settle(1.15);await shot("01_opening_flight_"+mode)
		await settle(1.25);check(app.opening.phase=="intro" and is_instance_valid(app.overlay),"introduction opens after arrival")
		check(app.session.players[app.session.local_index].hand==before,"animation does not draw twice")
		await shot("02_after_flight_intro_"+mode)
		await click_button("了解 · 繼續");await settle(.3)
		check(not app.opening.active and app.session.seconds_left()>28,"full clock only after introduction")
		if mode=="game1":check(app.session.special_hand().is_empty() and not app.hand.card_nodes.any(func(n):return n.get_meta("card").uid==special_uid),"non-chief preview never transfers ownership")
	# Initial blackout: first deal, ten-second explanation, discard, replacement deal.
	await setup_opening("game1","special_005")
	await settle(2.3);check(app.session.specials.busy() and not app.transfers.active,"trigger introduction waits until initial flight ends")
	await settle(8.8);check(app.session.specials.busy() and not app.transfers.active,"ten-second introduction preserved")
	await settle(1.3);check(app.transfers.active and app.transfers.phase=="discarding","blackout discards initial hand after introduction")
	await shot("03_blackout_discard");await settle(1.05);await shot("04_blackout_redraw");await settle(2.5)
	check(not app.opening.active and not app.transfers.active and app.session.seconds_left()>27,"blackout replacement finishes before live clock")
	# Target redraw for both games: preserve specials, new identities, exact count, timer pause.
	for mode in ["game1","game2"]:
		await visible_fixture(mode);app.start_prepared_round();await settle(.2)
		var actor:=actor_for(app.session);var local: int=app.session.local_index
		var keep:=gift(app.session,"special_007",actor);var redraw:=gift(app.session,"special_013",actor)
		app.hand.refresh(false);await settle(.2)
		var before: Array=app.session.players[local].hand.duplicate(true);var left: float=app.session.seconds_left()
		app.special_ui.actor=actor;app.special_ui.request(redraw,{"target":local});await settle(.2)
		check(app.transfers.active and app.transfers.phase=="discarding","redraw starts outbound animation "+mode)
		check(not app.session.can_submit(local),"cannot play during redraw")
		check(app.hand.card_nodes.all(func(n):return n.get_meta("card").kind=="special"),"old technical cards leave fan, specials remain")
		check(before.all(func(c):return app.session.discarded.any(func(d):return d.uid==c.uid)),"old cards logically discarded exactly once")
		await shot("05_redraw_discard_"+mode);await settle(1.0)
		check(app.transfers.phase=="drawing","incoming starts after outgoing")
		await shot("06_redraw_incoming_"+mode);await settle(2)
		check(not app.transfers.active and app.session.seconds_left()>left-1.0,"animation time restored to live clock")
		check(app.session.specials.hand(actor).has(keep),"other specials retained")
		check(app.session.players[local].hand.size()==before.size() and app.session.players[local].hand.all(func(c):return not before.any(func(d):return d.uid==c.uid)),"same count new cards, no duplicates")
		check(app.hand.card_nodes.filter(func(n):return n.get_meta("card").kind!="special").size()==before.size(),"one mesh per new technical card")
		check(app.session.specials.redraws.is_empty() and app.session.specials.animation_paused_at==0,"presentation queue and pause cleared")
	# Game 2 blackout animates only its own team, preserving opposing hands and all other specials.
	await visible_fixture("game2");app.start_prepared_round();await settle(.1)
	var blackout_actor:=actor_for(app.session)
	var prior_hands: Array=app.session.players.map(func(p):return p.hand.duplicate(true))
	var retained_special:=gift(app.session,"special_007",blackout_actor)
	gift(app.session,"special_005",blackout_actor);app.hand.refresh(false)
	app.session.specials.activate_triggers(blackout_actor,1);app.session.specials.acknowledge();app.special_ui.after_effect();await settle(.2)
	check(app.transfers.active and app.transfers.hidden_hands.size()==1,"G2 blackout hides only affected teammate hand")
	for i in app.session.players.size():
		check((app.session.players[i].hand!=prior_hands[i])==(app.session.players[i].team=="hacker"),"G2 blackout changes only drawing team")
	await settle(3);check(app.session.specials.hand(blackout_actor).has(retained_special),"G2 blackout retains other specials after flight")
	# Deferred blackout runs through the same animation before begin_round starts its timer.
	await visible_fixture("game1")
	app.session.specials.effects.append({"uid":"deferred_test","asset":"special_005","effect":"blackout","round":1,"team":"security","actor":actor_for(app.session),"applied":false})
	var old_hand: Array=app.session.players[app.session.local_index].hand.duplicate(true)
	app.start_prepared_round();await settle(.2)
	check(app.transfers.active and app.session.round_state=="ready" and app.session.deadline_ms==0,"deferred redraw animates before starting turn")
	var replacement: Array=app.session.players[app.session.local_index].hand.duplicate(true)
	await settle(3)
	check(not app.transfers.active and replacement==app.session.players[app.session.local_index].hand and replacement!=old_hand,"begin_round does not apply deferred redraw twice")
	check(app.session.seconds_left()>28,"deferred animation preserves full initial clock")
	# Opponent target stays private and does not replace the local hand.
	await visible_fixture("game2");app.start_prepared_round();await settle(.1)
	var actor:=actor_for(app.session);var other: int=(actor+1)%4
	var before: Array=app.session.players[actor].hand.duplicate(true)
	var redraw:=gift(app.session,"special_013",actor);app.hand.refresh(false)
	app.special_ui.actor=actor;app.special_ui.request(redraw,{"target":other});await settle(.2)
	check(app.transfers.root.get_children().all(func(n):return n.material_override.albedo_texture==app.catalog.back("attack" if app.session.players[other].team=="hacker" else "defense") and n.get_node("CardBack").material_override.albedo_texture==n.material_override.albedo_texture),"other seat uses only back textures")
	await settle(3);check(app.session.players[actor].hand==before,"target redraw leaves local hand intact")
	# Leaving mid-animation invalidates the continuation, including its eventual sync.
	redraw=gift(app.session,"special_013",actor);app.special_ui.request(redraw,{"target":actor});await settle(.15)
	app.show_lobby();await settle(3)
	check(not app.entered and not app.transfers.active and not is_instance_valid(app.transfers.root),"exit cancels animation and frees visual cards")
	check(not is_instance_valid(app.overlay),"old callback cannot reopen UI after exit")
	# Reduced motion uses the same logical result and clears animation nodes.
	await visible_fixture("game1");Motion.enabled=false;app.start_prepared_round();actor=actor_for(app.session)
	redraw=gift(app.session,"special_013",actor);app.special_ui.actor=actor;app.special_ui.request(redraw,{"target":actor});await settle(.2)
	check(not app.transfers.active and app.hand.card_nodes.size()==app.session.players[actor].hand.size(),"reduced motion completes without leftover cards")
	Motion.enabled=true;app.show_lobby()
	FileAccess.open(OUT+"results.json",FileAccess.WRITE).store_string(JSON.stringify({"checks":results.size(),"failed":failed,"results":results,"physical_touch":false},"  "))
	print("TRANSFER_QA ",results.size()," checks; failures=",failed);get_tree().quit(1 if failed else 0)
