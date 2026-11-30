class_name SpecialEffects
extends RefCounted
# Local-only effects. Private target hands never enter public action/history payloads.
var session_ref: WeakRef
var s: RefCounted:
	get:return session_ref.get_ref()
var effects: Array=[]
var queue: Array=[]
var log: Array=[]
var initial_checked:=false
var paused_at:=0
var private_view: Array=[]
var revealed_cards: Array=[]
var vote: Dictionary={}
# Private visual events; deliberately excluded from record_payload / public round logs.
var redraws: Array=[]
var animation_paused_at:=0

func _init(session: RefCounted) -> void:session_ref=weakref(session)
func reset() -> void:
	redraws.clear();animation_paused_at=0;effects.clear();queue.clear();log.clear();private_view.clear();revealed_cards.clear();vote.clear();initial_checked=false;paused_at=0
func busy() -> bool:return not queue.is_empty()
func rule(id: String) -> Dictionary:return s.catalog.special_rules.get(id,{})
func chief() -> int:
	for i in s.players.size():
		if s.players[i].role=="chief":return i
	return -1
func hand(actor: int) -> Array:
	return s.players[actor].specials if s.mode=="game1" else s.team_specials[s.players[actor].team]
func team(actor: int) -> String:return s.players[actor].team
func fail(message: String) -> bool:s.last_rejection=message;return false
func enqueue(entry: Dictionary) -> void:
	if paused_at==0:paused_at=Time.get_ticks_msec()
	queue.append(entry)
	if entry.stage=="reaction":
		revealed_cards.append({"card":entry.card.duplicate(true),"round":entry.round,"team":entry.team,"trigger":entry.trigger,"status":"pending"})
func resume_clock() -> void:
	if not busy() and paused_at>0:
		if s.deadline_ms>0:s.deadline_ms+=maxi(0,Time.get_ticks_msec()-paused_at)
		paused_at=0
func current_effects(team_: String) -> Array:
	return effects.filter(func(e):return e.round==s.round_number and e.team==team_)
func has_effect(team_: String, kind: String) -> bool:
	return current_effects(team_).any(func(e):return e.effect==kind)
func blocked(index: int) -> bool:
	return effects.any(func(e):return e.round==s.round_number and e.effect=="restrict" and e.target==index)
func special_reason(actor: int, id: String) -> String:
	if animation_paused_at>0:return "請等候換牌完成"
	if actor<0 or actor>=s.players.size():return "玩家不存在"
	if rule(id).is_empty():return "卡面效果尚未核對"
	if busy():return "請先處理目前特殊效果"
	if s.round_state not in ["ready","selecting","playing"]:return "本輪已結束"
	if s.mode=="game1" and actor!=chief():return "由資安長使用團隊特殊卡"
	if rule(id).trigger:return "觸發卡抽到即生效，不能手動保留"
	if id=="special_003":return "在特殊效果揭曉時使用特權升級"
	if id=="special_001" and s.round_state!="ready":return "只能在回合開始前使用"
	if s.mode=="game2" and team(actor)!=(s.first_team if s.round_state!="ready" else ("hacker" if s.round_number%2==1 else "security")):return "只能在己方先行輪、出牌前使用"
	if not s.played.is_empty():return "請在本輪技術出牌前使用"
	if s.round_state!="ready" and s.seconds_left()<=0:return "本階段時間已結束"
	if id=="special_011" and s.selected_event<0:return "先選擇事件，再減少需求"
	return ""
func purchase_reason(actor: int) -> String:
	if animation_paused_at>0:return "請等候換牌完成"
	if busy():return "請先處理觸發效果"
	if actor<0 or actor>=s.players.size():return "玩家不存在"
	if s.mode=="game1":
		if actor!=chief():return "由資安長購買"
		if s.round_state!="ready":return "每回合開始前先完成五人投票，再購買"
		if s.round_state=="ready" and (vote.get("round",0)!=s.round_number or vote.get("status","")!="approved"):return "需先完成五人購買投票"
	else:
		if s.round_state not in ["ready","selecting","playing"] or s.round_stage=="response":return "限己方先行輪出牌前購買"
		if s.round_state!="ready" and s.seconds_left()<=0:return "本階段時間已結束"
		var first: String="hacker" if s.round_number%2==1 else "security"
		if team(actor)!=first or not s.played.is_empty():return "限己方先行輪出牌前購買"
	if int(s.scores[team(actor)])<2:return "團隊分數不足 2 分"
	return ""
