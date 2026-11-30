extends "res://tests/runtime_qa.gd"
const AUDIO_OUT="res://qa/music_20261012/"
var measurements: Array=[]

func shot(title: String) -> void:
	await get_tree().process_frame
	RenderingServer.force_draw()
	get_viewport().get_texture().get_image().save_png(AUDIO_OUT+title+".png")

func run(main: Node) -> void:
	app=main;DirAccess.make_dir_recursive_absolute(AUDIO_OUT)
	var music: GameMusic=app.music
	music.store_preferences=false
	var original_muted: bool=music.muted
	music.set_muted(false)
	await settle(1.0)
	check(music.current=="lobby" and music.player.playing,"entry starts lobby track")
	var capture:=AudioEffectCapture.new();capture.buffer_length=.5
	AudioServer.add_bus_effect(music.bus_index,capture)
	var effect_index: int=AudioServer.get_bus_effect_count(music.bus_index)-1
	for id in ["lobby","game1","game2"]:
		music.set_context(id);await settle(1)
		check(music.current==id and music.player.stream==music.TRACKS[id],"correct MP3 routed: "+id)
		check(music.player.stream.loop and music.player.stream.loop_offset==0,"full track repeat enabled: "+id)
		var length: float=music.player.stream.get_length()
		check(length>170 and length<190,"full user track decoded: "+id)
		capture.clear_buffer();music.player.seek(20);await settle(.35)
		var buffer:=capture.get_buffer(capture.get_frames_available())
		var peak: float=0
		for frame in buffer:peak=maxf(peak,maxf(absf(frame.x),absf(frame.y)))
		check(buffer.size()>0 and peak>.0001,"actual audio mixer produces nonzero PCM: "+id)
		var before: float=music.player.get_playback_position();music.set_context(id);await settle(.12)
		check(music.player.get_playback_position()>before,"repeated same context does not restart: "+id)
		for lap in 2:
			music.player.seek(length-.18);await settle(.6)
			check(music.player.playing and music.player.get_playback_position()<2,"cross end and wrap to start %d: %s"%[lap+1,id])
		measurements.append({"id":id,"length_seconds":length,"decoded_peak":peak,"captured_frames":buffer.size(),"wraps_tested":2})
	music.set_muted(true);await settle(.2)
	check(not music.player.playing and AudioServer.is_bus_mute(music.bus_index),"mute stops playback and mutes Music bus")
	music.set_context("game1");await settle(.3)
	check(not music.player.playing,"mode changes while muted remain silent")
	music.set_muted(false);await settle(1)
	check(music.player.playing and music.current=="game1","unmute starts latest requested context")
	music.set_context("game2");await settle(.06);music.set_context("lobby");await settle(.06);music.set_context("game2");await settle(.9)
	check(music.current=="game2" and music.player.playing,"rapid changes settle on latest track")
	check(music.get_children().filter(func(n):return n is AudioStreamPlayer).size()==1,"single audio player prevents duplicate music")
	# Real application transitions and responsive toggle controls.
	app.cloud.use_development()
	for mode in ["game1","game2"]:
		app.session.start(mode,5 if mode=="game1" else 4,2,716);app.rebuild_table();app.enter_seat();app.session.deadline_ms=Time.get_ticks_msec()+3600000;await settle(1)
		check(music.current==mode,"actual room entry selects track: "+mode)
		var pos: float=music.player.get_playback_position();app.reset_demo();app.session.deadline_ms=Time.get_ticks_msec()+3600000;await settle(.2)
		check(music.player.get_playback_position()>pos,"reset does not restart background track: "+mode)
		app.open_card(app.session.players[app.session.local_index].hand[0]);await settle(.2)
		check(music.player.playing,"card inspection keeps music playing: "+mode);app.close_overlay()
	# Isolate menu checks from the deferred opening/purchase overlays started above.
	app.opening.cancel();app.transfers.cancel();app.purchase_flow.cancel();app.close_overlay()
	get_window().size=Vector2i(667,375);await settle(.5)
	app.open_menu();await settle(.5)
	check(get_viewport().get_visible_rect().encloses(app.overlay.get_child(0).get_child(0).get_global_rect()),"menu with music and motion controls fits narrow screen")
	var music_switch: Button=app.overlay.find_child("MusicToggle",true,false)
	app.overlay.find_child("MenuScroll",true,false).ensure_control_visible(music_switch);await settle(.3)
	await click(music_switch.get_global_rect().get_center());await settle(.4)
	check(music.muted and not music.player.playing,"menu music toggle mutes")
	await click(music_switch.get_global_rect().get_center());await settle(.9)
	check(not music.muted and music.player.playing,"menu music toggle resumes")
	await shot("music_menu_mobile")
	app.show_lobby();await settle(.9)
	check(music.current=="lobby","return to entrance restores lobby music")
	check(get_viewport().get_visible_rect().encloses(app.lobby.menu_button.get_global_rect()),"entrance menu control fits narrow screen")
	await click(app.lobby.menu_button.get_global_rect().get_center());await settle(.2)
	var home_switch=app.overlay.find_child("MusicToggle",true,false)
	app.overlay.find_child("MenuScroll",true,false).ensure_control_visible(home_switch);await settle(.2)
	await click(home_switch.get_global_rect().get_center());await settle(.3)
	check(music.muted,"entrance menu toggle mutes playback")
	await click(home_switch.get_global_rect().get_center());await settle(.9)
	app.close_overlay()
	await shot("music_entrance_mobile")
	AudioServer.remove_bus_effect(music.bus_index,effect_index)
	music.set_muted(original_muted)
	var report={"checks":results.size(),"failed":failed,"results":results,"tracks":measurements,"method":"Actual Godot audio driver and AudioEffectCapture PCM; two seeks across each track end; rendered UI mouse input","physical_speaker_listening":false,"physical_touch_device":false}
	var f:=FileAccess.open(AUDIO_OUT+"music_results.json",FileAccess.WRITE);f.store_string(JSON.stringify(report,"  "));f.close()
	print("MUSIC_QA ",results.size()," checks; failures=",failed);get_tree().quit(1 if failed else 0)
