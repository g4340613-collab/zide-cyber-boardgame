class_name SpecialUI
extends RefCounted
# Card stays visible while its choices are made. Only a real counter opportunity adds a step.
var app: Node
var actor:=0
var exchange_uids: Array=[]
var scroll: ScrollContainer
var art: TextureButton
var side: VBoxContainer
var footer: HBoxContainer
var screen_row: HBoxContainer
var held_gallery: GridContainer
var auto_pending_key:=""
var zoomed:=false
var brief_layout:=false
var resume_view: Callable

func _init(main: Node) -> void:app=main
func engine() -> SpecialEffects:return app.session.specials
func controller() -> int:return engine().chief() if app.session.mode=="game1" else app.session.local_index
func title_for(index: int) -> String:return "座位 %d　%s"%[app.session.players[index].seat+1,app.session.public_role(index)]
func fit() -> void:
	if not is_instance_valid(scroll) or not is_instance_valid(art):return
	var screen: Vector2=app.get_viewport().get_visible_rect().size
	var width: float=minf(640 if brief_layout else 820,screen.x-70)
	var height: float=minf(320 if brief_layout else 420,maxf(160,screen.y-160))
	var card_width: float=minf(height*7.0/12.0,width*.43)
	art.custom_minimum_size=Vector2(card_width,height)
	var heading: Label=screen_row.get_parent().get_child(0)
	heading.custom_minimum_size.x=width
	var right: float=width-card_width-22
	if is_instance_valid(held_gallery):held_gallery.columns=clampi(int((right-16)/118),1,4)
	side.custom_minimum_size.x=right
	scroll.custom_minimum_size=Vector2(right,height-52)
	for b in footer.get_children():b.add_theme_font_size_override("font_size",13 if screen.y<500 else 16)

func page(title: String,asset: String="",brief: bool=false) -> VBoxContainer:
	brief_layout=brief;zoomed=false;held_gallery=null
	var col: VBoxContainer=app.modal(title)
	var surface:=PartyTheme.panel();surface.bg_color=Color("e4efe7");surface.border_color=Color("679783");surface.set_border_width_all(2);surface.shadow_size=5
	col.get_parent().add_theme_stylebox_override("panel",surface)
	# Wrap the title as well, so a long card name cannot force a narrow viewport wider.
	var heading: Label=col.get_child(0);heading.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;heading.custom_minimum_size.x=minf(640 if brief else 820,app.get_viewport().get_visible_rect().size.x-70)
	screen_row=HBoxContainer.new();screen_row.add_theme_constant_override("separation",22);col.add_child(screen_row)
	art=TextureButton.new();art.name="SpecialFullCard";art.texture_normal=app.catalog.texture(asset) if not asset.is_empty() else app.catalog.back("special");art.ignore_texture_size=true;art.stretch_mode=TextureButton.STRETCH_KEEP_ASPECT_CENTERED;screen_row.add_child(art)
	art.tooltip_text="點卡面放大";art.pressed.connect(func():zoom(asset))
	side=VBoxContainer.new();side.size_flags_horizontal=Control.SIZE_EXPAND_FILL;screen_row.add_child(side)
	scroll=ScrollContainer.new();scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED;side.add_child(scroll)
	var body:=VBoxContainer.new();body.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	if brief:body.size_flags_vertical=Control.SIZE_EXPAND_FILL;body.alignment=BoxContainer.ALIGNMENT_CENTER
	body.add_theme_constant_override("separation",10);scroll.add_child(body)
	footer=HBoxContainer.new();side.add_child(footer);fit()
	return body
func text(parent: Node,message: String,font_size: int=17) -> Label:
	var label: Label=app.text_label(parent,message,font_size);label.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;return label
func section(parent: Node,title: String,tint: Color=Color("fffaf0")) -> VBoxContainer:
	var panel:=PanelContainer.new();var style:=PartyTheme.panel();style.bg_color=tint;style.shadow_size=0;style.set_border_width_all(0);style.set_corner_radius_all(12)
	style.content_margin_left=14;style.content_margin_right=14;style.content_margin_top=12;style.content_margin_bottom=14;panel.add_theme_stylebox_override("panel",style);parent.add_child(panel)
	var col:=VBoxContainer.new();col.add_theme_constant_override("separation",10);panel.add_child(col)
	text(col,title,14).add_theme_color_override("font_color",Color("426c61"))
	return col
