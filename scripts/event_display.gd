class_name EventDisplay
extends PanelContainer
const Palette=preload("res://scripts/party_theme.gd")
const Motion=preload("res://scripts/ui_motion.gd")
signal inspected(index: int)
signal reading_requested(index: int)
var previews: Array[TextureButton]=[]
var focus_button: TextureButton
var focus_index:=0
var heading: Label
var detail: Label
var source: AssetCatalog
var public_events: Array=[]
var selected_index:=-1
var frames: Array[PanelContainer]=[]
var face_space:=Vector2.ZERO
var context_prompt:=""
var signature:=""
var spotlight:=false
var inspect_thumbnails:=false

func configure(catalog: AssetCatalog, events: Array, mode: String, max_width: float, max_height: float, columns: int, chosen: int=-1, presentation: String="grid") -> void:
	var key:=JSON.stringify([events.map(func(c):return [c.uid,c.asset]),mode,max_width,max_height,columns,chosen,presentation])
	if key==signature:return
	var previous_events:=public_events.map(func(c):return [c.uid,c.asset])
	var changed: bool=previous_events!=events.map(func(c):return [c.uid,c.asset]) or selected_index!=chosen
	if chosen!=selected_index or previous_events.size()!=events.size():focus_index=maxi(0,chosen)
	focus_index=clampi(focus_index,0,maxi(0,events.size()-1))
	signature=key;source=catalog;public_events=events.duplicate();selected_index=chosen;spotlight=presentation in ["spotlight","compare"];inspect_thumbnails=presentation=="compare"
	for child in get_children():child.free()
	previews.clear();frames.clear();focus_button=null
	var style:=Palette.panel(.98);style.border_color=Color("ffe3a3")
	style.set_border_width_all(2);style.set_corner_radius_all(18)
	style.content_margin_left=10;style.content_margin_right=10;style.content_margin_top=8;style.content_margin_bottom=8
	add_theme_stylebox_override("panel",style)
	var col:=VBoxContainer.new();col.add_theme_constant_override("separation",4);add_child(col)
	var header:=HBoxContainer.new();col.add_child(header)
	heading=Label.new();heading.clip_text=true;heading.text_overrun_behavior=TextServer.OVERRUN_TRIM_ELLIPSIS;heading.size_flags_horizontal=Control.SIZE_EXPAND_FILL;heading.add_theme_color_override("font_color",Palette.INK);heading.add_theme_font_size_override("font_size",14);header.add_child(heading)
	var book:=Button.new();book.name="EventManualButton";book.text="▤ 手冊";book.tooltip_text="事件背景　閱讀時暫停倒數";book.custom_minimum_size=Vector2(66,32);book.add_theme_font_size_override("font_size",12);header.add_child(book);book.pressed.connect(func():reading_requested.emit(focus_index),CONNECT_DEFERRED)
	if spotlight:build_spotlight(col,max_width,max_height)
	else:
		heading.text="本輪事件" if mode=="game1" else ("選定事件 %d"%(chosen+1) if chosen>=0 else "場上事件　4")
		var grid:=GridContainer.new();grid.columns=columns;grid.add_theme_constant_override("h_separation",6);grid.add_theme_constant_override("v_separation",6);col.add_child(grid)
		var rows: int=ceili(float(events.size())/columns)
		var available:=Vector2((max_width-20-(columns-1)*6)/columns-4,(max_height-44-(rows-1)*6)/rows-4)
		for i in events.size():
			var preview:=make_preview(i,fitted_size(catalog.texture(events[i].asset),available))
			preview.pressed.connect(func():inspected.emit(i),CONNECT_DEFERRED)
			add_frame(grid,preview,i==chosen)
	custom_minimum_size=Vector2.ZERO;size=Vector2.ZERO
	if changed and spotlight:Motion.reveal(self)

func fitted_size(texture: Texture2D, available: Vector2) -> Vector2:
	var ratio: float=texture.get_width()/float(texture.get_height())
	var height: float=minf(available.y,available.x/ratio)
	return Vector2(height*ratio,height)

func make_preview(index: int, size_: Vector2) -> TextureButton:
	var preview:=TextureButton.new();preview.texture_normal=source.texture(public_events[index].asset);preview.ignore_texture_size=true
	preview.stretch_mode=TextureButton.STRETCH_KEEP_ASPECT_CENTERED;preview.custom_minimum_size=size_
	preview.tooltip_text="事件 %d　點按放大"%(index+1)
	preview.mouse_entered.connect(func():Motion.accent(preview,Color("ffe2a0")))
	previews.append(preview)
	return preview

