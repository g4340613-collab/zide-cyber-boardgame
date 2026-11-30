extends Node
var OUT: String="res://qa/ui_20261011/rules/" if OS.get_cmdline_user_args().has("--ui-regression") else "res://qa/rules_20261009/"
const Resolver=preload("res://scripts/rule_resolver.gd")
var app: Node
var results: Array=[]
var failed:=0
var uid:=0

func check(ok: bool, label: String) -> void:
	results.append({"test":label,"passed":ok})
	if not ok:failed+=1;push_error("RULE_QA: "+label)

func card(id: String) -> Dictionary:
	uid+=1
	return {"uid":"qa_%d"%uid,"asset":id,"kind":"defense" if id=="root_001" else id.get_slice("_",0)}

func cards(ids: Array) -> Array:
	return ids.map(func(id):return card(id))

func settle(seconds: float=.15) -> void:
	await get_tree().create_timer(seconds).timeout

func shot(name_: String) -> void:
	await get_tree().process_frame;RenderingServer.force_draw()
	get_viewport().get_texture().get_image().save_png(OUT+name_+".png")

func click_button(text_: String) -> void:
	text_=text_.replace(" · ","　").replace("；","。")
	await settle()
	var matches: Array=app.overlay.find_children("*","Button",true,false).filter(func(b):return b.text==text_)
	check(not matches.is_empty(),"visible button: "+text_)
	if matches.is_empty():return
	var parent: Node=matches[0].get_parent()
	while parent!=null:
		if parent is ScrollContainer:parent.ensure_control_visible(matches[0]);await settle(.1)
		parent=parent.get_parent()
	var pos: Vector2=matches[0].get_global_rect().get_center()
	for pressed in [true,false]:
		var event:=InputEventMouseButton.new();event.position=pos;event.global_position=pos;event.button_index=MOUSE_BUTTON_LEFT;event.pressed=pressed
		Input.parse_input_event(event);await get_tree().process_frame
	await settle()

func prepare_g1(s: PrototypeSession, event: String, ids: Array) -> void:
	s.events=[card(event)];s.selected_event=0
	for i in s.players.size():s.players[i].hand=[card(ids[i%ids.size()])]

func g1(s: PrototypeSession, event: String, ids: Array) -> void:
	prepare_g1(s,event,ids)
	for i in s.players.size():s.play_for(i,s.players[i].hand[0].uid,true)

func choose(s: PrototypeSession, event: String) -> void:
	s.events[0]=card(event)
	var actor:=0
	while s.players[actor].team!=s.active_team:actor+=1
	check(s.select_event(0,actor,true),"first faction selects event")

func submit_team(s: PrototypeSession, ids: Array) -> void:
	var members: Array=[]
	for i in s.players.size():
		if s.players[i].team==s.active_team:members.append(i)
	for i in ids.size():
		var index: int=members[i%members.size()]
		var c:=card(ids[i]);s.players[index].hand.append(c)
		check(not s.play_for(index,c.uid,true).is_empty(),"active team technical contribution accepted")

func g2_winner(s: PrototypeSession, event: String, team: String) -> void:
	choose(s,event)
	var rule: Dictionary=s.catalog.card_rule(event)
	submit_team(s,rule["attack" if s.active_team=="hacker" else "defense"])
	s.finish_phase(false)
	check(s.round_stage=="response","complete first side advances to response")
	if s.active_team==team:submit_team(s,rule["attack" if team=="hacker" else "defense"])
	s.finish_phase(false)
	check(s.last_result.winning_team==team,"requested winner derived from both coverage checks")

