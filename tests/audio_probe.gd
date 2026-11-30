extends SceneTree
func _initialize() -> void:call_deferred("run")
func run() -> void:
	var s=load("res://scripts/game_sfx.gd").new();root.add_child(s);s.store_preferences=false;s.set_muted(false);s.set_volume(.8)
	print("OUTPUT ",AudioServer.output_device," master mute ",AudioServer.is_bus_mute(0))
	s.play_cue("win")
	for i in 12:
		await create_timer(.1).timeout
		print("AUDIO ",s.voices[0].playing," ",s.voices[0].get_playback_position()," peak ",AudioServer.get_bus_peak_volume_left_db(s.bus_index,0))
	s.queue_free();await process_frame;quit()
