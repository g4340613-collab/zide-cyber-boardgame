class_name PartyLobby
extends Control
const Palette=preload("res://scripts/party_theme.gd")
const Motion=preload("res://scripts/ui_motion.gd")
const Tour=preload("res://scripts/lobby_tour.gd")
signal mode_selected(mode: String)
signal guide_requested
signal tutorial_requested
signal login_requested
signal trial_requested
signal history_requested
signal menu_requested
signal logout_requested
var menu_button: Button
var login_button: Button
var google_authenticated:=false
var choices: Array[Button]=[]
var profile: Label
var message: Label
var title: Label
var title_depth: Label
var subtitle: Label
var menu: VBoxContainer
var account: VBoxContainer
var footer: PanelContainer
var footer_actions: HBoxContainer
var hero: SubViewportContainer
var stage_view: SubViewport
var entrance_items: Array[Control]=[]
var tour: LobbyTour
var floating_menu: Control
var float_time:=0.0

func label(parent: Node, text_: String, size_: int, heavy: bool=false) -> Label:
	var item:=Label.new();item.text=text_;item.mouse_filter=Control.MOUSE_FILTER_IGNORE;item.add_theme_font_size_override("font_size",size_)
	if heavy:item.add_theme_font_override("font",Palette.bold())
	parent.add_child(item);return item

func raised_style(state: String, primary: bool=false) -> StyleBoxFlat:
	var box:=Palette.button_style(state,primary)
	box.set_corner_radius_all(20 if primary else 14)
	box.bg_color=Color("ffe09a") if primary else Color("fff2d2")
	box.border_color=Color("b97c31") if primary else Color("b69a66")
	box.border_width_bottom=7 if primary else 4
	box.border_width_left=1;box.border_width_right=1;box.border_width_top=1
	box.shadow_color=Color(.08,.045,.015,.36);box.shadow_size=12 if primary else 7;box.shadow_offset=Vector2(3,9 if primary else 5)
	box.content_margin_left=22 if primary else 16;box.content_margin_top=8;box.content_margin_bottom=10
	if state=="hover":box.bg_color=Color("fff6dd");box.shadow_offset=Vector2(3,12)
	if state=="pressed":box.bg_color=Palette.HONEY;box.border_width_bottom=2;box.shadow_size=3;box.shadow_offset=Vector2(1,2)
	if state=="disabled":box.bg_color=Color("eed6a4")
	if state=="focus":
		box.bg_color=Color.TRANSPARENT;box.set_border_width_all(3);box.border_color=Color("fff9e7");box.shadow_size=0
	return box

func action(parent: Node, text_: String, callback: Callable, primary: bool=false) -> Button:
	var item:=Button.new();item.text=text_;item.custom_minimum_size.y=44;parent.add_child(item)
	item.pressed.connect(callback,CONNECT_DEFERRED)
	for state in ["normal","hover","pressed","disabled","focus"]:item.add_theme_stylebox_override(state,raised_style(state,primary))
	item.add_theme_color_override("font_disabled_color",Color("755735"))
	item.mouse_entered.connect(func():Motion.hover(item,true))
	item.mouse_exited.connect(func():Motion.hover(item,false))
	item.button_down.connect(func():
		if Motion.enabled:Motion.begin(item,"hover").tween_property(item,"scale",Vector2(.98,.98),.10))
	item.button_up.connect(func():Motion.hover(item,item.is_hovered()))
	return item

func add_shade(colors: PackedColorArray, offsets: PackedFloat32Array, vertical: bool=false) -> void:
	var shade:=TextureRect.new();shade.name="BottomShade" if vertical else "MenuShade";shade.mouse_filter=Control.MOUSE_FILTER_IGNORE;add_child(shade);shade.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var gradient:=Gradient.new();gradient.colors=colors;gradient.offsets=offsets
	var texture:=GradientTexture2D.new();texture.gradient=gradient;texture.fill_from=Vector2.ZERO;texture.fill_to=Vector2(0,1) if vertical else Vector2(1,0)
	shade.texture=texture

