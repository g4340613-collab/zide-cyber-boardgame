extends SceneTree
var checks:=[]
var failed:=0
func check(ok: bool,label: String) -> void:
	checks.append({"test":label,"passed":ok})
	if not ok:failed+=1;push_error(label)
func run() -> void:
	var sfx:=GameSfx.new();sfx.store_preferences=false;root.add_child(sfx)
	var music:=GameMusic.new();music.store_preferences=false;root.add_child(music)
	sfx.set_muted(false);sfx.set_volume(1);music.set_muted(false);music.set_volume(1);music.set_context("lobby")
	await create_timer(.7).timeout
	check(AudioServer.get_bus_name(0)=="Master" and sfx.bus_index!=music.bus_index,"independent audio routes")
	for cue in GameSfx.NAMES:
		var stream: AudioStreamWAV=sfx.streams[cue]
		check(stream.format==AudioStreamWAV.FORMAT_16_BITS and stream.mix_rate==44100,"uncompressed paper sound "+cue)
		var data: PackedByteArray=stream.data
		check(data.decode_s16(0)==0 and data.decode_s16(data.size()-2)==0,"zero endpoints avoid pops "+cue)
		var peak:=0
		for i in range(0,data.size(),2):peak=maxi(peak,absi(data.decode_s16(i)))
		check(peak>100 and peak<10600,"audible signal with headroom "+cue)
	# Six concurrent voices plus music at maximum settings, captured from actual mixer.
	var capture:=AudioEffectCapture.new();capture.buffer_length=2
	AudioServer.add_bus_effect(0,capture)
	for cue in ["deal","play","discard","flip","special","win"]:sfx.play_cue(cue)
	var active: int=sfx.voices.filter(func(p):return p.playing).size()
	var streams: Array=sfx.voices.map(func(p):return p.stream)
	sfx.play_cue("settle")
	check(active==6 and streams==sfx.voices.map(func(p):return p.stream),"full pool never truncates active sounds")
	await create_timer(1.3).timeout
	var frames:=capture.get_buffer(capture.get_frames_available());var peak:=0.0
	for frame in frames:peak=maxf(peak,maxf(absf(frame.x),absf(frame.y)))
	check(frames.size()>1000 and peak>.0001 and peak<.95,"music and six cues do not clip")
	sfx.set_volume(.3);await create_timer(.1).timeout
	check(absf(AudioServer.get_bus_volume_db(sfx.bus_index)-linear_to_db(.3))<.01,"effects slider settles")
	check(absf(AudioServer.get_bus_volume_db(music.bus_index))<.01,"effects slider leaves music alone")
	music.set_volume(.4);await create_timer(.1).timeout
	check(absf(AudioServer.get_bus_volume_db(music.bus_index)-linear_to_db(.4))<.01,"music slider settles")
	check(absf(AudioServer.get_bus_volume_db(sfx.bus_index)-linear_to_db(.3))<.01,"music slider leaves effects alone")
	AudioServer.remove_bus_effect(0,0)
	DirAccess.make_dir_recursive_absolute("res://qa/audio_20261106")
	FileAccess.open("res://qa/audio_20261106/native.json",FileAccess.WRITE).store_string(JSON.stringify({"checks":checks,"failed":failed,"mixed_peak":peak,"frames":frames.size(),"validation":"Engine mixer capture, physical speaker listening not verified"},"  "))
	print("AUDIO_QUALITY ",checks.size()," failed=",failed," mixed_peak=",peak)
	sfx.queue_free();music.queue_free();await process_frame;quit(1 if failed else 0)
func _initialize() -> void:call_deferred("run")
