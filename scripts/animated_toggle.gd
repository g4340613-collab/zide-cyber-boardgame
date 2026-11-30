extends Button
## Native Button input/focus behavior with a sliding, labelled switch.
var progress:=0.0:
	set(value):progress=value;queue_redraw()
var setting_name:=""
var animation: Tween
func _init() -> void:
	toggle_mode=true;custom_minimum_size=Vector2(88,36)
	for state in ["normal","hover","pressed","disabled","focus"]:add_theme_stylebox_override(state,StyleBoxEmpty.new())
	for state in ["font_color","font_hover_color","font_pressed_color","font_focus_color"]:add_theme_color_override(state,Color.TRANSPARENT)
	toggled.connect(update_switch)
	focus_entered.connect(queue_redraw);focus_exited.connect(queue_redraw)
func configure(title: String,value: bool) -> void:
	setting_name=title;set_pressed_no_signal(value);progress=1.0 if value else 0.0;update_label()
func update_label() -> void:
	text="開" if button_pressed else "關";tooltip_text=setting_name+"："+text
func update_switch(value: bool) -> void:
	update_label()
	if animation and animation.is_valid():animation.kill()
	if not UIMotion.enabled:progress=1.0 if value else 0.0;return
	animation=create_tween().set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	animation.tween_property(self,"progress",1.0 if value else 0.0,.18)
func _draw() -> void:
	var track:=StyleBoxFlat.new();track.bg_color=Color("796b58").lerp(Color("23685d"),progress);track.set_corner_radius_all(18)
	if has_focus():track.set_border_width_all(2);track.border_color=Color("ef9f35")
	draw_style_box(track,Rect2(Vector2.ZERO,size))
	draw_circle(Vector2(18+(size.x-36)*progress,size.y/2),13,Color("fff8e5"))
	var font:=get_theme_font("font");var at:=Vector2(18 if button_pressed else size.x-34,size.y/2+6)
	draw_string(font,at,text,HORIZONTAL_ALIGNMENT_LEFT,-1,16,Color.WHITE)
