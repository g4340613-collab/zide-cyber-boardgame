extends SceneTree
var app
var helper
var checks:=[]
var failures:=0
const OUT="res://qa/lobby_audio_20261101/"
func check(ok: bool,label: String) -> void:
	checks.append({"test":label,"passed":ok})
	if not ok:failures+=1;push_error(label)
func settle(t: float=.2) -> void:await create_timer(t).timeout
func shot(label: String) -> void:
	await process_frame;RenderingServer.force_draw();root.get_texture().get_image().save_png(OUT+label+".png")
func text_in(node: Node) -> String:
	var out:=""
	for child in node.find_children("*","Label",true,false):out+=child.text+"\n"
	return out
func fit(label: String) -> void:
	check(root.get_visible_rect().encloses(app.overlay.get_child(0).get_child(0).get_global_rect()),label)
func run() -> void:
	DirAccess.make_dir_recursive_absolute(OUT)
	app=load("res://scenes/main.tscn").instantiate();root.add_child(app)
	helper=load("res://tests/reveal_qa.gd").new();app.add_child(helper);helper.app=app
	await settle();app.cloud.use_development();app.sfx.store_preferences=false
	var old_volume: float=app.sfx.volume;var old_mute: bool=app.sfx.muted
	for mode in ["game1","game2"]:
		app.chat.room={};app.choose_mode_setup(mode)
		check(app.time_choice.item_count==3 and app.time_choice.get_item_text(0)=="60 秒" and app.time_choice.get_item_text(1)=="90 秒" and app.time_choice.get_item_text(2)=="120 秒","time choices "+mode)
		for i in 3:
			app.choose_mode_setup(mode);app.time_choice.select(i);app.start_lottery();check(app.session.round_seconds==[60,90,120][i],"clock uses selected duration "+mode+str(i))
	for size_ in [Vector2i(1280,720),Vector2i(793,680),Vector2i(667,375)]:
		root.size=size_;await settle()
		for mode in ["game1","game2"]:
			for i in (4 if mode=="game1" else 5):
				PictureGuide.new(app).open(mode,false,i);await settle();fit("guide fits "+mode+str(i)+str(size_))
				check(app.overlay.find_children("*","TextureRect",true,false).all(func(a):return a.texture!=null),"guide images loaded")
				check(not text_in(app.overlay).contains("；") and not text_in(app.overlay).contains(" · "),"guide punctuation")
				if i==1:await shot("guide_"+mode+str(size_.x))
		app.open_menu();await settle();fit("compact menu fits "+str(size_));await shot("menu_"+str(size_.x))
		var slider: HSlider=app.overlay.find_child("SfxVolume",true,false)
		check(slider!=null,"effects slider exists")
		slider.value=35;check(is_equal_approx(app.sfx.volume,.35),"slider controls only effects")
	app.sfx.set_muted(false);app.sfx.set_volume(.8)
	var music_db: float=AudioServer.get_bus_volume_db(app.music.bus_index)
	for cue in GameSfx.NAMES:
		var before: int=app.sfx.played.get(cue,0);app.sfx.play_cue(cue)
		var peak: float=-200
		var until:=Time.get_ticks_msec()+int(app.sfx.streams[cue].get_length()*1000)+120
		while Time.get_ticks_msec()<until:
			await process_frame
			peak=maxf(peak,AudioServer.get_bus_peak_volume_left_db(app.sfx.bus_index,0))
		check(app.sfx.played.get(cue,0)==before+1 and app.sfx.streams[cue].get_length()>0,"audible cue dispatched "+cue)
		check(peak>-70,"audio mixer received "+cue)
		await settle(.12)
	app.sfx.set_muted(true);var count: int=app.sfx.played.get("deal",0);app.sfx.play_cue("deal")
	check(app.sfx.played.get("deal",0)==count and AudioServer.is_bus_mute(app.sfx.bus_index),"mute suppresses effects")
	check(AudioServer.get_bus_volume_db(app.music.bus_index)==music_db,"effects do not change music bus")
	app.sfx.set_muted(false);app.sfx.set_volume(0);app.sfx.play_cue("deal");check(app.sfx.played.get("deal",0)==count,"zero suppresses effects")
	app.sfx.set_volume(old_volume);app.sfx.set_muted(old_mute)
	root.size=Vector2i(793,680);await settle()
	for mode in ["game1","game2"]:
		await helper.prepare_visible(mode,5 if mode=="game1" else 4)
		if mode=="game1":helper.g1(app.session,"event_001",["defense_001"])
		else:helper.g2_winner(app.session,"event_001","hacker")
		app.show_round_result();await settle();fit("neutral result fits "+mode);await shot("result_"+mode)
	FileAccess.open(OUT+"ui_results.json",FileAccess.WRITE).store_string(JSON.stringify({"checks":checks,"failed":failures},"  "))
	print("NOV_UI_QA ",checks.size()," failures=",failures);app.queue_free();await process_frame;quit(1 if failures else 0)
func _initialize() -> void:call_deferred("run")
