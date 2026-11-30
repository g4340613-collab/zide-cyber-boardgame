extends Node3D
const EventPanel=preload("res://scripts/event_display.gd")
const Motion=preload("res://scripts/ui_motion.gd")
const Palette=preload("res://scripts/party_theme.gd")
const Entrance=preload("res://scripts/party_lobby.gd")
const OutcomeFX=preload("res://scripts/round_effects.gd")
const SpecialPanel=preload("res://scripts/special_ui.gd")
var event_reading: PanelContainer
var event_manual: EventManual
var card_inspector: CardInspector
var special_ui: SpecialUI
var special_button: Button
var special_notice: SpecialNotice
const Guide=preload("res://scripts/turn_guide.gd")
const Summary=preload("res://scripts/round_summary.gd")
const Music=preload("res://scripts/music.gd")
var turn_guide: TurnGuide
var round_banner: RoundSummary
var result_fx: RoundEffects
var round_reveal_active:=false
var round_review_view:=false
var reveal_serial:=0
var sfx: GameSfx
var music: GameMusic
var catalog: AssetCatalog
var session: PrototypeSession
var room: GameRoom
var seating: SeatManager
var tabletop: TableLayout
var camera: SeatCamera
var live:=preload("res://scripts/live_table.gd").new(self)
var chat: ChatBridge
var pending_chat_draw:=-1
var chat_game_match:=""
var chat_button: Button
var cloud: CloudBridge
var ui: Control
var lobby: Control
var hud: Control
var hand: HandView
var overlay: Control
var profile_label: Label
var login_message: Label
var game_buttons: Array[Button]=[]
var status_label: Label
var timer_label: Label
var round_progress: ProgressBar
var next_button: Button
var overview_button: Button
var hand_hint: Label
var special_hint: Label
var event_display: EventPanel
var selected_card: Dictionary={}
var marker_states: Dictionary={}
var entered:=false
var nickname:=""
var dev_mode:=false
var pending_save: Dictionary={}
var main_theme: Theme
var toast: Label
var toast_timer:=0.0
var purchase_flow: PurchaseFlow
var opening: OpeningFlow
var transfers: CardTransferFlow
var qa_mode:=false
var cloud_overlay:=false
var setup_mode:="game1"
var count_choice: OptionButton
var split_choice: OptionButton
var time_choice: OptionButton
var draw_buttons: Array[Button]=[]
var draw_result: Label
var draw_enter: Button
var drawing:=false
var elapsed:=0.0
var phase_button: Button
var result_button: Button
var score_label: Label
var showing_roles:=false
var shown_result_round:=0
var recenter_button: Button
var hud_actions: HBoxContainer
var toast_home:=Vector2.ZERO
var last_score_text:=""
var last_phase_key:=""

func _ready() -> void:
	get_window().content_scale_size=Vector2i.ZERO;sync_web_scale()
	catalog=AssetCatalog.new();session=PrototypeSession.new(catalog);session.start("game2",6,3,20261006)
	room=GameRoom.new();add_child(room);room.build(catalog.room)
	camera=SeatCamera.new();add_child(camera);camera.configure(catalog.room.camera);camera.current=true;camera.picked.connect(open_info)
	chat=ChatBridge.new();chat.changed.connect(on_chat);add_child(chat)
	cloud=CloudBridge.new();cloud.changed.connect(on_cloud)
	sfx=GameSfx.new();add_child(sfx)
	music=Music.new();add_child(music)
	build_theme();build_ui();special_ui=SpecialPanel.new(self);card_inspector=CardInspector.new(self);purchase_flow=PurchaseFlow.new(self);opening=OpeningFlow.new(self);transfers=CardTransferFlow.new(self);rebuild_table();show_lobby();add_child(cloud)
	special_notice=SpecialNotice.new();ui.add_child(special_notice)
	get_viewport().size_changed.connect(resize_ui)
	qa_mode=OS.get_cmdline_user_args().has("--opening-qa") or OS.get_cmdline_user_args().has("--gallery-qa") or OS.get_cmdline_user_args().has("--presentation-qa") or OS.get_cmdline_user_args().has("--refinement-qa") or OS.get_cmdline_user_args().has("--purchase-qa") or OS.get_cmdline_user_args().has("--hand-flow-qa") or OS.get_cmdline_user_args().has("--special-qa") or OS.get_cmdline_user_args().has("--turn-qa") or OS.get_cmdline_user_args().has("--outcome-qa") or OS.get_cmdline_user_args().has("--board-qa") or OS.get_cmdline_user_args().has("--card-art-qa") or OS.get_cmdline_user_args().has("--qa") or OS.get_cmdline_user_args().has("--rules-qa") or OS.get_cmdline_user_args().has("--ui-qa") or OS.get_cmdline_user_args().has("--music-qa") or OS.get_cmdline_user_args().has("--tour-qa") or OS.get_cmdline_user_args().has("--reveal-qa")
	if qa_mode:call_deferred("run_qa")

func build_theme() -> void:
	main_theme=Palette.make_theme()

func panel_style(alpha: float=.98) -> StyleBoxFlat:
	return Palette.panel(alpha)

func text_label(parent: Node, text_: String, font_size: int=18) -> Label:
	var label:=Label.new();label.text=text_;label.add_theme_font_size_override("font_size",font_size);parent.add_child(label);return label

func button(parent: Node, text_: String, action: Callable) -> Button:
	var b:=Button.new();b.text=text_;b.custom_minimum_size.y=44;b.pressed.connect(action,CONNECT_DEFERRED);b.pressed.connect(func():sfx.play_cue("click") if is_instance_valid(sfx) else null);parent.add_child(b)
	b.mouse_entered.connect(func():Motion.hover(b,true))
	b.mouse_exited.connect(func():Motion.hover(b,false))
	return b

