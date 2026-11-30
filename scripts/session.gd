class_name PrototypeSession
extends RefCounted
# Local rules prototype. No network authority or formal cloud result submission.
const SpecialEngine=preload("res://scripts/special_effects.gd")
var specials: SpecialEffects
const Resolver=preload("res://scripts/rule_resolver.gd")
var mode := "game1"
var players: Array = []
var events: Array = []
var team_specials: Dictionary = {}
var played: Array = []
var discarded: Array = []
var actions: Array = []
var local_index := 0
var seed_value := 0
var instance_counter := 0
var catalog: AssetCatalog
var rng := RandomNumberGenerator.new()
var started_ms := 0
var request_id := ""
var snapshot: Dictionary
var pools: Dictionary
var round_number := 1
var round_state := "ready"
var round_seconds := 60
var deadline_ms := 0
var reading_paused_at:=0
var reading_deadline:=0
var submitted: Dictionary = {}
# Extra technical quota is granted only by verified special effects.
var extra_plays: Dictionary = {}
var last_rejection := ""
var round_draws: Dictionary = {}
var new_card_uids: Dictionary = {}
var scores: Dictionary = {"security":0,"hacker":0}
var regions: Dictionary = {}
var winner := ""
var selected_event := -1
var first_team := "hacker"
var active_team := ""
var round_stage := ""
var last_result: Dictionary = {}
var first_coverage: Dictionary = {}
var round_history: Array = []

func _init(source: AssetCatalog) -> void:
	catalog=source;specials=SpecialEngine.new(self);round_seconds=int(catalog.room.get("round_seconds",60))

func shuffled(source: Array) -> Array:
	var result:=source.duplicate()
	for i in range(result.size()-1,0,-1):
		var j:=rng.randi_range(0,i)
		var temp=result[i];result[i]=result[j];result[j]=temp
	return result

func reset_pools() -> void:
	pools={}
	for kind in catalog.pools:pools[kind]=shuffled(catalog.pools[kind])
	pools["game1_technical"]=shuffled(catalog.pools.defense+["root_001"])

func draw(kind: String) -> Dictionary:
	if pools[kind].is_empty():
		pools[kind]=shuffled(catalog.pools.defense+["root_001"] if kind=="game1_technical" else catalog.pools[kind])
	instance_counter+=1
	return {"uid":"instance_%d"%instance_counter,"asset":pools[kind].pop_back(),"kind":"defense" if kind=="game1_technical" else kind}

func purchase_special_card() -> Dictionary:
	if mode!="game1":return draw("special")
	# Purchases sample the complete catalog independently, excluding the round-one team card.
	var initial: String=""
	for p in snapshot.get("players",[]):
		if p.role=="chief" and not p.specials.is_empty():initial=p.specials[0].asset
	var eligible: Array=catalog.pools.special.filter(func(id):return id!=initial)
	instance_counter+=1
	return {"uid":"instance_%d"%instance_counter,"asset":eligible[rng.randi_range(0,eligible.size()-1)],"kind":"special"}

func start(game: String, count: int, security_count: int=2, test_seed: int=-1) -> void:
	mode=game;seed_value=test_seed if test_seed>=0 else int(Time.get_unix_time_from_system()*1000);rng.seed=seed_value
	players.clear();events.clear();team_specials.clear();played.clear();discarded.clear();actions.clear()
	instance_counter=0;reset_pools()
	var appearances:=shuffled([0,1,2,3,4,5])
	var assignments: Array=["chief","insider","insider","engineer","engineer"]
	if mode=="game2":
		assignments=[]
		for i in count:assignments.append("security" if i<security_count else "hacker")
	assignments=shuffled(assignments);local_index=rng.randi_range(0,count-1)
	var seats: Array=catalog.room.active_seats[str(count)]
	for i in count:
		players.append({"seat":int(seats[i]),"appearance":appearances[i],"role":assignments[i],"team":assignments[i] if mode=="game2" else "security","hand":[],"specials":[]})
	deal_initial()

