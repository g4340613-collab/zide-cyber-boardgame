class_name RoundEffects
extends Control
# Presentation only. Never changes rules, score, timers or the result payload.
const Palette=preload("res://scripts/party_theme.gd")
const Motion=preload("res://scripts/ui_motion.gd")
const DURATION=3.5
var panel: Panel
var row: HBoxContainer
var eyebrow: Label
var title: Label
var subtitle: Label
var reward: Label
var emblem: TextureRect
var age:=0.0
var active:=false
var presentations:=0
var accent:=Color("237b64")
var positive:=true
var target: Node3D
var camera: Camera3D
var final_result:=false
var generation:=0

func _ready() -> void:
	name="RoundOutcomeEffects";mouse_filter=Control.MOUSE_FILTER_IGNORE;set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	panel=Panel.new();panel.mouse_filter=Control.MOUSE_FILTER_IGNORE;add_child(panel)
	row=HBoxContainer.new();row.add_theme_constant_override("separation",16);panel.add_child(row)
	emblem=TextureRect.new();emblem.expand_mode=TextureRect.EXPAND_IGNORE_SIZE;emblem.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED;row.add_child(emblem)
	var col:=VBoxContainer.new();col.size_flags_horizontal=Control.SIZE_EXPAND_FILL;col.size_flags_vertical=Control.SIZE_SHRINK_CENTER;col.add_theme_constant_override("separation",3);row.add_child(col)
	eyebrow=Label.new();col.add_child(eyebrow)
	title=Label.new();title.add_theme_font_override("font",Palette.bold());title.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;col.add_child(title)
	subtitle=Label.new();subtitle.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;col.add_child(subtitle)
	reward=Label.new();reward.size_flags_vertical=Control.SIZE_SHRINK_CENTER;reward.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;reward.vertical_alignment=VERTICAL_ALIGNMENT_CENTER;reward.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER;reward.add_theme_font_override("font",Palette.bold());row.add_child(reward)
	for node in find_children("*","Control",true,false):node.mouse_filter=Control.MOUSE_FILTER_IGNORE
	hide();set_process(false)

func celebrate(headline: String, detail: String, reward_text: String, round_no: int, security: bool, ended: bool, token: Texture2D, anchor: Node3D, view: Camera3D) -> void:
	dismiss()
	if not Motion.enabled:return
	positive=security;final_result=ended;accent=Color("68553c")
	target=anchor;camera=view;age=0;active=true;presentations+=1
	eyebrow.text="最終結果　第 %d 輪"%round_no if ended else "第 %d 輪結算"%round_no
	title.text=headline;subtitle.text=detail;reward.text=reward_text;emblem.texture=token
	var style:=Palette.panel();style.bg_color=Color("fff7dc");style.border_color=accent;style.set_border_width_all(2);style.set_corner_radius_all(24);style.shadow_color=Color(accent,.25);style.shadow_size=12;style.shadow_offset=Vector2(0,9)
	style.content_margin_left=20;style.content_margin_right=20;style.content_margin_top=14;style.content_margin_bottom=14;panel.add_theme_stylebox_override("panel",style)
	var badge:=Palette.panel();badge.bg_color=accent;badge.border_color=Color("ffdb7b");badge.set_corner_radius_all(18);badge.content_margin_left=12;badge.content_margin_right=12;badge.content_margin_top=16;badge.content_margin_bottom=16;badge.shadow_size=0;reward.add_theme_stylebox_override("normal",badge)
	reward.add_theme_color_override("font_color",Palette.CREAM);title.add_theme_color_override("font_color",accent);eyebrow.add_theme_color_override("font_color",Palette.MUTED);subtitle.add_theme_color_override("font_color",Palette.INK)
	fit(get_viewport_rect().size)
	# Hidden containers do not reliably reflow. Lay out while transparent, then fade in.
	panel.modulate.a=0;panel.show();show()
	# Resolve the inner text layout before exposing the first frame of a new result.
	var serial: int=generation
	await get_tree().process_frame
	await get_tree().process_frame
	if serial!=generation:return
	fit(get_viewport_rect().size);show();set_process(true);animate_frame()

