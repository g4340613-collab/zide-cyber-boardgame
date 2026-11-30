class_name InteractiveTutorial
extends RefCounted
const Resolver=preload("res://scripts/rule_resolver.gd")
var app: Node
var mode:=""
var event_id:="event_018"
var choice:=""
var attack_result: Dictionary={}
var step:=""
func _init(main: Node) -> void:app=main
func start() -> void:
	mode="";choice="";step="choose_mode";render()
func box(title: String, hint: String) -> VBoxContainer:
	var col: VBoxContainer=app.modal(title)
	var size: Vector2=app.get_viewport().get_visible_rect().size
	col.custom_minimum_size.x=minf(710,size.x-60)
	var label: Label=app.text_label(col,hint,15);label.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
	return col
func action(parent: Node, label: String, fn: Callable) -> Button:
	return app.button(parent,label,fn)
func mode_screen() -> void:
	var col:=box("親手練習　選擇模式","這是獨立教學，不限時間、不連線，也不記錄戰績。請依提示親自選事件、選卡並查看判定。")
	action(col,"遊戲 1　防守練習",func():mode="game1";step="event";render())
	action(col,"遊戲 2　攻防練習",func():mode="game2";step="event";render())
	action(col,"返回大廳",app.close_overlay)
func render() -> void:
	if step=="choose_mode":mode_screen();return
	var col:=box("親手練習　"+("遊戲 1" if mode=="game1" else "遊戲 2"),"練習不計分、不連線。展示隊友的牌由教學提供。")
	if step=="event":
		app.text_label(col,"步驟 1｜點選事件卡",19)
		var events: Array=["event_018"] if mode=="game1" else ["event_018","event_031","event_040","event_005"]
		var row:=HBoxContainer.new();col.add_child(row)
		for id in events:
			var texture:=TextureButton.new();texture.texture_normal=app.catalog.texture(id);texture.ignore_texture_size=true;texture.stretch_mode=TextureButton.STRETCH_KEEP_ASPECT_CENTERED
			texture.custom_minimum_size=Vector2(minf(125.0,(col.custom_minimum_size.x-45)/events.size()),minf(210.0,app.get_viewport().get_visible_rect().size.y*.35));texture.size_flags_horizontal=Control.SIZE_EXPAND_FILL
			texture.tooltip_text=app.catalog.card_rule(id).label;row.add_child(texture)
			texture.pressed.connect(func():event_id=id;step="story";render())
	elif step=="story":
		var rule: Dictionary=app.catalog.card_rule(event_id);var data: Dictionary=JSON.parse_string(FileAccess.get_file_as_string("res://data/event_booklet.json"));var item: Dictionary=data.events[event_id]
		app.text_label(col,"步驟 2｜認識事件",19)
		var title: Label=app.text_label(col,rule.label,17);title.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
		var body: Label=app.text_label(col,item.description,16);body.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
		var methods: Label=app.text_label(col,"%s需求：%s"%["防守" if mode=="game1" else "駭客攻擊",app.methods_text(rule.defense if mode=="game1" else rule.attack)],15);methods.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
		action(col,"了解，開始選牌",func():choice="";step="defense" if mode=="game1" else "attack";render())
	elif step in ["attack","defense"]:
		var rule: Dictionary=app.catalog.card_rule(event_id);var requirements: Array=rule.attack if step=="attack" else rule.defense
		var side: String="駭客攻擊" if step=="attack" else "資安防守"
		var prompt: Label=app.text_label(col,"步驟 %s｜%s：選一張牌，然後按出牌"%["3" if step=="attack" or mode=="game1" else "4",side],18);prompt.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
		var req: Label=app.text_label(col,"事件需求："+app.methods_text(requirements)+"。展示席會提供其餘需求。",15);req.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
		var correct: String=requirements[0]
		var wrong: String=""
		for candidate in app.catalog.pools[step]:
			if candidate not in requirements:wrong=candidate;break
		var row:=HBoxContainer.new();col.add_child(row)
		for id in [correct,wrong]:
			var pane:=VBoxContainer.new();pane.size_flags_horizontal=Control.SIZE_EXPAND_FILL;row.add_child(pane)
			var card:=TextureButton.new();card.texture_normal=app.catalog.texture(id);card.ignore_texture_size=true;card.stretch_mode=TextureButton.STRETCH_KEEP_ASPECT_CENTERED;card.custom_minimum_size=Vector2(100,minf(190,app.get_viewport().get_visible_rect().size.y*.30));pane.add_child(card)
			card.pressed.connect(func():choice=id;render())
			var b:=action(pane,("✓ " if choice==id else "")+app.catalog.method_label(id),func():choice=id;render());b.tooltip_text="點選這張技術卡"
		var footer:=HBoxContainer.new();col.add_child(footer)
		var submit_button:=action(footer,"出牌並判定",submit);submit_button.disabled=choice.is_empty();submit_button.size_flags_horizontal=Control.SIZE_EXPAND_FILL
		var exit_button:=action(footer,"離開練習",app.close_overlay);exit_button.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	elif step=="result":
		var res: Dictionary=attack_result if mode=="game2" and not attack_result.complete else last_result
		var label: Label=app.text_label(col,("需求已滿足！" if res.complete else "需求未滿足")+"\n"+("本次練習成功回應事件。" if res.complete else "缺少："+app.methods_text(res.missing)),19);label.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
		var rule: Dictionary=app.catalog.card_rule(event_id)
		var consequence: String
		if mode=="game1":consequence=("資安得 %d 分"%rule.score if res.complete else "感染 "+app.catalog.region_name(rule.region))
		else:consequence=("資安團隊獲勝" if (not attack_result.complete or res.complete) else "駭客團隊獲勝")+"　"+app.catalog.region_name(rule.region)
		var outcome: Label=app.text_label(col,"模擬結果："+consequence,17);outcome.add_theme_font_override("font",PartyTheme.bold())
		var explanation: Label=app.text_label(col,"只計算所選技術牌與示範隊友的牌。重複需求必須用足夠張數。"+(" 遊戲 1 成功獲事件分數，失敗則感染該區。" if mode=="game1" else " 遊戲 2 先行不足時對方得利。後行方滿足需求則成功回應並爭取控制權。"),15);explanation.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
		action(col,"再練一次",func():step="event";choice="";attack_result={};render())
		action(col,"完成練習",app.close_overlay)
	if step not in ["result","attack","defense"]:action(col,"離開練習",app.close_overlay)
var last_result: Dictionary={}
func submit() -> void:
	if choice.is_empty():return
	var rule: Dictionary=app.catalog.card_rule(event_id)
	var required: Array=rule.attack if step=="attack" else rule.defense
	var cards: Array=[{"asset":choice}]
	for i in range(1,required.size()):cards.append({"asset":required[i]})
	if mode=="game1":
		var filler: String=""
		for candidate in app.catalog.pools.defense:
			if candidate not in required:filler=candidate;break
		while cards.size()<5:cards.append({"asset":filler})
	last_result=Resolver.coverage(required,cards,mode=="game1")
	if step=="attack" and last_result.complete:
		attack_result=last_result.duplicate(true);choice="";step="defense";render();return
	if step=="attack":attack_result=last_result.duplicate(true)
	step="result";render()