func deal_initial() -> void:
	reset_pools();team_specials.clear();events.clear()
	for p in players:
		p.team=p.role if mode=="game2" else "security";p.hand=[];p.specials=[]
		var count: int=5 if mode=="game1" else (6 if players.filter(func(x):return x.role==p.role).size()==2 else 4)
		for j in count:p.hand.append(draw("game1_technical" if mode=="game1" else ("attack" if p.team=="hacker" else "defense")))
		if mode=="game1" and p.role=="chief":p.specials.append(draw("special"))
	if mode=="game2":team_specials={"security":[draw("special")],"hacker":[draw("special")]}
	for i in (1 if mode=="game1" else 4):events.append(draw("event"))
	reset_round_state()
	snapshot={"players":players.duplicate(true),"team_specials":team_specials.duplicate(true),"events":events.duplicate(true),"pools":pools.duplicate(true),"rng_state":rng.state,"counter":instance_counter}
	started_ms=Time.get_ticks_msec();new_request_id()

func choose_lottery(card_index: int) -> void:
	if round_state!="ready" or card_index<0 or card_index>=players.size():return
	var role: String=players[local_index].role
	players[local_index].role=players[card_index].role;players[card_index].role=role
	deal_initial()

# Only bot seats are linked here. Other humans still use the existing local demonstration.
func apply_room_bots(members: Array) -> void:
	for p in players:
		p.erase("bot_name")
	for member in members:
		if not member.get("bot",false):continue
		for i in players.size():
			if i==local_index or players[i].has("bot_name"):continue
			if mode=="game2" and players[i].team!=member.get("team",""):continue
			players[i].bot_name=str(member.nickname);break
	snapshot.players=players.duplicate(true)

func seat_name(index: int) -> String:
	if index==local_index:return "你"
	return players[index].get("nickname",players[index].get("bot_name","展示席 %02d"%(players[index].seat+1)))

func cast_bot_votes() -> void:
	if specials.vote.get("status","")!="voting":return
	for i in players.size():
		if players[i].has("bot_name") and not specials.vote.ballots.has(i):
			specials.cast_vote(i,rng.randi_range(0,1)==1)

func reset_round_state() -> void:
	specials.reset()
	reading_paused_at=0;reading_deadline=0
	round_number=1;round_state="ready";submitted.clear();extra_plays.clear();played.clear();discarded.clear();actions.clear();deadline_ms=0
	round_draws.clear();new_card_uids.clear();regions.clear();scores={"security":0,"hacker":0};winner=""
	selected_event=-1;first_team="hacker";active_team="";round_stage="";last_result={};first_coverage={};round_history.clear()

func begin_round(now_ms: int=-1) -> void:
	if round_state!="ready" or specials.busy():return
	first_team="hacker" if round_number%2==1 else "security"
	active_team=first_team if mode=="game2" else "security"
	round_stage="select" if mode=="game2" else "defense"
	round_state="selecting" if mode=="game2" else "playing"
	selected_event=-1 if mode=="game2" else 0
	start_clock(now_ms);specials.on_begin()

func start_clock(now_ms: int=-1) -> void:
	reading_paused_at=0;reading_deadline=0
	deadline_ms=(Time.get_ticks_msec() if now_ms<0 else now_ms)+round_seconds*1000

func pause_reading_clock() -> void:
	if reading_paused_at>0 or round_state not in ["playing","selecting"] or specials.busy() or specials.animation_paused_at>0:return
	if seconds_left()<=0:return
	reading_paused_at=Time.get_ticks_msec();reading_deadline=deadline_ms
func resume_reading_clock() -> void:
	if reading_paused_at>0 and deadline_ms==reading_deadline and round_state in ["playing","selecting"]:
		deadline_ms+=maxi(0,Time.get_ticks_msec()-reading_paused_at)
	reading_paused_at=0;reading_deadline=0

