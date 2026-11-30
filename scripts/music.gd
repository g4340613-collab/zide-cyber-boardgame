class_name GameMusic
extends Node
signal changed
const TRACKS={"lobby":preload("res://assets/audio/lobby.mp3"),"game1":preload("res://assets/audio/game1.mp3"),"game2":preload("res://assets/audio/game2.mp3")}
const LEVEL_DB=-12.0
const PREFS="user://music_preferences.cfg"
var player: AudioStreamPlayer
var target:=""
var current:=""
var muted:=false
var volume:=1.0
var unlocked:=false
var store_preferences:=true
var transition: Tween
var bus_index: int
var reported:=false
var volume_ramp: Tween

func _ready() -> void:
	name="BackgroundMusic"
	bus_index=AudioServer.get_bus_index("Music")
	if bus_index<0:
		AudioServer.bus_count+=1;bus_index=AudioServer.bus_count-1;AudioServer.set_bus_name(bus_index,"Music");AudioServer.set_bus_send(bus_index,"Master")
	var preferences:=ConfigFile.new()
	if preferences.load(PREFS)==OK:
		muted=bool(preferences.get_value("music","muted",false))
		volume=clampf(float(preferences.get_value("music","volume",1.0)),0,1)
	player=AudioStreamPlayer.new();player.name="LoopPlayer";player.bus="Music";player.max_polyphony=1
	# Web samples run on the browser audio thread, independently of rendering stalls.
	player.playback_type=AudioServer.PLAYBACK_TYPE_SAMPLE if OS.has_feature("web") else AudioServer.PLAYBACK_TYPE_STREAM;add_child(player)
	for stream: AudioStreamMP3 in TRACKS.values():stream.loop=true;stream.loop_offset=0;stream.beat_count=0
	unlocked=not OS.has_feature("web")
	AudioServer.set_bus_mute(bus_index,muted)
	apply_volume()

func apply_volume(smooth: bool=false) -> void:
	if volume_ramp and volume_ramp.is_valid():volume_ramp.kill()
	var db: float=linear_to_db(volume) if volume>0 else -80.0
	if smooth:
		volume_ramp=create_tween();volume_ramp.tween_method(func(value: float):AudioServer.set_bus_volume_db(bus_index,value),AudioServer.get_bus_volume_db(bus_index),db,.06)
	else:AudioServer.set_bus_volume_db(bus_index,db)

func save_preferences() -> void:
	if not store_preferences:return
	var preferences:=ConfigFile.new()
	preferences.set_value("music","muted",muted);preferences.set_value("music","volume",volume);preferences.save(PREFS)

func set_volume(value: float) -> void:
	volume=clampf(value,0,1);apply_volume(true);save_preferences();changed.emit()

func _input(event: InputEvent) -> void:
	if unlocked:return
	if (event is InputEventMouseButton and event.pressed) or (event is InputEventScreenTouch and event.pressed) or (event is InputEventKey and event.pressed):
		unlocked=true;apply_context();changed.emit()
	# Do not consume the gesture: login, cards and camera still receive it.

func set_context(context: String) -> void:
	if not TRACKS.has(context):return
	if target==context:return
	target=context;apply_context()

func apply_context() -> void:
	if not unlocked or muted or target.is_empty():return
	if transition and transition.is_valid():transition.kill()
	transition=create_tween()
	if current==target and player.playing:
		transition.tween_property(player,"volume_db",LEVEL_DB,.18);return
	if player.playing:transition.tween_property(player,"volume_db",-60.0,.28)
	transition.tween_callback(start_target)
	transition.tween_property(player,"volume_db",LEVEL_DB,.42)

func start_target() -> void:
	player.stop();current=target;reported=false
	player.stream=TRACKS[current];player.volume_db=-60.0;player.play();changed.emit()

func set_muted(value: bool) -> void:
	if muted==value:return
	muted=value;AudioServer.set_bus_mute(bus_index,muted)
	if transition and transition.is_valid():transition.kill()
	if muted:player.stop()
	else:
		# Restart only this track; exactly one music player can be active.
		apply_context()
	save_preferences()
	changed.emit()

func toggle() -> void:
	set_muted(not muted)

func button_text() -> String:
	return "音樂：關" if muted else "音樂：開"

func _process(_delta: float) -> void:
	if reported or not player or not player.playing or player.get_playback_position()<.5:return
	var peak: float=AudioServer.get_bus_peak_volume_left_db(bus_index,0)
	if peak> -70:
		reported=true
		# Local diagnostics contain only the public track ID and mixer status, no player data.
		print("MUSIC_ACTIVE track=",current," position=",snappedf(player.get_playback_position(),.01)," peak_db=",snappedf(peak,.1)," loop=",player.stream.loop)
