class_name EventManual
extends RefCounted
var app: Node
var page: VBoxContainer
var row: HBoxContainer
var art: TextureRect
var scroll: ScrollContainer
var content: VBoxContainer
func _init(main: Node) -> void:app=main
func fit() -> void:
	if not is_instance_valid(page) or not is_instance_valid(app.event_reading):return
	var screen: Vector2=app.get_viewport().get_visible_rect().size
	var width: float=minf(790,screen.x-72)
	var height: float=minf(440,maxf(140,screen.y-190))
	page.custom_minimum_size.x=width
	art.custom_minimum_size=Vector2(minf(width*.30,height*7/12),height)
	scroll.custom_minimum_size=Vector2(width-art.custom_minimum_size.x-28,height)
	content.custom_minimum_size.x=scroll.custom_minimum_size.x-20
	app.event_reading.set_deferred("size",Vector2.ZERO)
func open(index: int) -> void:
	if index<0 or index>=app.session.events.size() or app.opening.active or app.transfers.active or app.session.specials.busy():return
	var card: Dictionary=app.session.events[index]
	var book: Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://data/event_booklet.json"))
	var entry: Dictionary=book.events.get(card.asset,{})
	var rule: Dictionary=app.catalog.card_rule(card.asset)
	page=app.modal("事件手冊")
	app.overlay.set_meta("event_manual",true);app.event_reading=page.get_parent()
	app.refresh_event_display()
	var paper:=PartyTheme.panel();paper.bg_color=Color("fffaf0");paper.border_color=Color("bfa578");paper.set_border_width_all(2);app.event_reading.add_theme_stylebox_override("panel",paper)
	row=HBoxContainer.new();row.add_theme_constant_override("separation",12);page.add_child(row)
	art=TextureRect.new();art.texture=app.catalog.texture(card.asset);art.expand_mode=TextureRect.EXPAND_IGNORE_SIZE;art.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED;row.add_child(art)
	var spine:=ColorRect.new();spine.custom_minimum_size.x=3;spine.color=Color("d6c39f");spine.mouse_filter=Control.MOUSE_FILTER_IGNORE;row.add_child(spine)
	scroll=ScrollContainer.new();scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED;row.add_child(scroll)
	content=VBoxContainer.new();content.size_flags_horizontal=Control.SIZE_EXPAND_FILL;content.add_theme_constant_override("separation",12);scroll.add_child(content)
	app.special_ui.text(content,rule.get("label","公開事件"),21).add_theme_font_override("font",PartyTheme.bold())
	app.special_ui.text(content,"%s　%d 分"%[app.catalog.region_name(rule.get("region","")),rule.get("score",0)],14)
	app.special_ui.text(app.special_ui.section(content,"發生了什麼？"),entry.get("description","此事件介紹暫不可用。"),17)
	app.special_ui.text(app.special_ui.section(content,"如何防守？",Color("e5f1e7")),app.methods_text(rule.get("defense",[])," / "),17)
	if app.session.mode=="game2":app.special_ui.text(app.special_ui.section(content,"攻擊手法",Color("fae7df")),app.methods_text(rule.get("attack",[])," / "),16)
	if not entry.get("notice","").is_empty():app.special_ui.text(content,entry.notice,12)
	var footer:=HBoxContainer.new();page.add_child(footer)
	var state: Label=app.text_label(footer,"◷ 倒數持續進行" if app.session.round_state in ["playing","selecting"] else "事件背景",14);state.size_flags_horizontal=Control.SIZE_EXPAND_FILL;state.vertical_alignment=VERTICAL_ALIGNMENT_CENTER
	if app.session.events.size()>1:
		app.button(footer,"‹",func():open(posmod(index-1,app.session.events.size())))
		app.text_label(footer,"%d / %d"%[index+1,app.session.events.size()],14)
		app.button(footer,"›",func():open((index+1)%app.session.events.size()))
	app.button(footer,"繼續遊戲",app.close_event_reading)
	fit()
