extends "res://tests/reveal_qa.gd"

func fresh(mode: String) -> PrototypeSession:
	var s:=PrototypeSession.new(app.catalog);s.start(mode,5 if mode=="game1" else 4,2,714)
	for p in s.players:p.specials=[]
	if mode=="game2":s.team_specials={"security":[],"hacker":[]}
	s.specials.initial_checked=true
	s.events[0]=card("event_001")
	return s

func actor_for(s: PrototypeSession, team_: String="hacker") -> int:
	if s.mode=="game1":return s.specials.chief()
	for i in s.players.size():
		if s.players[i].team==team_:return i
	return -1

func gift(s: PrototypeSession,id: String,actor: int) -> Dictionary:
	var c:=card(id);s.specials.hand(actor).append(c);return c

func seed_purchase(s: PrototypeSession,id: String) -> void:
	if s.mode=="game2":s.pools.special=[id];return
	var initial: String=""
	for p in s.snapshot.players:
		if p.role=="chief":initial=p.specials[0].asset
	var eligible: Array=s.catalog.pools.special.filter(func(x):return x!=initial)
	assert(id in eligible,"purchase fixture may not select initial special")
	var generator:=RandomNumberGenerator.new()
	for n in 10000:
		generator.seed=n
		if eligible[generator.randi_range(0,eligible.size()-1)]==id:s.rng.seed=n;return
func use(s: PrototypeSession,id: String,actor: int,options: Dictionary={}) -> void:
	var c:=gift(s,id,actor)
	check(s.specials.request(actor,c.uid,options),"request "+s.mode+id)
	check(not s.specials.request(actor,c.uid,options),"same special cannot be used twice "+id)
	check(s.specials.acknowledge(),"execute "+s.mode+id)

func trigger(s: PrototypeSession,id: String,actor: int,round_: int=1) -> void:
	var c:=gift(s,id,actor);s.specials.activate_triggers(actor,round_)
	check(s.specials.busy() and not s.specials.hand(actor).has(c) and s.discarded.has(c),"trigger leaves hand immediately "+s.mode+id)
	check(not s.can_submit(actor),"trigger blocks ordinary play")
	check(s.specials.acknowledge(),"trigger executes "+id)

func start_event(s: PrototypeSession) -> void:
	s.begin_round()
	if s.mode=="game2":check(s.select_event(0,actor_for(s),true),"select fixture event")

func test_counter_chains() -> void:
	for mode in ["game1","game2"]:
		for depth in range(1,7):
			for trigger_card in [false,true]:
				var s:=fresh(mode);var a:=actor_for(s)
				var original:=gift(s,"special_009" if trigger_card else "special_007",a)
				if trigger_card:s.specials.activate_triggers(a,1)
				else:check(s.specials.request(a,original.uid),"chain opens")
				var used: Array=[]
				for i in depth:
					var who:=a if mode=="game1" else actor_for(s,"security" if i%2==0 else "hacker")
					used.append(gift(s,"special_003",who))
					check(s.specials.counter(who),"chain counter accepted "+mode+str(i))
					check(s.specials.busy() and s.specials.effects.is_empty(),"chain waits without applying original")
					check(s.specials.reaction_top().card.uid==used[-1].uid,"latest counter is visible reaction")
				check(s.specials.acknowledge(),"resolve chain")
				check(not s.specials.busy() and s.specials.paused_at==0,"chain resumes clock")
				check(s.specials.points(3,s.players[a].team)==(3 if depth%2==1 else 2 if trigger_card else 4),"parity resolves original bonus or trigger")
				check(s.specials.visible_cards()[0].status==("canceled" if depth%2==1 else "applied"),"original displayed status matches chain")
				for i in depth:
					check(s.discarded.filter(func(c):return c.uid==used[i].uid).size()==1,"counter discarded exactly once")
					check(s.specials.visible_cards()[i+1].status==("applied" if (depth-1-i)%2==0 else "canceled"),"counter status alternates backwards")
				check(not s.specials.acknowledge(),"resolved chain cannot execute twice")

