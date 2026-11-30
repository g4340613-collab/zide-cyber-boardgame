class_name OpeningFlow
extends RefCounted
var app: Node
var active:=false
var phase:=""
var serial:=0
func _init(main: Node) -> void:app=main
func cancel() -> void:
	serial+=1;active=false;phase=""
	app.hand.opening_specials.clear()
func start() -> void:
	cancel();active=true;phase="dealing";app.purchase_flow.cancel()
	app.close_overlay();app.camera.locked=true
	var id:=serial;var request: String=app.session.request_id
	# Present the team's resource without transferring ownership to a non-chief player.
	var who: int=app.session.specials.chief() if app.session.mode=="game1" else app.session.local_index
	app.hand.opening_specials=app.session.specials.hand(who).duplicate(true)
	var cards: Array=app.session.players[app.session.local_index].hand
	app.session.new_card_uids.clear()
	for card in cards+app.hand.opening_specials:app.session.new_card_uids[card.uid]=true
	app.session.round_draws[app.session.local_index]={"kept":0,"added":cards.size(),"total":cards.size(),"uids":cards.map(func(c):return c.uid)}
	app.hand.refresh(false);app.hand.show();app.hand.deal_new_cards(app.tabletop,.25);app.update_hand_hints()
	app.notice("抽取起始手牌　%d 張技術卡 ＋ 團隊特殊卡"%cards.size())
	var total: int=cards.size()+app.hand.opening_specials.size()
	await app.get_tree().create_timer(app.hand.deal_duration(total,.25) if UIMotion.enabled else .05).timeout
	if id!=serial or not active or not app.entered or app.session.request_id!=request:return
	phase="intro";app.toast.hide()
	# Trigger introductions and effects begin only after all opening cards have arrived.
	app.hand.opening_specials.clear()
	app.session.specials.prepare();app.hand.refresh(false)
	if app.session.specials.busy():app.special_ui.pending()
	else:after_effect()
func after_effect() -> void:
	if not active or phase!="intro":return
	var who: int=app.session.specials.chief() if app.session.mode=="game1" else app.session.local_index
	var cards: Array=app.session.specials.hand(who)
	if cards.is_empty():finish();return
	var card: Dictionary=cards[0];var rule: Dictionary=app.session.specials.rule(card.asset)
	app.special_ui.resume_view=after_effect
	var body: VBoxContainer=app.special_ui.page(rule.label,card.asset,true)
	app.special_ui.text(body,"起始特殊卡　團隊共用",14)
	app.special_ui.description(body,rule.text)
	app.special_ui.foot("了解　繼續",finish)
func finish() -> void:
	if not active or phase!="intro":return
	active=false;phase="";app.hand.opening_specials.clear()
	app.close_overlay();app.hand.refresh(false);app.update_hand_hints();app.purchase_flow.show()
