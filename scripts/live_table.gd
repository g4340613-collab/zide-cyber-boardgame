extends RefCounted
# Project only the server's seat-specific view onto the existing board and hand.
var app: Node
var view: Dictionary={}
var match_id:=""
var hint_key:=""

func _init(main: Node) -> void:
	app=main

func reset() -> void:
	view={}
	match_id=""
	hint_key=""

func move(action: String,options: Dictionary={},uid: String="") -> void:
	if view.is_empty():return
	var packet:={"action":action,"options":options,"uid":uid,"round":view.round,"stage":view.stage}
	if view.pending is Dictionary:
		packet.effect=view.pending.uid
		packet.depth=view.pending.depth
	app.chat.api.move(JSON.stringify(packet))

func install(room: Dictionary) -> void:
	if not room.get("game") is Dictionary:return
	var g: Dictionary=room.game
	var first: bool=room.match!=match_id or not app.entered
	if not first and int(g.version)<=int(view.version):return
	var previous:=view
	view=g
	match_id=room.match
	var s: PrototypeSession=app.session
	var changed_phase: bool=first or previous.stage!=g.stage or previous.round!=g.round
	if changed_phase:
		app.close_event_reading()
		app.close_overlay()
		app.cancel_round_reveal()
		if not first and previous.round!=g.round and app.round_review_view and app.camera.overview:app.camera.leave_overview()
		app.round_review_view=false
	if first:
		s.mode=room.mode
		s.started_ms=Time.get_ticks_msec()
		s.request_id=room.match
		s.snapshot={"events":g.events.duplicate(true)}
		s.actions.clear()
		s.specials.reset()
		s.round_draws.clear()
		s.new_card_uids.clear()
	s.players=g.players
	s.local_index=int(g.local_index)
	s.round_seconds=int(room.seconds)
	s.round_number=int(g.round)
	s.round_state=g.state
	s.round_stage=g.stage
	s.first_team=g.first
	s.active_team=g.active
	s.selected_event=int(g.selected)
	s.events=g.events
	s.played=g.played
	s.discarded=g.discard
	s.scores=g.scores
	s.regions=g.regions
	s.winner=g.winner
	s.last_result=g.result
	s.round_history=g.rounds
	s.team_specials={"hacker":[],"security":[]}
	s.team_specials[s.players[s.local_index].team]=g.specials
	s.specials.effects=g.effects
	s.submitted.clear()
	s.extra_plays.clear()
	for i in s.players.size():
		s.players[i].seat=int(s.players[i].seat)
		s.players[i].appearance=int(s.players[i].appearance)
		s.submitted[i]=int(s.players[i].count)
		if s.players[i].role=="chief" and g.effects.any(func(e):return e.type=="restrict"):s.extra_plays[i]=1
	s.deadline_ms=Time.get_ticks_msec()+int(g.remaining)
	if first:
		app.rebuild_table()
		app.enter_seat(false)
	if g.state=="ended":
		end_page()
		return
	app.sync_round_ui()
	if not first and g.pending!=previous.pending and (g.pending!=null or (app.overlay!=null and app.overlay.has_meta("live_special"))):special_page()
	if not first and previous.audit!=g.audit and not g.audit.is_empty():app.special_ui.show_audit(g.audit)
	if g.state in ["ready","playing","selecting"]:
		if first or previous.played.size()!=g.played.size():app.sfx.play_cue("deal" if first else "play")
		if first or previous.notice!=g.notice:app.notice(g.notice)
		hint()