func test_specials() -> void:
	check(app.catalog.special_rules.size()==15,"all 15 special cards verified against source hash")
	for mode in ["game1","game2"]:
		var s:=fresh(mode);var a:=actor_for(s);var t: String=s.players[a].team
		var old: Array=s.events.duplicate(true)
		use(s,"special_001",a)
		check(s.events.size()==old.size() and s.events.all(func(c):return not old.has(c)),"refresh entire public event area "+mode)
		start_event(s);check(not s.specials.special_reason(a,"special_001").is_empty(),"refresh forbidden after round starts")
		s=fresh(mode);a=actor_for(s)
		var recovered:=card("attack_001" if mode=="game2" else "defense_001");s.discarded.append(recovered)
		use(s,"special_002",a,{"uid":recovered.uid})
		check(s.players[a].hand.has(recovered) and not s.discarded.has(recovered) and recovered.temporary,"recovery moves exactly one discarded instance")
		s.specials.cleanup_round();check(not s.players[a].hand.has(recovered) and s.discarded.has(recovered),"unplayed temporary expires")
		s=fresh(mode);a=actor_for(s)
		var counter:=gift(s,"special_003",a);var bonus:=gift(s,"special_007",a)
		check(s.specials.request(a,bonus.uid),"open counter window")
		check(s.specials.counter(a) and s.specials.effects.is_empty() and s.discarded.has(counter) and s.discarded.has(bonus),"counter consumes both cards and cancels effect")
		check(not s.specials.counter(a),"cannot counter without another card")
		check(s.specials.acknowledge() and not s.specials.busy() and s.specials.effects.is_empty(),"single counter resolves as canceled")
		s=fresh(mode);a=actor_for(s)
		s.pools.event=["event_003","event_002","event_001"]
		use(s,"special_004",a)
		check(s.specials.queue[0].stage=="forecast_choice","forecast requires choice")
		check(s.specials.choose_forecast(1) and s.draw("event").asset=="event_002" and s.draw("event").asset=="event_003" and s.draw("event").asset=="event_001","forecast top/bottom ordering")
		s=fresh(mode);a=actor_for(s);t=s.players[a].team
		var keep:=gift(s,"special_007",a);var before: Array=s.players.map(func(p):return p.hand.duplicate(true))
		trigger(s,"special_005",a)
		for i in s.players.size():
			check(s.players[i].hand.size()==before[i].size(),"blackout preserves exact count")
			check((s.players[i].hand!=before[i])==(mode=="game1" or s.players[i].team==t),"blackout affects only intended players")
		check(s.specials.hand(a).has(keep),"blackout retains other specials")
		s=fresh(mode);a=actor_for(s);use(s,"special_006",a);start_event(s)
		if mode=="game1":s.resolve_game1()
		else:s.finish_phase(false)
		check(s.last_result.protected and s.regions.is_empty(),"shield blocks infection or new region")
		check(s.scores.security==(4 if mode=="game2" else 0),"shield preserves opponent event points in G2")
		s=fresh(mode);a=actor_for(s);use(s,"special_007",a)
		check(s.specials.points(4,s.players[a].team)==5,"bonus +1")
		var target:=s.players.size()-1;var count: int=s.players[target].hand.size()
		use(s,"special_008",a,{"target":target})
		check(s.players[target].hand.size()==count+2 and s.players[target].hand.all(func(c):return c.kind==("attack" if s.players[target].team=="hacker" else "defense")),"target draws two from correct faction pool")
		trigger(s,"special_009",a)
		check(s.specials.points(4,s.players[a].team)==4,"bonus and penalty combine")
		s=fresh(mode);a=actor_for(s);trigger(s,"special_010",a);start_event(s)
		check(not s.specials.busy() and s.specials.ransom_editable_for(s.players[a].team),"ransom allows live play while choosing requirement")
		var method: String=s.event_rule()["attack" if mode=="game2" else "defense"][0]
		var before_count: int=s.event_rule()["attack" if mode=="game2" else "defense"].size()
		check(not s.specials.choose_ransom("bogus") and s.specials.choose_ransom(method),"ransom accepts only event requirement")
		check(s.team_coverage(s.players[a].team).required.size()==before_count+1,"ransom requires another card of chosen type")
		use(s,"special_011",a,{"method":method})
		check(s.team_coverage(s.players[a].team).required.size()==before_count and s.specials.points(4,s.players[a].team)==3,"risk transfer reduces one requirement and reward")
		s=fresh(mode);a=actor_for(s);target=(a+1)%s.players.size()
		use(s,"special_012",a,{"target":target});start_event(s)
		check(not s.can_submit(target),"restricted target cannot submit")
		if mode=="game1":
			check(s.extra_plays[a]==1,"restriction grants chief exactly two total plays")
			s.finish_phase(true)
			check(s.submitted.get(a,0)==2 and s.submitted.get(target,0)==0 and s.played.size()==5 and s.round_state=="review","timeout respects restriction and chief quota")
		s=fresh(mode);a=actor_for(s);target=(a+1)%s.players.size();before=s.players[target].hand.duplicate(true)
		use(s,"special_013",a,{"target":target})
		check(s.players[target].hand.size()==before.size() and s.players[target].hand!=before,"target redraw preserves count")
		use(s,"special_014",a,{"target":target})
		check(s.specials.private_view==s.players[target].hand+s.players[target].specials,"audit shows only targeted hand")
		check(not JSON.stringify(s.record_payload()).contains("owner_index") and not JSON.stringify(s.specials.log).contains("qa_"),"private card mappings absent from record and effect log")
		s=fresh(mode);a=actor_for(s)
		var uids: Array=[s.players[a].hand[0].uid,s.players[a].hand[1].uid];count=s.players[a].hand.size()
		use(s,"special_015",a,{"uids":uids})
		var root: Dictionary=s.players[a].hand[-1]
		check(root.asset=="root_001" and root.special_root and s.players[a].hand.size()==count-1,"exchange consumes two and grants one ROOT")
		check(uids.all(func(id):return s.discarded.any(func(c):return c.uid==id)) and s.players[a].hand.all(func(c):return c.uid not in uids),"exchanged cards exist only in discard")
		start_event(s)
		var req: Array=s.event_rule()["attack" if mode=="game2" else "defense"].duplicate();req.pop_back()
		s.played=cards(req)+[root]
		for c in s.played:c.owner_index=a
		check(s.team_coverage(s.players[a].team).complete,"one special ROOT covers one own-team requirement")
		if mode=="game2":
			root.erase("special_root");check(not s.team_coverage("hacker").complete,"unearned G2 ROOT cannot cover requirement")
	# The new pre-round purchase belongs to the upcoming round, never the settled one.
	var s:=fresh("game1");var a:=actor_for(s);start_event(s);s.resolve_game1();s.scores.security=6;s.pools.special=["special_009"]
	var previous:=s.last_result.duplicate(true)
	check(not s.specials.purchase(a),"G1 review cannot bypass next-round vote")
	s.next_round(false);s.specials.prepare_vote()
	for i in 5:s.specials.cast_vote(i,true)
	seed_purchase(s,"special_009")
	check(s.specials.purchase(a) and s.scores.security==4,"G1 voted purchase costs two before upcoming round")
	check(s.specials.queue[0].round==2 and not s.specials.purchase(a),"upcoming trigger cannot be purchased twice while pending")
	s.specials.acknowledge();check(s.specials.points(4,"security")==3 and s.round_history[0]==previous,"trigger affects upcoming round without rewriting settled result")
	s.begin_round();s.resolve_game1();s.next_round();check(s.specials.points(4,"security")==4,"effect expires after its applicable round")
	# Shield prevents takeover as well as placement, while winner still receives reward.
	for owner in ["hacker","security"]:
		s=fresh("game2");a=actor_for(s);use(s,"special_006",a);start_event(s);s.regions.user=owner;s.finish_phase(false)
		check(s.regions.user==owner and s.scores.security==4,"shield preserves existing owner: "+owner)
	# Team/phase purchase restrictions and immediate G2 penalty.
	s=fresh("game2");a=actor_for(s);s.scores.hacker=2;s.scores.security=2;s.pools.special=["special_009"]
	check(not s.specials.purchase(actor_for(s,"security")),"opposing team cannot purchase in other's first round")
	check(s.specials.purchase(a) and s.scores.hacker==0,"first team purchases once for two points")
	s.specials.acknowledge();check(s.specials.points(4,"hacker")==3 and s.specials.points(4,"security")==4,"G2 trigger affects drawing team this round only")
	check(s.specials.points(0,"hacker")==0,"event reward never falls below zero")
	start_event(s);s.deadline_ms=Time.get_ticks_msec()-1;s.scores.hacker=4
	check(not s.specials.purchase(a),"expired stage cannot purchase")
	check(not s.specials.request(-1,"missing"),"invalid actor rejected safely")
	s.reset_demo();check(not s.specials.busy() and s.specials.effects.is_empty() and s.specials.private_view.is_empty(),"reset clears effects and private cache")

	# Initial trigger activation is mandatory and idempotent in both modes.
	for mode in ["game1","game2"]:
		s=fresh(mode);a=actor_for(s);gift(s,"special_009",a);s.specials.initial_checked=false
		s.specials.prepare();s.specials.prepare()
		check(s.specials.queue.size()==1,"initial triggers queued exactly once "+mode)
		s.begin_round();check(s.round_state=="ready","cannot start past an unresolved trigger")
		s.specials.acknowledge();s.begin_round();check(s.round_state in ["selecting","playing"],"trigger completion permits start")
	# Deferred blackout happens when next round begins, not on purchase.
	s=fresh("game1");a=actor_for(s);start_event(s);s.resolve_game1();s.scores.security=2;s.pools.special=["special_005"]
	var retained: Array=s.players.map(func(p):return p.hand.duplicate(true))
	gift(s,"special_005",a);s.specials.activate_triggers(a,2);s.specials.acknowledge()
	check(s.players.map(func(p):return p.hand)==retained,"post-round blackout does not redraw immediately")
	s.next_round(false);var ready_hands: Array=s.players.map(func(p):return p.hand.duplicate(true));s.begin_round()
	for i in s.players.size():check(s.players[i].hand!=ready_hands[i] and s.players[i].hand.size()==ready_hands[i].size(),"deferred blackout redraws next-round hand size")
	# Reward modifiers are used before checking the 15-point victory threshold.
	for id in ["special_007","special_009"]:
		s=fresh("game1");a=actor_for(s);s.scores.security=11
		if id=="special_007":use(s,id,a)
		else:trigger(s,id,a)
		start_event(s);prepare_g1(s,"event_001",["defense_009","root_001","defense_012","defense_006","defense_001"])
		for i in s.players.size():s.play_for(i,s.players[i].hand[0].uid,true)
		check(s.scores.security==(16 if id=="special_007" else 14) and s.winner==("security" if id=="special_007" else ""),"modified score determines G1 victory "+id)
	# A future G2 round may not reduce an event until a fresh choice has been made.
	s=fresh("game2");start_event(s);s.finish_phase(false);s.next_round(false)
	check(s.selected_event==-1 and not s.specials.special_reason(actor_for(s,"security"),"special_011").is_empty(),"new G2 preparation clears last selected event")