func build_ui() -> void:
	var layer:=CanvasLayer.new();add_child(layer)
	ui=Control.new();ui.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT);ui.mouse_filter=Control.MOUSE_FILTER_IGNORE;ui.theme=main_theme;layer.add_child(ui)
	lobby=Entrance.new();ui.add_child(lobby);lobby.build(catalog)
	lobby.mode_selected.connect(choose_mode);lobby.tutorial_requested.connect(show_video_guide);lobby.guide_requested.connect(func():show_game_guide("game1",false));lobby.login_requested.connect(func():cloud.request("login"))
	lobby.trial_requested.connect(func():cloud.use_development());lobby.history_requested.connect(func():cloud.request("history"));lobby.logout_requested.connect(func():cloud.request("logout"))
	profile_label=lobby.profile;login_message=lobby.message;game_buttons=lobby.choices
	lobby.menu_requested.connect(open_menu)
	hud=PanelContainer.new();hud.name="RoundHUD";hud.add_theme_stylebox_override("panel",panel_style(.89));ui.add_child(hud)
	var hud_col:=VBoxContainer.new();hud_col.add_theme_constant_override("separation",3);hud.add_child(hud_col)
	var row_top:=HBoxContainer.new();row_top.add_theme_constant_override("separation",12);hud_col.add_child(row_top)
	var information:=VBoxContainer.new();information.add_theme_constant_override("separation",7);information.alignment=BoxContainer.ALIGNMENT_CENTER;information.size_flags_horizontal=Control.SIZE_EXPAND_FILL;row_top.add_child(information)
	status_label=text_label(information,"",16);status_label.clip_text=true;status_label.text_overrun_behavior=TextServer.OVERRUN_TRIM_ELLIPSIS
	status_label.custom_minimum_size.y=23;status_label.vertical_alignment=VERTICAL_ALIGNMENT_CENTER
	status_label.tooltip_text="目前回合與行動階段"
	score_label=text_label(information,"",13);score_label.add_theme_color_override("font_color",Palette.MUTED);score_label.clip_text=true
	score_label.custom_minimum_size.y=19;score_label.vertical_alignment=VERTICAL_ALIGNMENT_CENTER
	timer_label=text_label(row_top,"60",23);timer_label.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER;timer_label.vertical_alignment=VERTICAL_ALIGNMENT_CENTER;timer_label.custom_minimum_size.x=62
	hud_actions=HBoxContainer.new();hud_actions.add_theme_constant_override("separation",6);row_top.add_child(hud_actions)
	overview_button=button(hud_actions,"俯視全板",toggle_overview)
	recenter_button=button(hud_actions,"看回桌面",recenter_view)
	phase_button=button(hud_actions,"展示席交牌",complete_local_phase)
	result_button=button(hud_actions,"查看結果",show_round_result);result_button.hide()
	next_button=button(hud_actions,"下一輪",advance_round);next_button.hide()
	chat_button=button(hud_actions,"",func():chat.toggle())
	chat_button.icon=load("res://assets/ui/chat.svg");chat_button.expand_icon=true;chat_button.add_theme_constant_override("icon_max_width",20)
	chat_button.custom_minimum_size.x=48;chat_button.visible=OS.has_feature("web");chat_button.tooltip_text="房間聊天"
	button(hud_actions,"選單",open_menu)
	for b in hud_actions.get_children():
		b.add_theme_font_size_override("font_size",14)
		for state in ["normal","hover","pressed","disabled"]:
			var box:=Palette.button_style(state,b==phase_button or b==next_button)
			box.set_corner_radius_all(11);box.content_margin_left=12;box.content_margin_right=12;box.content_margin_top=4;box.content_margin_bottom=4
			box.shadow_size=0
			b.add_theme_stylebox_override(state,box)
	round_progress=ProgressBar.new();round_progress.show_percentage=false;round_progress.custom_minimum_size.y=2;round_progress.mouse_filter=Control.MOUSE_FILTER_IGNORE;hud_col.add_child(round_progress)
	var track:=StyleBoxFlat.new();track.bg_color=Color("ead3a7");round_progress.add_theme_stylebox_override("background",track)
	var fill:=StyleBoxFlat.new();fill.bg_color=Palette.ORANGE;round_progress.add_theme_stylebox_override("fill",fill)
	hand=HandView.new();hand.catalog=catalog;hand.session=session;hand.camera=camera;camera.hands.add_child(hand);hand.selected.connect(open_card)
	hand_hint=text_label(ui,"",16);hand_hint.mouse_filter=Control.MOUSE_FILTER_IGNORE
	special_hint=text_label(ui,"",16);special_hint.mouse_filter=Control.MOUSE_FILTER_IGNORE;special_hint.horizontal_alignment=HORIZONTAL_ALIGNMENT_RIGHT;special_hint.add_theme_color_override("font_color",Palette.CREAM)
	for label in [hand_hint,special_hint]:
		label.add_theme_color_override("font_color",Palette.CREAM);label.add_theme_constant_override("outline_size",4);label.add_theme_color_override("font_outline_color",Palette.INK)
	event_display=EventPanel.new();event_display.name="VisiblePublicEvents";ui.add_child(event_display);event_display.inspected.connect(inspect_event);event_display.reading_requested.connect(show_event_reading)
	special_button=button(ui,"特殊卡",func():special_ui.hub());special_button.hide()
	turn_guide=Guide.new();ui.add_child(turn_guide)
	round_banner=Summary.new();ui.add_child(round_banner);round_banner.details_requested.connect(show_round_result);round_banner.next_requested.connect(advance_round);round_banner.roles_requested.connect(show_role_reveal)
	result_fx=OutcomeFX.new();ui.add_child(result_fx)
	toast=Label.new();toast.mouse_filter=Control.MOUSE_FILTER_IGNORE;toast.add_theme_stylebox_override("normal",panel_style(.92));toast.add_theme_font_size_override("font_size",16);toast.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;ui.add_child(toast);toast.hide()
	resize_ui()

func sync_web_scale() -> void:
	if OS.has_feature("web"):
		var browser_window=JavaScriptBridge.get_interface("window")
		var logical:=Vector2i(Vector2(get_window().size)/maxf(1,float(browser_window.devicePixelRatio)))
		# Keep the HUD usable when the browser chat dock leaves a narrow game area.
		# Uniform scaling preserves the board/card aspect ratio.
		if logical.x>0 and logical.x<640:logical=Vector2i(Vector2(logical)*(640.0/logical.x))
		if get_window().content_scale_size!=logical:get_window().content_scale_size=logical

func resize_ui() -> void:
	sync_web_scale()
	if special_ui!=null:special_ui.fit()
	if card_inspector!=null:card_inspector.fit()
	var s:=get_viewport().get_visible_rect().size
	var compact: bool=s.y<500;main_theme.default_font_size=15 if compact else 18
	lobby.resize_layout(s)
	if is_instance_valid(round_banner):round_banner.fit(s)
	if is_instance_valid(result_fx):result_fx.fit(s)
	var hud_width: float=minf(s.x-16,1160)
	Motion.stop(hud,"slide");hud.position=Vector2((s.x-hud_width)/2,8);hud.size=Vector2(hud_width,0)
	var style:=panel_style(.97);style.content_margin_top=6;style.content_margin_bottom=5;style.content_margin_left=12;style.content_margin_right=12;style.set_corner_radius_all(12);style.border_color=Color("ffe2a0");hud.add_theme_stylebox_override("panel",style)
	status_label.add_theme_font_size_override("font_size",14 if compact else 16)
	recenter_button.visible=s.x>=1000 and not compact
	timer_label.add_theme_font_size_override("font_size",21 if compact else 23)
	hand_hint.add_theme_font_size_override("font_size",14 if compact else 16)
	special_hint.add_theme_font_size_override("font_size",14 if compact else 16)
	hand_hint.position=Vector2(18,s.y-30);special_hint.position=Vector2(s.x-256,s.y-30);special_hint.size=Vector2(238,24)
	toast_home=Vector2(18,82);Motion.stop(toast,"slide");toast.position=toast_home;toast.size=Vector2(minf(440,s.x*.53),0)
	hud.set_deferred("size",Vector2(hud_width,0))
	refresh_event_display();refresh_turn_guide();fit_event_reading()
	if camera.overview and is_instance_valid(tabletop):call_deferred("refit_overview")

func refresh_event_display() -> void:
	if not is_instance_valid(event_display):return
	var s:=get_viewport().get_visible_rect().size
	var compact: bool=s.y<500
	var top: float=76 if compact else 82
	var width: float=226 if compact else clampf(s.x*.27,280,350)
	var height: float=minf(s.y-top-30,570 if session.mode=="game2" else 480)
	event_display.configure(catalog,session.events,session.mode,width,height,4 if session.mode=="game2" else 1,session.selected_event,"spotlight")
	event_display.position=Vector2(s.x-12-event_display.get_combined_minimum_size().x,top)
	event_display.visible=entered and not camera.overview and not is_instance_valid(event_reading)
	if session.mode=="game2" and entered:
		var mine: bool=session.players[session.local_index].team==session.active_team
		event_display.set_context(("選事件　點大卡面確認" if mine else "對方選事件　可點卡查看") if session.round_state=="selecting" else ("回合準備　可用特殊卡" if session.round_state=="ready" else "已選事件 %d"%(session.selected_event+1)))
	else:event_display.set_context("")

func refresh_turn_guide() -> void:
	if not live.view.is_empty() and entered:
		live.hint();return
	if not is_instance_valid(turn_guide):return
	turn_guide.visible=entered and session.mode=="game2" and session.round_state in ["selecting","playing"] and not round_reveal_active
	if not turn_guide.visible:
		place_toast_below_guide(Vector2(18,82))
		return
	var changed: bool=turn_guide.update_phase(session,catalog)
	var screen:=get_viewport().get_visible_rect().size
	var event_width: float=226 if screen.y<500 else clampf(screen.x*.27,280,350)
	turn_guide.fit(screen,screen.x-event_width-44)
	# Wrapped text's minimum height settles after the container receives its width.
	turn_guide.size.y=turn_guide.get_combined_minimum_size().y
	place_toast_below_guide(Vector2(18,turn_guide.position.y+turn_guide.get_combined_minimum_size().y+12))
	if changed:
		Motion.reveal(turn_guide)
		if camera.overview:call_deferred("refit_overview")