func description(parent: Node,message: String) -> void:
	var label:=text(section(parent,"效果",Color("f5faf6")),message,19)
	label.add_theme_constant_override("line_spacing",5)
func foot(label: String,action: Callable) -> Button:
	var b: Button=app.button(footer,label,action);b.size_flags_horizontal=Control.SIZE_EXPAND_FILL;fit();return b
func action(parent: Node,label: String,callback: Callable) -> Button:
	var b: Button=app.button(parent,label,callback);b.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;b.size_flags_horizontal=Control.SIZE_EXPAND_FILL;return b
func image_button(parent: Node,c: Dictionary,callback: Callable) -> void:
	var row:=HBoxContainer.new();parent.add_child(row)
	var image:=TextureButton.new();image.texture_normal=app.catalog.texture(c.asset);image.ignore_texture_size=true;image.stretch_mode=TextureButton.STRETCH_KEEP_ASPECT_CENTERED;image.custom_minimum_size=Vector2(70,120);row.add_child(image);image.pressed.connect(callback)
	action(row,app.catalog.cards[c.asset].label,callback)
func sync() -> void:app.sync_round_ui();app.update_hand_hints();app.refresh_event_display()
func hub() -> void:
	if not app.live.view.is_empty():app.live.special_page();return
	if engine().busy():pending();return
	actor=controller()
	for entry in engine().visible_cards():
		if engine().rule(entry.card.asset).effect=="ransom" and engine().ransom_editable_for(entry.team):inspect_revealed(entry);return
	if not engine().visible_cards().is_empty():inspect_revealed(engine().visible_cards()[-1]);return
	if not engine().hand(actor).is_empty():inspect(engine().hand(actor)[0],actor);return
	resume_view=hub
	var body:=page("團隊特殊卡")
	text(body,"目前沒有持有的特殊卡",23)
	purchase_control(body)
	effect_summary(body)
	if app.session.round_state=="ready":action(body,"開始本輪",app.start_prepared_round)
	foot("回到桌面",app.close_overlay)
func purchase_control(body: Node) -> void:
	var vote: Dictionary=engine().vote
	if app.session.round_state=="ready" and vote.get("round",0)==app.session.round_number:
		var status: String=vote.get("status","")
		if status in ["voting","decision"]:
			action(body,"返回購買投票" if app.session.mode=="game1" else "購買或略過",app.purchase_flow.show)
func effect_summary(body: Node,for_team: String="") -> void:
	var team_: String=engine().team(actor) if for_team.is_empty() else for_team
	if not app.session.event_rule().is_empty() and not engine().current_effects(team_).is_empty():
		var rule: Dictionary=app.session.event_rule()
		text(body,"效果後需求："+app.methods_text(engine().requirements(rule["attack" if team_=="hacker" else "defense"],team_)))
		text(body,app.session.team_name(team_)+"成功事件可得 %d 分"%engine().points(int(rule.score),team_))
	var labels:=engine().round_labels()
	if not labels.is_empty():text(body,"本輪紀錄\n"+"\n".join(labels),15)
	for e in engine().effects:
		if e.round>app.session.round_number:text(body,"下一輪已啟用："+engine().rule(e.asset).label)
func inspect(c: Dictionary,who: int=-1,keep_selection: bool=false) -> void:
	actor=controller() if who<0 else who
	if not keep_selection:exchange_uids=[]
	resume_view=func():inspect(c,actor,true)
	var r:=engine().rule(c.asset)
	var body:=page(r.label,c.asset)
	text(body,"資安長持有　團隊共用" if app.session.mode=="game1" else app.session.my_role()+"　隊伍共用",14)
	description(body,r.text)
	var reason:=engine().special_reason(actor,c.asset)
	if not reason.is_empty():
		if c.asset!="special_003":text(body,reason,14)
	else:options(section(body,"選擇操作",Color("d5e7da")),c)
	held_choices(body,c.uid)
	purchase_control(body)
	record_choices(body)
	foot("回到桌面",app.close_overlay)
	if app.session.round_state=="ready" and (app.live.view.is_empty() or app.chat.room.owner==app.chat.room.me.id):foot("開始本輪",app.start_prepared_round)
