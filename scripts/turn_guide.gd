class_name TurnGuide
extends PanelContainer
# Reads public phase state only; no turn/hand/rule mutations.
const Palette=preload("res://scripts/party_theme.gd")
const Motion=preload("res://scripts/ui_motion.gd")
var meta: Label
var headline: Label
var instruction: Label
var emblem: TextureRect
var signature:=""
var layout_signature:=""
var own_turn:=false
var step_index:=0

func _ready() -> void:
	name="Game2TurnGuide";mouse_filter=Control.MOUSE_FILTER_IGNORE
	var col:=VBoxContainer.new();col.add_theme_constant_override("separation",6);add_child(col)
	var row:=HBoxContainer.new();row.add_theme_constant_override("separation",8);col.add_child(row)
	emblem=TextureRect.new();emblem.expand_mode=TextureRect.EXPAND_IGNORE_SIZE;emblem.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED;emblem.custom_minimum_size=Vector2(24,24);row.add_child(emblem)
	headline=Label.new();headline.add_theme_font_override("font",Palette.bold());headline.size_flags_horizontal=Control.SIZE_EXPAND_FILL;row.add_child(headline)
	meta=Label.new();meta.vertical_alignment=VERTICAL_ALIGNMENT_CENTER;row.add_child(meta)
	instruction=Label.new();instruction.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;col.add_child(instruction)
	for child in find_children("*","Control",true,false):child.mouse_filter=Control.MOUSE_FILTER_IGNORE
	hide()

func update_phase(session: PrototypeSession, catalog: AssetCatalog) -> bool:
	var my_team: String=session.players[session.local_index].team
	var key:=JSON.stringify([session.round_number,session.round_state,session.round_stage,session.active_team,session.first_team,my_team])
	if key==signature:return false
	signature=key
	own_turn=my_team==session.active_team
	step_index=0 if session.round_state=="selecting" else (1 if session.round_stage=="first" else 2)
	var active: String="駭客" if session.active_team=="hacker" else "資安"
	var action: String="攻擊" if session.active_team=="hacker" else "防守"
	meta.text="%d / 3"%[step_index+1]
	if step_index==0:
		headline.text="輪到我方　選事件" if own_turn else "對方先行　等待選事件"
		instruction.text="點選右側事件卡，選 1 張確認。" if own_turn else "等待%s選事件，可先查看手牌。"%active
	else:
		headline.text=("輪到我方　"+action+"出牌") if own_turn else ("對方先行　等待出牌" if step_index==1 else "對方回應　等待出牌")
		instruction.text=("出%s牌後，按「本方交牌」。"%action) if own_turn else ("等待%s%s，可先查看手牌。"%[active,action])
	var accent:=Color("216a54") if own_turn else Color("615344")
	var style:=Palette.panel();style.bg_color=Color("fff7e5");style.border_color=Color("cabb9c");style.set_border_width_all(1);style.border_width_left=4;style.set_corner_radius_all(12);style.content_margin_left=12;style.content_margin_right=12;style.content_margin_top=10;style.content_margin_bottom=10;style.shadow_size=3;add_theme_stylebox_override("panel",style)
	headline.add_theme_color_override("font_color",accent);meta.add_theme_color_override("font_color",accent);instruction.add_theme_color_override("font_color",Color("426b78"))
	emblem.texture=catalog.texture("res://assets/board/%s.png"%session.active_team) if session.active_team in ["security","hacker"] else null
	return true

func fit(screen: Vector2, left_width: float) -> void:
	var key:=str(screen)+str(left_width)
	if key==layout_signature:return
	layout_signature=key
	var compact: bool=screen.y<500
	meta.add_theme_font_size_override("font_size",12 if compact else 14)
	headline.add_theme_font_size_override("font_size",18 if compact or left_width<390 else 21)
	instruction.add_theme_font_size_override("font_size",13 if compact else 15)
	custom_minimum_size=Vector2.ZERO;size=Vector2(minf(left_width,430),0)
	position=Vector2(16,76 if compact else 82)