func place_toast_below_guide(destination: Vector2) -> void:
	if toast_home.is_equal_approx(destination):return
	toast_home=destination
	# A new round can show its draw notice before the next process frame.
	# Retarget an existing notice when the guide appears or changes height.
	if is_instance_valid(toast) and toast.visible:
		Motion.stop(toast,"slide");toast.position=toast_home

func choose_public_event() -> void:
	var col:=modal("選擇本輪事件　4 選 1")
	text_label(col,"點一張事件查看需求，再確認選擇。",16)
	var display:=EventPanel.new();col.add_child(display)
	var screen:=get_viewport().get_visible_rect().size
	display.configure(catalog,session.events,"game2",minf(screen.x-80,900),maxf(150,screen.y-180),4)
	display.inspected.connect(inspect_event);display.reading_requested.connect(show_event_reading)
	button(col,"返回",close_overlay)

func overview_safe_rect() -> Rect2:
	var s:=get_viewport().get_visible_rect().size
	var top: float=maxf(76,hud.get_global_rect().end.y+12)
	if is_instance_valid(turn_guide) and turn_guide.visible:top=maxf(top,turn_guide.get_global_rect().end.y+12)
	var bottom: float=round_banner.position.y-12 if round_banner.visible else s.y-16
	return Rect2(Vector2(16,top),Vector2(s.x-32,maxf(80,bottom-top)))

func overview_bounds() -> AABB:
	return tabletop.cdm_bounds() if round_review_view else tabletop.overview_bounds()

func refit_overview() -> void:
	if camera.overview and not showing_roles:camera.fit_overview(overview_bounds(),overview_safe_rect(),catalog.room.overview.height,false)

func rebuild_table() -> void:
	cancel_round_reveal()
	if is_instance_valid(seating):seating.free()
	if is_instance_valid(tabletop):tabletop.free()
	seating=SeatManager.new();add_child(seating);seating.build(catalog,session)
	tabletop=TableLayout.new();add_child(tabletop);tabletop.build(catalog,session)
	marker_states.clear();pending_save={};shown_result_round=0;hand.refresh()

func show_lobby(keep_chat: bool=false) -> void:
	close_event_reading()
	var leaving:=entered
	entered=false
	live.reset()
	if leaving and chat!=null and not keep_chat:chat.leave()
	if chat!=null:chat.playing(false)
	pending_chat_draw=-1
	if transfers!=null:transfers.cancel()
	if opening!=null:opening.cancel()
	if purchase_flow!=null:purchase_flow.cancel()
	cancel_round_reveal()
	close_overlay();showing_roles=false;entered=false;session.round_state="ready";lobby.show();hud.hide();hand.hide();camera.hands.hide();hand_hint.hide();special_hint.hide();toast.hide()
	event_display.hide();turn_guide.hide()
	camera.cancel_gesture();camera.locked=true;camera.returning=false;camera.overview=false
	if camera.view_tween:camera.view_tween.kill()
	camera.position=Vector3(3.7,3.25,3.45);camera.look_at(Vector3(0,.65,0));camera.fov=78
	if is_instance_valid(seating):seating.set_local(session.local_index,true)
	room.hide();seating.hide();tabletop.hide();resize_ui();lobby.show_entrance();music.set_context("lobby")

func choose_mode(mode: String) -> void:
	var use_room_service := chat.api != null and OS.has_feature("web")
	if use_room_service:
		use_room_service = chat.api.roomsAvailable(bool(cloud.state.get("development", false)))
	chat_button.visible = use_room_service
	if use_room_service:
		close_overlay();chat.open_lobby(mode);return
	choose_mode_setup(mode)

func choose_mode_setup(mode: String) -> void:
	chat.mode_changed(mode)
	setup_mode=mode
	var col:=modal("遊戲 1　資安防守戰" if mode=="game1" else "遊戲 2　資安攻防戰")
	if not chat.room.is_empty():
		text_label(col,"房號 %s　%d 人"%[chat.room.code,int(chat.room.capacity)],17)
	elif mode=="game2":
		text_label(col,"遊玩人數",16);count_choice=OptionButton.new();count_choice.custom_minimum_size.y=44
		for count in [4,5,6]:count_choice.add_item("%d 人"%count)
		col.add_child(count_choice)
		split_choice=OptionButton.new();split_choice.custom_minimum_size.y=44;split_choice.add_item("資安 2 ／ 駭客 3");split_choice.add_item("資安 3 ／ 駭客 2");col.add_child(split_choice);split_choice.hide()
		count_choice.item_selected.connect(func(index: int):split_choice.visible=index==1)
	else:text_label(col,"5 人　抽選秘密身分",17)
	var timing:=HBoxContainer.new();col.add_child(timing);text_label(timing,"每階段時間",17)
	time_choice=OptionButton.new();time_choice.custom_minimum_size.y=44
	for value in [60,90,120]:time_choice.add_item("%d 秒"%value)
	time_choice.select([60,90,120].find(int(catalog.room.round_seconds)));timing.add_child(time_choice)
	button(col,"開始抽選",start_lottery);button(col,"返回",close_overlay)

func start_lottery() -> void:
	if not chat.room.is_empty() and chat.room.get("phase","")!="drawing":notice("請等待房主開始遊戲");return
	var count: int=int(chat.room.capacity) if not chat.room.is_empty() else (5 if setup_mode=="game1" else [4,5,6][count_choice.selected])
	var security_count: int=2 if count<6 else 3
	if chat.room.is_empty() and setup_mode=="game2" and count==5:security_count=2+split_choice.selected
	if not chat.room.is_empty() and chat.room.mode==setup_mode:
		count=int(chat.room.capacity);security_count=int(chat.room.securityCount)
	if chat.room.is_empty():chat.new_match()
	var duration: int=int(chat.room.seconds) if not chat.room.is_empty() else [60,90,120][time_choice.selected]
	session.start(setup_mode,count,security_count);session.round_seconds=duration;drawing=false
	var col:=modal("抽一張，找到你的身分" if setup_mode=="game1" else "抽取陣營標記")
	text_label(col,"你的選擇",16).add_theme_color_override("font_color",Palette.MUTED)
	var row:=HBoxContainer.new();row.alignment=BoxContainer.ALIGNMENT_CENTER;col.add_child(row);draw_buttons=[]
	for i in count:
		var b:=button(row,"◇\n抽選",draw_local.bind(i));b.custom_minimum_size=Vector2(92,106 if get_viewport().get_visible_rect().size.y<500 else 146);b.add_theme_font_size_override("font_size",17);draw_buttons.append(b)
		if session.mode=="game1":
			var compact: bool=get_viewport().get_visible_rect().size.y<500
			b.custom_minimum_size=Vector2(78,118) if compact else Vector2(104,180)
			var face:=TextureRect.new();face.name="RoleFace";face.mouse_filter=Control.MOUSE_FILTER_IGNORE;face.expand_mode=TextureRect.EXPAND_IGNORE_SIZE;face.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED;b.add_child(face)
			face.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT);face.offset_left=4;face.offset_right=-4;face.offset_top=3;face.offset_bottom=-23
			var caption:=text_label(b,"抽選",13);caption.name="RoleCaption";caption.mouse_filter=Control.MOUSE_FILTER_IGNORE;caption.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER
			caption.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_WIDE);caption.offset_top=-22;caption.offset_bottom=-2
			set_role_draw(b,"","抽選")
	draw_result=text_label(col,"請抽一張牌，全員抽選後自動入座。" if not chat.room.is_empty() else "點選一張牌。",15)
	draw_enter=button(col,"入座　回合準備",func():rebuild_table();enter_seat());draw_enter.disabled=true
	if chat.room.is_empty():button(col,"返回",close_overlay)
	else:draw_enter.hide()

func draw_local(index: int) -> void:
	if drawing or pending_chat_draw>=0:return
	if not chat.room.is_empty():
		pending_chat_draw=index;draw_result.text="正在取得伺服器抽籤結果…";chat.draw_team();return
	finish_draw_local(index)