func purchase(actor: int) -> bool:
	var reason:=purchase_reason(actor)
	if not reason.is_empty():return fail(reason)
	if vote.get("round",0)==s.round_number and vote.get("status","")=="purchased":return fail("本輪已購買一張特殊卡")
	s.scores[team(actor)]-=2
	var c: Dictionary=s.purchase_special_card();hand(actor).append(c)
	log.append({"round":s.round_number,"label":"購買："+rule(c.asset).label,"team":team(actor),"delta":-2})
	if s.round_state=="ready":vote["status"]="purchased"
	activate_triggers(actor,s.round_number+1 if s.mode=="game1" and s.round_state=="review" else s.round_number)
	return true
func purchasing_actor() -> int:
	if s.mode=="game1":return chief()
	var first: String="hacker" if s.round_number%2==1 else "security"
	if team(s.local_index)==first:return s.local_index
	for i in s.players.size():
		if team(i)==first:return i
	return -1
func prepare_vote() -> void:
	if s.round_state!="ready" or vote.get("round",0)==s.round_number:return
	var who:=purchasing_actor()
	vote={"round":s.round_number,"status":"voting" if s.mode=="game1" else "decision","ballots":{},"actor":who,"team":team(who)}
	if s.scores[vote.team]<2:vote.status="insufficient"
func cast_vote(index: int,yes: bool) -> bool:
	if s.mode!="game1" or s.round_state!="ready" or vote.get("round",0)!=s.round_number or vote.get("status","")!="voting":return false
	if index<0 or index>=s.players.size() or vote.ballots.has(index):return false
	vote.ballots[index]=yes
	if vote.ballots.size()==s.players.size():
		var count: int=vote.ballots.values().filter(func(v):return v).size()
		vote.status="approved" if count>s.players.size()/2.0 else "declined"
	return true
func decide_purchase(yes: bool) -> bool:
	if s.mode!="game2" or s.round_state!="ready" or vote.get("round",0)!=s.round_number or vote.get("status","")!="decision":return false
	vote.status="approved" if yes else "declined";return true
func activate_triggers(actor: int, for_round: int) -> void:
	for c in hand(actor).duplicate():
		if rule(c.asset).get("trigger",false):
			hand(actor).erase(c);s.discarded.append(c)
			enqueue({"card":c,"actor":actor,"team":team(actor),"round":for_round,"trigger":true,"stage":"reaction","options":{}})
func mark_revealed(uid: String,status: String) -> void:
	for entry in revealed_cards:
		if entry.card.uid==uid:entry.status=status
func visible_cards() -> Array:
	return revealed_cards.filter(func(entry):return entry.round>=s.round_number)
func prepare() -> void:
	if initial_checked:return
	initial_checked=true
	if s.mode=="game1":activate_triggers(chief(),s.round_number)
	else:
		var checked: Array=[]
		for i in s.players.size():
			if team(i) not in checked:checked.append(team(i));activate_triggers(i,s.round_number)
func on_begin() -> void:
	prepare()
	for e in effects:
		if e.round==s.round_number and e.effect=="blackout" and not e.get("applied",false):apply_blackout(e)
	ensure_requirements()
func request(actor: int, uid: String, options: Dictionary={}) -> bool:
	if actor<0 or actor>=s.players.size():return fail("玩家不存在")
	var found: Array=hand(actor).filter(func(c):return c.uid==uid)
	if found.is_empty():return fail("此特殊卡已使用或不在持有區")
	var c: Dictionary=found[0]
	var reason:=special_reason(actor,c.asset)
	if not reason.is_empty():return fail(reason)
	if not validate_options(actor,c.asset,options):return false
	hand(actor).erase(c);s.discarded.append(c)
	enqueue({"card":c,"actor":actor,"team":team(actor),"round":s.round_number,"trigger":false,"stage":"reaction","options":options.duplicate(true)})
	return true
func valid_target(o: Dictionary) -> bool:return o.has("target") and int(o.target)>=0 and int(o.target)<s.players.size()
func recoverable(actor: int) -> Array:
	var kind: String="attack" if s.mode=="game2" and team(actor)=="hacker" else "defense"
	return s.discarded.filter(func(c):return c.kind==kind and not c.get("temporary",false) and (s.mode=="game1" or c.asset!="root_001" or c.get("special_root",false)))
