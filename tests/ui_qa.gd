extends "res://tests/runtime_qa.gd"
const Motion=preload("res://scripts/ui_motion.gd")
var UI_OUT: String="res://qa/cards_20261014/ui_regression/" if OS.get_cmdline_user_args().has("--card-style") else "res://qa/fullscreen_entrance_20261013/ui_regression/" if OS.get_cmdline_user_args().has("--fullscreen-style") else "res://qa/round_reveal_20261012/ui_regression/" if OS.get_cmdline_user_args().has("--reveal-style") else "res://qa/tour_20261012/ui_regression/" if OS.get_cmdline_user_args().has("--tour-style") else "res://qa/party_ui_20261011/" if OS.get_cmdline_user_args().has("--party-style") else "res://qa/ui_20261011/"
var measurements: Array=[]

func capture(name_: String) -> void:
	var original_deadline: int=app.session.deadline_ms
	if app.session.round_state in ["playing","selecting"]:app.session.deadline_ms=Time.get_ticks_msec()+app.session.round_seconds*1000
	await get_tree().process_frame
	RenderingServer.force_draw()
	get_viewport().get_texture().get_image().save_png(UI_OUT+name_+".png")
	app.session.deadline_ms=original_deadline

func start_visible(mode: String, seed_: int=714) -> void:
	app.session.start(mode,5 if mode=="game1" else 6,3,seed_)
	app.rebuild_table();app.enter_seat();app.session.deadline_ms=Time.get_ticks_msec()+3600000
	await settle(.6)

func layout_checks(context: String) -> void:
	var viewport:=get_viewport().get_visible_rect()
	var hud: Rect2=app.hud.get_global_rect()
	var events: Rect2=app.event_display.get_global_rect()
	check(hud.size.y<=72,"compact HUD under 72 px: "+context)
	check(viewport.encloses(hud) and viewport.encloses(events),"HUD and events stay fully on screen: "+context)
	check(not hud.intersects(events),"HUD does not cover event reader: "+context)
	var focus: TextureButton=app.event_display.focus_button
	check(focus.size.y>=(195 if viewport.size.y<500 else 300),"large event face readable height: "+context)
	check(is_equal_approx(focus.size.x/focus.size.y,focus.texture_normal.get_width()/float(focus.texture_normal.get_height())),"event face aspect ratio preserved: "+context)
	for b in app.hud_actions.get_children():
		if b.visible:check(viewport.encloses(b.get_global_rect()) and b.size.y>=44,"visible HUD button keeps touch target: "+context+b.text)
	for preview in app.event_display.previews:check(preview.size.x>=44 and preview.size.y>=44,"event thumbnail touch target: "+context)
	check(app.hand.zones.all(func(z):return not events.has_point(z.center) and not hud.has_point(z.center)),"held card centers remain unblocked by HUD/events: "+context)
	measurements.append({"context":context,"hud_height":hud.size.y,"event_face":str(focus.size),"event_panel":str(events),"viewport":str(viewport.size)})