func finish_draw_local(index: int, team: String="") -> void:
	sfx.play_cue("flip")
	drawing=true
	var choice:=index
	if not team.is_empty():
		for i in session.players.size():
			if session.players[i].role==team:choice=i;break
	session.choose_lottery(choice)
	session.apply_room_bots(chat.room.get("members",[]))
	var order: Array=[]
	for i in session.players.size():
		if i!=session.local_index:order.append(i)
	order.insert(index,session.local_index)
	for i in draw_buttons.size():
		var b: Button=draw_buttons[i];b.disabled=true;b.pivot_offset=b.size/2
		var player: int=order[i]
		var result: String=("你\n"+session.my_role()) if player==session.local_index else ("展示席\n"+session.public_role(player))
		var tween:=b.create_tween();tween.tween_interval(i*.10);tween.tween_property(b,"scale:x",.03,.14)
		tween.tween_callback(reveal_draw.bind(b,result,player));tween.tween_property(b,"scale:x",1.0,.22).set_trans(Tween.TRANS_BACK)
	draw_result.text="你的身分："+session.my_role()+" 　 人物外觀另外隨機分配"
	var finish:=draw_enter.create_tween();finish.tween_interval(1.0);finish.tween_callback(func():draw_enter.disabled=false)

func reveal_draw(b: Button, result: String, player: int) -> void:
	b.text=result
	if session.mode=="game2":
		b.icon=catalog.texture("res://assets/board/%s.png"%session.players[player].team);b.expand_icon=true;b.add_theme_constant_override("icon_max_width",46);b.icon_alignment=HORIZONTAL_ALIGNMENT_CENTER;b.vertical_icon_alignment=VERTICAL_ALIGNMENT_TOP
	else:
		var disclosed: bool=player==session.local_index
		set_role_draw(b,catalog.role_card(session.players[player].role) if disclosed else "","你" if player==session.local_index else "已抽選")

func set_role_draw(b: Button, asset: String, caption: String) -> void:
	b.text="";b.tooltip_text=caption
	b.get_node("RoleFace").texture=catalog.back("role") if asset.is_empty() else catalog.texture(asset)
	b.get_node("RoleFace").set_meta("asset",asset)
	b.get_node("RoleCaption").text=caption

func enter_seat(play_opening: bool=true) -> void:
	chat_game_match=str(chat.room.get("match",""));chat.playing(true)
	purchase_flow.cancel()
	cancel_round_reveal()
	showing_roles=false;entered=true;room.show();seating.show();tabletop.show();lobby.hide_entrance();hud.show();hand.show();close_overlay();toast.hide()
	camera.locked=false;camera.fov=catalog.room.camera.fov;camera.hands.show();camera.sit(seating.eye_positions[session.local_index]);seating.set_local(session.local_index)
	music.set_context(session.mode);tabletop.refresh_events();hand.refresh();overview_button.text="俯視全板";last_phase_key="";last_score_text="";update_hand_hints();resize_ui();Motion.slide(hud,hud.position,Vector2(0,-16))
	if play_opening and session.round_number==1:opening.start()
	elif live.view.is_empty():session.specials.prepare();purchase_flow.schedule()

func start_prepared_round() -> void:
	if not live.view.is_empty():live.move("begin");return
	if opening.active or transfers.active:return
	toast.hide();purchase_flow.request_start()

func _process(delta: float) -> void:
	if chat!=null:chat.cover(is_instance_valid(overlay) or cloud_overlay)
	elapsed+=delta
	if is_instance_valid(special_button):
		special_button.visible=entered and not round_reveal_active and not opening.active and not transfers.active
		special_button.position=Vector2(18,get_viewport().get_visible_rect().size.y-(142 if round_banner.visible else 86))
		var effect_count: int=session.specials.effects.filter(func(e):return e.round==session.round_number).size()
		special_button.text="特殊卡　額外需求" if session.specials.ransom_editable_for(session.active_team) else "特殊卡　處理中" if session.specials.busy() else ("特殊卡　效果 %d"%effect_count if effect_count>0 else "特殊卡")
	if entered:
		if not transfers.active and session.specials.busy() and (not is_instance_valid(overlay) or not overlay.has_meta("special_pending")):special_ui.pending()
		if live.view.is_empty() and not transfers.active and not session.specials.busy() and session.round_state in ["playing","selecting"] and session.seconds_left()<=0:finish_round()
		var ticking: bool=session.round_state in ["playing","selecting"]
		var left: float=session.seconds_left()
		timer_label.text="已暫停" if session.reading_paused_at>0 else "效果中" if session.specials.busy() else ("準備中" if session.round_state=="ready" else ("%02d 秒"%ceili(left)) if ticking else ("已結束" if session.round_state=="finished" else "已結算"))
		timer_label.add_theme_color_override("font_color",Palette.CORAL if left<=5 and ticking else Palette.INK)
		timer_label.scale=Vector2.ONE*(1.0+sin(elapsed*7)*.025 if Motion.enabled and left<=5 and ticking else 1.0)
		round_progress.max_value=session.round_seconds;round_progress.value=left
		next_button.visible=session.round_state=="review" and not round_reveal_active and not round_banner.visible
		result_button.visible=session.round_state in ["review","finished"] and not round_reveal_active and not round_banner.visible
		phase_button.visible=ticking or session.round_state=="ready"
		var own_turn: bool=session.mode=="game1" or session.players[session.local_index].team==session.active_team
		phase_button.text=("選擇事件" if own_turn else "模擬對方") if session.round_state=="selecting" else ("本方交牌" if own_turn else "模擬對方") if session.mode=="game2" else "展示席交牌"
		phase_button.tooltip_text="本機展示：代對方操作，不是正式連線玩家" if session.mode=="game2" and not own_turn else "選事件後出牌，完成本方出牌再交牌"
		phase_button.disabled=transfers.active or opening.active or session.specials.busy() or (session.round_state!="ready" and session.mode=="game1" and session.can_submit(session.local_index) and not session.players[session.local_index].hand.is_empty())
		if session.round_state=="ready":phase_button.text="開始本輪"
		if not live.view.is_empty():
			var me: Dictionary=session.players[session.local_index]
			phase_button.visible=(session.round_state=="ready" and chat.room.owner==chat.room.me.id) or (ticking and own_turn and (session.round_state=="selecting" or session.mode=="game2"))
			phase_button.disabled=live.view.pending!=null or (session.round_state=="playing" and me.done)
			phase_button.text="開始本輪" if session.round_state=="ready" else ("選擇事件" if session.round_state=="selecting" else "我已出完")
			phase_button.tooltip_text=phase_button.text
			if session.round_state=="ready":timer_label.text="%d 秒"%ceili(maxf(0,(session.deadline_ms-Time.get_ticks_msec())/1000.0))
			if session.round_state=="ended":timer_label.text="已結束"
		var phase: String=session.phase_label().replace("團隊","").replace("防守出牌　","防守 ")
		status_label.text="第 %d 輪　%s"%[session.round_number,phase]
		if session.mode=="game2" and ticking:status_label.text="第 %d 輪　%s先行"%[session.round_number,"駭客" if session.first_team=="hacker" else "資安"]
		var score_text: String=("資安 %d/15 分　感染 %d/3 區"%[session.scores.security,session.control_count("hacker")]) if session.mode=="game1" else ("資安 %d 分/%d 區　駭客 %d 分/%d 區"%[session.scores.security,session.control_count("security"),session.scores.hacker,session.control_count("hacker")])
		if round_reveal_active:
			timer_label.text="揭曉中";status_label.text="第 %d 輪　揭曉出牌"%session.round_number;score_text=last_score_text
		overview_button.disabled=round_reveal_active or opening.active or transfers.active;recenter_button.disabled=round_reveal_active or opening.active or transfers.active
		if last_score_text!=score_text:
			score_label.text=score_text
			if not last_score_text.is_empty():Motion.accent(score_label,Color("ffe297"))
			last_score_text=score_text
		var phase_key: String="%d:%s:%s"%[session.round_number,session.round_state,session.round_stage]
		if phase_key!=last_phase_key:
			Motion.accent(status_label,Color("ffe9ae"));last_phase_key=phase_key;refresh_event_display()
		refresh_turn_guide()
		if opening.active:
			event_display.hide()
			timer_label.text="發牌中" if opening.phase=="dealing" else "起始卡"
			status_label.text="第 1 輪　"+("抽取起始手牌" if opening.phase=="dealing" else "介紹特殊卡")
		if transfers.active:
			event_display.hide();turn_guide.hide();timer_label.text="換牌中"
			status_label.text="第 %d 輪　%s"%[session.round_number,"棄掉原技術手牌" if transfers.phase=="discarding" else "抽取新技術手牌"]
	if is_instance_valid(special_notice):special_notice.update_public(self,delta)
	if toast.visible:
		toast_timer-=delta
		if Motion.enabled and toast_timer<.4:toast.modulate.a=maxf(0,toast_timer/.4)
		if toast_timer<=0:toast.hide()

