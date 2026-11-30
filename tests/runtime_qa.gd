extends Node
var results: Array=[]
var app: Node
var failed:=0
const OUT="res://qa/rules_20261009/regression/"
func check(ok: bool, label: String) -> void:
	results.append({"test":label,"passed":ok})
	if not ok:failed+=1;push_error("QA failed: "+label)
func settle(seconds: float=.2) -> void:
	await get_tree().create_timer(seconds).timeout
func shot(title: String) -> void:
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png(OUT+title+".png")
func mouse_button(pos: Vector2, pressed: bool) -> void:
	var event:=InputEventMouseButton.new();event.position=pos;event.global_position=pos;event.button_index=MOUSE_BUTTON_LEFT;event.pressed=pressed;Input.parse_input_event(event);await get_tree().process_frame
func click(pos: Vector2) -> void:
	var motion:=InputEventMouseMotion.new();motion.position=pos;motion.global_position=pos;Input.parse_input_event(motion);await get_tree().process_frame
	await mouse_button(pos,true);await mouse_button(pos,false);await settle(.1)
func click_button(text_: String) -> void:
	var buttons: Array=app.overlay.find_children("*","Button",true,false).filter(func(b):return b.text==text_)
	if buttons.is_empty():check(false,"button exists: "+text_);return
	await settle(.25)
	await click(buttons[0].get_global_rect().get_center())
func drag(from: Vector2, delta: Vector2, touch: bool=false) -> void:
	if touch:
		var start:=InputEventScreenTouch.new();start.index=0;start.position=from;start.pressed=true;Input.parse_input_event(start);await get_tree().process_frame
		var move:=InputEventScreenDrag.new();move.index=0;move.position=from+delta;move.relative=delta;Input.parse_input_event(move);await get_tree().process_frame
		var end:=InputEventScreenTouch.new();end.index=0;end.position=from+delta;end.pressed=false;Input.parse_input_event(end)
	else:
		await mouse_button(from,true)
		var move:=InputEventMouseMotion.new();move.position=from+delta;move.global_position=move.position;move.relative=delta;move.button_mask=MOUSE_BUTTON_MASK_LEFT;Input.parse_input_event(move);await get_tree().process_frame
		await mouse_button(from+delta,false)
	await settle(.1)
