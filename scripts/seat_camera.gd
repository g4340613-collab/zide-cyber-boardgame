class_name SeatCamera
extends Camera3D
signal picked(info: Dictionary)
var base_yaw := 0.0
var yaw := 0.0
var pitch := -25.0
var settings: Dictionary
var returning := false
var locked := false
var dragging := false
var active_pointer := -99
var down_at := Vector2.ZERO
var movement := 0.0
var pressed_info: Dictionary={}
var hands: Node3D
var overview:=false
var view_tween: Tween
var saved_pose: Transform3D
var saved_fov:=76.0

func configure(config: Dictionary) -> void:
	settings=config;fov=config.fov;near=.035;far=40
	hands=Node3D.new();hands.name="FirstPersonCharacterHands";add_child(hands)

func sit(eye: Vector3) -> void:
	if view_tween:view_tween.kill()
	overview=false
	position=eye;look_at(Vector3(0,eye.y,0),Vector3.UP);base_yaw=rotation.y
	yaw=0;pitch=settings.default_pitch;returning=false;apply_view()

func apply_view() -> void:
	rotation=Vector3(deg_to_rad(pitch),base_yaw+deg_to_rad(yaw),0)

func return_to_table() -> void:
	if overview:leave_overview();return
	returning=true

func enter_overview(bounds: AABB, safe_rect: Rect2, height: float) -> void:
	if overview:return
	cancel_gesture();returning=false;overview=true;saved_pose=transform;saved_fov=fov;hands.hide()
	fit_overview(bounds,safe_rect,height)

func fit_overview(bounds: AABB, safe_rect: Rect2, height: float, animate: bool=true) -> void:
	# Frame the board and public events inside the area below the HUD, at any aspect ratio.
	var viewport_size:=get_viewport().get_visible_rect().size
	var aspect: float=viewport_size.x/viewport_size.y
	var vertical_span: float=maxf(bounds.size.z/(safe_rect.size.y/viewport_size.y),bounds.size.x/(safe_rect.size.x/viewport_size.x)/aspect)
	var target:=bounds.get_center()
	var center_offset: Vector2=safe_rect.get_center()/viewport_size-Vector2(.5,.5)
	target.x-=center_offset.x*vertical_span*aspect;target.z-=center_offset.y*vertical_span
	var zoom_fov: float=rad_to_deg(2*atan(vertical_span/(2*(height-target.y))))
	var destination:=Transform3D(Basis.IDENTITY,Vector3(target.x,height,target.z)).looking_at(target,Vector3(0,0,-1))
	if animate:transition_to(destination,zoom_fov)
	else:
		if view_tween:view_tween.kill()
		transform=destination;fov=zoom_fov

func leave_overview() -> void:
	if not overview:return
	overview=false;cancel_gesture();transition_to(saved_pose,saved_fov)
	view_tween.tween_callback(func():hands.show())

func transition_to(destination: Transform3D, zoom_fov: float) -> void:
	if view_tween:view_tween.kill()
	var origin:=transform
	view_tween=create_tween().set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN_OUT)
	view_tween.tween_method(func(t: float):transform=origin.interpolate_with(destination,t),0.0,1.0,.55)
	view_tween.parallel().tween_property(self,"fov",zoom_fov,.55)

func _process(delta: float) -> void:
	if returning and not locked and not overview:
		yaw=lerpf(yaw,0,1-exp(-settings.return_speed*delta))
		pitch=lerpf(pitch,settings.default_pitch,1-exp(-settings.return_speed*delta));apply_view()
		if abs(yaw)<.03 and abs(pitch-settings.default_pitch)<.03: returning=false

func pick_at(pos: Vector2) -> Dictionary:
	var query:=PhysicsRayQueryParameters3D.create(project_ray_origin(pos),project_ray_origin(pos)+project_ray_normal(pos)*15,1)
	query.collide_with_areas=true;query.collide_with_bodies=false
	var result:=get_world_3d().direct_space_state.intersect_ray(query)
	return result.collider.get_meta("info",{}) if not result.is_empty() else {}

func cancel_gesture() -> void:
	dragging=false;active_pointer=-99;pressed_info={}

func handle(event: InputEvent) -> void:
	if locked: return
	var pos:=Vector2.ZERO;var begin:=false;var end:=false;var move:=false;var pointer: int=-1;var relative:=Vector2.ZERO
	if event is InputEventMouseButton:
		if event.button_index != MOUSE_BUTTON_LEFT:return
		pos=event.position;begin=event.pressed;end=not event.pressed
	elif event is InputEventMouseMotion:
		pos=event.position;relative=event.relative;move=true
	elif event is InputEventScreenTouch:
		pos=event.position;begin=event.pressed;end=not event.pressed;pointer=event.index
	elif event is InputEventScreenDrag:
		pos=event.position;relative=event.relative;move=true;pointer=event.index
	else: return
	if begin and active_pointer == -99:
		active_pointer=pointer;down_at=pos;movement=0;pressed_info=pick_at(pos);dragging=true
	if active_pointer != pointer:return
	if move and dragging:
		movement+=relative.length()
		if pressed_info.is_empty() and not overview and not (view_tween and view_tween.is_running()):
			returning=false;yaw=clampf(yaw-relative.x*settings.sensitivity,-settings.yaw_limit,settings.yaw_limit)
			pitch=clampf(pitch-relative.y*settings.sensitivity,settings.pitch_min,settings.pitch_max);apply_view()
	if end and dragging:
		if movement<12 and not pressed_info.is_empty():picked.emit(pressed_info)
		cancel_gesture()
