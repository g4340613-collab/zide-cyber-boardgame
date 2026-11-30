class_name CloudBridge
extends Node
signal changed(data: Dictionary)
var callback: JavaScriptObject
var api: JavaScriptObject
var state: Dictionary={"status":"signed_out","nickname":"","development":false}
var dev_records: Array=[]

func _ready() -> void:
	if OS.has_feature("web"):
		api=JavaScriptBridge.get_interface("ZideCloud")
		if api!=null:
			callback=JavaScriptBridge.create_callback(_receive)
			api.connectGodot(callback)

func _receive(args: Array) -> void:
	if args.is_empty():return
	var data=JSON.parse_string(str(args[0]))
	if data is Dictionary:
		if data.get("status","") in ["authenticated","signed_out"]:state=data
		changed.emit(data)

func request(action: String, payload: Dictionary={}) -> void:
	if OS.has_feature("web") and api!=null and (not state.get("development",false) or action=="login"): api.request(action,JSON.stringify(payload))
	elif action=="login":
		state={"status":"error","message":"Google 登入僅供 Web 版。編輯器可選獨立開發替身。"};changed.emit(state)
	elif action=="logout":
		if OS.has_feature("web") and api!=null:api.development(false)
		dev_records.clear();state={"status":"signed_out","nickname":"","development":false};changed.emit(state)
	elif action=="save":
		if not state.get("development",false):return
		var row:=payload.duplicate(true);row["development"]=true
		var existing:=dev_records.find_custom(func(r):return r.p_request_id==payload.p_request_id)
		if existing<0:dev_records.append(row)
		else:dev_records[existing]=row
		changed.emit({"status":"save_result","message":"僅保存在開發替身記憶體。未同步雲端。","development":true})
	elif action=="history":
		changed.emit({"status":"dev_history","count":dev_records.size(),"development":true})

func use_development() -> void:
	if OS.has_feature("web") and api!=null:api.development(true)
	dev_records.clear();state={"status":"authenticated","nickname":"開發測試玩家","development":true}
	changed.emit(state)