func fit(screen: Vector2) -> void:
	if not is_instance_valid(panel):return
	var compact: bool=screen.y<500
	title.add_theme_font_size_override("font_size",24 if compact else 37)
	eyebrow.add_theme_font_size_override("font_size",13 if compact else 16)
	subtitle.add_theme_font_size_override("font_size",14 if compact else 17)
	reward.add_theme_font_size_override("font_size",19 if compact else 26)
	emblem.custom_minimum_size=Vector2(44,44) if compact else Vector2(70,70)
	reward.custom_minimum_size.x=112 if compact else 140
	panel.scale=Vector2.ONE;reward.scale=Vector2.ONE
	# The outer stamp has an explicit height: a wrapping Label can temporarily report
	# an enormous minimum height before its HBox receives a width. A PanelContainer
	# retained that transient height and grew into a large blank rectangle.
	panel.size=Vector2(minf(screen.x-40,710),112 if compact else 144)
	row.position=Vector2(20,14)
	row.size=panel.size-Vector2(40,28)
	panel.position=Vector2((screen.x-panel.size.x)/2,screen.y*.44-panel.size.y/2)
	panel.pivot_offset=panel.size/2
	queue_redraw()

func dismiss() -> void:
	generation+=1;active=false;panel.scale=Vector2.ONE;reward.scale=Vector2.ONE;hide();set_process(false);target=null;camera=null

func animate_frame() -> void:
	# Position animation never changes the bounded outer stamp size.
	var screen:=get_viewport_rect().size
	row.size=panel.size-Vector2(40,28)
	panel.position=Vector2((screen.x-panel.size.x)/2,screen.y*.44-panel.size.y/2)
	panel.pivot_offset=panel.size/2
	# Fixed-scale slide/fade avoids first-layout expansion and scale overshoot.
	var entrance:=clampf(age/.38,0,1)
	panel.scale=Vector2.ONE
	panel.position.y+=14*(1-entrance)*(1-entrance)
	panel.modulate.a=minf(1,age/.12)*(1.0-clampf((age-2.1)/.42,0,1))
	panel.visible=age<2.52
	reward.pivot_offset=reward.size/2
	reward.scale=Vector2.ONE
	queue_redraw()

func _process(delta: float) -> void:
	if not Motion.enabled or not is_instance_valid(camera) or not camera.overview:dismiss();return
	age+=delta
	if age>=DURATION:dismiss();return
	animate_frame()

func _draw() -> void:
	if not active or panel.modulate.a<=0:return
	var fade: float=1.0-clampf((age-1.65)/1.1,0,1)
	var center:=panel.position+panel.size/2
	# A restrained radial burst and paper-like sparks accompany the outcome stamp.
	for i in 20:
		var angle: float=i*TAU/20+.04*age
		var direction:=Vector2.from_angle(angle)
		var r: float=110+55*minf(age,1)
		draw_line(center+direction*r,center+direction*(r+28),Color(accent,.12*fade),3,true)
	for i in (42 if positive or final_result else 24):
		var angle: float=i*2.39996
		var travel: float=clampf(age/2,0,1)
		var velocity: float=110+(i%7)*18
		var point:=center+Vector2(cos(angle)*velocity*travel*1.5,sin(angle)*velocity*travel+90*travel*travel)
		var color:=Color("e6ab32") if i%3==0 else accent
		color.a=.80*fade
		if positive or final_result:
			draw_set_transform(point,angle+age*(1 if i%2==0 else -1));draw_rect(Rect2(-3,-6,6,12),color);draw_set_transform(Vector2.ZERO)
		else:
			draw_polyline(PackedVector2Array([point+Vector2(-5,0),point+Vector2(0,-5),point+Vector2(5,0),point+Vector2(0,5),point+Vector2(-5,0)]),color,2,true)
	# Ring stays on the actual printed infection/control location as the viewport changes.
	if is_instance_valid(target) and is_instance_valid(camera) and not camera.is_position_behind(target.global_position):
		var point: Vector2=camera.unproject_position(target.global_position)
		var ring_fade: float=minf(age/.2,1)*(1-clampf((age-2.8)/.7,0,1))
		for i in 2:
			var t: float=fposmod(age*.65+i*.5,1)
			draw_arc(point,17+t*25,0,TAU,48,Color(accent,(1-t)*.85*ring_fade),3,true)