func run(main: Node) -> void:
	app=main;DirAccess.make_dir_recursive_absolute(UI_OUT);await settle(.4)
	if OS.get_cmdline_user_args().has("--party-style") or OS.get_cmdline_user_args().has("--tour-style"):await check_party_entrance()
	app.cloud.use_development()
	for size_ in [Vector2i(1280,720),Vector2i(844,390),Vector2i(667,375)]:
		get_window().size=size_;await settle(.3)
		for mode in ["game1","game2"]:
			await start_visible(mode)
			layout_checks(mode+str(size_))
			await capture(mode+"_%dx%d"%[size_.x,size_.y])
			var before: Transform3D=app.camera.transform
			if mode=="game2":
				var time_before: float=app.session.seconds_left()
				await click(app.event_display.previews[3].get_global_rect().get_center());await settle(.4)
				check(app.event_display.focus_index==3 and not is_instance_valid(app.overlay),"thumbnail swaps focus without modal")
				check(app.session.selected_event==-1,"browsing events never commits game selection")
				check(app.session.seconds_left()<time_before,"event transition does not pause countdown")
				check(app.camera.transform==before,"event thumbnail does not turn seated camera")
			await click(app.event_display.focus_button.get_global_rect().get_center());await settle(.4)
			check(is_instance_valid(app.overlay),"large event face opens full inspector")
			check(viewport_encloses_modal(),"full event inspector remains in viewport: "+mode+str(size_))
			await capture(mode+"_inspector_%d"%size_.x)
			app.close_overlay();app.toggle_overview();await settle(.65)
			check_full_board(mode+str(size_))
			await capture(mode+"_overview_%d"%size_.x)
			app.toggle_overview()
			if app.camera.view_tween and app.camera.view_tween.is_running():await app.camera.view_tween.finished
			await get_tree().process_frame
			if not app.camera.transform.is_equal_approx(before):print("CAMERA_MISMATCH ",mode,size_,before,app.camera.transform)
			check(app.camera.transform.is_equal_approx(before),"overview restores pose after new HUD layout")
	# All character hand positions remain usable beside the enlarged event reader.
	get_window().size=Vector2i(844,390);await settle(.3)
	for appearance in 6:
		await start_visible("game2",710+appearance)
		app.session.players[app.session.local_index].appearance=appearance
		app.rebuild_table();app.enter_seat();app.session.deadline_ms=Time.get_ticks_msec()+3600000;await settle(.7)
		layout_checks("character_%d"%appearance)
	# Actual mouse/touch card gestures still belong to the hand, not the camera or event panel.
	var point: Vector2=app.hand.zones[2].center
	var yaw: float=app.camera.yaw
	await drag(point,Vector2(30,0),true)
	check(app.camera.yaw==yaw and app.hand.scroll>0,"touch fan swipe stays isolated from camera")
	app.hand.refresh(false);await settle(.2)
	await click(app.hand.zones[0].center);check(is_instance_valid(app.overlay),"click original held card still opens inspector")
	await settle(.4)
	var comparison=app.overlay.find_child("EventComparison",true,false)
	check(comparison.focus_button.size.y>=170 and comparison.previews.size()==4,"hand inspector includes large event plus four accessible thumbnails")
	check(viewport_encloses_modal(),"hand/event comparison fits mobile")
	await capture("mobile_hand_event_comparison")
	await click(comparison.previews[1].get_global_rect().get_center());await settle(.3)
	await click_button("返回手牌")
	check(not app.selected_card.is_empty(),"event inspection returns to same selected hand")
	app.close_overlay()
	# New-card fade/hover is bounded, reduced motion is immediate and input still works.
	app.open_menu();await settle(.4);check(viewport_encloses_modal(),"compact menu with motion setting fits")
	await click_button("減少動態：關");await settle(.3)
	check(not Motion.enabled,"reduced-motion setting disables optional UI transitions")
	app.close_overlay();app.event_display.focus_event(2)
	check(app.event_display.focus_button.scale==Vector2.ONE and app.event_display.focus_button.modulate.a==1,"reduced-motion event swap immediately visible")
	app.open_menu();await settle(.2);await click_button("減少動態：開");app.close_overlay();await settle(.3)
	check(Motion.enabled,"motion can be re-enabled")
	# Normal game state drives token landing and outcome motion; repeated sync never replays a token.
	await start_visible("game1")
	app.session.events[0].asset="event_003"
	for i in app.session.players.size():
		app.session.players[i].hand=[{"uid":"ui_fixture_%d"%i,"asset":"defense_001","kind":"defense"}]
	app.session.expire_round();app.sync_round_ui();await settle(1.9)
	check(app.round_banner.visible and app.camera.overview,"round automatically presents board and result summary")
	app.show_round_result();await settle(.35)
	check(is_instance_valid(app.overlay) and app.overlay.find_child("ResultAccent",true,false)!=null,"animated result includes outcome accent")
	check(viewport_encloses_modal(),"result with animated accent fits mobile")
	await capture("mobile_result")
	var token: Node3D=app.tabletop.markers.data.get_node("ControlToken")
	check(token.position.is_equal_approx(Vector3.ZERO) and token.scale.is_equal_approx(Vector3.ONE),"token animation settles exactly on region anchor")
	var token_id:=token.get_instance_id();app.tabletop.sync_result()
	check(app.tabletop.markers.data.get_node("ControlToken").get_instance_id()==token_id,"same-owner refresh does not recreate or reanimate token")
	app.close_overlay();app.reset_demo();await settle(.4)
	check(app.session.scores.security==0 and not app.tabletop.markers.data.has_node("ControlToken"),"reset clears result visuals")
	# Same UID in a newly dealt game can represent a different asset; reader must update artwork.
	var old_id: String=app.session.events[0].uid
	app.session.events[0].asset="event_005";app.refresh_event_display();await settle(.4)
	check(app.session.events[0].uid==old_id and app.event_display.focus_button.texture_normal==app.catalog.texture("event_005"),"event artwork refresh includes asset identity, not only UID")
	get_window().size=Vector2i(1280,720);await settle(.4);app.refresh_event_display();await settle(.4);await capture("final_desktop")
	var report={"checks":results.size(),"failed":failed,"results":results,"measurements":measurements,"physical_touch_device":false,"method":"Rendered Godot viewport, real UI mouse events and injected touch events"}
	var f:=FileAccess.open(UI_OUT+"ui_results.json",FileAccess.WRITE);f.store_string(JSON.stringify(report,"  "));f.close()
	print("UI_QA ",results.size()," checks; failures=",failed);get_tree().quit(1 if failed else 0)