func run(main: Node) -> void:
	DirAccess.make_dir_recursive_absolute(OUT)
	app=main;await settle(.6);app.cloud.use_development();await shot("01_simple_entry")
	# Real card choice UI: only own G1 identity and the public chief may be shown.
	app.choose_mode("game1");await settle(.2);await click_button("開始抽選");await settle(.2);await shot("02_role_draw")
	await click(app.draw_buttons[2].get_global_rect().get_center());await settle(1.1)
	check(not app.draw_enter.disabled,"lottery animation enables entry")
	check(app.draw_result.text.contains(app.session.my_role()),"selected role is real assignment")
	await shot("03_role_reveal");await click_button("入座 · 開始倒數");await settle(.7);await shot("04_character_held_cards")
	check(app.hand is Node3D,"hand cards are 3D meshes not a Control panel")
	check(is_instance_valid(app.hand.left_socket) and is_instance_valid(app.hand.right_socket),"real character bone sockets")
	var configs: Array=[["game1",5,2],["game2",4,2],["game2",5,2],["game2",5,3],["game2",6,3]]
	# State-only sampling never advances the visible session's clock.
	var sample:=PrototypeSession.new(app.catalog)
	var root_seen:=false
	for cfg in configs:
		for seed_id in 100:
			sample.start(cfg[0],cfg[1],cfg[2],seed_id)
			var unique: Dictionary={};var roles: Dictionary={}
			for player in sample.players:
				unique[player.appearance]=true;roles[player.role]=roles.get(player.role,0)+1
				var expected: int=5 if cfg[0]=="game1" else (6 if (cfg[2] if player.team=="security" else cfg[1]-cfg[2])==2 else 4)
				check(player.hand.size()==expected,"correct starting quota")
				for card in player.hand:
					check(card.kind==("attack" if player.team=="hacker" else "defense"),"technical pools separated")
					if card.asset=="root_001":root_seen=true;check(cfg[0]=="game1","ROOT enters only Game1 technical pool")
			check(unique.size()==cfg[1],"appearances unique")
			check(sample.events.size()==(1 if cfg[0]=="game1" else 4),"public events count")
			if cfg[0]=="game1":check(roles.chief==1 and roles.insider==2 and roles.engineer==2,"G1 identities unchanged")
			else:
				check(roles.security==cfg[2] and roles.hacker==cfg[1]-cfg[2],"team token distribution")
				check(sample.team_specials.security.size()==1 and sample.team_specials.hacker.size()==1,"shared specials one per team")
	check(root_seen,"ROOT was randomly dealt")
	# Leftover UID, artwork and ordering must survive several rounds; refill only appends new cards.
	for cfg in configs:
		sample.start(cfg[0],cfg[1],cfg[2],911);sample.begin_round()
		for round_id in 3:
			while sample.round_state in ["playing","selecting"]:sample.expire_round()
			if sample.round_state=="finished":break
			var kept: Array=sample.players.map(func(p):return p.hand.duplicate(true))
			var used_ids: Array=sample.discarded.map(func(c):return c.uid)+sample.played.map(func(c):return c.uid)
			var specials_before: Dictionary=sample.team_specials.duplicate(true)
			sample.next_round()
			for i in sample.players.size():
				var after: Array=sample.players[i].hand
				check(after.slice(0,kept[i].size())==kept[i],"all leftover cards survive next round unchanged and in order")
				check(after.size()==kept[i].size()+sample.round_draws[i].added,"next hand equals leftovers plus newly drawn cards")
				check(after.all(func(c):return not used_ids.has(c.uid)),"submitted cards never return during a refill")
				check(sample.round_draws[i].uids.all(func(uid):return sample.new_card_uids.has(uid)),"new card markers identify appended UIDs only")
			check(sample.team_specials==specials_before,"shared specials are retained across rounds")
	# One card, expiry, retry, specials, empty hands and next-round reset.
	sample.start("game1",5,2,714);sample.begin_round()
	var own: int=sample.local_index;var first: Dictionary=sample.players[own].hand[0]
	check(not sample.play(first.uid).is_empty(),"G1 first play accepted")
	check(sample.play(sample.players[own].hand[0].uid).is_empty(),"G1 second play rejected")
	check(sample.play(first.uid).is_empty(),"duplicate UID rejected")
	var auto_cards:=sample.expire_round()
	check(auto_cards.size()==4 and sample.played.size()==5,"timeout auto plays exactly once per missing seat")
	check(sample.expire_round().is_empty() and sample.played.size()==5,"expiry is idempotent")
	check(sample.played.all(func(c):return c.kind!="special"),"timeout never spends specials")
	sample.next_round();check(sample.round_number==2 and sample.players.all(func(p):return p.hand.size()==5),"next G1 round draws one and resets allowance")
	check(not sample.play(sample.players[own].hand[0].uid).is_empty(),"new round accepts next technical card")
	sample.reset_demo();sample.begin_round();sample.deadline_ms=Time.get_ticks_msec()-1
	check(sample.play(sample.players[own].hand[0].uid).is_empty(),"late click cannot beat expired clock")
	sample.players[own].hand=[];sample.expire_round();check(sample.played.size()==4,"empty hand timeout is safe")
	sample.start("game2",6,3,32);sample.begin_round();sample.auto_select_event()
	for i in sample.players.size():
		if sample.players[i].team==sample.active_team:sample.local_index=i;break
	own=sample.local_index
	sample.play(sample.players[own].hand[0].uid);sample.play(sample.players[own].hand[0].uid);sample.expire_round()
	check(sample.played.size()==4,"Game2 active team only; already submitted seat not forced to play extra")
	while sample.round_state=="playing":sample.expire_round()
	sample.next_round();check(sample.players.all(func(p):return p.hand.size()==4),"Game2 refills correct technical quota")
	# All 85 displayed card fronts: crop extent and alpha outside the ink outline.
	for path in app.catalog.card_frames:
		var texture: Texture2D=app.catalog.texture(path);var img: Image=texture.get_image();var frame: Dictionary=app.catalog.card_frames[path]
		check(img.get_width()==int(frame.rect[2]) and img.get_height()==int(frame.rect[3]),"card crop preserves outline extent")
		check(img.get_pixel(0,0).a==0 or int(frame.outline[0][0])==0,"external corner transparent")
		check(img.get_pixel(img.get_width()/2,img.get_height()/2).a==1,"interior artwork remains opaque")
		app.catalog.textures.erase(path)
	# Every character's first-person original hands, unchanged appearance assignment.
	for appearance in 6:
		app.session.start("game1",5,2,710+appearance)
		var idx: int=app.session.players.find(app.session.players.filter(func(p):return p.appearance==appearance)[0]) if app.session.players.any(func(p):return p.appearance==appearance) else -1
		if idx<0:app.session.players[app.session.local_index].appearance=appearance
		else:app.session.local_index=idx
		app.rebuild_table();app.enter_seat();await settle(.65);await shot("character_%02d_hands"%(appearance+1))
		check(app.hand.model_id=="char_%02d"%(appearance+1),"held hands use assigned original model")
		check(app.hand.zones.all(func(z):return get_viewport().get_visible_rect().has_point(z.center)),"all held card centers including specials are on screen")
	# Validate hand input using rendered card polygons, not guessed screen regions.
	app.session.start("game1",5,2,714);app.rebuild_table();app.enter_seat();await settle(.8)
	# Input inspection must not expire merely because the host slept or was under load.
	# Expiry itself is tested explicitly below by advancing the real deadline.
	app.session.deadline_ms=Time.get_ticks_msec()+3600000
	var point: Vector2=app.hand.zones[-1].center;var yaw_before: float=app.camera.yaw
	await drag(point,Vector2(65,0));check(absf(app.camera.yaw-yaw_before)<.01 and app.hand.scroll>0,"mouse 3D hand swipe does not turn camera")
	point=app.hand.zones[-1].center;await drag(point,Vector2(-90,0),true)
	check(absf(app.camera.yaw-yaw_before)<.01 and app.hand.scroll<0,"touch 3D hand swipe does not turn camera")
	app.hand.refresh(false);await settle(.2);point=app.hand.zones[-1].center
	await click(point);check(is_instance_valid(app.overlay),"3D card click opens full face");await shot("05_cropped_card")
	var fixed_pose: Transform3D=app.camera.transform;await click_button("放回")
	check(app.camera.transform==fixed_pose,"put back preserves camera pose")
	var card: Dictionary=app.session.players[app.session.local_index].hand[0]
	app.open_card(card);await settle(.2);await click_button("出牌");await settle(.5)
	check(app.session.played.size()==1 and app.tabletop.placed_root.get_child_count()==1,"play moves one card to board")
	await shot("06_face_down_in_play_area")
	app.open_card(app.session.players[app.session.local_index].hand[0]);await settle(.1)
	check(app.overlay.find_children("*","Button",true,false).filter(func(b):return b.text=="出牌")[0].disabled,"second G1 play button disabled")
	# Deadline continues while inspecting a card. Run real frame expiration.
	app.session.deadline_ms=Time.get_ticks_msec()-1;await settle(.7)
	check(app.session.round_state=="review" and app.session.played.size()==5,"deadline expires through open modal")
	check(is_instance_valid(app.overlay) and app.selected_card.is_empty(),"expired card modal becomes result without stale selected card")
	check(app.seating.held_back_roots.keys().all(func(i):return app.seating.held_back_roots[i].get_child_count()==app.session.players[i].hand.size()),"opponent card backs follow remaining hand counts")
	var before_overview: Transform3D=app.camera.transform
	app.toggle_overview();await settle(.7);await shot("07_overhead_round_cards")
	check(app.camera.overview and not app.camera.hands.visible,"overview hides own hands")
	check_full_board("desktop")
	for child in app.tabletop.placed_root.get_children():
		var card_mesh: Node3D=child.get_child(0)
		var p: Vector3=card_mesh.position
		check(absf(p.x)<.38 and p.z>-.05 and p.z<.18,"submitted card stays inside printed play area")
		check(not child.get_child(1).get_meta("info").has("owner_index"),"anonymous revealed cards contain no player mapping")
		var screen: Vector2=app.camera.unproject_position(card_mesh.global_position)
		var screenshot: Image=get_viewport().get_texture().get_image()
		var ink_count:=0
		var size_: Vector2=card_mesh.mesh.size
		var half_screen: Vector2=app.camera.unproject_position(card_mesh.global_position+Vector3(size_.x*.4,0,size_.y*.4))-screen
		# Sample the card interior densely: ROOT has mostly white artwork, so a sparse grid misses its ink.
		for dy in range(-int(absf(half_screen.y)),int(absf(half_screen.y))+1,2):
			for dx in range(-int(absf(half_screen.x)),int(absf(half_screen.x))+1,2):
				var pixel:=screenshot.get_pixel(int(screen.x)+dx,int(screen.y)+dy)
				if minf(pixel.r,minf(pixel.g,pixel.b))<.40:ink_count+=1
		check(ink_count>=4,"each submitted card is visibly rendered above the board")
	app.toggle_overview();await settle(.7);check(app.camera.transform.is_equal_approx(before_overview),"overview returns exactly to seated pose")
	var old_meshes: Dictionary={}
	for node in app.hand.card_nodes:old_meshes[node.get_meta("card").uid]=node.get_instance_id()
	app.advance_round();await settle(.6);check(app.session.round_number==2 and app.session.played.is_empty(),"next round clears play area")
	check(app.hand.card_nodes.all(func(n):return not old_meshes.has(n.get_meta("card").uid) or n.get_instance_id()==old_meshes[n.get_meta("card").uid]),"next round keeps the same meshes for leftover hand cards")
	check(app.hand.card_nodes.filter(func(n):return n.has_node("NewCardBadge")).size()==1,"only newly drawn card receives new badge")
	check(app.hand_hint.text.contains("保留 4 ＋ 新抽 1"),"draw hint distinguishes leftovers and new cards")
	await shot("11_leftovers_plus_new")
	var blank:=Vector2(35,180);await drag(blank,Vector2(85,20));check(absf(app.camera.yaw)>1,"blank drag turns camera")
	app.camera.return_to_table();await settle(1.2);check(absf(app.camera.yaw)<.1,"smooth recenter")
	app.reset_demo();check(app.session.round_number==1 and app.session.played.is_empty(),"reset restores round and hand")
	# Five configurations still show correct public event count and unique seated models.
	for c in configs.size():
		var cfg: Array=configs[c];app.session.start(cfg[0],cfg[1],cfg[2],610+c);app.rebuild_table();app.enter_seat();await settle(.6);await shot("mode_%d_seated"%c)
		check(app.event_display.visible and app.event_display.previews.size()==app.session.events.size(),"public events prominently shown during hand selection")
		for eye in app.seating.eye_positions:check(eye.y>.95 and eye.y<1.65,"seated eye calibration retained")
	app.session.start("game2",6,3,714);app.rebuild_table();app.enter_seat();await settle(.6)
	get_window().size=Vector2i(844,390);await settle(.7);await shot("08_mobile_held_cards")
	app.open_card(app.session.players[app.session.local_index].hand[0]);await settle(.2);await shot("09_mobile_card_closeup")
	var comparison=app.overlay.find_child("EventComparison",true,false)
	check(comparison.previews.size()==4,"all four Game2 events available beside the selected hand card")
	check(get_viewport().get_visible_rect().encloses(comparison.get_global_rect()),"mobile event comparison fully on screen")
	await click(comparison.previews[0].get_global_rect().get_center());await settle(.2)
	check(app.overlay.find_children("*","Button",true,false).any(func(b):return b.text=="返回手牌"),"event comparison opens inspection with return to selected hand")
	await click_button("返回手牌");check(not app.selected_card.is_empty(),"returning from event retains selected hand card");app.close_overlay()
	app.finish_round();app.toggle_overview();await settle(.6);await shot("10_mobile_overhead")
	check_full_board("mobile")
	get_window().size=Vector2i(1280,720);await settle(.7);check_full_board("resized desktop")
	app.toggle_overview();await settle(.7)
	app.session.start("game1",5,2,817);app.rebuild_table();app.enter_seat();await settle(.5)
	app.open_card(app.session.players[app.session.local_index].hand[0]);await settle(.3);await shot("12_event_and_hand_comparison")
	var report={"failed":failed,"checks":results.size(),"results":results,"physical_touch_device_tested":false,"cloud_oauth_tested":false,"input_method":"Godot real viewport, injected mouse/touch events"}
	var f:=FileAccess.open(OUT+"runtime_results.json",FileAccess.WRITE);f.store_string(JSON.stringify(report,"  "));f.close()
	print("REVISION_QA ",results.size()," checks; failures=",failed);get_tree().quit(1 if failed else 0)

func check_full_board(context: String) -> void:
	var bounds: AABB=app.tabletop.overview_bounds()
	var safe: Rect2=app.overview_safe_rect().grow(2)
	for x in [bounds.position.x,bounds.end.x]:
		for z in [bounds.position.z,bounds.end.z]:
			check(safe.has_point(app.camera.unproject_position(Vector3(x,bounds.get_center().y,z))),"entire board and public event row inside unobstructed viewport: "+context)
	check(not app.event_display.visible,"event HUD does not cover board in overview: "+context)
