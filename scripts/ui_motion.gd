class_name UIMotion
extends RefCounted
# Short, finite transitions. Gameplay timers never depend on an animation finishing.
static var enabled:=true

static func stop(node: Node, channel: String) -> void:
	if not node.has_meta("motion_"+channel):return
	var previous=node.get_meta("motion_"+channel)
	if previous is Tween and previous.is_valid():previous.kill()

static func begin(node: Node, channel: String) -> Tween:
	stop(node,channel)
	var tween:=node.create_tween().set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	node.set_meta("motion_"+channel,tween)
	return tween

static func reveal(control: Control, delay: float=0.0) -> void:
	stop(control,"reveal");control.scale=Vector2.ONE;control.modulate=Color.WHITE
	if not enabled:return
	control.modulate.a=0
	var tween:=begin(control,"reveal")
	tween.tween_interval(maxf(.015,delay))
	tween.tween_callback(func():control.pivot_offset=control.size/2;control.scale=Vector2(.94,.94))
	tween.tween_property(control,"modulate:a",1.0,.24)
	tween.parallel().tween_property(control,"scale",Vector2.ONE,.36).set_trans(Tween.TRANS_BACK)

static func slide(control: Control, destination: Vector2, offset: Vector2) -> void:
	stop(control,"slide");control.position=destination;control.modulate=Color.WHITE
	if not enabled:return
	control.position=destination+offset;control.modulate.a=0
	var tween:=begin(control,"slide")
	tween.tween_property(control,"position",destination,.3)
	tween.parallel().tween_property(control,"modulate:a",1.0,.22)

static func accent(control: Control, color: Color) -> void:
	stop(control,"accent");control.modulate=Color.WHITE
	if not enabled:return
	control.modulate=color
	begin(control,"accent").tween_property(control,"modulate",Color.WHITE,.65)

static func token(node: Node3D) -> void:
	if not enabled:return
	node.position.y=.1;node.scale=Vector3.ONE*.55
	var tween:=begin(node,"token")
	tween.tween_property(node,"position:y",0.0,.32).set_trans(Tween.TRANS_BOUNCE)
	tween.parallel().tween_property(node,"scale",Vector3.ONE,.32).set_trans(Tween.TRANS_BACK)

static func hover(control: Button, active: bool) -> void:
	stop(control,"hover");control.pivot_offset=control.size/2
	if not enabled or control.disabled or control.get_meta("flat_hover",false):control.scale=Vector2.ONE;return
	begin(control,"hover").tween_property(control,"scale",Vector2.ONE*(1.025 if active else 1.0),.16).set_trans(Tween.TRANS_BACK)