func seconds_left(now_ms: int=-1) -> float:
	if round_state not in ["playing","selecting"]:return 0.0
	var now: int=Time.get_ticks_msec() if now_ms<0 else now_ms
	if specials.busy() and specials.paused_at>0:now=specials.paused_at
	if specials.animation_paused_at>0:now=mini(now,specials.animation_paused_at)
	if reading_paused_at>0:now=mini(now,reading_paused_at)
	return maxf(0,float(deadline_ms-now)/1000.0)

func select_event(index: int, actor_index: int=-1, automatic: bool=false) -> bool:
	var actor: int=local_index if actor_index<0 else actor_index
	if reading_paused_at>0 or specials.busy() or round_state!="selecting" or index<0 or index>=events.size() or actor<0 or actor>=players.size():return false
	if players[actor].team!=active_team or (not automatic and seconds_left()<=0):return false
	if catalog.card_rule(events[index].asset).is_empty():last_rejection="事件卡需求尚未核對，無法結算。";return false
	selected_event=index;round_state="playing";round_stage="first";first_coverage={};start_clock();specials.ensure_requirements()
	return true

func auto_select_event() -> bool:
	if round_state!="selecting":return false
	for i in players.size():
		if players[i].team==active_team:return select_event(rng.randi_range(0,events.size()-1),i,true)
	return false

func special_hand() -> Array:
	return players[local_index].specials if mode=="game1" else team_specials[players[local_index].team]

func play(uid: String) -> Dictionary:
	return play_for(local_index,uid,false)

func can_submit(index: int) -> bool:
	if index>=0 and index<players.size() and players[index].get("done",false):return false
	if reading_paused_at>0 or specials.animation_paused_at>0:return false
	if specials.busy() or index<0 or index>=players.size() or round_state!="playing" or specials.blocked(index):return false
	if mode=="game2":return players[index].team==active_team
	return int(submitted.get(index,0))<1+int(extra_plays.get(index,0))

func play_for(index: int, uid: String, automatic: bool=false) -> Dictionary:
	last_rejection=""
	if not automatic and seconds_left()<=0:last_rejection="出牌階段已結束。";return {}
	if not can_submit(index):last_rejection="尚未輪到你出牌，或本輪已交牌。";return {}
	var source: Array=players[index].hand
	for i in source.size():
		if source[i].uid==uid:
			var card: Dictionary=source.pop_at(i)
			card["round"]=round_number;card["automatic"]=automatic
			# Never attach this private mapping to public G1 cards or cloud payloads.
			card["owner_index"]=index;played.append(card);submitted[index]=int(submitted.get(index,0))+1
			actions.append({"action":"demo_auto_play" if automatic else "demo_play","round":round_number,"elapsed_seconds":int((Time.get_ticks_msec()-started_ms)/1000)})
			if mode=="game1" and all_required_submitted() and not specials.ransom_editable_for("security"):resolve_game1()
			return card
	last_rejection="此牌不在技術手牌中。"
	return {}

func all_required_submitted() -> bool:
	for i in players.size():
		if not specials.blocked(i) and int(submitted.get(i,0))<1+int(extra_plays.get(i,0)):return false
	return true

func expire_round() -> Array:
	if reading_paused_at>0 or specials.busy():return []
	if round_state=="selecting":auto_select_event();return []
	return finish_phase(true)

func finish_phase(fill_missing: bool=true, skip_index: int=-1) -> Array:
	if reading_paused_at>0 or specials.busy() or round_state!="playing":return []
	var auto_cards: Array=[]
	# Other seats are explicitly local demonstrations, with random cards and no strategy.
	if fill_missing:
		for i in players.size():
			var limit: int=1+int(extra_plays.get(i,0)) if mode=="game1" else 1
			while i!=skip_index and can_submit(i) and int(submitted.get(i,0))<limit and not players[i].hand.is_empty():
				var source: Array=players[i].hand
				var card:=play_for(i,source[rng.randi_range(0,source.size()-1)].uid,true)
				if not card.is_empty():auto_cards.append(card)
				else:break
	if round_state!="playing":return auto_cards
	if mode=="game1":resolve_game1()
	else:resolve_game2_phase()
	return auto_cards

