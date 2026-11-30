extends SceneTree
var app: Node
var helper: Node
var failed:=0
var results: Array=[]
const OUT="res://qa/interface_20261118/"
func _initialize() -> void:call_deferred("run")
func check(ok: bool,label: String) -> void:
	results.append({"test":label,"passed":ok});print("PASS " if ok else "FAIL ",label)
	if not ok:failed+=1
func settle(t: float=.15) -> void:await create_timer(t).timeout
func words(node: Node) -> String:
	var output:=""
	for label in node.find_children("*","Label",true,false):output+=label.text+"\n"
	return output
func fits(context: String) -> void:
	check(root.get_visible_rect().encloses(app.overlay.get_child(0).get_child(0).get_global_rect()),context+" fits viewport")
func shot(label: String) -> void:
	if DisplayServer.get_name()=="headless":return
	await process_frame;RenderingServer.force_draw();root.get_texture().get_image().save_png(OUT+label+".png")
func run() -> void:
	DirAccess.make_dir_recursive_absolute(OUT)
	app=load("res://scenes/main.tscn").instantiate();root.add_child(app)
	helper=load("res://tests/special_qa.gd").new();helper.app=app;app.add_child(helper)
	await settle(.5);app.cloud.use_development();UIMotion.enabled=false
	for dims in [Vector2i(731,679),Vector2i(1280,720),Vector2i(793,420)]:
		root.size=dims;await settle();app.open_menu();await settle();fits("home "+str(dims))
		var rename: Button=app.overlay.find_child("RenameNickname",true,false)
		check(rename.get_theme_stylebox("normal").shadow_size==0,"flat menu has no raised shadow")
		await shot("menu_%d"%dims.x)
		for mode in ["game1","game2"]:
			for i in (4 if mode=="game1" else 5):
				PictureGuide.new(app).open(mode,false,i);await settle();fits(mode+" guide "+str(i))
				var panels: Array=app.overlay.find_children("GuideItem*","PanelContainer",true,false)
				check(panels.size()>=3,"guide uses separated numbered panels")
				check(not words(app.overlay).contains("STEP 0"),"guide page number has no leading zero")
				for panel in panels:
					var row: Node=panel.get_child(0)
					check(not row.get_child(0).text.begins_with("0") and row.get_child(1).autowrap_mode==TextServer.AUTOWRAP_ARBITRARY,"natural CJK wrap and unpadded item number")
				if i==0:await shot("guide_%s_%d"%[mode,dims.x])
		app.close_overlay()
	root.size=Vector2i(731,679);await settle()
	for mode in ["game1","game2"]:
		await helper.prepare_visible(mode,5 if mode=="game1" else 4)
		app.session.deadline_ms=Time.get_ticks_msec()+8000
		var deadline: int=app.session.deadline_ms
		app.show_event_reading(0);await settle();var before: float=app.session.seconds_left()
		await settle(.4)
		check(app.session.reading_paused_at==0 and app.session.seconds_left()<before-.3,"manual countdown continues "+mode)
		check(app.camera.locked and is_instance_valid(app.event_reading),"manual blocks pointer game actions "+mode)
		check(words(app.overlay).contains("倒數持續進行"),"manual accurately labels running clock")
		if mode=="game2":app.show_event_reading(1);await settle()
		check(app.session.deadline_ms==deadline,"page navigation adds no time")
		await shot("manual_"+mode)
		app.session.deadline_ms=Time.get_ticks_msec()+100;await settle(.4)
		check(not is_instance_valid(app.event_reading),"timeout dismisses manual and advances "+mode)
		app.cancel_round_reveal();app.close_overlay()
	for mode in ["game1","game2"]:
		for success in [false,true]:
			await helper.prepare_visible(mode,5 if mode=="game1" else 4)
			if mode=="game1":helper.g1(app.session,"event_001",app.catalog.card_rule("event_001").defense+["defense_001"] if success else ["defense_001"])
			else:helper.g2_winner(app.session,"event_001","security" if success else "hacker")
			app.show_round_result();await settle();fits(mode+" result")
			var tables: Array=app.overlay.find_children("CoverageTable","GridContainer",true,false)
			check(tables.size()>0 and tables.all(func(t):return t.columns==4),"coverage uses aligned four-column tables")
			check(tables.all(func(t):return t.get_child(1).size.x>=64 and t.get_child(2).size.x>=64 and t.get_child(3).size.x>=64),"numeric columns retain readable widths")
			check(words(app.overlay).contains("區域變化"),"result includes actual region change")
			await shot("result_%s_%s"%[mode,success])
	await helper.prepare_visible("game1",5)
	var needed: Array=app.catalog.card_rule("event_001").defense.duplicate();needed.pop_front();needed.append("root_001");needed.append("defense_001")
	helper.g1(app.session,"event_001",needed);app.show_round_result();await settle()
	check(words(app.overlay).contains("ROOT ×1"),"ROOT substitution identified in table")
	root.size=Vector2i(793,420);app.show_round_result();await settle();fits("compact judgement");await shot("result_compact")
	root.size=Vector2i(731,679)
	await helper.prepare_visible("game2",4)
	app.purchase_flow.cancel()
	for p in app.session.players:p.specials=[]
	app.session.team_specials={"security":[],"hacker":[]};app.session.round_state="ready"
	var hacker: int=helper.actor_for(app.session,"hacker");var security: int=helper.actor_for(app.session,"security")
	var bonus: Dictionary=helper.gift(app.session,"special_007",hacker)
	app.special_ui.inspect(bonus,hacker);await settle()
	check(app.overlay.get_child(0).get_child(0).get_theme_stylebox("panel").bg_color==Color("e4efe7"),"special modal matches green card palette")
	check(app.overlay.find_child("HeldSpecialGallery",true,false)==null,"single selected card is not repeated in gallery")
	await shot("special_simple")
	var counter: Dictionary=helper.gift(app.session,"special_003",security)
	app.special_ui.inspect(counter,security);await settle()
	check(not words(app.overlay).contains("在特殊效果揭曉") and app.overlay.find_child("HeldSpecialGallery",true,false)==null,"counter detail omits redundant reminder and duplicate card")
	check(app.session.specials.request(hacker,bonus.uid),"production special request accepted")
	app.special_ui.pending();await settle();check(words(app.overlay).contains("駭客團隊 使用特殊卡"),"pending shows public icon and actor")
	check(app.session.specials.counter(security),"production counter accepted")
	app.special_ui.pending();await settle();await shot("special_counter")
	check(app.special_notice.pending.size()==2,"both sides queued behind modal without expiring")
	app.session.specials.acknowledge();app.close_overlay();await settle()
	check(app.special_notice.visible and app.special_notice.label.text.contains("駭客團隊"),"public board notice identifies first team")
	await shot("special_notice")
	app.special_notice.remaining=0;await settle()
	check(app.special_notice.label.text.contains("資安團隊") and app.special_notice.label.text.contains("特權升級"),"counter notice identifies opposing team")
	check(app.special_notice.pending.is_empty(),"notices consumed once")
	var trigger_card: Dictionary=helper.gift(app.session,"special_009",hacker)
	app.session.specials.activate_triggers(hacker,1);app.special_notice.update_public(app,0)
	check(app.special_notice.pending.size()==1 and app.special_notice.pending[0].trigger,"immediate triggers also announce")
	check(app.special_notice.pending[0].keys().size()==3,"notice contains public card team and trigger only")
	app.session.specials.acknowledge();app.close_overlay();app.show_lobby();await settle()
	check(not app.special_notice.visible and app.special_notice.pending.is_empty(),"leave clears notice queue")
	check(helper.failed==0,"production setup assertions")
	FileAccess.open(OUT+"results.json",FileAccess.WRITE).store_string(JSON.stringify({"checks":results.size(),"failed":failed,"results":results},"  "))
	print("INTERFACE QA ",results.size()," failures=",failed);app.queue_free();await process_frame;quit(1 if failed else 0)
