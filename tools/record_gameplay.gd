extends SceneTree
## Records the running game through mouse input. No fixture hands or forced results. Countdown uses the capture frame clock.
var app: Node
var game: Viewport
var caption: Label
var pointer: Polygon2D
var mode := "game1"
var shots := "res://output/gameplay_recording/"
var steps: Array = []
var event_choice:=0
var capture_last_wall := 0
var capture_last_deadline := 0
var capture_was_running := false

func sync_capture_clock() -> void:
	# Movie Maker renders offline. Keep the existing countdown aligned with
	# captured frames, rather than CPU rendering time. Production code is untouched.
	var now := Time.get_ticks_msec()
	var session = app.session
	var running: bool = session.round_state in ["playing", "selecting"] and session.reading_paused_at == 0 and not session.specials.busy() and session.specials.animation_paused_at == 0
	if running and capture_was_running and session.deadline_ms == capture_last_deadline:
		session.deadline_ms += maxi(0, now - capture_last_wall - 42)
	capture_last_wall = now
	capture_last_deadline = session.deadline_ms
	capture_was_running = running


func hand_position(preferred: String="") -> Vector2:
	app.hand.update_zones()
	for i in range(app.hand.zones.size()-1,-1,-1):
		var zone: Dictionary=app.hand.zones[i]
		if zone.card.kind=="special" or (not preferred.is_empty() and zone.card.asset!=preferred):continue
		# Aim at the exposed part of a fan card, not its overlapped center.
		var polygon: PackedVector2Array=zone.rest
		for row in [0.12,0.25,0.4,0.6,0.8]:
			for column in [0.12,0.25,0.5,0.75,0.88]:
				var pos: Vector2=polygon[0].lerp(polygon[1],column).lerp(polygon[3].lerp(polygon[2],column),row)
				if app.hand.hover_hit(pos).get("uid","")==zone.card.uid:return pos
	return Vector2.ZERO

func wait(seconds: float) -> void:
	await create_timer(seconds).timeout

func say(text: String) -> void:
	caption.text=text
	steps.append({"frame":Engine.get_process_frames(),"caption":text})
	print("RECORD ",mode," ",text)

func find_button(text: String, node: Node=app) -> Button:
	if node is Button and node.is_visible_in_tree() and not node.disabled and node.text.contains(text):return node
	for child in node.get_children():
		var found:=find_button(text,child)
		if found:return found
	return null

func move_to(pos: Vector2) -> void:
	var start:=pointer.position
	for i in 12:
		var next:=start.lerp(pos,float(i+1)/12)
		var motion:=InputEventMouseMotion.new();motion.position=next;motion.global_position=next;motion.relative=next-pointer.position
		pointer.position=next;game.push_input(motion,true)
		await wait(.025)

func click_at(pos: Vector2) -> void:
	await move_to(pos)
	pointer.color=Color("ff7856")
	for down in [true,false]:
		var event:=InputEventMouseButton.new();event.position=pos;event.global_position=pos;event.button_index=MOUSE_BUTTON_LEFT;event.pressed=down
		game.push_input(event,true);await wait(.12)
	pointer.color=Color("ffe09a");await wait(.5)

func click_control(control: Control) -> void:
	if not is_instance_valid(control) or not control.is_visible_in_tree():push_error("Recording target missing or hidden");quit(1);return
	await click_at(control.get_global_rect().get_center())

func click(text: String) -> void:
	var found:=find_button(text)
	if not found:push_error("Missing visible enabled button: "+text);quit(1);return
	await click_control(found)

func shot(name_: String) -> void:
	await process_frame
	root.get_texture().get_image().save_png(shots+mode+"_"+name_+".png")