func event_rule() -> Dictionary:
	if selected_event<0 or selected_event>=events.size():return {}
	return catalog.card_rule(events[selected_event].asset)

func team_coverage(team: String) -> Dictionary:
	var rule:=event_rule()
	if rule.is_empty():return {"complete":false,"missing":[],"substituted":[],"required":[]}
	var cards: Array=played if mode=="game1" else played.filter(func(c):return players[c.owner_index].team==team)
	var required: Array=specials.requirements(rule["attack" if team=="hacker" else "defense"],team)
	# Game 2 only accepts ROOT instances obtained through the exchange effect.
	if mode=="game2":cards=cards.filter(func(c):return c.asset!="root_001" or c.get("special_root",false))
	return Resolver.coverage(required,cards,true)

func resolve_game1() -> void:
	if reading_paused_at>0 or specials.busy() or mode!="game1" or round_state!="playing":return
	var rule:=event_rule()
	if rule.is_empty():round_state="blocked";deadline_ms=0;last_rejection="未核對事件，停止結算。";return
	specials.finalize_requirements("security")
	played=shuffled(played)
	var defense:=team_coverage("security")
	var previous: String=regions.get(rule.region,"")
	var earned: int=specials.points(int(rule.score),"security") if defense.complete else 0
	var protected: bool=not defense.complete and specials.has_effect("security","shield")
	if defense.complete:scores.security+=earned
	elif not protected:regions[rule.region]="hacker"
	if scores.security>=15:winner="security"
	elif control_count("hacker")>=3:winner="insider"
	commit_result({"round":round_number,"event":events[selected_event].asset,"region":rule.region,"success":defense.complete,"winning_team":"security" if defense.complete else "hacker","points":earned,"base_points":int(rule.score),"protected":protected,"previous_owner":previous,"owner":regions.get(rule.region,""),"defense":defense,"reason":"defended" if defense.complete else "infected"})

func resolve_game2_phase() -> void:
	if reading_paused_at>0 or specials.busy() or mode!="game2" or round_state!="playing":return
	if event_rule().is_empty():round_state="blocked";deadline_ms=0;last_rejection="未核對事件，停止結算。";return
	specials.finalize_requirements(active_team)
	var coverage:=team_coverage(active_team)
	if round_stage=="first":
		first_coverage=coverage
		if not coverage.complete:settle_game2(other_team(first_team),"first_shortage",coverage,{});return
		round_stage="response";active_team=other_team(first_team);start_clock()
	elif round_stage=="response":
		settle_game2(active_team if coverage.complete else first_team,"response_complete" if coverage.complete else "response_shortage",first_coverage,coverage)

func settle_game2(team: String, reason: String, first: Dictionary, response: Dictionary) -> void:
	if specials.busy() or round_state!="playing":return
	var rule:=event_rule()
	var previous: String=regions.get(rule.region,"")
	var earned: int=specials.points(int(rule.score),team)
	var protected: bool=specials.has_effect(other_team(team),"shield")
	scores[team]+=earned
	if not protected:regions[rule.region]=team
	if control_count(team)>=3:winner=team
	commit_result({"round":round_number,"event":events[selected_event].asset,"region":rule.region,"winning_team":team,"points":earned,"base_points":int(rule.score),"protected":protected,"previous_owner":previous,"owner":regions.get(rule.region,""),"first_team":first_team,"first":first,"response":response,"reason":reason})

func commit_result(result: Dictionary) -> void:
	# A resolved round cannot be settled again by a timer, duplicate click, or callback.
	deadline_ms=0;active_team="";round_stage="review";round_state="finished" if not winner.is_empty() else "review"
	result["special_effects"]=specials.round_labels()
	result["scores"]=scores.duplicate();result["regions"]=regions.duplicate();result["winner"]=winner
	last_result=result;round_history.append(result.duplicate(true))