func build(catalog: AssetCatalog) -> void:
	name="PartyEntrance";set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	hero=SubViewportContainer.new();hero.name="FullBleedTableTour";hero.stretch=true;hero.mouse_filter=Control.MOUSE_FILTER_IGNORE;add_child(hero)
	stage_view=SubViewport.new();stage_view.own_world_3d=true;stage_view.size=Vector2i(1280,720);stage_view.msaa_3d=Viewport.MSAA_2X;hero.add_child(stage_view)
	build_stage(catalog)
	# Continuous, transparent shading keeps the room visible behind floating controls.
	add_shade(PackedColorArray([Color(.12,.09,.055,.86),Color(.15,.11,.06,.70),Color(.15,.11,.06,.20),Color(.15,.11,.06,0)]),PackedFloat32Array([0,.26,.55,.82]))
	add_shade(PackedColorArray([Color(0,0,0,0),Color(.10,.07,.04,0),Color(.10,.07,.04,.76)]),PackedFloat32Array([0,.74,1]),true)
	floating_menu=Control.new();floating_menu.name="FloatingEntranceMenu";floating_menu.mouse_filter=Control.MOUSE_FILTER_IGNORE;add_child(floating_menu)
	title_depth=label(floating_menu,"資得其樂",60,true);title_depth.add_theme_color_override("font_color",Color("98642b"));title_depth.add_theme_constant_override("outline_size",5);title_depth.add_theme_color_override("font_outline_color",Color("392719"))
	title=label(floating_menu,"資得其樂",60,true);title.add_theme_color_override("font_color",Color("fff4d2"))
	title.add_theme_constant_override("outline_size",3);title.add_theme_color_override("font_outline_color",Color("51371d"));title.add_theme_constant_override("shadow_offset_y",2);title.add_theme_color_override("font_shadow_color",Color(.15,.09,.03,.5))
	for item in [title_depth,title]:item.rotation=deg_to_rad(-2)
	subtitle=label(floating_menu,"資有你財得到其中的快樂～",18,true);subtitle.add_theme_color_override("font_color",Color("fff2d2"));subtitle.add_theme_constant_override("shadow_offset_y",2);subtitle.add_theme_color_override("font_shadow_color",Color(0,0,0,.6))
	menu=VBoxContainer.new();menu.add_theme_constant_override("separation",18);floating_menu.add_child(menu)
	for mode in ["game1","game2"]:
		var b:=action(menu,"›  遊戲 1　資安防守戰" if mode=="game1" else "›  遊戲 2　資安攻防戰",func():mode_selected.emit(mode),true)
		b.alignment=HORIZONTAL_ALIGNMENT_LEFT;b.add_theme_font_size_override("font_size",25);b.custom_minimum_size.y=78;b.disabled=true
		choices.append(b);entrance_items.append(b)
	account=VBoxContainer.new();account.add_theme_constant_override("separation",10);floating_menu.add_child(account)
	login_button=action(account,"使用 Google 帳號登入",func():
		if google_authenticated:logout_requested.emit()
		else:login_requested.emit())
	login_button.name="GoogleAccountAction"
	if not OS.has_feature("web"):
		action(account,"本機試玩  →",func():trial_requested.emit())
	entrance_items.append(account)
	message=label(floating_menu,"",14);message.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;message.hide()
	footer=PanelContainer.new();footer.name="FloatingPlayerActions";var bar:=StyleBoxEmpty.new();footer.add_theme_stylebox_override("panel",bar);add_child(footer)
	var row:=HBoxContainer.new();footer.add_child(row)
	profile=label(row,"尚未登入",15,true);profile.add_theme_color_override("font_color",Palette.CREAM);profile.add_theme_color_override("font_shadow_color",Color(0,0,0,.8));profile.add_theme_constant_override("shadow_offset_y",2)
	profile.size_flags_horizontal=Control.SIZE_EXPAND_FILL;profile.vertical_alignment=VERTICAL_ALIGNMENT_CENTER;profile.clip_text=true
	footer_actions=HBoxContainer.new();row.add_child(footer_actions)
	footer_actions.add_theme_constant_override("separation",10)
	var guide:=action(footer_actions,"▤  遊戲說明",func():guide_requested.emit());guide.name="HomeGameGuide"
	var video:=action(footer_actions,"▷  影片教學",func():tutorial_requested.emit());video.name="HomeVideoGuide"
	menu_button=action(footer_actions,"",func():menu_requested.emit())
	menu_button.name="HomeMenuButton";menu_button.tooltip_text="開啟選單"
	menu_button.icon=load("res://assets/ui/menu.svg");menu_button.expand_icon=true
	menu_button.add_theme_constant_override("icon_max_width",24);menu_button.custom_minimum_size=Vector2(52,44)

