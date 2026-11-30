class_name GameSfx
extends Node
const PREFS="user://sfx_preferences.cfg"
const NAMES=["click","deal","play","discard","flip","special","settle","win","warning"]
var volume:=0.7
var muted:=false
var store_preferences:=true
var unlocked:=false
var bus_index: int
var streams: Dictionary={}
var last: Dictionary={}
var played: Dictionary={}
var voices: Array[AudioStreamPlayer]=[]
var next_voice:=0
var volume_ramp: Tween
func _ready() -> void:
	add_to_group("game_sfx")
	bus_index=AudioServer.get_bus_index("GameSfx")
	if bus_index<0:
		# Godot 4.7 Web add_bus(-1) misorders sample buses. Growing the count preserves routing.
		AudioServer.bus_count+=1;bus_index=AudioServer.bus_count-1;AudioServer.set_bus_name(bus_index,"GameSfx");AudioServer.set_bus_send(bus_index,"Master")
	var prefs:=ConfigFile.new()
	if prefs.load(PREFS)==OK:volume=clampf(prefs.get_value("sfx","volume",.7),0,1);muted=prefs.get_value("sfx","muted",false)
	for cue in NAMES:streams[cue]=load("res://assets/audio/sfx/"+cue+".wav")
	for i in 6:
		var voice:=AudioStreamPlayer.new();voice.bus="GameSfx";voice.volume_db=-10.0
		voice.playback_type=AudioServer.PLAYBACK_TYPE_SAMPLE if OS.has_feature("web") else AudioServer.PLAYBACK_TYPE_STREAM
		add_child(voice);voices.append(voice)
	unlocked=not OS.has_feature("web");apply_volume()
func _input(event: InputEvent) -> void:
	if (event is InputEventMouseButton or event is InputEventScreenTouch or event is InputEventKey) and event.pressed:unlocked=true
func apply_volume(smooth: bool=false) -> void:
	AudioServer.set_bus_mute(bus_index,muted)
	if volume_ramp and volume_ramp.is_valid():volume_ramp.kill()
	var db: float=linear_to_db(volume) if volume>0 else -80.0
	if smooth:
		volume_ramp=create_tween();volume_ramp.tween_method(func(value: float):AudioServer.set_bus_volume_db(bus_index,value),AudioServer.get_bus_volume_db(bus_index),db,.06)
	else:AudioServer.set_bus_volume_db(bus_index,db)
func save() -> void:
	if not store_preferences:return
	var prefs:=ConfigFile.new();prefs.set_value("sfx","volume",volume);prefs.set_value("sfx","muted",muted);prefs.save(PREFS)
func set_volume(value: float) -> void:volume=clampf(value,0,1);apply_volume(true);save()
func set_muted(value: bool) -> void:muted=value;apply_volume();save()
func play_cue(cue: String) -> void:
	if not streams.has(cue) or streams[cue]==null or not unlocked or muted or volume<=0:return
	var now:=Time.get_ticks_msec()
	if now-int(last.get(cue,-1000))<65:return
	# Never truncate an active waveform to reuse its player, which creates a hard click.
	for offset in voices.size():
		var index: int=(next_voice+offset)%voices.size()
		var voice: AudioStreamPlayer=voices[index]
		if voice.playing:continue
		last[cue]=now;played[cue]=int(played.get(cue,0))+1;next_voice=(index+1)%voices.size()
		voice.stream=streams[cue];voice.play();return
