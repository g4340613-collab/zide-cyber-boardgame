class_name PartyTheme
extends RefCounted
# Shared UI palette. Original board/card textures and character materials stay untouched.
const INK=Color("382719")
const MUTED=Color("66482f")
const CREAM=Color("fff3d2")
const ORANGE=Color("f3a035")
const HONEY=Color("ffd46c")
const CORAL=Color("d65337")

static func bold() -> Font:
	return preload("res://assets/fonts/GenSenRounded2TW-H.otf")

static func panel(alpha: float=1.0) -> StyleBoxFlat:
	var box:=StyleBoxFlat.new();box.bg_color=Color(CREAM,alpha);box.set_corner_radius_all(20)
	box.set_border_width_all(2);box.border_color=Color("ffe5a3")
	box.shadow_color=Color(.38,.18,.03,.18);box.shadow_size=4;box.shadow_offset=Vector2(0,4)
	box.content_margin_left=22;box.content_margin_right=22;box.content_margin_top=18;box.content_margin_bottom=18
	return box

static func button_style(state: String, primary: bool=false) -> StyleBoxFlat:
	var box:=panel();box.set_corner_radius_all(13);box.set_border_width_all(0)
	box.content_margin_left=16;box.content_margin_right=16;box.content_margin_top=8;box.content_margin_bottom=8
	box.bg_color=(HONEY if primary else Color("ffe7a6")) if state=="normal" else Color("fffaf0")
	if state=="pressed":box.bg_color=ORANGE;box.shadow_size=0
	if state=="disabled":box.bg_color=Color("e7d5b1");box.shadow_size=0
	if state=="focus":box.bg_color=Color.TRANSPARENT;box.shadow_size=0;box.set_border_width_all(3);box.border_color=CORAL
	return box

static func make_theme() -> Theme:
	var theme:=Theme.new();theme.default_font=Geo.font();theme.default_font_size=18
	theme.set_color("font_color","Label",INK)
	for type_ in ["Button","OptionButton"]:
		theme.set_font("font",type_,bold())
		for state in ["normal","hover","pressed","focus","disabled"]:theme.set_stylebox(state,type_,button_style(state))
		for state in ["font_color","font_hover_color","font_pressed_color","font_focus_color"]:theme.set_color(state,type_,INK)
		theme.set_color("font_disabled_color",type_,Color("6d5943"))
	theme.set_stylebox("panel","PopupMenu",panel())
	theme.set_color("font_color","PopupMenu",INK);theme.set_color("font_hover_color","PopupMenu",INK)
	theme.set_stylebox("hover","PopupMenu",button_style("hover"))
	theme.set_constant("separation","VBoxContainer",12);theme.set_constant("separation","HBoxContainer",10)
	return theme
