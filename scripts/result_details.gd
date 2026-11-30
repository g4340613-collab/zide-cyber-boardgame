class_name ResultDetails
extends RefCounted
var app: Node
func _init(main: Node) -> void:app=main
func cell(grid: GridContainer,value: String,wide: bool=false,header: bool=false) -> void:
	var panel:=PanelContainer.new();grid.add_child(panel)
	if wide:panel.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	else:panel.custom_minimum_size.x=64
	var style:=StyleBoxFlat.new();style.bg_color=Color("e8e5dc") if header else Color("faf8f1");style.content_margin_left=8;style.content_margin_right=8;style.content_margin_top=7;style.content_margin_bottom=7
	panel.add_theme_stylebox_override("panel",style)
	var label: Label=app.special_ui.text(panel,value,13 if header else 15)
	label.autowrap_mode=TextServer.AUTOWRAP_ARBITRARY if wide else TextServer.AUTOWRAP_OFF
	if not wide:label.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER
	if header:label.add_theme_color_override("font_color",Color("52645e"))
func coverage(parent: Node,caption: String,data: Dictionary) -> void:
	var heading: Label=app.special_ui.text(parent,caption+"　"+("— 未進入" if data.is_empty() else "✓ 滿足" if data.get("complete",false) else "× 未滿足"),15)
	heading.add_theme_color_override("font_color",Color("426b61"))
	if data.is_empty():return
	var grid:=GridContainer.new();grid.name="CoverageTable";grid.columns=4;grid.add_theme_constant_override("h_separation",1);grid.add_theme_constant_override("v_separation",1);parent.add_child(grid)
	for title in ["技術手法","需要","補足","結果"]:cell(grid,title,title=="技術手法",true)
	var required: Array=data.get("required",[])
	var seen:=[]
	for id in required:
		if id in seen:continue
		seen.append(id)
		var need: int=required.count(id)
		var missing: int=data.get("missing",[]).count(id)
		var roots: int=data.get("substituted",[]).count(id)
		cell(grid,app.catalog.method_label(id),true)
		cell(grid,str(need))
		cell(grid,str(need-missing)+("" if roots==0 else "\nROOT ×%d"%roots))
		cell(grid,"✓" if missing==0 else "缺 %d"%missing)
func open() -> void:
	var r: Dictionary=app.session.last_result
	if r.is_empty() or app.round_reveal_active:return
	app.toast.hide()
	var page: VBoxContainer=app.modal("本輪判定　第 %d 輪"%r.round)
	var screen: Vector2=app.get_viewport().get_visible_rect().size
	var width: float=minf(840,screen.x-72)
	page.custom_minimum_size.x=width
	var scroll:=ScrollContainer.new();scroll.name="ResultDetailsScroll";scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED;scroll.custom_minimum_size=Vector2(width,minf(450,maxf(120,screen.y-175)));page.add_child(scroll)
	var body:=VBoxContainer.new();body.custom_minimum_size.x=width-20;body.size_flags_horizontal=Control.SIZE_EXPAND_FILL;body.add_theme_constant_override("separation",12);scroll.add_child(body)
	var heading: String=app.round_result_title()
	var banner: VBoxContainer=app.special_ui.section(body,("×" if app.session.mode=="game1" and not r.get("success",false) else "✓")+" 本輪結果",Color("f3eddf"))
	app.special_ui.text(banner,heading,22)
	if app.session.mode=="game1" and not r.get("success",false):app.special_ui.text(banner,"本輪未得分",15)
	if app.session.mode=="game2":app.special_ui.text(banner,"先行方未湊齊，對方直接獲勝。" if r.reason=="first_shortage" else "後行方成功回應，贏得本輪。" if r.reason=="response_complete" else "後行方未湊齊，先行方贏得本輪。",15)
	var row:=HBoxContainer.new();row.add_theme_constant_override("separation",16);body.add_child(row)
	var art:=TextureRect.new();art.texture=app.catalog.texture(r.event);art.expand_mode=TextureRect.EXPAND_IGNORE_SIZE;art.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED;art.custom_minimum_size=Vector2(90,154);art.size_flags_vertical=Control.SIZE_SHRINK_BEGIN;row.add_child(art)
	var info:=VBoxContainer.new();info.size_flags_horizontal=Control.SIZE_EXPAND_FILL;row.add_child(info)
	app.special_ui.text(info,app.catalog.card_rule(r.event).get("label","本輪事件"),18)
	app.special_ui.text(info,"技術需求對照",13)
	if app.session.mode=="game1":coverage(info,"防守",r.defense)
	else:
		coverage(info,"① 先行　"+app.session.team_name(r.first_team),r.first)
		coverage(info,"② 回應　"+app.session.team_name(app.session.other_team(r.first_team)),r.response)
	var region: String=app.catalog.region_name(r.region)
	var change: String
	if r.get("protected",false):change="緊急修補生效　區域標記不變"
	elif app.session.mode=="game1":change="未增加感染" if r.success else "已感染，不重複增加" if r.previous_owner=="hacker" else "新增感染標記"
	else:change="控制權不變" if r.previous_owner==r.owner else "由%s取得控制權"%app.session.team_name(r.owner)
	var status: VBoxContainer=app.special_ui.section(body,"▧ 區域變化")
	app.special_ui.text(status,region+"　"+change,17)
	app.special_ui.text(status,"資安 %d / 15 分　感染 %d / 3 區"%[app.session.scores.security,app.session.control_count("hacker")] if app.session.mode=="game1" else "資安控制 %d / 3 區　駭客控制 %d / 3 區"%[app.session.control_count("security"),app.session.control_count("hacker")],16)
	var actions:=HBoxContainer.new();page.add_child(actions)
	app.button(actions,"查看桌面",app.close_overlay)
	if not r.get("special_effects",[]).is_empty():app.button(actions,"特殊卡紀錄",app.special_ui.hub)
	if app.session.round_state=="review":app.button(actions,"下一輪",app.advance_round)
	else:app.button(actions,"全員身分",app.show_role_reveal)
