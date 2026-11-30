class_name PurchaseFlow
extends RefCounted
# Local decisions. Explicit bot seats vote automatically, other demonstration seats use visible proxy actions.
var app: Node
var serial:=0
var waiting:=false
var start_after_effect:=false
func _init(main: Node) -> void:app=main
func cancel() -> void:serial+=1;waiting=false;start_after_effect=false
func engine() -> SpecialEffects:return app.session.specials
func schedule(delay: float=.8) -> void:
	cancel()
	if engine().vote.get("round",0)==app.session.round_number:return
	var id:=serial;var session_id: String=app.session.request_id;var round_: int=app.session.round_number
	app.get_tree().create_timer(delay).timeout.connect(func():
		if not is_instance_valid(app) or id!=serial or not app.entered or app.session.request_id!=session_id or app.session.round_number!=round_ or app.session.round_state!="ready":return
		show())
func show() -> void:
	if not app.entered or app.session.round_state!="ready":return
	if engine().busy():
		waiting=true
		if not is_instance_valid(app.overlay) or not app.overlay.has_meta("special_pending"):app.special_ui.pending()
		return
	waiting=false;engine().prepare_vote();app.session.cast_bot_votes()
	match engine().vote.status:
		"insufficient":
			if app.session.round_number==1:
				var actor: int=engine().vote.actor
				for card in engine().hand(actor):
					if card.asset=="special_001" and engine().special_reason(actor,card.asset).is_empty():
						app.special_ui.inspect(card,actor);return
				begin();return
			insufficient_page()
		"voting":ballot_page()
		"decision":decision_page()
		"approved":buy()
		"declined":auto_start("不購買特殊卡","即將開始第 %d 輪。"%app.session.round_number)
		"purchased":app.special_ui.hub()
func request_start() -> void:
	cancel()
	if engine().busy():start_after_effect=true;app.special_ui.pending();return
	if engine().vote.get("round",0)!=app.session.round_number:show();return
	if engine().vote.status in ["insufficient","declined","purchased"]:begin()
	else:show()
func begin() -> void:
	if app.transfers.active:return
	if not app.entered or app.session.round_state!="ready":return
	if engine().busy():start_after_effect=true;app.special_ui.pending();return
	cancel();app.close_overlay()
	# Deferred redraw effects are presented while still ready, before starting the clock.
	engine().on_begin()
	if engine().busy():start_after_effect=true;app.special_ui.pending();return
	if not await app.transfers.play_pending():return
	app.session.begin_round();app.sync_round_ui()
func after_effect() -> void:
	if app.session.round_state!="ready":return
	if start_after_effect:begin()
	elif waiting:show()
func shell(title: String) -> VBoxContainer:
	app.special_ui.resume_view=show
	var body: VBoxContainer=app.special_ui.page(title)
	app.overlay.set_meta("purchase_flow",true)
	app.special_ui.text(body,"第 %d 輪　%s %d 分"%[app.session.round_number,app.session.team_name(engine().vote.team),app.session.scores[engine().vote.team]],20)
	return body
func ballot_page() -> void:
	var body:=shell("購買特殊卡投票")
	var count: int=engine().vote.ballots.size()
	var progress: Label=app.special_ui.text(body,"每人一票　已投 %d / 5\n五人全數投票後，至少 3 票同意才購買一張（2 分）。"%count,18)
	app.special_ui.text(body,"機器人自動投票，其他展示席由你代投。",14)
	for i in app.session.players.size():
		var row:=HBoxContainer.new();row.custom_minimum_size.y=48;body.add_child(row)
		var label: String=app.session.seat_name(i) if i==app.session.local_index or app.session.players[i].has("bot_name") else "代投"
		var seat_label: Label=app.special_ui.text(row,"座位 %d　%s"%[app.session.players[i].seat+1,label],15)
		seat_label.autowrap_mode=TextServer.AUTOWRAP_OFF;seat_label.custom_minimum_size.x=110
		if engine().vote.ballots.has(i):
			var done: Label=app.special_ui.text(row,"✓ 機器人已投票" if app.session.players[i].has("bot_name") else "✓ 已投票",17);done.size_flags_horizontal=Control.SIZE_EXPAND_FILL
		else:
			for yes in [true,false]:
				var b: Button=app.special_ui.action(row,"同意" if yes else "不同意",func():
					if not engine().cast_vote(i,yes):return
					if engine().vote.status!="voting":show();return
					progress.text="每人一票　已投 %d / 5\n五人全數投票後，至少 3 票同意才購買一張（2 分）。"%engine().vote.ballots.size()
					for child in row.get_children():
						if child is Button:child.disabled=true;child.text="✓ 已投票" if child.get_meta("yes")==yes else "—")
				b.set_meta("voter",i);b.set_meta("yes",yes)
	app.special_ui.foot("返回桌面",app.close_overlay)
