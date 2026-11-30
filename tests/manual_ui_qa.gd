extends SceneTree
var app
var helper
var results:=[]
var failed:=0
const OUT="res://qa/manual_ui_20261030/"
func check(ok: bool,label: String) -> void:
	results.append({"test":label,"passed":ok})
	if not ok:failed+=1;push_error(label)
func settle(t: float=.3) -> void:await create_timer(t).timeout
func words(node: Node) -> String:
	var text:=""
	for l in node.find_children("*","Label",true,false):text+=l.text+"\n"
	return text
func shot(label: String) -> void:
	await process_frame;RenderingServer.force_draw();root.get_texture().get_image().save_png(OUT+label+".png")
func fit_check(label: String) -> void:
	check(root.get_visible_rect().encloses(app.overlay.get_child(0).get_child(0).get_global_rect()),label+" fits viewport")
func run() -> void:
	DirAccess.make_dir_recursive_absolute(OUT)
	app=load("res://scenes/main.tscn").instantiate();root.add_child(app)
	helper=load("res://tests/reveal_qa.gd").new();app.add_child(helper);helper.app=app
	await settle();app.cloud.use_development();root.size=Vector2i(793,680)
	for mode in ["game1","game2"]:
		await helper.prepare_visible(mode,5 if mode=="game1" else 4)
		app.session.deadline_ms=Time.get_ticks_msec()+10000;app.update_hand_hints()
		check(app.hand_hint.text==app.session.my_role(),"identity only "+mode)
		var book: Button=app.event_display.find_child("EventManualButton",true,false)
		check(book!=null,"manual button beside event "+mode)
		await helper.click_control(book);await settle()
		check(is_instance_valid(app.event_reading) and app.camera.locked,"manual opens and blocks game input "+mode)
		var before: float=app.session.seconds_left();var deadline: int=app.session.deadline_ms
		await settle(1.1)
		check(app.session.seconds_left()<before-1.0,"reading continues countdown "+mode)
		check(app.camera.locked,"game pointer input locked while reading "+mode)
		if mode=="game2":
			app.show_event_reading(1);await settle(.3)
			check(app.session.deadline_ms==deadline,"turning manual page adds no time")
		check(words(app.overlay).contains("如何防守") and words(app.overlay).contains("倒數持續進行"),"manual shows learning section and running state "+mode)
		await shot("manual_"+mode);fit_check("manual "+mode)
		for dims in [Vector2i(844,390),Vector2i(667,375)]:
			root.size=dims;await settle(.4);fit_check("manual "+str(dims));await shot("manual_"+mode+str(dims.x))
		await helper.click_button("繼續遊戲");await settle(.5)
		check(app.session.reading_paused_at==0 and app.session.seconds_left()<before-.3,"close resumes remaining time "+mode)
		root.size=Vector2i(793,680);await settle()
		app.show_event_reading(0);app.show_lobby();await settle()
		check(app.session.reading_paused_at==0 and not is_instance_valid(app.event_reading),"leaving clears manual pause "+mode)
	await helper.prepare_visible("game1",5)
	app.opening.active=true;app.opening.phase="intro";app.opening.after_effect();await settle()
	check(words(app.overlay).contains("團隊共用") and not words(app.overlay).contains("團隊起始資源"),"simplified special introduction")
	fit_check("special intro");await shot("special_intro")
	app.opening.cancel();app.close_overlay()
	for success in [false,true]:
		await helper.prepare_visible("game1",5)
		helper.g1(app.session,"event_001",app.catalog.card_rule("event_001").defense+["defense_001"] if success else ["defense_001"])
		app.show_round_result();await settle();fit_check("G1 judgement")
		var text:=words(app.overlay)
		check(text.contains("技術需求對照") and text.contains("區域變化"),"G1 requirement and region sections")
		check(text.contains("缺 ") if not success else not text.contains("缺 "),"G1 missing cards reflect actual result")
		await shot("judgement_"+str(success))
	await helper.prepare_visible("game1",5)
	var required: Array=app.catalog.card_rule("event_001").defense.duplicate();required.pop_front();required.append("root_001");required.append("defense_001")
	helper.g1(app.session,"event_001",required);app.show_round_result();await settle()
	check(words(app.overlay).contains("ROOT ×1"),"judgement identifies ROOT substitution")
	await shot("judgement_root")
	for team in ["security","hacker"]:
		await helper.prepare_visible("game2",4);helper.g2_winner(app.session,"event_001",team)
		app.show_round_result();await settle();check(words(app.overlay).contains("① 先行") and words(app.overlay).contains("② 回應"),"G2 separate sides "+team);await shot("judgement_"+team)
	root.size=Vector2i(667,375);await settle();app.show_round_result();await settle();fit_check("judgement mobile");await shot("judgement_mobile")
	FileAccess.open(OUT+"results.json",FileAccess.WRITE).store_string(JSON.stringify({"results":results,"failed":failed},"  "))
	print("MANUAL_UI_QA ",results.size()," checks; failures=",failed)
	app.queue_free();await process_frame;quit(1 if failed else 0)
func _initialize() -> void:call_deferred("run")