func hint() -> void:
	var s: PrototypeSession=app.session
	var p: Dictionary=s.players[s.local_index]
	var title:=""
	var detail: String=view.notice
	var active:=false
	if view.pending!=null:
		title="☆ 特殊效果處理中"
		detail="點特殊卡查看或反制"
		active=bool(view.canCounter) or not view.pending.preview.is_empty()
	elif s.round_state=="ready":
		title="第 %d 輪　準備出牌"%s.round_number
		detail="可查看特殊卡，倒數結束後全桌開始"
		if view.canVote:detail="請點特殊卡，投票決定是否購買"
	elif s.round_state=="selecting":
		active=p.team==s.active_team
		title="輪到我方選事件" if active else "等待對方選事件"
		if active:detail="點右側事件卡，確認本輪事件"
	elif s.round_state=="playing":
		active=p.team==s.active_team and not p.done
		title="輪到你出牌" if active else ("已完成交牌" if p.done and p.team==s.active_team else "等待對方出牌")
		if active:detail="點手牌確認出牌" if s.mode=="game1" else "點手牌出牌，完成後按「我已出完」"
	var guide: TurnGuide=app.turn_guide
	guide.visible=not title.is_empty() and not app.round_reveal_active
	if not guide.visible:return
	var key:=title+detail+str(active)
	if key!=hint_key:
		hint_key=key
		var style:=PartyTheme.panel()
		style.bg_color=Color("e1f3e6") if active else Color("fff5e2")
		style.border_color=Color("197856") if active else Color("957643")
		style.set_border_width_all(1);style.border_width_left=6
		style.content_margin_left=12;style.content_margin_right=12;style.content_margin_top=8;style.content_margin_bottom=8
		guide.add_theme_stylebox_override("panel",style)
		guide.headline.text=title
		guide.instruction.text=detail
		guide.meta.text=""
		guide.emblem.texture=app.catalog.texture("res://assets/board/%s.png"%p.team)
		if active:UIMotion.reveal(guide)
	var screen: Vector2=app.get_viewport().get_visible_rect().size
	guide.fit(screen,screen.x-app.event_display.size.x-46)
	guide.size.y=guide.get_combined_minimum_size().y
	app.place_toast_below_guide(Vector2(18,guide.position.y+guide.size.y+8))

func special_page() -> void:
	var s: PrototypeSession=app.session
	var col: VBoxContainer=app.modal("團隊特殊卡")
	app.overlay.set_meta("live_special",true)
	if view.pending is Dictionary:
		app.text_label(col,s.specials.rule(view.pending.asset).label+"　處理中",18)
		if view.canCounter:app.button(col,"使用特權升級反制",func():move("counter"))
		for i in view.pending.preview.size():
			var asset: String=view.pending.preview[i].asset
			app.button(col,"放在牌堆頂　"+app.catalog.card_rule(asset).label,func():move("forecast",{"index":i}))
	else:
		for c in view.specials:app.button(col,s.specials.rule(c.asset).label,func():app.special_ui.inspect(c,s.local_index))
		if view.canVote:
			app.text_label(col,"花 2 分購買一張特殊卡？",17)
			for yes in [true,false]:app.button(col,"同意購買" if yes else "不同意",func():move("vote",{"yes":yes});app.close_overlay())
		if view.canBuy:app.button(col,"購買特殊卡　2 分",func():move("buy");app.close_overlay())
		for e in view.effects:
			if e.type=="ransom" and e.team==s.players[s.local_index].team and s.active_team==e.team and s.round_state=="playing":
				for method in s.specials.ransom_options(e):app.button(col,"額外需求　"+app.catalog.method_label(method),func():move("ransom",{"method":method},e.uid);app.close_overlay())
		for item in view.log:app.text_label(col,item,15)
		if view.specials.is_empty() and view.log.is_empty():app.text_label(col,"目前沒有可用特殊卡",17)
	app.button(col,"回到桌面",app.close_overlay)

func end_page() -> void:
	var col: VBoxContainer=app.modal("本局已結束")
	app.text_label(col,view.notice,18)
	app.button(col,"返回首頁",app.show_lobby)

func confirm_end() -> void:
	var col: VBoxContainer=app.modal("結束全桌對局？")
	app.text_label(col,"所有玩家都會看到結束畫面。",17)
	app.button(col,"繼續遊戲",app.close_overlay)
	app.button(col,"結束本局",func():move("end"))
