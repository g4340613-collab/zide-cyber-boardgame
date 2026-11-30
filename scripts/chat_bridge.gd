class_name ChatBridge
extends Node
signal changed(data: Dictionary)
var api: JavaScriptObject
var callback: JavaScriptObject
var room: Dictionary={}
var focused:=false
var covered:=false
func _ready() -> void:
	if OS.has_feature("web"):
		api=JavaScriptBridge.get_interface("ZideChat")
		if api!=null:
			callback=JavaScriptBridge.create_callback(_receive)
			api.connectGodot(callback)
func _receive(args: Array) -> void:
	if args.is_empty():return
	var data=JSON.parse_string(str(args[0]))
	if not data is Dictionary:return
	if data.get("type")=="room":room=data.room
	if data.get("type")=="left":room={};focused=false
	if data.get("type")=="focus":focused=data.get("active",false)
	changed.emit(data)
func mode_changed(mode: String) -> void:
	if api!=null:api.setContext(mode)
func new_match() -> void:
	if api!=null:api.newLocalMatch()
func leave() -> void:
	room={};focused=false
	if api!=null:api.leave()
func draw_team() -> void:
	if api!=null:api.drawForGame()
func cover(value: bool) -> void:
	if value==covered:return
	covered=value
	if api!=null:api.overlay(value)

func playing(value: bool) -> void:
	if api!=null:api.setPlaying(value)

func toggle() -> void:
	if api!=null:api.togglePanel()

func open_lobby(mode: String) -> void:
	if api!=null:api.openLobby(mode)