func viewport_encloses_modal() -> bool:
	return get_viewport().get_visible_rect().encloses(app.overlay.get_child(0).get_child(0).get_global_rect())

func check_party_entrance() -> void:
	check(app.game_buttons.all(func(b):return b.disabled),"mode entry requires login or explicit local trial")
	for size_ in [Vector2i(1280,720),Vector2i(844,390),Vector2i(667,375)]:
		get_window().size=size_;await settle(.6);app.show_lobby();await settle(.6)
		var screen:=get_viewport().get_visible_rect()
		check(app.lobby.visible and app.lobby.stage_view.render_target_update_mode==SubViewport.UPDATE_ALWAYS,"original character showcase active: "+str(size_))
		check(not app.room.visible and not app.seating.visible,"gameplay geometry hidden during entrance preview")
		check(screen.encloses(app.lobby.menu.get_global_rect()),"mode menu fully visible: "+str(size_))
		check(screen.encloses(app.lobby.account.get_global_rect()),"login and trial fully visible: "+str(size_))
		check(not app.lobby.footer.get_global_rect().intersects(app.lobby.account.get_global_rect()),"account actions above footer: "+str(size_))
		check(app.game_buttons.size()==2,"only two game modes in entrance")
		await capture("entrance_%dx%d"%[size_.x,size_.y])
	app.on_cloud({"status":"error","message":"尚未設定 Supabase URL、publishable key 與 Google provider。可使用開發替身測試房間；真實登入尚未驗證。"});await settle(.4)
	check(viewport_encloses_modal(),"login configuration error wraps inside narrow landscape")
	await capture("login_configuration_notice");app.close_overlay()
	app.cloud.use_development();await settle(.2)
	check(app.game_buttons.all(func(b):return not b.disabled),"local trial unlocks both mode choices")
	await click(app.game_buttons[0].get_global_rect().get_center());await settle(.4)
	check(viewport_encloses_modal(),"cream mode setup fits narrow landscape")
	await click_button("開始抽選");await settle(.4)
	check(viewport_encloses_modal(),"cream role lottery fits narrow landscape")
	await click(app.draw_buttons[1].get_global_rect().get_center());await settle(1.2)
	await capture("role_lottery_mobile")
	await click_button("入座 · 開始倒數");await settle(.5)
	check(not app.lobby.visible and app.lobby.stage_view.render_target_update_mode==SubViewport.UPDATE_DISABLED,"showcase stops rendering during gameplay")
	check(app.room.visible and app.seating.visible and app.tabletop.visible,"original gameplay room restored after entry")