func run() -> void:
	for arg in OS.get_cmdline_user_args():
		if arg=="game2":mode=arg
	DirAccess.make_dir_recursive_absolute(shots)
	root.size=Vector2i(1280,800)
	game=root
	app=load("res://scenes/main.tscn").instantiate();game.add_child(app)
	app.music.store_preferences=false;app.music.set_muted(true)
	process_frame.connect(sync_capture_clock)
	root.grab_focus()
	var layer:=CanvasLayer.new();layer.layer=100;root.add_child(layer)
	var background:=ColorRect.new();background.position=Vector2(0,800);background.size=Vector2(1280,100);background.color=Color("153f39");background.mouse_filter=Control.MOUSE_FILTER_IGNORE;layer.add_child(background)
	var badge:=Label.new();badge.position=Vector2(26,810);badge.text="實機操作錄影  /  "+("遊戲 1　資安防守戰" if mode=="game1" else "遊戲 2　資安攻防戰")+"  /  本機試玩 / 展示席代操作";badge.add_theme_font_override("font",load("res://assets/fonts/GenSenRounded2TW-B.otf"));badge.add_theme_font_size_override("font_size",17);badge.modulate=Color("f5d994");layer.add_child(badge)
	caption=Label.new();caption.position=Vector2(26,842);caption.size=Vector2(1230,50);caption.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;caption.add_theme_font_override("font",load("res://assets/fonts/GenSenRounded2TW-B.otf"));caption.add_theme_font_size_override("font_size",23);layer.add_child(caption)
	pointer=Polygon2D.new();pointer.polygon=PackedVector2Array([Vector2(0,0),Vector2(0,24),Vector2(7,17),Vector2(13,28),Vector2(18,25),Vector2(12,15),Vector2(23,15)]);pointer.color=Color("ffe09a");pointer.position=Vector2(645,570);layer.add_child(pointer)
	say("從首頁開始，點「本機試玩」，再選擇遊戲。")
	await wait(2);await click("本機試玩");await wait(1)
	await click_control(app.lobby.choices[0 if mode=="game1" else 1]);await wait(1);await shot("setup")
	say("每階段可選 60、90、120 秒。本次用 120 秒，接著開始抽選。")
	# Native popup windows are not included by Movie Maker. Select the existing
	# UI option through OptionButton's API; session.start reads it normally.
	await move_to(app.time_choice.get_global_rect().get_center())
	app.time_choice.select(2)
	await wait(2);await click("開始抽選");await wait(1)
	say("點一張背面卡抽選身分，入座後才公開資安長。" if mode=="game1" else "點一枚標記抽選隊伍，相同標記就是隊友。")
	var pick:=0
	if mode=="game2":
		for i in app.session.players.size():
			if app.session.players[i].team=="hacker":pick=i;break
	await click_control(app.draw_buttons[pick]);await wait(2);await shot("lottery")
	say("按「入座」，技術卡與團隊特殊卡會從牌堆飛入手中。")
	await click("入座");await wait(3)
	say("發牌後先認識團隊特殊卡。標有「觸發」的牌會依畫面立即處理。")
	await wait(4);await shot("opening")
	for i in 80:
		if find_button("了解　繼續"):await click("了解　繼續")
		elif find_button("不反制，繼續"):await click("不反制，繼續")
		elif not app.opening.active and app.session.round_state=="ready" and find_button("開始本輪"):await click("開始本輪")
		if not app.opening.active and not app.session.specials.busy() and app.session.round_state in ["playing","selecting"]:break
		await wait(.5)
	if app.session.round_state not in ["playing","selecting"]:push_error("Opening did not reach a playable phase");quit(1);return
	if mode=="game2":
		# Inspect only our own available hand to choose the closest matching public event.
		var best:=-1
		for i in app.session.events.size():
			var count:=0
			for requirement in app.catalog.card_rule(app.session.events[i].asset).attack:
				if app.session.players[app.session.local_index].hand.any(func(c):return c.asset==requirement):count+=1
			if count>best:best=count;event_choice=i
		await click_control(app.event_display.previews[event_choice]);await wait(.5)
	say("事件卡旁的「手冊」介紹真實資安事件，閱讀時會暫停倒數。")
	await click_control(app.event_display.find_child("EventManualButton",true,false));await wait(6);await shot("manual")
	if app.session.reading_paused_at<=0:push_error("Manual failed to pause the game");quit(1);return
	say("認識事件背景與防守手法，按「繼續遊戲」恢復倒數。")
	await wait(2);await click("繼續遊戲");await wait(1)
	say("點大張事件卡放大，確認對應區域、分數和需要的技術卡。")
	await click_control(app.event_display.focus_button if app.event_display.focus_button else app.event_display.previews[0]);await wait(4);await shot("event")
	if mode=="game2":
		say("駭客第一輪先行：比較四張事件後，按「選擇這張事件」確認目標。")
		await wait(2);await click("選擇這張事件");await wait(1)
	else:await click("關閉")
	say("滑鼠移到手牌會展開，點卡後可以和事件卡並排比對。")
	var desired:=""
	if mode=="game2":
		for requirement in app.session.event_rule().attack:
			if hand_position(requirement)!=Vector2.ZERO:desired=requirement;break
	var card_pos:=hand_position(desired)
	await move_to(card_pos);await wait(1.8);await click_at(card_pos);await wait(3);await shot("inspect")
	say("先按「放回」可重新選牌，決定後再按「出牌」，卡片會移到板上。")
	await click("放回");await wait(1);card_pos=hand_position(desired)
	await click_at(card_pos);await wait(1);await click("出牌");await wait(2)
	if mode=="game2":
		say("遊戲 2 可以連續出技術卡，和隊友合力湊齊事件要求的手法。")
		var missing: Array=app.session.team_coverage("hacker").missing.duplicate()
		for requirement in missing:
			var pos:=hand_position(requirement)
			if pos!=Vector2.ZERO:
				await click_at(pos);await wait(1);await click("出牌");await wait(1)
	say("自己出牌後按「展示席交牌」。這裡代操作其餘席位，不是真人連線。" if mode=="game1" else "完成本隊出牌後按「本方交牌」，示範席會代操作其餘隊員。")
	await wait(2);await click_control(app.phase_button);await wait(3)
	if app.session.round_state=="playing":
		say("若先行方達成需求，就輪到另一隊回應。本機可按「模擬對方」。")
		await wait(3);await click_control(app.phase_button);await wait(3)
	if app.session.round_state not in ["review","finished"]:push_error("No real round result");quit(1);return
	if is_instance_valid(app.overlay):push_error("Unexpected overlay before result");quit(1);return
	say("交牌結束後自動俯視 CDM 板，揭曉卡牌與本輪結果。")
	await wait(4);await shot("result")
	say("點「詳細判定」查看符合與缺少的手法，以及分數／區域變化。")
	await click("詳細判定");await wait(5);await shot("details")
	if not find_button("查看桌面"):push_error("Result details not opened");quit(1);return
	say("判定表逐項顯示已滿足與缺少的技術卡。讀完後返回桌面。")
	await wait(2);await click("查看桌面");await wait(1)
	if app.session.round_state=="review":
		await click("下一輪")
		say("下一輪先處理特殊卡購買。分數不足會顯示剩餘分數與所需分數。")
		await wait(3);await shot("next_round")
		say("再從牌堆補入新牌。遊戲 1 全體投票購卡，遊戲 2 由先行隊決定。")
		await wait(5)
	say("需要複習時，從選單開啟圖文遊戲說明。準備好就開始下一輪吧！")
	await wait(4)
	FileAccess.open(shots+mode+"_steps.json",FileAccess.WRITE).store_string(JSON.stringify({"mode":mode,"recorded_at":"2026-11-09","source":"running Godot game; injected mouse/keyboard input; no fixture results","steps":steps},"  "))
	print("RECORD_COMPLETE ",mode," result=",app.session.last_result)
	quit()

func _initialize() -> void:call_deferred("run")