func validate_options(actor: int,id: String,o: Dictionary) -> bool:
	if id in ["special_008","special_012","special_013","special_014"]:
		if not valid_target(o):return fail("請指定玩家")
		if id=="special_012" and s.mode=="game1" and int(o.target)==chief():return fail("限制行動不能指定資安長。請選其他玩家")
	if id=="special_002" and not recoverable(actor).any(func(c):return c.uid==o.get("uid","")):return fail("請選擇可用的棄置技術卡")
	if id=="special_011":
		var req: Array=s.event_rule().get("attack" if team(actor)=="hacker" else "defense",[])
		if o.get("method","") not in req:return fail("請選擇本事件的一項需求")
	if id=="special_015":
		var uids: Array=o.get("uids",[])
		if uids.size()!=2 or uids[0]==uids[1]:return fail("請選兩張不同的手牌")
		for uid in uids:
			if not s.players[actor].hand.any(func(c):return c.uid==uid):return fail("交換的牌已不在自己手牌")
	return true
func counteractors() -> Array:
	var result: Array=[]
	for i in s.players.size():
		if s.mode=="game1" and i!=chief():continue
		if s.mode=="game2" and result.any(func(j):return team(j)==team(i)):continue
		if hand(i).any(func(c):return c.asset=="special_003"):result.append(i)
	return result
func reaction_top() -> Dictionary:
	if queue.is_empty():return {}
	var p: Dictionary=queue[0]
	var chain: Array=p.get("counters",[])
	return chain[-1] if not chain.is_empty() else p
func counter(actor: int) -> bool:
	if not busy() or queue[0].stage!="reaction" or actor not in counteractors():return fail("目前沒有可反制效果或未持有特權升級")
	var candidates: Array=hand(actor).filter(func(c):return c.asset=="special_003")
	var c: Dictionary=candidates[0];hand(actor).erase(c);s.discarded.append(c)
	var root: Dictionary=queue[0]
	var target: Dictionary=reaction_top()
	if not root.has("counters"):root["counters"]=[]
	root.counters.append({"card":c,"actor":actor,"team":team(actor),"round":root.round,"trigger":false,"stage":"reaction","options":{}})
	revealed_cards.append({"card":c.duplicate(true),"round":root.round,"team":team(actor),"trigger":false,"status":"pending"})
	log.append({"round":root.round,"team":team(actor),"label":"特權升級：反制「"+rule(target.card.asset).label+"」"})
	return true
func acknowledge() -> bool:
	if not busy():return false
	var p: Dictionary=queue[0]
	if p.stage=="ransom_choice" or p.stage=="forecast_choice":return fail("請完成卡面要求的選擇")
	queue.pop_front()
	var chain: Array=p.get("counters",[])
	for i in chain.size():
		mark_revealed(chain[i].card.uid,"applied" if (chain.size()-1-i)%2==0 else "canceled")
	if chain.size()%2==1:
		mark_revealed(p.card.uid,"canceled")
		log.append({"round":p.round,"team":p.team,"label":rule(p.card.asset).label+"：已被反制，不生效"})
		resume_clock();return true
	mark_revealed(p.card.uid,"applied")
	var kind: String=rule(p.card.asset).effect
	var e: Dictionary={"uid":p.card.uid,"asset":p.card.asset,"effect":kind,"round":p.round,"team":p.team,"actor":p.actor}
	log.append({"round":p.round,"team":p.team,"label":("觸發：" if p.trigger else "使用：")+rule(p.card.asset).label})
	var o: Dictionary=p.options
	match kind:
		"refresh":
			s.discarded.append_array(s.events);s.events=[]
			for i in (1 if s.mode=="game1" else 4):s.events.append(s.draw("event"))
		"forecast":
			var preview: Array=[s.draw("event"),s.draw("event")]
			enqueue({"stage":"forecast_choice","card":p.card,"actor":p.actor,"team":p.team,"round":p.round,"preview":preview})
		"recover":
			var candidates: Array=s.discarded.filter(func(c):return c.uid==o.uid)
			var c: Dictionary=candidates[0];s.discarded.erase(c);c.erase("owner_index");c.erase("round");c["temporary"]=true;c["expires_round"]=p.round;s.players[p.actor].hand.append(c)
		"draw_two":
			for i in 2:s.players[int(o.target)].hand.append(s.draw(technical_pool(int(o.target))))
		"redraw":redraw(int(o.target))
		"blackout":
			e["applied"]=false;effects.append(e)
			if p.round==s.round_number:apply_blackout(e)
		"audit":private_view=s.players[int(o.target)].hand.duplicate(true)+s.players[int(o.target)].specials.duplicate(true)
		"exchange":
			for uid in o.uids:
				var c: Dictionary=s.players[p.actor].hand.filter(func(x):return x.uid==uid)[0];s.players[p.actor].hand.erase(c);s.discarded.append(c)
			s.instance_counter+=1
			s.players[p.actor].hand.append({"uid":"instance_%d"%s.instance_counter,"asset":"root_001","kind":"attack" if p.team=="hacker" else "defense","special_root":true})
		"restrict":
			e["target"]=int(o.target);effects.append(e)
			if s.mode=="game1":s.extra_plays[chief()]=1
		"reduce":e["method"]=o.method;effects.append(e)
		_:effects.append(e)
	ensure_requirements();resume_clock();return true
