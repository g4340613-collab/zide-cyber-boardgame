extends SceneTree
var app
var helper
var failures:=0
var results:=[]
const OUT="res://qa/usability_20261029/"
func check(ok: bool,label: String) -> void:
	results.append({"test":label,"passed":ok})
	if not ok:failures+=1;push_error(label)
func settle(t: float=.3) -> void:await create_timer(t).timeout
func shot(label: String) -> void:
	await process_frame;RenderingServer.force_draw();root.get_texture().get_image().save_png(OUT+label+".png")
func fixture(mode: String) -> void:
	app.purchase_flow.cancel();app.close_overlay()
	app.session.start(mode,5 if mode=="game1" else 4,2,716)
	app.session.specials.initial_checked=true
	app.rebuild_table();app.enter_seat(false);app.purchase_flow.cancel()
	app.session.begin_round();app.session.deadline_ms=Time.get_ticks_msec()+3600000;app.sync_round_ui();await settle()
func run() -> void:
	DirAccess.make_dir_recursive_absolute(OUT)
	app=load("res://scenes/main.tscn").instantiate();root.add_child(app)
	helper=load("res://tests/runtime_qa.gd").new();app.add_child(helper);helper.app=app
	await settle();app.cloud.use_development();app.music.store_preferences=false
	var old_volume: float=app.music.volume;var old_mute: bool=app.music.muted
	app.music.set_muted(false);app.music.set_volume(1);await fixture("game2")
	root.size=Vector2i(793,678);await settle();app.open_menu();await settle()
	var slider: HSlider=app.overlay.find_child("MusicVolume",true,false)
	var switch: Button=app.overlay.find_child("MusicToggle",true,false)
	var scroll: ScrollContainer=app.overlay.find_child("MenuScroll",true,false)
	scroll.ensure_control_visible(slider);await settle()
	var master: float=AudioServer.get_bus_volume_db(0)
	await helper.click(slider.get_global_rect().position+Vector2(slider.size.x*.5,18));await settle()
	check(app.music.volume>.4 and app.music.volume<.6,"real slider pointer changes music volume")
	check(is_equal_approx(AudioServer.get_bus_volume_db(app.music.bus_index),linear_to_db(app.music.volume)),"volume applied to Music bus")
	check(AudioServer.get_bus_volume_db(0)==master,"master audio unaffected")
	var previous: float=slider.value
	var wheel:=InputEventMouseButton.new();wheel.position=slider.get_global_rect().get_center();wheel.button_index=MOUSE_BUTTON_WHEEL_UP;wheel.pressed=true;Input.parse_input_event(wheel);await process_frame;wheel.pressed=false;Input.parse_input_event(wheel);await settle()
	check(slider.value>previous,"mouse wheel changes volume")
	scroll.ensure_control_visible(switch);await settle();await helper.click(switch.get_global_rect().get_center());await settle(.5)
	check(app.music.muted and is_zero_approx(switch.progress),"animated switch mutes music")
	scroll.ensure_control_visible(switch);await settle();await helper.click(switch.get_global_rect().get_center());await settle(.5)
	check(not app.music.muted and is_equal_approx(switch.progress,1),"animated switch restores music")
	await shot("menu_desktop")
	for dims in [Vector2i(844,390),Vector2i(667,375)]:
		root.size=dims;await settle();app.open_menu();await settle()
		check(root.get_visible_rect().encloses(app.overlay.get_child(0).get_child(0).get_global_rect()),"menu fits "+str(dims));await shot("menu_"+str(dims.x))
	root.size=Vector2i(793,678);await settle();app.close_overlay();app.show_event_reading(0);await settle()
	check(not app.event_display.visible,"event explanation replaces event card")
	check(root.get_visible_rect().encloses(app.event_reading.get_global_rect()),"event reading stays within viewport")
	check(app.overlay.has_meta("event_manual"),"event reading uses the handbook modal")
	await shot("reading_desktop")
	for dims in [Vector2i(844,390),Vector2i(667,375)]:
		root.size=dims;await settle()
		check(root.get_visible_rect().encloses(app.event_reading.get_global_rect()),"reading panel fits "+str(dims));await shot("reading_"+str(dims.x))
	root.size=Vector2i(793,678);await settle();app.close_event_reading();await settle()
	check(app.event_display.visible,"closing reading restores event card")
	for i in 6:
		app.session.players[app.session.local_index].appearance=i;app.hand.refresh(false);await settle(.4);await shot("hand_"+str(i+1))
	await fixture("game1");app.session.round_number=2;app.session.round_state="ready";app.session.scores.security=1;app.session.specials.vote.clear();app.purchase_flow.show();await settle(.3)
	var words:=""
	for label in app.overlay.find_children("*","Label",true,false):words+=label.text+"\n"
	check(words.contains("團隊剩餘") and words.contains("購買一張需要") and words.contains("1 分") and words.contains("2 分"),"score and cost presented separately")
	await shot("insufficient_score");await settle(3.8)
	check(app.session.round_state=="ready","insufficient popup remains until five seconds")
	await settle(1.2);check(app.session.round_state=="playing","five second countdown starts round")
	app.music.set_volume(0);check(AudioServer.get_bus_volume_db(app.music.bus_index)<=-80,"zero volume silences Music bus")
	# Save/reload both fields through the real ConfigFile path, restoring the user's exact file afterwards.
	var prefs_path: String=ProjectSettings.globalize_path(GameMusic.PREFS)
	var existed:=FileAccess.file_exists(prefs_path)
	var backup:=FileAccess.get_file_as_bytes(prefs_path) if existed else PackedByteArray()
	app.music.store_preferences=true;app.music.set_volume(.37);app.music.set_muted(true)
	var reloaded:=GameMusic.new();root.add_child(reloaded);await process_frame
	check(is_equal_approx(reloaded.volume,.37) and reloaded.muted,"volume and mute restore from saved preferences")
	reloaded.queue_free();await process_frame
	if existed:FileAccess.open(prefs_path,FileAccess.WRITE).store_buffer(backup)
	else:DirAccess.remove_absolute(prefs_path)
	app.music.store_preferences=false;app.music.set_volume(old_volume);app.music.set_muted(old_mute)
	await fixture("game2");app.session.round_number=2;app.session.round_state="ready";app.session.scores.security=0;app.session.specials.vote.clear();app.purchase_flow.show();await settle(.3)
	check(app.session.specials.vote.team=="security" and is_instance_valid(app.overlay),"Game2 insufficient popup uses current first team's score")
	await settle(5);check(app.session.round_state=="selecting","Game2 countdown starts event selection")
	FileAccess.open(OUT+"results.json",FileAccess.WRITE).store_string(JSON.stringify({"results":results,"failures":failures},"  "))
	print("USABILITY_QA ",results.size()," checks; failures=",failures)
	app.queue_free();await process_frame;quit(1 if failures else 0)
func _initialize() -> void:call_deferred("run")