func held_choices(body: Node,selected_uid: String="") -> void:
	var held: Array=engine().hand(actor)
	if held.is_empty() or (held.size()==1 and held[0].uid==selected_uid):return
	text(body,"其他持有卡　共 %d 張"%held.size(),16)
	var grid:=GridContainer.new();grid.name="HeldSpecialGallery";grid.columns=2
	grid.size_flags_horizontal=Control.SIZE_EXPAND_FILL;grid.add_theme_constant_override("h_separation",10);grid.add_theme_constant_override("v_separation",10);body.add_child(grid)
	held_gallery=grid
	var who: int=actor
	for item in held:
		var selected: bool=item.uid==selected_uid
		var tile: Button=app.button(grid,"",func():inspect(item,who))
		tile.set_meta("held_special_uid",item.uid);tile.set_meta("selected",selected)
		tile.tooltip_text=engine().rule(item.asset).label+"　點擊查看"
		tile.custom_minimum_size=Vector2(108,202);tile.size_flags_horizontal=Control.SIZE_EXPAND_FILL
		for state in ["normal","hover","pressed","focus"]:
			var style:=PartyTheme.button_style(state)
			style.bg_color=Color("c5dfce") if selected else Color("fffaf0")
			style.border_color=Color("376e55") if selected else Color("dfd2b0")
			style.set_border_width_all(3 if selected or state=="focus" else 1);style.shadow_size=0
			tile.add_theme_stylebox_override(state,style)
		var col:=VBoxContainer.new();col.mouse_filter=Control.MOUSE_FILTER_IGNORE;tile.add_child(col)
		col.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT);col.offset_left=8;col.offset_top=8;col.offset_right=-8;col.offset_bottom=-8;col.add_theme_constant_override("separation",5)
		var face:=TextureRect.new();face.texture=app.catalog.texture(item.asset);face.expand_mode=TextureRect.EXPAND_IGNORE_SIZE;face.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED;face.custom_minimum_size.y=128;face.mouse_filter=Control.MOUSE_FILTER_IGNORE;col.add_child(face)
		var name_: Label=text(col,engine().rule(item.asset).label,13);name_.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER;name_.custom_minimum_size.y=32;name_.mouse_filter=Control.MOUSE_FILTER_IGNORE
		var badge: Label=text(col,"✓ 檢視中" if selected else "點擊切換",12);badge.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER;badge.mouse_filter=Control.MOUSE_FILTER_IGNORE

	fit()

func record_choices(body: Node,selected_uid: String="") -> void:
	if engine().visible_cards().filter(func(e):return e.card.uid!=selected_uid).is_empty():return
	text(body,"本輪其他特殊卡",14)
	for entry in engine().visible_cards():
		if entry.card.uid==selected_uid:continue
		action(body,("觸發　" if entry.trigger else "已使用　")+engine().rule(entry.card.asset).label,func():inspect_revealed(entry))
func inspect_revealed(entry: Dictionary) -> void:
	actor=controller();resume_view=func():inspect_revealed(entry)
	var r:=engine().rule(entry.card.asset)
	var body:=page(r.label,entry.card.asset)
	var status: String="已被反制　不生效" if entry.status=="canceled" else "待處理" if entry.status=="pending" else "已立即觸發" if entry.trigger else "已使用"
	var state:=section(body,"生效狀態",Color("e1efe5"))
	text(state,status,23)
	text(state,app.session.team_name(entry.team)+"　第 %d 輪效果"%entry.round,17)
	description(body,r.text)
	if r.effect=="ransom" and entry.status!="canceled":ransom_controls(section(body,"額外需求",Color("d5e7da")),entry)
	record_choices(body,entry.card.uid)
	held_choices(body)
	foot("回到桌面",app.close_overlay)
	if app.session.round_state=="ready" and (app.live.view.is_empty() or app.chat.room.owner==app.chat.room.me.id):foot("開始本輪",app.start_prepared_round)
