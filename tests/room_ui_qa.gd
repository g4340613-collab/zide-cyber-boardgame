extends SceneTree
var checks:=0
var failed:=0
func verify(ok: bool, label: String) -> void:
	checks+=1
	if not ok:failed+=1;push_error(label)
func _initialize() -> void:
	call_deferred("run")
func run() -> void:
	var app=load("res://scenes/main.tscn").instantiate()
	root.add_child(app)
	await process_frame
	var buttons: Array=app.hud_actions.get_children()
	verify(buttons[buttons.size()-2]==app.chat_button and buttons.back().text=="選單","chat button immediately before menu")
	verify(app.chat_button.icon!=null,"chat SVG is loaded")
	for config in [["game1",5,0],["game2",4,2],["game2",5,2],["game2",5,3],["game2",6,3]]:
		app.chat.room={"mode":config[0],"capacity":config[1],"securityCount":config[2],"code":"ROOM_TEST"}
		app.on_chat({"type":"room_ready","mode":config[0]})
		verify(app.setup_mode==config[0],"server room selects mode")
		app.start_lottery()
		verify(app.session.players.size()==config[1],"server room fixes seat count without local selector")
		if config[0]=="game2":
			verify(app.session.players.filter(func(p):return p.role=="security").size()==config[2],"five-player team split follows room")
		app.close_overlay()
	app.on_chat({"type":"unread","count":3})
	verify(app.chat_button.text=="3","HUD shows unread count")
	app.on_chat({"type":"unread","count":0})
	verify(app.chat_button.text=="","HUD returns to icon")
	print("ROOM_UI_QA ",checks," checks; failures=",failed)
	app.queue_free();await process_frame;quit(1 if failed else 0)
