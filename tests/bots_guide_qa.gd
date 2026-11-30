extends SceneTree
var app
var checks:=[]
var failed:=0
const OUT="res://qa/bots_guide_20261102/"
func check(ok: bool,label: String) -> void:
	checks.append({"test":label,"passed":ok})
	if not ok:failed+=1;push_error(label)
func run() -> void:
	DirAccess.make_dir_recursive_absolute(OUT)
	app=load("res://scenes/main.tscn").instantiate();root.add_child(app)
	await process_frame
	for mode in ["game1","game2"]:
		var s=app.session;s.start(mode,5,2,182)
		var members: Array=[]
		for i in s.players.size():
			if i!=s.local_index:members.append({"bot":true,"nickname":"機器人 %d"%i,"team":s.players[i].team})
		s.apply_room_bots(members)
		check(s.players.filter(func(p):return p.has("bot_name")).size()==4,mode+" all empty local seats have bot names")
		check(not s.players[s.local_index].has("bot_name"),mode+" human is never replaced")
		if mode=="game1":
			s.round_number=2;s.scores.security=2;s.specials.prepare_vote();s.cast_bot_votes()
			var before=s.specials.vote.ballots.duplicate()
			check(before.size()==4 and not before.has(s.local_index),"bots vote but never vote for the human")
			s.cast_bot_votes();check(before==s.specials.vote.ballots,"reopening vote does not reroll bot ballots")
			s.specials.cast_vote(s.local_index,true)
			check(s.specials.vote.status in ["approved","declined"],"human final vote completes all five ballots")
		# Use ordinary technical cards here to isolate automatic play from special-card prompts.
		s.specials.initial_checked=true
		for p in s.players:p.specials.clear()
		if mode=="game2":s.team_specials={"security":[],"hacker":[]}
		s.begin_round()
		if mode=="game2":s.auto_select_event()
		var cards: Array=s.finish_phase(true,s.local_index)
		check(not cards.is_empty(),mode+" bot seats actually play technical cards")
		s.reset_demo();check(s.players.filter(func(p):return p.has("bot_name")).size()==4,mode+" reset preserves bot seats")
	var guide:=PictureGuide.new(app)
	guide.mode="game1";guide.index=0
	check(guide.illustrations()==["role_chief","role_insider","role_engineer"],"all three role images")
	guide.mode="game2";guide.index=1
	check(guide.illustrations().map(func(id):return int(app.catalog.card_rule(id).score))==[1,2,3,4],"one event each worth one to four points")
	for size_ in [Vector2i(1280,720),Vector2i(708,680),Vector2i(667,375)]:
		root.size=size_;await create_timer(.15).timeout
		for mode in ["game1","game2"]:
			var entries: Array=ReadingGuide.GAME1 if mode=="game1" else ReadingGuide.GAME2
			for i in entries.size():
				guide.open(mode,false,i);await create_timer(.1).timeout
				check(root.get_visible_rect().encloses(app.overlay.get_child(0).get_child(0).get_global_rect()),"guide fits "+mode+str(i)+str(size_))
				var labels: Array=app.overlay.find_children("*","Label",true,false)
				check(labels.any(func(n):return n.text=="01") and labels.any(func(n):return n.text=="03"),"visible numbered points "+mode+str(i))
				check(app.overlay.find_children("*","TextureRect",true,false).all(func(n):return n.texture!=null),"all illustrations load")
				if (mode=="game1" and i==0) or (mode=="game2" and i==1):
					await process_frame;RenderingServer.force_draw();root.get_texture().get_image().save_png(OUT+mode+"_"+str(size_.x)+".png")
	FileAccess.open(OUT+"ui.json",FileAccess.WRITE).store_string(JSON.stringify({"checks":checks,"failed":failed},"  "))
	print("BOTS_GUIDE_QA ",checks.size()," failed=",failed)
	app.queue_free();await process_frame;quit(1 if failed else 0)
func _initialize() -> void:call_deferred("run")