func update_hand_hints() -> void:
	var visible_: bool=entered and not camera.overview
	hand_hint.visible=visible_;special_hint.visible=visible_
	event_display.visible=visible_ and not is_instance_valid(event_reading)
	if session.players.is_empty():return
	if is_instance_valid(seating):seating.refresh_hands(catalog,session)
	hand_hint.text=session.my_role()
	special_hint.text=(("共用特殊卡　" if session.mode=="game2" else "特殊卡　") if not session.special_hand().is_empty() else "")+("連線對局" if not live.view.is_empty() else "本機試玩")

func notice(text_: String) -> void:
	refresh_turn_guide()
	toast.text=text_;toast.modulate.a=1;toast.show();toast_timer=4;Motion.slide(toast,toast_home,Vector2(-18,0))

func _unhandled_input(event: InputEvent) -> void:
	if chat!=null and chat.focused:return
	if round_reveal_active or opening.active or transfers.active:return
	if event is InputEventKey and event.pressed and event.keycode==KEY_ESCAPE:
		if is_instance_valid(overlay):close_overlay()
		elif camera.overview:toggle_overview()
	if entered and not is_instance_valid(overlay) and not cloud_overlay:
		if hand.handle(event):get_viewport().set_input_as_handled()
		else:camera.handle(event)

func recenter_view() -> void:
	if is_instance_valid(result_fx):result_fx.dismiss()
	if round_reveal_active:return
	round_banner.hide()
	leave_special_view();camera.return_to_table();overview_button.text="俯視全板";update_hand_hints()

func leave_special_view() -> void:
	if showing_roles:
		showing_roles=false;seating.set_local(session.local_index)
		camera.leave_overview()

func show_role_reveal() -> void:
	if is_instance_valid(result_fx):result_fx.dismiss()
	if round_reveal_active:return
	round_banner.hide()
	if session.round_state!="finished":return
	close_overlay();toast.hide();seating.set_local(session.local_index,true)
	if not camera.overview:
		camera.saved_pose=camera.transform;camera.saved_fov=camera.fov
	camera.cancel_gesture();camera.returning=false;camera.overview=true;showing_roles=true;camera.hands.hide()
	var destination:=Transform3D(Basis.IDENTITY,Vector3(0,3.3,3.65)).looking_at(Vector3(0,.65,0),Vector3.UP)
	camera.transition_to(destination,68);overview_button.text="回到座位";update_hand_hints()

func toggle_overview() -> void:
	if is_instance_valid(result_fx):result_fx.dismiss()
	if round_reveal_active:return
	close_overlay();toast.hide()
	if camera.overview:
		round_banner.hide();camera.leave_overview();showing_roles=false;seating.set_local(session.local_index);overview_button.text="俯視全板"
	else:
		if round_review_view:present_round_summary()
		camera.enter_overview(overview_bounds(),overview_safe_rect(),catalog.room.overview.height);overview_button.text="回到手牌"
	update_hand_hints()

func close_overlay() -> void:
	if is_instance_valid(overlay) and overlay.has_meta("event_manual"):
		session.resume_reading_clock();event_reading=null;refresh_event_display()
	if is_instance_valid(overlay):overlay.hide();overlay.queue_free()
	overlay=null;selected_card={}
	if is_instance_valid(camera):camera.locked=not entered or cloud_overlay or round_reveal_active or (transfers!=null and transfers.active) or (opening!=null and opening.active);camera.cancel_gesture()
	if is_instance_valid(hand):hand.cancel_gesture()

func modal(title_: String) -> VBoxContainer:
	if is_instance_valid(result_fx):result_fx.dismiss()
	close_overlay();camera.locked=true
	overlay=ColorRect.new();overlay.color=Color(.22,.11,.035,.66);overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT);ui.add_child(overlay)
	var center:=CenterContainer.new();center.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT);overlay.add_child(center)
	var compact: bool=get_viewport().get_visible_rect().size.y<500
	var style:=panel_style()
	if compact:style.content_margin_top=12;style.content_margin_bottom=12
	var panel:=PanelContainer.new();panel.add_theme_stylebox_override("panel",style);center.add_child(panel)
	var col:=VBoxContainer.new();panel.add_child(col)
	if compact:col.add_theme_constant_override("separation",8)
	var title_label:=text_label(col,title_,20 if compact else 23);title_label.add_theme_font_override("font",Palette.bold())
	Motion.reveal(panel)
	if Motion.enabled:
		overlay.modulate.a=0;overlay.create_tween().tween_property(overlay,"modulate:a",1.0,.14)
	return col

func open_card(card: Dictionary) -> void:
	if opening.active or transfers.active:return
	if card.kind=="special":special_ui.inspect(card);return
	card_inspector.open(card)

func inspect_event(index: int, return_card: Dictionary={}) -> void:
	if index<0 or index>=session.events.size():return
	var card: Dictionary=session.events[index]
	var col:=modal("本輪事件" if session.mode=="game1" else "場上事件 %d"%(index+1))
	var s:=get_viewport().get_visible_rect().size
	var row:=HBoxContainer.new();col.add_child(row)
	var image:=TextureRect.new();image.texture=catalog.texture(card.asset);image.expand_mode=TextureRect.EXPAND_IGNORE_SIZE;image.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	image.custom_minimum_size=Vector2(minf(430,s.x*.38),maxf(140,s.y-120));row.add_child(image)
	var actions:=VBoxContainer.new();actions.custom_minimum_size.x=190;row.add_child(actions)
	var rule: Dictionary=catalog.card_rule(card.asset)
	var label:=text_label(actions,rule.get("label","公開事件"),18);label.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	text_label(actions,"%s　%d 分"%[catalog.region_name(rule.get("region","")),rule.get("score",0)],16).add_theme_color_override("font_color",Palette.MUTED)
	button(actions,"事件介紹",func():show_event_reading(index,return_card))
	if session.mode=="game2" and session.round_state=="selecting" and session.players[session.local_index].team==session.active_team:
		button(actions,"選擇這張事件",func():
			if not live.view.is_empty():live.move("select",{"index":index});close_overlay()
			elif session.select_event(index):close_overlay();sync_round_ui();notice(session.phase_label()+"　出牌後按「本方交牌」。")
			else:notice("選事件階段已結束。"))
	if return_card.is_empty():button(actions,"關閉",close_overlay)
	else:button(actions,"返回手牌",func():open_card(return_card))

func close_event_reading() -> void:
	if is_instance_valid(event_reading):close_overlay()
	event_reading=null
	refresh_event_display()

func fit_event_reading() -> void:
	if event_manual!=null:event_manual.fit()

func show_event_reading(index: int, _return_card: Dictionary={}) -> void:
	if event_manual==null:event_manual=EventManual.new(self)
	event_manual.open(index)

func show_video_guide() -> void:
	var col:=modal("影片教學")
	var intro:=text_label(col,"觀看實機試玩的操作錄影。附步驟字幕，可暫停或全螢幕觀看。",16);intro.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	button(col,"▶  遊戲 1　資安防守戰",func():play_video_guide("game1"))
	button(col,"▶  遊戲 2　資安攻防戰",func():play_video_guide("game2"))
	button(col,"返回",close_overlay)

func play_video_guide(mode: String) -> void:
	if mode not in ["game1","game2"]:return
	if OS.has_feature("web"):
		var player=JavaScriptBridge.get_interface("ZideVideo")
		if player!=null:close_overlay();player.open(mode)
		else:notice("影片播放器尚未載入，請重新整理網頁。")
	else:
		var path:=ProjectSettings.globalize_path("res://web/tutorial_media/"+mode+".mp4")
		if FileAccess.file_exists(path):OS.shell_open(path)
		else:notice("找不到教學影片。請先依 README 產生影片。")