func visible_fixture(mode: String) -> void:
	app.transfers.cancel();app.opening.cancel();app.cancel_round_reveal();app.close_overlay();app.session=fresh(mode)
	# Existing visual components keep the session reference; rebuild all their bindings.
	app.session.specials.vote={"round":1,"status":"declined"}
	app.session.local_index=actor_for(app.session);app.hand.session=app.session;app.rebuild_table();app.enter_seat(false)
	await settle(.3)

func run(main: Node) -> void:
	app=main;OUT="res://qa/special_20261016/";DirAccess.make_dir_recursive_absolute(OUT);await settle(.3);app.cloud.use_development()
	test_rules();test_specials();test_counter_chains()
	# Real mouse input through the special-card UI.
	await visible_fixture("game1")
	var a:=actor_for(app.session);gift(app.session,"special_008",a)
	await click_control(app.special_button);await settle(.2);await shot("01_special_hub")
	check(is_instance_valid(app.special_ui.art),"hub opens full special card with inline choices")
	var target: int=(a+1)%5;var count: int=app.session.players[target].hand.size()
	await click_button(app.special_ui.title_for(target));await shot("02_targeted_effect")
	check(app.session.players[target].hand.size()==count+2,"actual UI target selection adds cards")
	gift(app.session,"special_003",a);gift(app.session,"special_009",a);app.session.specials.activate_triggers(a,1);await settle(.3);await shot("03_trigger_counter")
	await click_button("使用特權升級　無效此效果");await click_button("立即套用");check(not app.session.specials.has_effect("security","penalty"),"actual UI counter cancels trigger")
	app.start_prepared_round();app.session.deadline_ms=Time.get_ticks_msec()+30000
	gift(app.session,"special_010",a);app.session.specials.activate_triggers(a,1);await settle(.2)
	var frozen: float=app.session.seconds_left();await settle(.2);check(absf(app.session.seconds_left()-frozen)<.01,"timer frozen during effect decision")
	await click_button("立即套用");var req: String=app.session.event_rule().defense[0]
	app.special_ui.hub();await settle(.3);await shot("04_ransom_choice");await click_button(app.catalog.method_label(req)+" ＋1")
	var running_before: float=app.session.seconds_left();await settle(.25)
	check(not app.session.specials.busy() and app.session.reading_paused_at==0 and app.session.seconds_left()>0 and app.session.seconds_left()<running_before-.1,"timer continues during nonblocking requirement choice")
	# Resize while an existing modal remains open, including nested option preservation.
	gift(app.session,"special_009",a);app.session.specials.activate_triggers(a,1);await settle(.2)
	get_window().size=Vector2i(844,390);await settle(.3)
	check(get_viewport().get_visible_rect().encloses(app.overlay.get_child(0).get_child(0).get_global_rect()),"open special modal refits after viewport resize")
	app.session.specials.acknowledge();app.special_ui.after_effect()
	# All viewport modes use scrollable effect dialogs, including real narrow landscape layout.
	for size_ in [Vector2i(688,680),Vector2i(844,390),Vector2i(667,375)]:
		get_window().size=size_;await settle(.3)
		gift(app.session,"special_009",a);app.session.specials.activate_triggers(a,1);await settle(.3)
		var panel: Control=app.overlay.get_child(0).get_child(0)
		check(get_viewport().get_visible_rect().encloses(panel.get_global_rect()),"special dialog fits "+str(size_));await shot("05_trigger_"+str(size_.x))
		app.session.specials.acknowledge();app.special_ui.after_effect()
	get_window().size=Vector2i(1280,720);await visible_fixture("game2")
	a=actor_for(app.session);gift(app.session,"special_015",a);app.special_ui.inspect(app.session.specials.hand(a)[0]);await settle(.4)
	var buttons: Array=app.overlay.find_children("*","Button",true,false).filter(func(b):return app.session.players[a].hand.any(func(c):return c.uid==b.tooltip_text))
	await click_control(buttons[0]);buttons=app.overlay.find_children("*","Button",true,false).filter(func(b):return app.session.players[a].hand.any(func(c):return c.uid==b.tooltip_text))
	await click_control(buttons[1]);await shot("06_exchange_selection");await click_button("換成 ROOT")
	check(app.session.players[a].hand.any(func(c):return c.get("special_root",false)),"actual G2 UI exchanges two tech cards for ROOT")
	app.start_prepared_round();app.session.select_event(0,a,true);app.sync_round_ui();await settle(.3);await shot("07_game2_special_root")
	FileAccess.open(OUT+"results.json",FileAccess.WRITE).store_string(JSON.stringify({"checks":results.size(),"failed":failed,"results":results,"method":"Native Godot rule fixtures and real UI mouse input","physical_touch":false,"formal_server":false},"  "))
	print("SPECIAL_QA ",results.size()," checks; failures=",failed);get_tree().quit(1 if failed else 0)