func ransom_controls(body: Node,entry: Dictionary) -> void:
	var matches: Array=engine().effects.filter(func(e):return e.uid==entry.card.uid)
	if matches.is_empty():text(body,"本輪效果已結束",16);return
	var e: Dictionary=matches[0]
	text(body,"目前："+(app.catalog.method_label(e.method)+" ＋1" if e.has("method") else "尚未選擇"),19)
	if engine().ransom_editable_for(e.team):
		text(body,"倒數持續進行，可隨時更換。未選擇時，結算會隨機指定一項。",15)
		if app.session.players[app.session.local_index].team!=e.team:text(body,"本機代受影響隊伍操作",14)
		var seen: Array=[]
		for id in engine().ransom_options(e):
			if id in seen:continue
			seen.append(id)
			var b:=action(body,("✓ " if e.get("method","")==id else "")+app.catalog.method_label(id)+" ＋1",func():
				if engine().choose_ransom(id,e.uid):app.refresh_event_display();inspect_revealed(entry))
			b.set_meta("ransom_method",id)
	else:text(body,"結算已鎖定" if e.get("locked",false) else "出牌階段可選擇及更換，不需先選完才能出牌。",15)
func history() -> void:
	if not engine().visible_cards().is_empty():inspect_revealed(engine().visible_cards()[-1]);return
	resume_view=history;var body:=page("本輪特殊效果")
	effect_summary(body);foot("返回卡牌",hub);foot("回到桌面",app.close_overlay)
func options(body: Node,c: Dictionary) -> void:
	var kind: String=engine().rule(c.asset).effect
	if kind in ["draw_two","restrict","redraw","audit"]:
		text(body,"選擇對象即可使用",15)
		for i in app.session.players.size():
			if kind=="restrict" and app.session.mode=="game1" and i==engine().chief():continue
			action(body,title_for(i),func():request(c,{"target":i}))
	elif kind=="recover":
		text(body,"點選一張棄牌，取回本輪使用",15)
		var candidates:=engine().recoverable(actor)
		if candidates.is_empty():text(body,"棄牌區還沒有可用的本方技術卡。")
		for item in candidates:image_button(body,item,func():request(c,{"uid":item.uid}))
	elif kind=="reduce":
		text(body,"選擇要減少的需求",15)
		var seen: Array=[]
		for id in app.session.event_rule().get("attack" if engine().team(actor)=="hacker" else "defense",[]):
			if id not in seen:seen.append(id);action(body,app.catalog.method_label(id)+" −1",func():request(c,{"method":id}))
	elif kind=="exchange":
		var counter:=text(body,"選兩張技術卡　已選 %d / 2"%exchange_uids.size(),18)
		var confirm:=action(body,"換成 ROOT",func():request(c,{"uids":exchange_uids.duplicate()}));confirm.disabled=exchange_uids.size()!=2
		for item in app.session.players[actor].hand:
			var b:=action(body,("✓ " if item.uid in exchange_uids else "")+app.catalog.cards[item.asset].label,func():pass)
			b.tooltip_text=item.uid
			b.pressed.connect(func():
				if item.uid in exchange_uids:exchange_uids.erase(item.uid)
				elif exchange_uids.size()<2:exchange_uids.append(item.uid)
				b.text=("✓ " if item.uid in exchange_uids else "")+app.catalog.cards[item.asset].label
				counter.text="選兩張技術卡　已選 %d / 2"%exchange_uids.size()
				confirm.disabled=exchange_uids.size()!=2)

	else:action(body,"使用這張卡",func():request(c,{}))
func request(c: Dictionary,options_: Dictionary) -> void:
	if not app.live.view.is_empty():app.live.move("special",options_,c.uid);app.close_overlay();return
	if not engine().request(actor,c.uid,options_):app.notice(app.session.last_rejection);return
	# The chosen target/requirement is the action. No redundant confirmation if nobody can counter.
	if engine().counteractors().is_empty():engine().acknowledge();after_effect()
	else:sync();pending()