func technical_pool(index: int) -> String:
	return "game1_technical" if s.mode=="game1" else ("attack" if team(index)=="hacker" else "defense")
func redraw(index: int) -> void:
	var before: Array=s.players[index].hand.duplicate(true)
	var count: int=before.size();s.discarded.append_array(s.players[index].hand);s.players[index].hand=[]
	for j in count:s.players[index].hand.append(s.draw(technical_pool(index)))
	if count>0:redraws.append({"index":index,"before":before,"after":s.players[index].hand.duplicate(true)})
func apply_blackout(e: Dictionary) -> void:
	for i in s.players.size():
		if s.mode=="game1" or team(i)==e.team:redraw(i)
	e.applied=true
func choose_forecast(index: int) -> bool:
	if not busy() or queue[0].stage!="forecast_choice" or index not in [0,1]:return false
	var p: Dictionary=queue.pop_front()
	# draw() pops from back, so the selected card is returned to the back/top.
	s.pools.event.push_front(p.preview[1-index].asset);s.pools.event.append(p.preview[index].asset)
	resume_clock();return true
func ensure_requirements() -> void:
	# Ransom requirements are selected during the live play phase, never through a blocking queue.
	pass
func ransom_editable_for(team_: String) -> bool:
	return s.round_state=="playing" and (s.mode=="game1" or s.active_team==team_) and s.seconds_left()>0 and effects.any(func(e):return e.effect=="ransom" and e.round==s.round_number and e.team==team_ and not e.get("locked",false))
func ransom_options(e: Dictionary) -> Array:
	return s.event_rule().get("attack" if e.team=="hacker" else "defense",[])
func choose_ransom(method: String,uid: String="") -> bool:
	for e in effects:
		if e.round!=s.round_number or e.effect!="ransom" or (not uid.is_empty() and e.uid!=uid):continue
		if not ransom_editable_for(e.team) or e.get("locked",false):continue
		if method not in ransom_options(e):return false
		e["method"]=method;return true
	return false
func finalize_requirements(team_: String) -> void:
	for e in current_effects(team_):
		if e.effect!="ransom" or e.get("locked",false):continue
		if not e.has("method"):
			var candidates: Array=[]
			for method in ransom_options(e):
				if method not in candidates:candidates.append(method)
			if not candidates.is_empty():
				e["method"]=candidates[s.rng.randi_range(0,candidates.size()-1)]
				log.append({"round":s.round_number,"team":team_,"label":"勒索病毒：未選額外需求，系統隨機指定「"+s.catalog.method_label(e.method)+"」＋1"})
		e["locked"]=true
func requirements(required: Array,team_: String) -> Array:
	var result:=required.duplicate()
	for e in current_effects(team_):
		if e.effect=="ransom" and e.has("method"):result.append(e.method)
		if e.effect=="reduce":result.erase(e.method)
	return result
func points(base: int,team_: String) -> int:
	var result:=base
	for e in current_effects(team_):
		if e.effect=="bonus":result+=1
		if e.effect in ["penalty","reduce"]:result-=1
	return maxi(0,result)
func cleanup_round() -> void:
	for p in s.players:
		for c in p.hand.duplicate():
			if c.get("temporary",false):p.hand.erase(c);s.discarded.append(c)
	private_view.clear()
	effects=effects.filter(func(e):return e.round>s.round_number)
func round_labels() -> Array:
	return log.filter(func(e):return e.round==s.round_number).map(func(e):return s.team_name(e.team)+"　"+e.label)