func test_rules() -> void:
	var cat: AssetCatalog=app.catalog
	check(cat.rules.events.size()==45 and cat.rules.technical.size()==24,"all 45 events and 24 techniques have reviewed metadata")
	for id in cat.rules.events:
		var rule: Dictionary=cat.card_rule(id)
		check(rule.score>=1 and rule.score<=4 and cat.room.regions.any(func(r):return r.id==rule.region),"event has valid score and CDM region: "+id)
		for kind in ["attack","defense"]:
			var required: Array=rule[kind]
			check(required.all(func(k):return cat.rules.technical.has(k) and cat.rules.technical[k].kind==kind),"verified requirement references correct technical pool: "+id+kind)
			check(Resolver.coverage(required,cards(required)).complete,"exact coverage succeeds: "+id+kind)
			check(Resolver.coverage(required,cards(required+[kind+"_001"])).complete,"extra technique permitted: "+id+kind)
			for i in required.size():
				var short:=required.duplicate();short.remove_at(i)
				var result:=Resolver.coverage(required,cards(short))
				check(not result.complete and result.missing.size()==1,"each missing occurrence fails: "+id+kind+str(i))
				if kind=="defense":check(Resolver.coverage(required,cards(short+["root_001"]),true).complete,"one ROOT fills one defense: "+id+str(i))
	check(not Resolver.coverage(["defense_009","defense_009"],cards(["defense_009"])).complete,"repeated method requires two real cards")
	check(not Resolver.coverage(["defense_001","defense_002"],cards(["root_001"]),true).complete,"one ROOT cannot fill two requirements")
	check(not Resolver.coverage(["attack_001"],cards(["root_001"]),false).complete,"raw resolver rejects ROOT when substitution is explicitly disabled")
	check(Resolver.coverage(["defense_001","defense_002"],cards(["root_001","defense_001"]),true).complete,"ordinary method matched before ROOT independent of card order")
	var s:=PrototypeSession.new(cat)
	var configs: Array=[["game1",5,2],["game2",4,2],["game2",5,2],["game2",5,3],["game2",6,3]]
	for cfg in configs:
		for seed_id in 40:
			s.start(cfg[0],cfg[1],cfg[2],seed_id);s.specials.initial_checked=true
			var appearances: Dictionary={};var teams: Dictionary={}
			for p in s.players:
				appearances[p.appearance]=true;teams[p.role]=int(teams.get(p.role,0))+1
				var quota: int=5 if cfg[0]=="game1" else (6 if s.players.filter(func(x):return x.team==p.team).size()==2 else 4)
				check(p.hand.size()==quota,"mode starting quota")
				check(p.hand.all(func(c):return c.kind==("attack" if p.team=="hacker" else "defense")),"team technique pool is separate")
				if cfg[0]=="game2":check(p.hand.all(func(c):return c.asset!="root_001"),"no ROOT in Game2 tech decks")
			check(appearances.size()==cfg[1],"unique character assignment")
			if cfg[0]=="game2":check(teams.security==cfg[2] and s.team_specials.security.size()==1 and s.team_specials.hacker.size()==1,"both five-player splits and shared specials")
	# Score / infections / extra cards / ROOT / one-card limit / hidden identities / idempotence.
	s.start("game1",5,2,19);s.specials.initial_checked=true;s.begin_round()
	check(s.players.filter(func(p):return p.role!="chief").size()==4,"Game1 four unrevealed roles before end")
	prepare_g1(s,"event_001",["defense_009","root_001","defense_012","defense_006","defense_001"])
	var first: Dictionary=s.players[0].hand[0]
	s.players[0].hand.append(card("defense_003"))
	check(not s.play_for(0,first.uid,true).is_empty(),"first G1 play accepted")
	check(s.play_for(0,s.players[0].hand[0].uid,true).is_empty(),"second G1 play rejected")
	for i in range(1,5):s.play_for(i,s.players[i].hand[0].uid,true)
	check(s.round_state=="review" and s.scores.security==4 and s.regions.is_empty(),"five submissions automatically resolve success +4 without infection")
	check(s.last_result.defense.substituted==["defense_009"],"ROOT covers the missing duplicate defense")
	s.expire_round();s.resolve_game1();check(s.scores.security==4 and s.round_history.size()==1,"repeat settlement cannot duplicate points")
	var kept: Array=s.players.map(func(p):return p.hand.duplicate(true))
	s.next_round()
	for i in s.players.size():check(s.players[i].hand.slice(0,kept[i].size())==kept[i] and s.players[i].hand.size()==kept[i].size()+1,"G1 keeps originals and appends one draw")
	g1(s,"event_001",["defense_001"])
	check(s.scores.security==4 and s.control_count("hacker")==1,"failure gains no score and infects one area")
	s.next_round();g1(s,"event_001",["defense_001"])
	check(s.control_count("hacker")==1 and s.winner.is_empty(),"repeated infected area does not count twice")
	s.next_round();g1(s,"event_002",cat.card_rule("event_002").defense+["defense_001"])
	check(s.scores.security==8 and s.control_count("hacker")==1,"success does not heal or add infection")
	s.next_round();g1(s,"event_003",["defense_001"])
	s.next_round();g1(s,"event_005",["defense_004"])
	check(s.round_state=="finished" and s.winner=="insider" and s.control_count("hacker")==3,"third distinct infection ends match for insiders")
	check(s.players.size()==5 and range(5).all(func(i):return s.public_role(i)!="身分未揭露"),"all Game1 identities revealed only after match end")
	var stopped_round:=s.round_number;var total:=s.actions.size();s.next_round();s.expire_round()
	check(s.round_number==stopped_round and s.actions.size()==total and not s.can_submit(0),"finished match locks draws timer and submissions")
	var payload:=s.record_payload()
	check(not payload.has("winner") and not payload.has("scores") and not payload.has("status") and not payload.has("verified"),"cloud test payload cannot declare a formal win")
	s.reset_demo();check(s.scores.security==0 and s.regions.is_empty() and s.winner.is_empty() and s.round_history.is_empty(),"reset clears scores infection history winner")
	check(range(5).filter(func(i):return s.public_role(i)=="身分未揭露").size()==4,"reset re-hides secret identities")
	s.begin_round()
	for event in ["event_001","event_002","event_003","event_006"]:
		g1(s,event,cat.card_rule(event).defense+["defense_001"])
		if s.round_state=="review":s.next_round()
	check(s.scores.security==15 and s.winner=="security" and s.round_state=="finished","Game1 exactly 15 points ends match for security")
	# Every normal response branch plus unconditional first-side failure on odd/even rounds.
	for first_team in ["hacker","security"]:
		for response_complete in [true,false]:
			s.start("game2",4,2,7);s.specials.initial_checked=true
			s.round_number=1 if first_team=="hacker" else 2;s.begin_round();choose(s,"event_001")
			var rule: Dictionary=cat.card_rule("event_001")
			submit_team(s,rule["attack" if first_team=="hacker" else "defense"]);s.finish_phase(false)
			check(s.active_team==s.other_team(first_team) and s.seconds_left()>29,"response gets fresh clock and opposing team")
			if response_complete:submit_team(s,rule["attack" if s.active_team=="hacker" else "defense"])
			s.finish_phase(false)
			var winning: String=s.other_team(first_team) if response_complete else first_team
			check(s.last_result.winning_team==winning and s.scores[winning]==4 and s.regions.user==winning,"normal response branch: "+first_team+str(response_complete))
			s.finish_phase();s.expire_round();check(s.round_history.size()==1 and s.scores[winning]==4,"Game2 result idempotent")
		s.start("game2",4,2,17);s.specials.initial_checked=true;s.round_number=1 if first_team=="hacker" else 2;s.begin_round();choose(s,"event_001")
		var short: Array=cat.card_rule("event_001")["attack" if first_team=="hacker" else "defense"].duplicate();short.pop_back()
		submit_team(s,short);s.finish_phase(false)
		check(s.round_state=="review" and s.last_result.reason=="first_shortage" and s.last_result.response.is_empty(),"chosen-event shortage immediately awards opponent without response: "+first_team)
		check(s.regions.user==s.other_team(first_team),"first shortage also awards control")
	# Seizure, retained ownership points, current rather than historical controls, event replacement.
	s.start("game2",6,3,27);s.specials.initial_checked=true;s.begin_round()
	for plan in [["event_001","hacker"],["event_004","security"],["event_001","hacker"],["event_001","security"],["event_005","hacker"],["event_003","security"]]:
		g2_winner(s,plan[0],plan[1])
		if s.round_number==3:check(s.control_count("hacker")==1 and s.scores.hacker==8,"same owner only receives points, no duplicated control")
		if s.round_number==4:check(s.regions.user=="security" and s.control_count("hacker")==0 and s.control_count("security")==2,"opponent seizes area from previous owner")
		if s.round_number==5:check(s.winner.is_empty() and s.control_count("hacker")==1,"historical controls are not counted toward victory")
		if s.round_state=="review":
			var events_before: Array=s.events.duplicate(true);var hands_before: Array=s.players.map(func(p):return p.hand.duplicate(true));var old_team:=s.first_team
			s.next_round()
			check(s.events.size()==4 and s.events.slice(1)==events_before.slice(1) and s.events[0].uid!=events_before[0].uid,"only chosen event is replaced; three other events retained")
			check(s.first_team==s.other_team(old_team) and s.round_state=="selecting","next round alternates event-picking team")
			for i in s.players.size():check(s.players[i].hand.slice(0,hands_before[i].size())==hands_before[i] and s.players[i].hand.size()>=4,"Game2 preserves remaining cards and appends to team quota")
	check(s.winner=="security" and s.control_count("security")==3,"three simultaneously controlled areas end Game2")
	s.start("game2",4,2,3);s.specials.initial_checked=true;s.begin_round()
	for i in 4:
		g2_winner(s,"event_001","hacker")
		check(s.winner.is_empty(),"Game2 score alone does not end match")
		s.next_round()
	check(s.scores.hacker==16 and s.control_count("hacker")==1,"16 points one area still no Game2 win")
	# Timers and illegal actions.
	s.start("game2",4,2,53);s.specials.initial_checked=true;s.begin_round()
	var inactive:=0
	while s.players[inactive].team==s.active_team:inactive+=1
	check(not s.select_event(0,inactive,true),"opposing side cannot choose event")
	check(not s.can_submit(inactive) and s.play_for(inactive,s.players[inactive].hand[0].uid,true).is_empty(),"no cards before event selection")
	s.expire_round();check(s.round_state=="playing" and s.selected_event>=0,"selection timeout draws exactly one of four events")
	check(not s.select_event(1,0,true),"cannot change selected event during play")
	check(s.play_for(inactive,s.players[inactive].hand[0].uid,true).is_empty(),"inactive team cannot play")
	var active:=0
	while s.players[active].team!=s.active_team:active+=1
	var own_card: Dictionary=s.players[active].hand[0]
	s.play_for(active,own_card.uid,true);s.expire_round()
	check(s.played.size()==2 and s.played.filter(func(c):return c.owner_index==active).size()==1,"timeout fills missing active teammate once, not inactive team or already submitted player")
	s.start("game1",5,2,42);s.specials.initial_checked=true;s.begin_round();s.players[0].hand=[];s.deadline_ms=Time.get_ticks_msec()-1
	check(s.play_for(1,s.players[1].hand[0].uid).is_empty(),"late manual submission rejected")
	s.expire_round();check(s.played.size()==4 and s.round_state=="review","empty-hand expiry safely resolves shortage")

