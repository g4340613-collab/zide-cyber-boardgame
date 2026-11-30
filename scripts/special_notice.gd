class_name SpecialNotice
extends PanelContainer
# Only public revealed cards are observed. Private audit targets/hands never enter this view.
var match_id:=""
var cursor:=0
var pending: Array=[]
var remaining:=0.0
var label: Label
var icon: TextureRect
func _ready() -> void:
	name="SpecialUseNotice";mouse_filter=Control.MOUSE_FILTER_IGNORE
	var style:=PartyTheme.panel();style.bg_color=Color("e4efe7");style.border_color=Color("679783");style.set_border_width_all(1);style.set_corner_radius_all(10);style.shadow_size=2
	style.content_margin_left=10;style.content_margin_right=10;style.content_margin_top=8;style.content_margin_bottom=8;add_theme_stylebox_override("panel",style)
	var row:=HBoxContainer.new();row.mouse_filter=Control.MOUSE_FILTER_IGNORE;add_child(row)
	icon=TextureRect.new();icon.expand_mode=TextureRect.EXPAND_IGNORE_SIZE;icon.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED;icon.custom_minimum_size=Vector2(30,42);icon.mouse_filter=Control.MOUSE_FILTER_IGNORE;row.add_child(icon)
	label=Label.new();label.autowrap_mode=TextServer.AUTOWRAP_ARBITRARY;label.add_theme_font_size_override("font_size",14);label.add_theme_color_override("font_color",Color("245d48"));label.size_flags_horizontal=Control.SIZE_EXPAND_FILL;label.mouse_filter=Control.MOUSE_FILTER_IGNORE;row.add_child(label);hide()
func update_public(app: Node,delta: float) -> void:
	var s: PrototypeSession=app.session
	if match_id!=s.request_id or not app.entered or cursor>s.specials.revealed_cards.size():
		match_id=s.request_id;cursor=0;pending.clear();remaining=0;hide()
		if not app.entered:return
	while cursor<s.specials.revealed_cards.size():
		var entry: Dictionary=s.specials.revealed_cards[cursor];cursor+=1
		pending.append({"asset":entry.card.asset,"team":entry.team,"trigger":entry.trigger})
		if pending.size()>12:pending.pop_front()
	if is_instance_valid(app.overlay) or app.opening.active or app.transfers.active or app.round_reveal_active:
		hide();return
	if remaining<=0 and not pending.is_empty():
		var item: Dictionary=pending.pop_front()
		label.text="☆ %s%s\n%s"%[s.team_name(item.team),"觸發特殊卡" if item.trigger else "使用特殊卡",s.specials.rule(item.asset).label]
		icon.texture=app.catalog.texture(item.asset);remaining=5.0
	if remaining>0:
		remaining-=delta;show()
		var screen: Vector2=app.get_viewport().get_visible_rect().size
		var width: float=minf(350,screen.x-app.event_display.size.x-52) if app.event_display.visible else minf(350,screen.x-36)
		custom_minimum_size=Vector2(maxf(200,width),0);size=Vector2(custom_minimum_size.x,0)
		position=Vector2(18,app.turn_guide.position.y+app.turn_guide.size.y+8 if app.turn_guide.visible else 84)
	else:hide()