func pending() -> void:
	if not engine().busy():return
	var p: Dictionary=engine().reaction_top();var r:=engine().rule(p.card.asset)
	resume_view=pending
	var body:=page(("觸發！" if r.trigger else "特殊效果　")+r.label,p.card.asset)
	app.overlay.set_meta("special_pending",true)
	text(body,"☆ "+app.session.team_name(p.team)+(" 觸發特殊卡" if p.trigger else " 使用特殊卡"),17)
	if p.round>app.session.round_number:text(body,"下一回合生效",14)
	description(body,r.text)
	var chain: Array=engine().queue[0].get("counters",[])
	if not chain.is_empty():
		text(body,"連續反制 %d 次"%chain.size(),18)
		text(body,"原效果將不生效" if chain.size()%2==1 else "原效果將恢復生效",16)
	body=section(body,"觸發效果" if p.trigger else "操作",Color("d5e7da"))
	if p.stage=="forecast_choice":
		text(body,"選一張放回牌堆頂，另一張放底",15)
		for i in p.preview.size():image_button(body,p.preview[i],func():engine().choose_forecast(i);after_effect())

	else:
		var counters:=engine().counteractors()
		if counters.is_empty():
			text(body,"10 秒後自動套用" if p.trigger else "正在套用…",18)
			foot("立即套用",func():engine().acknowledge();after_effect())
			schedule_trigger(p)
		else:
			text(body,"有人可反制，請選擇",18)
			for who in counters:action(body,("本機代對方　" if engine().team(who)!=app.session.players[app.session.local_index].team else "")+"使用特權升級　無效此效果",func():engine().counter(who);after_effect())
			foot("不反制，繼續",func():engine().acknowledge();after_effect())
	text(body,"Ⅱ 倒數已暫停",13)
func schedule_trigger(p: Dictionary) -> void:
	var key: String=app.session.request_id+":"+str(p.card.get("uid",""))+":"+p.stage
	if auto_pending_key==key:return
	auto_pending_key=key;app.sfx.play_cue("special")
	app.get_tree().create_timer(10.0 if p.trigger else 1.8).timeout.connect(func():
		if auto_pending_key!=key or zoomed:return
		if not is_instance_valid(app) or not app.entered or not engine().busy() or app.session.request_id+":"+str(engine().reaction_top().card.get("uid",""))+":"+engine().reaction_top().stage!=key:return
		engine().acknowledge();after_effect())
func after_effect() -> void:
	auto_pending_key="";app.close_overlay()
	if not await app.transfers.play_pending():return
	sync()
	if engine().busy():pending();return
	if not engine().private_view.is_empty():
		var cards: Array=engine().private_view.duplicate(true);engine().private_view.clear()
		show_audit(cards,0)
	else:
		var name_: String=engine().log[-1].label if not engine().log.is_empty() else "特殊效果已處理"
		app.notice(name_+"　"+("請開始本輪" if app.session.round_state=="ready" else app.session.phase_label()))
	if app.opening.active:app.opening.after_effect()
	else:app.purchase_flow.after_effect()
func show_audit(cards: Array,index: int) -> void:
	resume_view=func():show_audit(cards,index)
	var body:=page("立即稽查　私密檢視",cards[index].asset if not cards.is_empty() else "")
	text(body,"只顯示指定玩家手牌，不揭露隱藏身分。",16)
	text(body,"%d / %d"%[index+1,cards.size()],22)
	for i in cards.size():action(body,app.catalog.cards[cards[i].asset].label,func():show_audit(cards,i))
	foot("關閉私密檢視",app.close_overlay)
func zoom(asset: String) -> void:
	var back: Callable=resume_view
	var pending_: bool=engine().busy()
	zoomed=true;auto_pending_key=""
	var col: VBoxContainer=app.modal("完整卡面")
	if pending_:app.overlay.set_meta("special_pending",true)
	var screen: Vector2=app.get_viewport().get_visible_rect().size
	var img:=TextureRect.new();img.texture=app.catalog.texture(asset) if not asset.is_empty() else app.catalog.back("special");img.expand_mode=TextureRect.EXPAND_IGNORE_SIZE;img.stretch_mode=TextureRect.STRETCH_KEEP_ASPECT_CENTERED;img.custom_minimum_size=Vector2(minf(screen.x-80,(screen.y-130)*7.0/12.0),maxf(140,screen.y-130));col.add_child(img)
	app.button(col,"返回操作",func():zoomed=false;back.call())