func show_game_guide(mode: String, from_menu: bool) -> void:
	PictureGuide.new(self).open(mode,from_menu)

func play_selected() -> void:
	if selected_card.is_empty():return
	if not live.view.is_empty():
		live.move("play",{},selected_card.uid);close_overlay();return
	var origin:=hand.card_world_position(selected_card.uid)
	var card:=session.play(selected_card.uid)
	close_overlay()
	if card.is_empty():notice(session.last_rejection);sfx.play_cue("warning");return
	sfx.play_cue("play")
	if session.round_state not in ["review","finished"]:tabletop.refresh_played(card.uid,origin)
	hand.refresh(false);update_hand_hints()
	if session.round_state in ["review","finished"]:sync_round_ui()
	else:notice(("特殊效果：本輪還可再出一張技術卡。" if session.can_submit(session.local_index) else "已蓋牌，可按「展示席交牌」或等待倒數。") if session.mode=="game1" else "已放入出牌區，可繼續出牌或按「本方交牌」。")

func sync_round_ui() -> void:
	if round_reveal_active or transfers.active:return
	if not session.last_result.is_empty() and shown_result_round!=session.round_number:
		shown_result_round=session.round_number
		if not dev_mode and not nickname.is_empty():cloud.request("save",session.record_payload())
		begin_round_reveal();return
	tabletop.refresh_played("",Vector3.ZERO,false,false);tabletop.refresh_events();tabletop.sync_result();seating.refresh_roles(session)
	hand.refresh(false);update_hand_hints();refresh_event_display()

func cancel_round_reveal() -> void:
	if is_instance_valid(result_fx):result_fx.dismiss()
	reveal_serial+=1;round_reveal_active=false;round_review_view=false
	if is_instance_valid(round_banner):round_banner.hide()

func begin_round_reveal() -> void:
	cancel_round_reveal();round_reveal_active=true;round_review_view=true
	var serial: int=reveal_serial
	close_overlay();toast.hide();showing_roles=false;seating.set_local(session.local_index)
	tabletop.refresh_played("",Vector3.ZERO,session.mode=="game1",false);tabletop.refresh_events();hand.refresh(false)
	round_banner.present("第 %d 輪　即將揭曉"%session.round_number,"出牌已收齊　查看 CDM 區域板",false);round_banner.fit(get_viewport().get_visible_rect().size)
	if camera.overview:camera.fit_overview(overview_bounds(),overview_safe_rect(),catalog.room.overview.height,Motion.enabled)
	else:
		camera.enter_overview(overview_bounds(),overview_safe_rect(),catalog.room.overview.height)
		if not Motion.enabled:camera.fit_overview(overview_bounds(),overview_safe_rect(),catalog.room.overview.height,false)
	camera.locked=true;overview_button.text="回到手牌";update_hand_hints()
	await get_tree().create_timer(.65 if Motion.enabled else .02).timeout
	if serial!=reveal_serial or not entered:return
	tabletop.refresh_played("",Vector3.ZERO,false,Motion.enabled)
	round_banner.present("第 %d 輪　出牌揭曉"%session.round_number,"核對事件需求，揭曉本輪勝負…",false)
	await get_tree().create_timer(maxf(.9,.35+session.played.size()*.055) if Motion.enabled else .02).timeout
	if serial!=reveal_serial or not entered:return
	tabletop.sync_result();seating.refresh_roles(session);round_reveal_active=false
	camera.locked=is_instance_valid(overlay) or cloud_overlay;present_round_summary();show_round_effect()

func round_result_title() -> String:
	var r: Dictionary=session.last_result
	if session.round_state=="finished":return session.team_name(session.winner)+"獲勝　遊戲結束"
	return ("成功守住　＋%d 分"%r.points if r.success else ("修補生效　未感染" if r.get("protected",false) else "失敗感染")) if session.mode=="game1" else "%s贏得本輪　＋%d 分"%[session.team_name(r.winning_team),r.points]

func present_round_summary() -> void:
	if session.last_result.is_empty():return
	var r: Dictionary=session.last_result
	var region: String=catalog.region_name(r.region)
	var change: String="緊急修補　未增加感染／控制權不變" if r.get("protected",false) else ("未增加感染" if r.success else ("維持感染" if r.previous_owner=="hacker" else "新增感染")) if session.mode=="game1" else ("維持控制" if r.previous_owner==r.owner else ("控制權轉移" if not r.previous_owner.is_empty() else "取得控制"))
	round_banner.present(round_result_title(),region+"　"+change+("　｜　本機測試" if live.view.is_empty() else ""),true,session.round_state=="finished",r.winning_team=="security")
	if session.mode=="game2":round_banner.badge.text="勝"
	round_banner.fit(get_viewport().get_visible_rect().size)

func show_round_effect() -> void:
	sfx.play_cue("win" if session.round_state=="finished" else "settle")
	var r: Dictionary=session.last_result
	var security: bool=r.winning_team=="security"
	var ended: bool=session.round_state=="finished"
	var headline: String=session.team_name(session.winner)+"獲勝" if ended else (("成功守住！" if r.success else ("緊急修補！" if r.get("protected",false) else "失敗感染！")) if session.mode=="game1" else session.team_name(r.winning_team)+"勝出！")
	var change: String="緊急修補　未增加感染／控制權不變" if r.get("protected",false) else ("未增加感染" if r.success else ("維持感染" if r.previous_owner=="hacker" else "新增感染")) if session.mode=="game1" else ("維持控制" if r.previous_owner==r.owner else ("奪取控制權" if not r.previous_owner.is_empty() else "取得控制權"))
	var reward: String="＋%d 分"%r.points if r.points>0 else change
	result_fx.celebrate(headline,catalog.region_name(r.region)+"　"+change,reward,session.round_number,security,ended,catalog.texture("res://assets/board/%s.png"%("security" if security else "hacker")),tabletop.markers[r.region],camera)

func finish_round() -> void:
	close_overlay();session.expire_round();sync_round_ui()
	if session.round_state=="playing":notice(session.phase_label()+"　倒數開始")

func complete_local_phase() -> void:
	if not live.view.is_empty():
		if session.round_state=="selecting":choose_public_event()
		elif session.round_state=="ready":live.move("begin")
		else:live.move("done")
		return
	if opening.active or transfers.active:return
	if session.specials.busy():special_ui.pending();return
	if session.round_state=="ready":start_prepared_round();return
	# Only local demonstration seats are automated; this is not a multiplayer submit API.
	if session.round_state=="selecting":
		if session.players[session.local_index].team==session.active_team:choose_public_event();return
		session.auto_select_event()
	elif session.round_state=="playing":
		if session.mode=="game1" and session.can_submit(session.local_index) and not session.players[session.local_index].hand.is_empty():return
		session.finish_phase(true,session.local_index)
	else:return
	close_overlay();sync_round_ui()
	if session.round_state=="playing":notice(session.phase_label()+"　其餘席位使用隨機展示出牌")

func methods_text(ids: Array, separator: String="、") -> String:
	var counts: Dictionary={}
	for id in ids:counts[id]=int(counts.get(id,0))+1
	var parts: PackedStringArray=[]
	for id in counts:parts.append(catalog.method_label(id)+( " ×%d"%counts[id] if counts[id]>1 else ""))
	return separator.join(parts)