func control_count(team: String) -> int:
	return regions.values().count(team)

static func other_team(team: String) -> String:
	return "security" if team=="hacker" else "hacker"

static func team_name(team: String) -> String:
	return {"security":"資安團隊","hacker":"駭客團隊","insider":"內鬼"}.get(team,"未占領")

func phase_label() -> String:
	if specials.busy():return "特殊效果處理中"
	if round_state=="ready":return "回合準備　可用特殊卡"
	if round_state=="finished":return team_name(winner)+"獲勝"
	if round_state=="review":return "本輪已結算"
	if round_state=="blocked":return "資料待核對"
	if mode=="game1":
		var quota:=0
		for i in players.size():
			if not specials.blocked(i):quota+=1+int(extra_plays.get(i,0))
		return "防守出牌　%d/%d 張已交"%[played.size(),quota]
	if round_state=="selecting":return team_name(active_team)+"選事件"
	return team_name(active_team)+("先行" if round_stage=="first" else "回應")

func next_round(auto_begin: bool=true) -> void:
	if round_state!="review" or specials.busy():return
	specials.cleanup_round()
	discarded.append_array(played);played=[];submitted.clear();extra_plays.clear();round_number+=1
	round_draws.clear();new_card_uids.clear()
	for index in players.size():
		var p: Dictionary=players[index]
		var kept: int=p.hand.size()
		var quota: int=6 if players.filter(func(x):return x.team==p.team).size()==2 else 4
		var amount: int=1 if mode=="game1" else maxi(0,quota-kept)
		var added: Array=[]
		for i in amount:
			var card:=draw("game1_technical" if mode=="game1" else ("attack" if p.team=="hacker" else "defense"))
			p.hand.append(card);added.append(card.uid);new_card_uids[card.uid]=true
		round_draws[index]={"kept":kept,"added":amount,"total":p.hand.size(),"uids":added}
	if mode=="game1":events=[draw("event")]
	else:events[selected_event]=draw("event")
	last_result={};first_coverage={};selected_event=0 if mode=="game1" else -1
	round_state="ready"
	if auto_begin:begin_round()

func reset_demo() -> void:
	players=snapshot.players.duplicate(true);team_specials=snapshot.team_specials.duplicate(true);events=snapshot.events.duplicate(true)
	pools=snapshot.pools.duplicate(true);rng.state=snapshot.rng_state;instance_counter=snapshot.counter
	reset_round_state();started_ms=Time.get_ticks_msec();new_request_id()

func new_request_id() -> void:
	var bytes:=Crypto.new().generate_random_bytes(16);bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128
	var h:=bytes.hex_encode();request_id="%s-%s-%s-%s-%s"%[h.substr(0,8),h.substr(8,4),h.substr(12,4),h.substr(16,4),h.substr(20,12)]

func public_role(index: int) -> String:
	var role: String=players[index].role
	if mode=="game2":return "資安團隊" if role=="security" else "駭客團隊"
	if round_state=="finished":return {"chief":"資安長","insider":"內鬼","engineer":"藍隊工程師"}[role]
	return "資安長" if role=="chief" else "身分未揭露"

func my_role() -> String:
	return {"chief":"資安長","insider":"內鬼","engineer":"藍隊工程師","security":"資安團隊","hacker":"駭客團隊"}[players[local_index].role]

func record_payload() -> Dictionary:
	var own: Dictionary=players[local_index]
	return {"p_request_id":request_id,"p_mode":mode,"p_player_count":players.size(),"p_seat":own.seat,"p_appearance":catalog.characters[own.appearance].id,"p_self_role":own.role,"p_duration_seconds":int((Time.get_ticks_msec()-started_ms)/1000),"p_event_ids":snapshot.events.map(func(c):return c.asset),"p_demo_actions":mini(actions.size(),1000),"p_rounds":round_history.duplicate(true)}