func build_stage(catalog: AssetCatalog) -> void:
	tour=Tour.new();stage_view.add_child(tour);tour.build(catalog)

func resize_layout(s: Vector2) -> void:
	var compact: bool=s.y<500
	var margin: float=26 if compact else clampf(s.x*.055,34,76)
	var menu_width: float=262 if compact else clampf(s.x*.31,310,410)
	var title_top: float=10 if compact else maxf(42,s.y*.14)
	var title_size: int=38 if compact else 60 if s.x>=1000 else 52
	title.position=Vector2(margin,title_top);title_depth.position=title.position+Vector2(2,6 if not compact else 4)
	for item in [title,title_depth]:item.add_theme_font_size_override("font_size",title_size)
	subtitle.position=Vector2(margin,title_top+(51 if compact else 82));subtitle.add_theme_font_size_override("font_size",14 if compact else 18)
	menu.position=Vector2(margin,title_top+(76 if compact else 135));menu.size=Vector2(menu_width,0);menu.add_theme_constant_override("separation",12 if compact else 18)
	for b in choices:
		b.custom_minimum_size.y=54 if compact else 78;b.add_theme_font_size_override("font_size",19 if compact else 25 if menu_width>360 else 22)
	account.position=Vector2(margin,menu.position.y+(130 if compact else 194));account.size=Vector2(menu_width,0)
	account.add_theme_constant_override("separation",8 if compact else 10)
	for b in account.get_children():b.add_theme_font_size_override("font_size",14 if compact else 17)
	footer.position=Vector2(16 if compact else 26,s.y-56);footer.size=Vector2(s.x-(32 if compact else 52),44)
	profile.add_theme_font_size_override("font_size",12 if compact else 15)
	for b in footer_actions.get_children():b.add_theme_font_size_override("font_size",13 if compact else 16)
	message.position=Vector2(margin,account.position.y+102);message.size=Vector2(menu_width,0)
	hero.position=Vector2.ZERO;hero.size=s
	tour.resize_framing(s.x/maxf(1,s.y))

func _process(delta: float) -> void:
	if not visible:return
	float_time+=delta
	floating_menu.position.y=sin(float_time*.9)*2.5 if Motion.enabled else 0.0

func show_entrance() -> void:
	show();tour.set_active(true);stage_view.process_mode=Node.PROCESS_MODE_INHERIT;stage_view.render_target_update_mode=SubViewport.UPDATE_ALWAYS
	Motion.reveal(title);Motion.reveal(title_depth)
	for i in entrance_items.size():Motion.reveal(entrance_items[i],i*.07+.08)

func hide_entrance() -> void:
	hide();tour.set_active(false);stage_view.process_mode=Node.PROCESS_MODE_DISABLED;stage_view.render_target_update_mode=SubViewport.UPDATE_DISABLED

func set_google_authenticated(active: bool) -> void:
	google_authenticated=active
	login_button.text="登出 Google 帳號" if active else "使用 Google 帳號登入"