func result_detail() -> String:
	var r: Dictionary=session.last_result
	if r.is_empty():return ""
	var region: String=catalog.region_name(r.region)
	if session.mode=="game1":
		if r.success:
			var root_count: int=r.defense.substituted.size()
			return "全部防守需求已滿足。%s\n%s不增加感染。\n資安累積 %d / 15 分"%[("ROOT 補足 %d 張。"%root_count if root_count else ""),region,session.scores.security]
		if r.get("protected",false):return "缺少：%s\n緊急修補生效，不增加感染。\n資安累積 %d / 15 分"%[methods_text(r.defense.missing),session.scores.security]
		return "缺少：%s\n%s%s\n目前感染 %d / 3 個不同區域"%[methods_text(r.defense.missing),region,("已感染，不重複增加。" if r.previous_owner=="hacker" else "放置駭客標記。"),session.control_count("hacker")]
	var explanation: String
	if r.reason=="first_shortage":explanation="%s先行出牌不足，對方直接獲勝。\n缺少：%s"%[session.team_name(r.first_team),methods_text(r.first.missing)]
	elif r.reason=="response_complete":explanation="先行方需求已滿足。%s成功回應。"%session.team_name(r.winning_team)
	else:explanation="後行方需求未滿足。\n缺少："+methods_text(r.response.missing)
	var change: String="緊急修補生效：對手仍得分，控制權不變。" if r.get("protected",false) else "維持原控制權，僅增加分數。" if r.previous_owner==r.owner else ("控制權轉移至" if not r.previous_owner.is_empty() else "由")+session.team_name(r.owner)+"控制。"
	return explanation+"\n"+region+change+"\n"+session.team_name(r.winning_team)+"目前控制 %d / 3 區"%session.control_count(r.winning_team)

func show_round_result() -> void:
	ResultDetails.new(self).open()

func advance_round() -> void:
	if not live.view.is_empty():live.move("next");return
	close_event_reading()
	if round_reveal_active or session.round_state!="review":return
	if round_review_view and camera.overview:camera.leave_overview();overview_button.text="俯視全板"
	cancel_round_reveal()
	close_overlay();session.next_round(false);tabletop.refresh_played();tabletop.refresh_events();hand.refresh(false,true);hand.deal_new_cards(tabletop,.6 if camera.view_tween and camera.view_tween.is_running() else 0.0);update_hand_hints();refresh_event_display()
	var draw_: Dictionary=session.round_draws.get(session.local_index,{"kept":0,"added":0,"total":0})
	if not camera.overview:notice("第 %d 輪　保留 %d 張 ＋ 新抽 %d 張 ＝ %d 張"%[session.round_number,draw_.kept,draw_.added,draw_.total])
	purchase_flow.schedule(1.7)

func open_info(info: Dictionary) -> void:
	if info.type=="event":inspect_event(info.index);return
	var col:=modal(info.get("title","桌面資訊"))
	var s:=get_viewport().get_visible_rect().size
	if info.type=="card":
		var image:=TextureRect.new();image.texture=catalog.texture(info.asset);image.expand_mode=TextureRect.EXPAND_IGNORE_SIZE;image.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		image.custom_minimum_size=Vector2(minf(450,s.x-100),maxf(140,s.y-170));col.add_child(image)
	elif info.type=="region":
		var team: String=session.regions.get(info.id,"")
		text_label(col,("尚未感染" if team.is_empty() else "已感染　駭客標記") if session.mode=="game1" else ("未占領" if team.is_empty() else session.team_name(team)+"控制"),18)
	elif info.type=="score":
		text_label(col,"%s：%d 分\n團隊分數，不累加為個人總分。"%[session.team_name(info.team),session.scores[info.team]],18)
	else:
		var body:=text_label(col,info.get("body",""),17);body.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;body.custom_minimum_size.x=minf(480,s.x-88)
	button(col,"關閉",close_overlay)

func menu_section(parent: Node, title: String) -> VBoxContainer:
	var box:=VBoxContainer.new();box.add_theme_constant_override("separation",7);parent.add_child(box)
	var heading:=text_label(box,title,14);heading.add_theme_color_override("font_color",Color("276b5e"));heading.add_theme_font_override("font",Palette.bold())
	return box

func menu_action(parent: Node, title: String, action: Callable) -> Button:
	var item:=button(parent,title,action);item.alignment=HORIZONTAL_ALIGNMENT_LEFT;item.size_flags_horizontal=Control.SIZE_EXPAND_FILL;item.custom_minimum_size.y=32
	item.set_meta("flat_hover",true)
	item.add_theme_font_size_override("font_size",15)
	for state in ["normal","hover","pressed","disabled"]:
		var style:=Palette.button_style(state);style.content_margin_top=5;style.content_margin_bottom=5;style.content_margin_left=12;style.content_margin_right=12;style.shadow_size=0;style.set_corner_radius_all(8)
		style.set_border_width_all(1)
		style.border_color=Color("d7ceba")
		style.bg_color=Color("e7e5da") if state=="pressed" else Color("ede9dd") if state=="hover" else Color("f8f5ec") if state!="disabled" else Color("e9e3d4")
		item.add_theme_stylebox_override(state,style)
	return item

func menu_switch(parent: Node,title: String,value: bool,action: Callable,node_name: String) -> Button:
	var row:=HBoxContainer.new();parent.add_child(row)
	var label:=text_label(row,title,15);label.size_flags_horizontal=Control.SIZE_EXPAND_FILL;label.vertical_alignment=VERTICAL_ALIGNMENT_CENTER
	var toggle=preload("res://scripts/animated_toggle.gd").new();toggle.name=node_name;row.add_child(toggle);toggle.configure(title,value);toggle.toggled.connect(action)
	return toggle

func open_menu() -> void:
	var at_home: bool=not entered
	var col:=modal("首頁選單" if at_home else "桌邊選單")
	if at_home:col.get_child(0).horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER
	var screen:=get_viewport().get_visible_rect().size
	var width:=minf(400,screen.x-78)
	col.custom_minimum_size.x=width
	var scroll:=ScrollContainer.new();scroll.name="MenuScroll";scroll.custom_minimum_size=Vector2(width,minf(360 if at_home else 460,screen.y-170));scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED;col.add_child(scroll)
	var content:=VBoxContainer.new();content.size_flags_horizontal=Control.SIZE_EXPAND_FILL;content.add_theme_constant_override("separation",12);scroll.add_child(content)
	if at_home:
		var account_section:=menu_section(content,"玩家帳號")
		var current:=text_label(account_section,nickname if not nickname.is_empty() else "尚未登入",17);current.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
		var rename:=menu_action(account_section,"更改暱稱",func():close_overlay();cloud.request("rename"))
		rename.icon=load("res://assets/ui/edit.svg");rename.expand_icon=true;rename.add_theme_constant_override("icon_max_width",16)
		rename.name="RenameNickname";rename.disabled=nickname.is_empty() or dev_mode
		rename.tooltip_text="登入 Google 帳號後可修改" if rename.disabled else "修改並儲存到目前帳號"
		menu_action(account_section,"▤  我的紀錄",func():close_overlay();cloud.request("history"))
	if not at_home:
		var game_section:=menu_section(content,"遊戲與視角")
		menu_action(game_section,"▤  遊戲說明",func():show_game_guide(session.mode,true))
		menu_action(game_section,"←  看回桌面",func():close_overlay();recenter_view())
	var settings:=menu_section(content,"聲音與畫面")
	menu_switch(settings,"背景音樂",not music.muted,func(on: bool):music.set_muted(not on),"MusicToggle")
	var volume_row:=HBoxContainer.new();settings.add_child(volume_row)
	var slider:=HSlider.new();slider.name="MusicVolume";slider.min_value=0;slider.max_value=100;slider.step=1;slider.value=music.volume*100;slider.custom_minimum_size=Vector2(180,36);slider.size_flags_horizontal=Control.SIZE_EXPAND_FILL;slider.scrollable=true;slider.tooltip_text="背景音樂音量　可拖曳或使用滑鼠滾輪";volume_row.add_child(slider)
	var amount:=text_label(volume_row,"%d%%"%roundi(slider.value),17);amount.custom_minimum_size.x=54;amount.vertical_alignment=VERTICAL_ALIGNMENT_CENTER
	slider.value_changed.connect(func(value: float):music.set_volume(value/100.0);amount.text="%d%%"%roundi(value))
	menu_switch(settings,"遊戲音效",not sfx.muted,func(on: bool):sfx.set_muted(not on),"SfxToggle")
	var effects_row:=HBoxContainer.new();settings.add_child(effects_row)
	var effects_slider:=HSlider.new();effects_slider.name="SfxVolume";effects_slider.min_value=0;effects_slider.max_value=100;effects_slider.step=1;effects_slider.value=sfx.volume*100;effects_slider.custom_minimum_size=Vector2(180,32);effects_slider.size_flags_horizontal=Control.SIZE_EXPAND_FILL;effects_slider.scrollable=true;effects_slider.tooltip_text="遊戲音效音量";effects_row.add_child(effects_slider)
	var effects_amount:=text_label(effects_row,"%d%%"%roundi(effects_slider.value),15);effects_amount.custom_minimum_size.x=54
	effects_slider.value_changed.connect(func(value: float):sfx.set_volume(value/100.0);effects_amount.text="%d%%"%roundi(value))
	effects_slider.drag_ended.connect(func(_changed: bool):sfx.play_cue("deal"))
	menu_switch(settings,"減少動態",not Motion.enabled,func(on: bool):Motion.enabled=not on,"MotionToggle")
	if not at_home:
		var records:=menu_section(content,"我的紀錄")
		menu_action(records,"↓  保存測試紀錄",save_record)
		menu_action(records,"▤  查看我的紀錄",func():close_overlay();cloud.request("history"))
		var session_actions:=menu_section(content,"本局操作")
		if live.view.is_empty():menu_action(session_actions,"↻  重設示範",reset_demo)
		elif session.round_state not in ["finished","ended"]:menu_action(session_actions,"結束全桌對局",live.confirm_end)
		if live.view.is_empty() or session.round_state in ["finished","ended"]:menu_action(session_actions,"←  返回入口",show_lobby)
		var identity:=text_label(content,nickname+("　本機試玩" if dev_mode else ""),13);identity.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	var done:=menu_action(col,"返回首頁" if at_home else "繼續遊戲",close_overlay)
	done.alignment=HORIZONTAL_ALIGNMENT_CENTER

