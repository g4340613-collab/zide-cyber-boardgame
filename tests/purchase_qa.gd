extends "res://tests/special_qa.gd"

func vote_fixture(mode: String,points: int=4) -> void:
	app.purchase_flow.cancel();await visible_fixture(mode)
	app.session.specials.vote.clear();app.session.scores={"security":points,"hacker":points}
	seed_purchase(app.session,"special_009")
	app.purchase_flow.show();await settle(.4)
func vote_button(index: int,yes: bool) -> Button:
	for b in app.overlay.find_children("*","Button",true,false):
		if b.get_meta("voter",-1)==index and b.get_meta("yes",false)==yes:return b
	return null
func run(main: Node) -> void:
	app=main;OUT="res://qa/purchase_20261018/";DirAccess.make_dir_recursive_absolute(OUT);app.cloud.use_development();await settle(.3)
	test_rules();test_specials()
	# All possible five-seat votes: no premature majority, no duplicate ballots, one purchase at most.
	for mask in 32:
		var s:=fresh("game1");s.scores.security=6;s.pools.special=["special_007"];s.specials.prepare_vote()
		var yes:=0
		for i in 5:
			var approved: bool=(mask & (1<<i))!=0
			if approved:yes+=1
			check(s.specials.cast_vote(i,approved),"accept one ballot "+str(mask)+":"+str(i))
			check(not s.specials.cast_vote(i,not approved),"reject repeat ballot")
			if i<4:check(s.specials.vote.status=="voting" and not s.specials.purchase(s.specials.chief()),"wait for all five including late voters")
		check(s.specials.vote.status==("approved" if yes>=3 else "declined"),"five-vote majority "+str(mask))
		check(s.specials.purchase(s.specials.chief())==(yes>=3),"purchase follows completed vote")
		if yes>=3:check(s.scores.security==4 and not s.specials.purchase(s.specials.chief()),"one charge and one card")
	# Game2 has a direct decision, never ballots, and only the current first team pays.
	for count in [4,5,6]:
		for round_ in [1,2]:
			var s:=PrototypeSession.new(app.catalog);s.start("game2",count,2 if count<6 else 3,714);s.specials.initial_checked=true;s.round_number=round_;s.scores={"security":6,"hacker":4};s.specials.prepare_vote()
			check(s.specials.vote.status=="decision" and not s.specials.cast_vote(0,true),"G2 no ballot "+str(count)+str(round_))
			var team_: String="hacker" if round_==1 else "security"
			check(s.specials.vote.team==team_,"G2 alternating first team decides")
			check(s.specials.decide_purchase(false) and s.scores=={"security":6,"hacker":4},"G2 skip costs nothing")
	# Native UI: five individual votes, card remains viewable after immediate trigger.
	get_window().size=Vector2i(1280,720);await vote_fixture("game1")
	await shot("01_five_player_vote")
	for i in 4:await click_control(vote_button(i,true))
	check(app.session.round_state=="ready" and app.session.scores.security==4,"four votes do not buy or start")
	await click_control(vote_button(4,false));await settle(.2);await shot("02_purchased_trigger")
	check(app.session.scores.security==2 and app.session.specials.busy(),"fifth ballot purchases and presents trigger")
	await settle(10.2)
	check(app.session.round_state=="playing" and app.session.specials.has_effect("security","penalty"),"purchased pre-round trigger applies to upcoming round before play")
	app.special_ui.hub();await settle(.4);await shot("03_trigger_remains_visible")
	check(app.special_ui.art.texture_normal==app.catalog.texture("special_009"),"trigger full card remains visible in special interface")
	check(app.overlay.find_children("*","Label",true,false).any(func(l):return l.text=="已立即觸發"),"trigger is clearly labeled already active")
	check(app.session.specials.hand(app.session.specials.chief()).is_empty(),"viewing trigger never restores it to hand")
	app.close_overlay();app.session.round_state="review";app.advance_round();await settle(2.2)
	check(app.session.round_number==2 and app.session.specials.vote.status=="voting" and app.session.specials.vote.ballots.is_empty(),"next round automatically opens a fresh five-player vote")
	check(app.session.specials.visible_cards().is_empty(),"last round's trigger no longer presented as current")
	# Insufficient score skips choice and starts automatically in both modes.
	for mode in ["game1","game2"]:
		await vote_fixture(mode,1);app.session.round_number=2;app.session.round_state="ready";app.session.specials.vote.clear();app.purchase_flow.show();await settle(.3);await shot("04_insufficient_"+mode)
		check(app.session.specials.vote.status=="insufficient" and app.session.round_state=="ready","insufficient score is shown before auto start")
		await settle(5.1)
		check(app.session.round_state==("playing" if mode=="game1" else "selecting"),"insufficient score automatically starts "+mode)
		check(app.session.scores=={"security":1,"hacker":1},"skip never spends points")
	# Game 2 direct choice and clear proxy indication for opposing first team.
	await vote_fixture("game2");app.session.local_index=actor_for(app.session,"security");app.purchase_flow.show();await settle(.3);await shot("05_game2_no_vote")
	check(vote_button(0,true)==null,"Game2 UI contains no voting buttons")
	await click_button("略過，開始本輪");await settle(2.0);check(app.session.round_state=="selecting" and app.session.scores.hacker==4,"Game2 skip directly starts event selection")
	await vote_fixture("game2");app.session.pools.special=["special_007"]
	await click_button("購買一張 · 2 分")
	check(app.session.scores.hacker==2 and app.session.specials.vote.status=="purchased","G2 direct purchase charges only the first team")
	check(app.special_ui.art.texture_normal==app.catalog.texture("special_007"),"normal purchase opens complete card for use before play")
	await click_button("開始本輪");check(app.session.round_state=="selecting","normal purchase can proceed without extra voting")
	await vote_fixture("game1")
	for i in 5:await click_control(vote_button(i,i<2))
	await settle(2.0);check(app.session.round_state=="playing" and app.session.scores.security==4,"five-voter rejection starts without spending")
	# All required voters remain reachable on narrow/landscape layouts.
	await vote_fixture("game1")
	for size_ in [Vector2i(688,680),Vector2i(844,390),Vector2i(667,375)]:
		get_window().size=size_;await settle(.35)
		check(get_viewport().get_visible_rect().encloses(app.overlay.get_child(0).get_child(0).get_global_rect()),"vote modal fits "+str(size_))
		check(vote_button(4,true)!=null,"fifth voter's controls exist in scrolling area")
		await shot("06_vote_"+str(size_.x))
	app.special_ui.scroll.ensure_control_visible(vote_button(4,true));await settle(.25)
	await click_control(vote_button(4,true))
	check(app.session.specials.vote.ballots.has(4),"fifth voter is reachable and clickable after narrow-screen scroll")
	# Exiting / replacing a session invalidates pending auto-start callbacks.
	await vote_fixture("game1",0);app.session.round_number=2;app.session.round_state="ready";app.session.specials.vote.clear();app.purchase_flow.show();app.show_lobby();await settle(5.2)
	check(not app.entered and app.session.round_state=="ready","exit cancels delayed auto-start")
	# Canceled triggers remain visible, explicitly inactive; next-round effects retained then expire.
	var s:=fresh("game1");var a:=actor_for(s);gift(s,"special_003",a);gift(s,"special_009",a);s.specials.activate_triggers(a,1);s.specials.counter(a);s.specials.acknowledge()
	check(s.specials.visible_cards()[0].status=="canceled" and not s.specials.has_effect("security","penalty"),"countered trigger displayed as inactive")
	s.specials.reset();check(s.specials.visible_cards().is_empty() and s.specials.vote.is_empty(),"reset clears revealed cards and ballots")
	FileAccess.open(OUT+"results.json",FileAccess.WRITE).store_string(JSON.stringify({"checks":results.size(),"failed":failed,"results":results,"method":"Native rendering, real mouse input and production local engine","physical_touch":false,"real_multiplayer_votes":false},"  "))
	print("PURCHASE_QA ",results.size()," checks; failures=",failed);get_tree().quit(1 if failed else 0)
