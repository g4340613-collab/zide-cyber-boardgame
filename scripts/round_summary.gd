class_name RoundSummary
extends PanelContainer
const Palette=preload("res://scripts/party_theme.gd")
signal details_requested
signal next_requested
signal roles_requested
var badge: Label
var headline: Label
var detail: Label
var details_button: Button
var continue_button: Button
var finished:=false

func _ready() -> void:
	name="BoardRoundSummary"
	var style:=Palette.panel();style.content_margin_top=10;style.content_margin_bottom=10;style.set_corner_radius_all(14)
	add_theme_stylebox_override("panel",style)
	var row:=HBoxContainer.new();add_child(row)
	badge=Label.new();badge.text="…";badge.vertical_alignment=VERTICAL_ALIGNMENT_CENTER;badge.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER;badge.custom_minimum_size.x=40;badge.add_theme_font_override("font",Palette.bold());badge.add_theme_font_size_override("font_size",24);row.add_child(badge)
	var text:=VBoxContainer.new();text.size_flags_horizontal=Control.SIZE_EXPAND_FILL;text.add_theme_constant_override("separation",3);row.add_child(text)
	headline=Label.new();headline.clip_text=true;headline.text_overrun_behavior=TextServer.OVERRUN_TRIM_ELLIPSIS;headline.add_theme_font_override("font",Palette.bold());text.add_child(headline)
	detail=Label.new();detail.clip_text=true;detail.text_overrun_behavior=TextServer.OVERRUN_TRIM_ELLIPSIS;detail.add_theme_color_override("font_color",Palette.MUTED);text.add_child(detail)
	details_button=Button.new();details_button.text="詳細判定";details_button.custom_minimum_size.y=44;row.add_child(details_button);details_button.pressed.connect(func():details_requested.emit())
	continue_button=Button.new();continue_button.custom_minimum_size.y=44;row.add_child(continue_button)
	continue_button.pressed.connect(func():
		if finished:roles_requested.emit()
		else:next_requested.emit())
	hide()

func present(title_: String, detail_: String, done: bool, game_finished: bool=false, security: bool=true) -> void:
	finished=game_finished
	var accent:=Color("68553c")
	var style:=Palette.panel();style.content_margin_top=9;style.content_margin_bottom=9;style.content_margin_left=14;style.content_margin_right=14;style.set_corner_radius_all(18);style.set_border_width_all(1);style.border_color=accent if done else Palette.HONEY;style.bg_color=Color("fff8e9");style.shadow_size=7;style.shadow_color=Color(accent,.22);add_theme_stylebox_override("panel",style)
	badge.text=("勝" if finished else ("守" if security else "危")) if done else "…"
	badge.add_theme_color_override("font_color",Palette.CREAM if done else Palette.INK)
	var stamp:=StyleBoxFlat.new();stamp.bg_color=accent if done else Palette.HONEY;stamp.set_corner_radius_all(12);stamp.content_margin_top=6;stamp.content_margin_bottom=6;badge.add_theme_stylebox_override("normal",stamp)
	headline.text=title_;headline.tooltip_text=title_;detail.text=detail_;detail.tooltip_text=detail_
	headline.add_theme_color_override("font_color",Palette.INK if not done else Palette.INK)
	details_button.disabled=not done;continue_button.disabled=not done;continue_button.text="全員身分" if finished else "下一輪"
	show()

func fit(screen: Vector2) -> void:
	var compact: bool=screen.y<500
	headline.add_theme_font_size_override("font_size",17 if compact else 24);detail.add_theme_font_size_override("font_size",12 if compact else 14)
	for b in [details_button,continue_button]:b.add_theme_font_size_override("font_size",13 if compact else 16)
	position=Vector2(16,screen.y-84);size=Vector2(screen.x-32,72)