func reset_demo() -> void:
	transfers.cancel();opening.cancel()
	purchase_flow.cancel()
	if round_review_view and camera.overview:camera.leave_overview();overview_button.text="俯視全板"
	cancel_round_reveal()
	leave_special_view();close_overlay();session.reset_demo();tabletop.reset_demo();tabletop.refresh_events();tabletop.sync_result();seating.refresh_roles(session);marker_states.clear();pending_save={};shown_result_round=0;hand.refresh();update_hand_hints();refresh_event_display();notice("已重設手牌、分數與區域標記。")
	opening.start()

func save_record() -> void:
	close_overlay()
	pending_save=session.record_payload()
	notice("正在保存測試紀錄…");cloud.request("save",pending_save)

func on_chat(data: Dictionary) -> void:
	match data.get("type",""):
		"room_started":
			if not entered and not chat.room.get("game") is Dictionary:
				setup_mode=str(data.mode);start_lottery()
		"unread":
			if is_instance_valid(chat_button):chat_button.text="" if int(data.count)==0 else str(int(data.count))
		"focus":
			camera.cancel_gesture();hand.cancel_gesture()
		"draw":
			pending_chat_draw=-1
			if not entered and is_instance_valid(draw_result):
				drawing=true
				for b in draw_buttons:b.disabled=true
				var role: String=data.get("role","") if setup_mode=="game1" else data.get("team","")
				draw_result.text="你抽到「"+str({"chief":"資安長","engineer":"藍隊工程師","insider":"內鬼","security":"資安團隊","hacker":"駭客團隊"}.get(role,""))+"」　等待同桌玩家抽選"
		"draw_error":
			pending_chat_draw=-1
			draw_result.text=data.get("message","抽選尚未完成，請再試一次")
		"clock":
			if entered and not live.view.is_empty():session.deadline_ms=Time.get_ticks_msec()+int(data.remaining)
		"move_error":
			notice(data.message)
		"left":
			if entered:show_lobby(true);notice("房間連線已結束")
		"room":
			if data.room.get("game") is Dictionary:live.install(data.room)
			elif entered and data.room.match!=chat_game_match:show_lobby(true)

func on_cloud(data: Dictionary) -> void:
	match data.get("status",""):
		"authenticated":
			nickname=data.get("nickname","玩家");dev_mode=data.get("development",false)
			lobby.set_google_authenticated(not dev_mode)
			profile_label.text=nickname+("　本機試玩／不連雲端" if dev_mode else "　Google 帳號");login_message.hide()
			for b in game_buttons:b.disabled=false
		"signed_out":
			nickname="";dev_mode=false;pending_save={};cloud_overlay=false
			lobby.set_google_authenticated(false)
			for b in game_buttons:b.disabled=true
			profile_label.text="尚未登入";login_message.hide();session.start("game2",6,3,20261006);rebuild_table();show_lobby()
		"save_result":notice(data.get("message",""))
		"dev_history":open_info({"type":"info","title":"本機試玩紀錄","body":"本次測試：%d 筆\n僅存於記憶體，未同步雲端。\n登出後清除，不計入正式戰績。"%data.get("count",0)})
		"error":
			login_message.text=data.get("message","服務暫時無法使用");login_message.show()
			if not entered:
				login_message.hide();open_info({"type":"info","title":"登入提示","body":login_message.text})
			if entered:notice(data.get("message","未同步，可重試"))
		"overlay_open":cloud_overlay=true;camera.locked=true;camera.cancel_gesture();hand.cancel_gesture()
		"overlay_closed":cloud_overlay=false;camera.locked=not entered

func run_qa() -> void:
	if OS.get_cmdline_user_args().has("--opening-qa"):
		var test=load("res://tests/opening_qa.gd").new();add_child(test);test.run(self);return
	if OS.get_cmdline_user_args().has("--gallery-qa"):
		var test=load("res://tests/gallery_qa.gd").new();add_child(test);test.run(self);return
	if OS.get_cmdline_user_args().has("--presentation-qa"):
		var test=load("res://tests/presentation_qa.gd").new();add_child(test);test.run(self);return
	if OS.get_cmdline_user_args().has("--refinement-qa"):
		var test=load("res://tests/refinement_qa.gd").new();add_child(test);test.run(self);return
	if OS.get_cmdline_user_args().has("--purchase-qa"):
		var test=load("res://tests/purchase_qa.gd").new();add_child(test);test.run(self);return
	if OS.get_cmdline_user_args().has("--hand-flow-qa"):
		var flow_test=load("res://tests/hand_flow_qa.gd").new();add_child(flow_test);flow_test.run(self);return
	if OS.get_cmdline_user_args().has("--special-qa"):
		var special_test=load("res://tests/special_qa.gd").new();add_child(special_test);special_test.run(self);return
	if OS.get_cmdline_user_args().has("--turn-qa"):
		var test=load("res://tests/turn_qa.gd").new();add_child(test);test.run(self);return
	if OS.get_cmdline_user_args().has("--outcome-qa"):
		var outcome_suite=load("res://tests/outcome_qa.gd").new();add_child(outcome_suite);await outcome_suite.run(self);return
	if OS.get_cmdline_user_args().has("--board-qa"):
		var board_suite=load("res://tests/board_qa.gd").new();add_child(board_suite);await board_suite.run(self);return
	if OS.get_cmdline_user_args().has("--card-art-qa"):
		var art_suite=load("res://tests/card_art_qa.gd").new();add_child(art_suite);await art_suite.run(self);return
	if OS.get_cmdline_user_args().has("--reveal-qa"):
		var reveal_suite=load("res://tests/reveal_qa.gd").new();add_child(reveal_suite);await reveal_suite.run(self);return
	if OS.get_cmdline_user_args().has("--tour-qa"):
		var tour_suite=load("res://tests/tour_qa.gd").new();add_child(tour_suite);await tour_suite.run(self);return
	if OS.get_cmdline_user_args().has("--music-qa"):
		var audio_suite=load("res://tests/music_qa.gd").new();add_child(audio_suite);await audio_suite.run(self);return
	var path: String="res://tests/ui_qa.gd" if OS.get_cmdline_user_args().has("--ui-qa") else ("res://tests/rules_qa.gd" if OS.get_cmdline_user_args().has("--rules-qa") else "res://tests/runtime_qa.gd")
	var suite=load(path).new();add_child(suite);await suite.run(self)

func _exit_tree() -> void:
	# The viewer's return callback can reference the viewer itself; release it on shutdown.
	if special_ui!=null:
		special_ui.resume_view=Callable()
		special_ui.auto_pending_key=""