func prepare_visible(mode: String, count: int, security: int=2) -> void:
	app.opening.cancel();app.close_overlay();app.session.start(mode,count,security,714)
	app.session.specials.initial_checked=true
	app.rebuild_table();app.enter_seat(false);app.session.begin_round();app.session.deadline_ms=Time.get_ticks_msec()+3600000
	await settle(.5)

func check_board(context: String) -> void:
	var b: AABB=app.overview_bounds();var safe: Rect2=app.overview_safe_rect().grow(3)
	for x in [b.position.x,b.end.x]:
		for z in [b.position.z,b.end.z]:check(safe.has_point(app.camera.unproject_position(Vector3(x,b.get_center().y,z))),"whole board remains visible: "+context)

func run(main: Node) -> void:
	app=main;DirAccess.make_dir_recursive_absolute(OUT);await settle(.3);app.cloud.use_development()
	test_rules()
	await prepare_visible("game1",5)
	prepare_g1(app.session,"event_001",["defense_009","root_001","defense_012","defense_006","defense_001"])
	app.hand.refresh();app.refresh_event_display();app.tabletop.refresh_events();await settle(.4)
	app.open_card(app.session.players[app.session.local_index].hand[0]);await settle(.2);await shot("01_event_defense_comparison")
	await click_button("出牌");check(app.session.played.size()==1,"real UI plays own technical card")
	app.complete_local_phase();await settle(1.9);app.show_round_result();await settle(.3);await shot("02_success_result")
	check(app.session.scores.security==4 and is_instance_valid(app.overlay),"all cards trigger success modal and score")
	await click_button("查看桌面");await settle(.6);await shot("03_success_board");check_board("desktop")
	app.toggle_overview();await settle(.6);app.advance_round();app.session.begin_round()
	g1(app.session,"event_003",["defense_001"]);app.sync_round_ui();await settle(1.9);await settle(.5);await shot("04_infection_result")
	check(app.tabletop.markers.data.has_node("ControlToken"),"failed event adds token to corresponding board region")
	app.close_overlay();await settle(.6);await shot("05_infection_board")
	app.toggle_overview();await settle(.6);app.advance_round();app.session.begin_round();g1(app.session,"event_004",["defense_001"]);app.sync_round_ui();await settle(1.9)
	app.advance_round();app.session.begin_round();g1(app.session,"event_005",["defense_004"]);app.sync_round_ui();await settle(1.9);await settle(.4);await shot("06_insiders_win")
	check(app.seating.role_labels.all(func(label):return not label.text.contains("未揭露")),"all actual 3D labels reveal roles at game over")
	app.show_round_result();await settle(.3);await click_button("查看全員身分");await settle(.7);await shot("07_revealed_roles")
	check(app.seating.avatars.all(func(avatar):return avatar.visible),"role reveal view shows every seated character")
	check(absf(app.camera.position.z)<3.9 and app.camera.position.y<3.75,"reveal camera remains inside room walls and ceiling")
	for label in app.seating.role_labels:
		var label_pos: Vector2=app.camera.unproject_position(label.global_position)
		check(get_viewport().get_visible_rect().has_point(label_pos) and label_pos.y>app.hud.get_global_rect().end.y,"every revealed role appears below HUD inside viewport")
	app.reset_demo();await settle(.6);check(app.session.winner.is_empty() and app.tabletop.markers.values().all(func(m):return not m.has_node("ControlToken")),"UI reset removes all result tokens")
	await prepare_visible("game1",5)
	for event in ["event_001","event_002","event_003","event_006"]:
		g1(app.session,event,app.catalog.card_rule(event).defense+["defense_001"]);app.sync_round_ui();await settle(1.9)
		if app.session.round_state=="review":app.advance_round();app.session.begin_round()
	await settle(.4);await shot("08_security_win")
	await prepare_visible("game2",4)
	# Ensure the local player can use the real event selection UI in this fixture.
	for i in app.session.players.size():
		if app.session.players[i].team=="hacker":app.session.local_index=i;break
	app.session.specials.initial_checked=true
	app.rebuild_table();app.enter_seat(false);app.session.begin_round();app.session.deadline_ms=Time.get_ticks_msec()+3600000
	app.session.events[0]=card("event_001");app.refresh_event_display();app.tabletop.refresh_events();await settle(.4);await shot("09_game2_choose_event")
	app.inspect_event(0);await settle(.2);await click_button("選擇這張事件")
	check(app.session.selected_event==0 and app.session.round_stage=="first","real select event button starts hacker attack")
	submit_team(app.session,app.catalog.card_rule("event_001").attack);app.session.finish_phase(false);app.sync_round_ui();await settle(1.9);await settle(.4);await shot("10_game2_security_response")
	submit_team(app.session,app.catalog.card_rule("event_001").defense);app.session.finish_phase(false);app.sync_round_ui();await settle(1.9);await settle(.4);await shot("11_game2_response_success")
	check(app.tabletop.markers.user.has_node("ControlToken") and app.session.regions.user=="security","security response places security token")
	app.advance_round();app.session.begin_round();g2_winner(app.session,"event_001","hacker");app.sync_round_ui();await settle(1.9);await settle(.4);await shot("12_game2_seized_region")
	check(app.session.regions.user=="hacker" and app.tabletop.markers.user.get_children().filter(func(n):return n is MeshInstance3D).size()==1,"seizure replaces token rather than stacking")
	app.advance_round();app.session.begin_round();g2_winner(app.session,"event_004","hacker");app.sync_round_ui();await settle(1.9);app.advance_round();app.session.begin_round();g2_winner(app.session,"event_005","hacker");app.sync_round_ui();await settle(1.9);await settle(.4);await shot("13_game2_control_win")
	get_window().size=Vector2i(844,390);await settle(.5);app.show_round_result();await settle(.3);await shot("14_mobile_result")
	check(get_viewport().get_visible_rect().encloses(app.overlay.get_child(0).get_child(0).get_global_rect()),"mobile result modal stays fully in viewport")
	app.close_overlay();await settle(.6);await shot("15_mobile_board_tokens");check_board("mobile")
	get_window().size=Vector2i(1280,720);await settle(.3)
	var report={"checks":results.size(),"failed":failed,"results":results,"method":"Actual Godot renderer and UI mouse events; deterministic test fixtures exercise production state machine","physical_touch_device":false,"real_oauth":false,"formal_server_results":false}
	var f:=FileAccess.open(OUT+"rules_results.json",FileAccess.WRITE);f.store_string(JSON.stringify(report,"  "));f.close()
	print("RULE_QA ",results.size()," checks; failures=",failed);get_tree().quit(1 if failed else 0)
