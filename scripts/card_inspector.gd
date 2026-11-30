class_name CardInspector
extends RefCounted
var app: Node
var col: VBoxContainer
var row: HBoxContainer
var panes: Array=[]
var images: Array=[]
var chosen: Dictionary
var event_index:=0
var reason: Label
func _init(main: Node) -> void:app=main
func fit() -> void:
	if not is_instance_valid(col):return
	var screen: Vector2=app.get_viewport().get_visible_rect().size
	var width: float=minf(840,screen.x-64)
	col.custom_minimum_size.x=width
	var height: float=maxf(96,minf(490,screen.y-225))
	for pane in panes:pane.custom_minimum_size.x=(width-20)/2
	for img in images:img.custom_minimum_size=Vector2(0,height)
	if is_instance_valid(reason):reason.custom_minimum_size.x=maxf(120,width-240)
func open(card: Dictionary,index: int=-1) -> void:
	chosen=card
	event_index=maxi(0,app.session.selected_event) if index<0 else index
	col=app.modal("準備出牌");app.selected_card=card
	row=HBoxContainer.new();row.add_theme_constant_override("separation",20);col.add_child(row);panes=[];images=[]
	make_pane("你的技術卡",app.catalog.texture(card.asset),false)
	make_pane(("本輪事件" if event_index==app.session.selected_event else "其他事件　查看") if app.session.selected_event>=0 else "場上事件",app.catalog.texture(app.session.events[event_index].asset),true)
	var line:=HSeparator.new();col.add_child(line)
	var footer:=HBoxContainer.new();col.add_child(footer)
	reason=app.text_label(footer,"",14);reason.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;reason.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	reason.text="放入出牌區　倒數持續" if app.session.can_submit(app.session.local_index) else "目前無法出牌　可先查看"
	if app.session.specials.blocked(app.session.local_index):reason.text="限制行動　本回合不能出牌"
	app.button(footer,"放回",app.close_overlay)
	var play: Button=app.button(footer,"出牌",app.play_selected);play.name="ConfirmPlay";play.disabled=not app.session.can_submit(app.session.local_index)
	play.add_theme_stylebox_override("normal",PartyTheme.button_style("normal",true));play.custom_minimum_size.x=100
	fit()
func make_pane(title: String,texture: Texture2D,is_event: bool) -> void:
	var pane:=VBoxContainer.new();pane.size_flags_horizontal=Control.SIZE_EXPAND_FILL;row.add_child(pane);panes.append(pane)
	var top:=HBoxContainer.new();pane.add_child(top)
	var label: Label=app.text_label(top,title,16);label.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	if is_event and app.session.mode=="game2":
		app.button(top,"‹",func():open(chosen,posmod(event_index-1,app.session.events.size()))).custom_minimum_size=Vector2(36,32)
		app.text_label(top,"%d / %d"%[event_index+1,app.session.events.size()],14)
		app.button(top,"›",func():open(chosen,(event_index+1)%app.session.events.size())).custom_minimum_size=Vector2(36,32)
	else:top.custom_minimum_size.y=42
	var panel:=PanelContainer.new();var box:=PartyTheme.panel();box.bg_color=app.catalog.event_background(app.session.events[event_index].asset) if is_event else Color("f6e4bc");box.shadow_size=0;box.set_border_width_all(0);box.set_corner_radius_all(14)
	if is_event:box.border_color=app.catalog.event_color(app.session.events[event_index].asset);box.set_border_width_all(2)
	box.content_margin_top=10;box.content_margin_bottom=10;box.content_margin_left=10;box.content_margin_right=10;panel.add_theme_stylebox_override("panel",box);pane.add_child(panel)
	var image:=TextureButton.new();image.ignore_texture_size=true;image.stretch_mode=TextureButton.STRETCH_KEEP_ASPECT_CENTERED;image.texture_normal=texture;panel.add_child(image);images.append(image)
	if is_event:image.tooltip_text="查看完整事件";image.pressed.connect(func():app.inspect_event(event_index,chosen))
	else:image.mouse_filter=Control.MOUSE_FILTER_IGNORE