func decision_page() -> void:
	var body:=shell("回合開始前　特殊卡")
	app.special_ui.text(body,"遊戲 2 不投票\n由先行的%s決定是否花 2 分購買一張。"%app.session.team_name(engine().vote.team),20)
	if app.session.players[app.session.local_index].team!=engine().vote.team:app.special_ui.text(body,"對方先行　本機代對方操作",18)
	app.special_ui.action(body,"購買一張　2 分",func():engine().decide_purchase(true);show())
	app.special_ui.action(body,"略過，開始本輪",func():engine().decide_purchase(false);show())
func buy() -> void:
	var actor: int=engine().vote.actor
	if not engine().purchase(actor):
		auto_start("無法購買",app.session.last_rejection);return
	app.sync_round_ui()
	if engine().busy():start_after_effect=true;app.special_ui.pending()
	else:
		app.special_ui.inspect(engine().hand(actor)[-1],actor)
		app.notice("已購買一張　扣除 2 分，可使用或直接開始本輪")
func auto_start(title: String,message: String,seconds: float=1.8) -> void:
	var body:=shell(title);app.special_ui.text(body,message,23)
	app.special_ui.foot("立即開始",begin)
	# Let a player explicitly interrupt the short transition to use an already-held pre-round card.
	if not engine().hand(app.special_ui.controller()).is_empty():
		app.special_ui.foot("查看持有特殊卡",func():serial+=1;app.special_ui.hub())
	serial+=1;var id:=serial;var session_id: String=app.session.request_id
	app.get_tree().create_timer(seconds).timeout.connect(func():
		if id==serial and app.entered and app.session.request_id==session_id:begin())

func insufficient_page() -> void:
	var col: VBoxContainer=app.modal("暫時無法購買特殊卡")
	col.custom_minimum_size.x=minf(460,app.get_viewport().get_visible_rect().size.x-76)
	app.overlay.set_meta("purchase_flow",true)
	app.text_label(col,app.session.team_name(engine().vote.team),18)
	var row:=HBoxContainer.new();col.add_child(row)
	var points: int=app.session.scores[engine().vote.team]
	for item in [["團隊剩餘",points,"e0eee5"],["購買一張需要",2,"fff0cd"]]:
		var box: VBoxContainer=app.special_ui.section(row,item[0],Color(item[2]));box.get_parent().size_flags_horizontal=Control.SIZE_EXPAND_FILL
		var value: Label=app.text_label(box,"%d 分"%item[1],32);value.add_theme_font_override("font",PartyTheme.bold())
	app.text_label(col,"還差 %d 分，本輪先不購買。"%maxi(0,2-points),18)
	var countdown: Label=app.text_label(col,"5 秒後自動開始第 %d 輪"%app.session.round_number,15)
	var actions:=HBoxContainer.new();col.add_child(actions)
	app.button(actions,"立即開始",begin)
	if not engine().hand(app.special_ui.controller()).is_empty():app.button(actions,"查看持有特殊卡",func():serial+=1;app.special_ui.hub())
	serial+=1;var id:=serial;var session_id: String=app.session.request_id
	var timer:=countdown.create_tween()
	timer.tween_method(func(left: float):countdown.text="%d 秒後自動開始第 %d 輪"%[ceili(left),app.session.round_number],5.0,0.0,5.0)
	timer.tween_callback(func():
		if id==serial and app.entered and app.session.request_id==session_id:begin())
