class_name CardTransferFlow
extends RefCounted
# Presentation consumes immutable redraw snapshots; it never changes logical card ownership.
var app: Node
var active:=false
var phase:=""
var serial:=0
var root: Node3D
var paused_engine: SpecialEffects
var hidden_hands: Array=[]
func _init(main: Node) -> void:app=main
func cancel() -> void:
	serial+=1;active=false;phase=""
	if is_instance_valid(root):root.free()
	root=null
	for hand in hidden_hands:
		if is_instance_valid(hand):hand.show()
	hidden_hands.clear()
	if paused_engine!=null:
		if paused_engine.s!=null and paused_engine.animation_paused_at>0:
			if paused_engine.s.deadline_ms>0 and paused_engine.paused_at==0:paused_engine.s.deadline_ms+=Time.get_ticks_msec()-paused_engine.animation_paused_at
			paused_engine.animation_paused_at=0
		paused_engine=null
func valid(id: int, request: String) -> bool:
	return active and serial==id and app.entered and app.session.request_id==request
func fly(node: Node3D, destination: Transform3D, seconds: float, delay: float=0.0) -> void:
	var origin:=node.global_transform
	var tween:=node.create_tween()
	tween.tween_interval(delay)
	tween.tween_callback(node.show)
	tween.tween_callback(func():app.sfx.play_cue("discard" if phase=="discarding" else "deal"))
	tween.tween_method(func(t: float):
		var eased:=t*t*(3.0-2.0*t)
		var pose:=origin.interpolate_with(destination,eased)
		pose.origin+=Vector3.UP*sin(PI*t)*.25
		node.global_transform=pose,0.0,1.0,seconds)
func private_back(kind: String) -> Node3D:
	return Geo.card_plane(root,"PrivateTransferBack",app.catalog.back(kind),app.catalog.back(kind),.063,Vector3.ZERO)
func play_pending() -> bool:
	if active:return false
	if app.session.specials.redraws.is_empty():return true
	cancel();active=true;phase="discarding"
	var id:=serial;var request: String=app.session.request_id
	paused_engine=app.session.specials;paused_engine.animation_paused_at=Time.get_ticks_msec()
	var batches: Array=paused_engine.redraws.duplicate(true);paused_engine.redraws.clear()
	app.close_overlay();app.camera.locked=true;app.camera.cancel_gesture();app.hand.cancel_gesture()
	if app.camera.overview:
		app.camera.leave_overview();app.overview_button.text="俯視全板"
	root=Node3D.new();root.name="RedrawCardFlights";app.add_child(root)
	if app.camera.view_tween and app.camera.view_tween.is_running():
		await app.get_tree().create_timer(.6).timeout
		if not valid(id,request):return false
	app.hand.show();app.camera.hands.show();app.notice("特殊效果　原技術手牌移至棄牌區")
	var count_max:=0
	var local_changed:=false
	for batch in batches:
		var index: int=batch.index;count_max=maxi(count_max,batch.before.size())
		if index==app.session.local_index:
			local_changed=true
			var order:=0
			for n in app.hand.card_nodes.duplicate():
				if not is_instance_valid(n) or not batch.before.any(func(c):return c.uid==n.get_meta("card").uid):continue
				UIMotion.stop(n,"layout");app.hand.card_nodes.erase(n);n.reparent(root,true)
				var badge: Node=n.get_node_or_null("NewCardBadge")
				if badge:badge.hide()
				var dest:=Transform3D(Basis(Vector3.RIGHT,-PI/2).scaled(Vector3.ONE*.22/float(app.catalog.room.held_cards.width)),app.tabletop.discard_anchor.global_position)
				fly(n,dest,.65,.045*order);order+=1
		else:
			var socket: Node3D=app.seating.held_back_roots.get(index)
			if socket==null:continue
			socket.hide();hidden_hands.append(socket)
			var kind: String=paused_engine.technical_pool(index)
			if kind=="game1_technical":kind="defense"
			for j in batch.before.size():
				var n:=private_back(kind)
				n.global_transform=socket.global_transform
				fly(n,Transform3D(Basis.IDENTITY.scaled(Vector3.ONE*3.49),app.tabletop.discard_anchor.global_position+Vector3(0,j*.001,0)),.65,j*.045)
	await app.get_tree().create_timer(.85+count_max*.045 if UIMotion.enabled else .02).timeout
	if not valid(id,request):return false
	for child in root.get_children():child.free()
	phase="drawing";app.notice("特殊效果　從技術牌堆重新抽牌")
	if local_changed:
		app.session.new_card_uids.clear()
		var cards: Array=app.session.players[app.session.local_index].hand
		for card in cards:app.session.new_card_uids[card.uid]=true
		app.session.round_draws[app.session.local_index]={"kept":0,"added":cards.size(),"total":cards.size(),"uids":cards.map(func(c):return c.uid)}
		app.hand.refresh(false);app.hand.deal_new_cards(app.tabletop,.15)
	for batch in batches:
		if batch.index==app.session.local_index:continue
		var socket: Node3D=app.seating.held_back_roots.get(batch.index)
		if socket==null:continue
		var kind: String=paused_engine.technical_pool(batch.index)
		if kind=="game1_technical":kind="defense"
		for j in batch.after.size():
			var n:=private_back(kind);n.global_position=app.tabletop.draw_origin(kind);n.hide()
			var destination: Transform3D=socket.global_transform*Transform3D(Basis(Vector3.RIGHT,PI/2),Vector3((j-(batch.after.size()-1)*.5)*.012,.044+j*.0006,0))
			fly(n,destination,.85,.15+j*.12)
	await app.get_tree().create_timer(app.hand.deal_duration(count_max,.15) if UIMotion.enabled else .02).timeout
	if not valid(id,request):return false
	cancel();app.camera.locked=false;app.update_hand_hints()
	return true
