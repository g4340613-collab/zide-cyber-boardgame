extends SceneTree
var app: Node
var failed:=0
func _initialize() -> void:call_deferred("run")
func check(ok: bool, label: String) -> void:
	print("PASS " if ok else "FAIL ",label)
	if not ok:failed+=1
func settle() -> void:await create_timer(.3).timeout
func run() -> void:
	app=load("res://scenes/main.tscn").instantiate();root.add_child(app);await settle()
	check(app.lobby.footer_actions.get_child_count()==3,"homepage has guide, tutorial and icon menu")
	check(app.lobby.footer_actions.get_node("HomeGameGuide")!=null,"game guide is directly on homepage")
	check(app.lobby.footer_actions.get_node("HomeVideoGuide")!=null,"video guide is directly on homepage")
	check(app.lobby.menu_button.text.is_empty() and app.lobby.menu_button.icon!=null,"menu icon has tooltip and no label")
	app.open_menu();await settle()
	check(app.overlay.find_child("RenameNickname",true,false).disabled,"signed-out rename disabled")
	app.close_overlay();app.cloud.use_development();app.open_menu();await settle()
	check(app.overlay.find_child("RenameNickname",true,false).disabled,"guest rename disabled")
	app.close_overlay();app.on_cloud({"status":"authenticated","nickname":"測試玩家","development":false})
	check(app.lobby.login_button.text=="登出 Google 帳號","Google authentication changes login to logout")
	for size_ in [Vector2i(1280,720),Vector2i(708,680),Vector2i(793,420)]:
		root.size=size_;app.resize_ui();app.open_menu();await settle()
		check(not app.overlay.find_child("RenameNickname",true,false).disabled,"signed-in rename enabled")
		check(root.get_visible_rect().encloses(app.overlay.get_child(0).get_child(0).get_global_rect()),"menu fits "+str(size_))
		var volume=app.overlay.find_child("MusicVolume",true,false);var old=app.music.volume
		volume.value=37;check(is_equal_approx(app.music.volume,.37),"home music slider changes volume");volume.value=old*100
		check(app.overlay.find_child("SfxVolume",true,false)!=null,"home sound effect volume available")
		if DisplayServer.get_name()!="headless":
			await process_frame;RenderingServer.force_draw();root.get_texture().get_image().save_png("res://qa/home_menu_20261109/menu_%d.png"%size_.y)
		app.close_overlay()
	app.entered=true;app.open_menu();await settle()
	check(app.overlay.find_child("RenameNickname",true,false)==null,"table menu retains game actions without account editing")
	print("HOME MENU failures=",failed);quit(1 if failed else 0)