func add_frame(parent: Node, preview: TextureButton, active: bool) -> void:
	var frame:=PanelContainer.new();parent.add_child(frame);frame.add_child(preview);frames.append(frame)
	style_frame(frame,active)

func style_frame(frame: PanelContainer, active: bool) -> void:
	var border:=StyleBoxFlat.new();border.bg_color=Color("f6d28b");border.border_color=Palette.CORAL if active else Color.TRANSPARENT;border.set_border_width_all(2);border.set_corner_radius_all(4)
	frame.add_theme_stylebox_override("panel",border)

func build_spotlight(col: VBoxContainer, max_width: float, max_height: float) -> void:
	var multiple: bool=public_events.size()>1
	var compact: bool=max_height<390
	var thumbnail_height: float=44 if compact else 64
	var thumbnail_width: float=44 if compact else 56
	# Four touch targets sit beside the large face, rather than consuming its height.
	face_space=Vector2(max_width-20-(thumbnail_width+10 if multiple else 0),max_height-82)
	var body:=HBoxContainer.new();body.add_theme_constant_override("separation",6);body.alignment=BoxContainer.ALIGNMENT_CENTER;col.add_child(body)
	var center:=CenterContainer.new();body.add_child(center)
	focus_button=TextureButton.new();focus_button.ignore_texture_size=true;focus_button.stretch_mode=TextureButton.STRETCH_KEEP_ASPECT_CENTERED
	focus_button.tooltip_text="點按放大事件卡";center.add_child(focus_button)
	focus_button.pressed.connect(func():inspected.emit(focus_index),CONNECT_DEFERRED)
	focus_button.mouse_entered.connect(func():Motion.accent(focus_button,Color("fff0c6")))
	detail=Label.new();detail.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER;detail.add_theme_font_size_override("font_size",13);detail.add_theme_color_override("font_color",Palette.MUTED);col.add_child(detail)
	if multiple:
		var strip:=VBoxContainer.new();strip.alignment=BoxContainer.ALIGNMENT_CENTER;strip.add_theme_constant_override("separation",4);body.add_child(strip)
		for i in public_events.size():
			var preview:=make_preview(i,Vector2(thumbnail_width,thumbnail_height))
			preview.pressed.connect(thumbnail_pressed.bind(i),CONNECT_DEFERRED)
			preview.tooltip_text="切換至事件 %d。點大卡面放大"%(i+1)
			add_frame(strip,preview,i==focus_index)
	else:previews.append(focus_button)
	focus_event(focus_index,false)

func focus_event(index: int, animate: bool=true) -> void:
	if not spotlight or index<0 or index>=public_events.size():return
	focus_index=index
	var panel_style: StyleBoxFlat=get_theme_stylebox("panel").duplicate()
	panel_style.bg_color=source.event_background(public_events[index].asset)
	panel_style.border_color=source.event_color(public_events[index].asset)
	add_theme_stylebox_override("panel",panel_style)
	focus_button.texture_normal=source.texture(public_events[index].asset)
	focus_button.custom_minimum_size=fitted_size(focus_button.texture_normal,face_space)
	var rule: Dictionary=source.card_rule(public_events[index].asset)
	heading.text="本輪事件　點卡放大" if public_events.size()==1 else ("本輪 %d　檢視 %d/4"%[selected_index+1,index+1] if selected_index>=0 else "事件 %d/4　點卡放大"%(index+1))
	if not context_prompt.is_empty():heading.text=context_prompt+("　檢視 %d/4"%(index+1) if selected_index>=0 and public_events.size()>1 else "")
	detail.text="%s 　 %d 分"%[source.region_name(rule.get("region","")),rule.get("score",0)]
	for i in frames.size():style_frame(frames[i],i==index)
	if animate:Motion.reveal(focus_button)

func thumbnail_pressed(index: int) -> void:
	focus_event(index)
	if inspect_thumbnails:inspected.emit(index)

func set_context(text_: String) -> void:
	if context_prompt==text_:return
	context_prompt=text_
	if spotlight:focus_event(focus_index,false)
