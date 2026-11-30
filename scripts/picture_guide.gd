class_name PictureGuide
extends RefCounted
var app: Node
var mode: String
var from_menu:=false
var index:=0
func _init(main: Node) -> void:app=main
func open(game: String,menu: bool,page_index: int=0) -> void:
	mode=game;from_menu=menu;index=page_index
	var entries: Array=ReadingGuide.GAME1 if mode=="game1" else ReadingGuide.GAME2
	index=clampi(index,0,entries.size()-1)
	var page: VBoxContainer=app.modal("▤ 遊戲說明")
	var screen: Vector2=app.get_viewport().get_visible_rect().size
	var width: float=minf(760,screen.x-76);var height: float=minf(340,maxf(110,screen.y-242))
	page.custom_minimum_size.x=width
	var tabs:=HBoxContainer.new();page.add_child(tabs)
	for game_mode in ["game1","game2"]:
		var button: Button=app.button(tabs,"遊戲 1" if game_mode=="game1" else "遊戲 2",func():open(game_mode,menu))
		button.disabled=game_mode==mode;button.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	var row:=HBoxContainer.new();row.add_theme_constant_override("separation",22);page.add_child(row)
	var ids: Array=illustrations()
	var grid: bool=ids.size()==4
	var pictures: Container=GridContainer.new() if grid else HBoxContainer.new()
	if grid:pictures.columns=2
	pictures.custom_minimum_size=Vector2(width*.40,height);pictures.size_flags_vertical=Control.SIZE_SHRINK_CENTER;row.add_child(pictures)
	for id in ids:
		var cell:=VBoxContainer.new();cell.add_theme_constant_override("separation",2);pictures.add_child(cell)
		var art:=TextureRect.new();art.texture=app.catalog.texture(id);art.expand_mode=TextureRect.EXPAND_IGNORE_SIZE;art.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		art.custom_minimum_size=Vector2((width*.40-10)/2,(height-52)/2) if grid else Vector2((width*.40-10*(ids.size()-1))/ids.size(),height)
		cell.add_child(art)
		if grid:
			var caption: Label=app.text_label(cell,"%d 分"%int(app.catalog.card_rule(id).score),13);caption.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER
	var scroll:=ScrollContainer.new();scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED;scroll.custom_minimum_size=Vector2(width*.60-22,height);row.add_child(scroll)
	var words:=VBoxContainer.new();words.size_flags_vertical=Control.SIZE_EXPAND_FILL;words.alignment=BoxContainer.ALIGNMENT_CENTER;words.size_flags_horizontal=Control.SIZE_EXPAND_FILL;words.custom_minimum_size.x=width*.60-42;words.add_theme_constant_override("separation",10);scroll.add_child(words)
	app.special_ui.text(words,"STEP %d"%(index+1),13)
	app.special_ui.text(words,entries[index][0],25).add_theme_font_override("font",PartyTheme.bold())
	for point_index in entries[index][1].size():
		var panel:=PanelContainer.new();panel.name="GuideItem%d"%(point_index+1);words.add_child(panel)
		var style:=StyleBoxFlat.new();style.bg_color=Color("faf7ed");style.border_color=Color("ded5bf");style.border_width_bottom=1;style.set_corner_radius_all(6)
		style.content_margin_left=10;style.content_margin_right=10;style.content_margin_top=10;style.content_margin_bottom=10;panel.add_theme_stylebox_override("panel",style)
		var point:=HBoxContainer.new();point.add_theme_constant_override("separation",8);panel.add_child(point)
		var number: Label=app.text_label(point,"%d"%(point_index+1),14)
		number.custom_minimum_size.x=18;number.add_theme_color_override("font_color",Color("79634d"))
		var body: Label=app.special_ui.text(point,entries[index][1][point_index],16)
		body.size_flags_horizontal=Control.SIZE_EXPAND_FILL
		body.autowrap_mode=TextServer.AUTOWRAP_ARBITRARY
	var footer:=HBoxContainer.new();page.add_child(footer)
	app.button(footer,"← 上一頁",func():open(mode,from_menu,index-1)).disabled=index==0
	var counter: Label=app.text_label(footer,"%d / %d"%[index+1,entries.size()],15);counter.size_flags_horizontal=Control.SIZE_EXPAND_FILL;counter.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER;counter.vertical_alignment=VERTICAL_ALIGNMENT_CENTER
	app.button(footer,"下一頁 →",func():open(mode,from_menu,index+1)).disabled=index==entries.size()-1
	app.button(footer,"完成",func():
		if from_menu:app.open_menu()
		else:app.close_overlay())
func illustrations() -> Array:
	if mode=="game1":
		match index:
			0:return [app.catalog.role_card("chief"),app.catalog.role_card("insider"),app.catalog.role_card("engineer")]
			1:return ["event_001","defense_001"]
			2:return ["res://assets/board/cdm.webp"]
			_:return ["special_007","root_001"]
	match index:
		0:return ["res://assets/board/security.png","res://assets/board/hacker.png"]
		1:
			var examples: Array=[]
			for score in range(1,5):
				for id in app.catalog.rules.events:
					if int(app.catalog.card_rule(id).score)==score:
						examples.append(id);break
			return examples
		2:return ["attack_001","defense_001"]
		3:return ["res://assets/board/cdm.webp"]
		_:return ["special_009","special_006"]
