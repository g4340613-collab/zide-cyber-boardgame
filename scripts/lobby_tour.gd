class_name LobbyTour
extends Node3D
# One continuous camera in one seated scene: six face portraits and the original board.
const Motion=preload("res://scripts/ui_motion.gd")
const HOLD=3.8
const TRAVEL=3.2
const SHOT_DURATION=HOLD+TRAVEL
const SHOT_COUNT=7
signal shot_changed(index: int)
var camera: Camera3D
var seats: SeatManager
var tabletop: TableLayout
var poses: Array[Transform3D]=[]
var subjects: Array[Vector3]=[]
var elapsed:=0.0
var active:=true
var paused:=false
var shot_index:=-1
var aspect:=1.3

func build(catalog: AssetCatalog) -> void:
	name="SevenShotTableTour"
	var room:=GameRoom.new();add_child(room);room.build(catalog.room)
	# Board framing can pull the camera above the room; keep its roof open.
	# This affects only the separate entrance world, never the playable room.
	room.get_node("Ceiling").hide()
	var state:=PrototypeSession.new(catalog);state.start("game2",6,3,20261012)
	for i in 6:state.players[i].appearance=i;state.players[i].seat=i
	seats=SeatManager.new();add_child(seats);seats.build(catalog,state)
	# Preview labels never disclose game identities or imply a live multiplayer room.
	for label in seats.find_children("*","Label3D",true,false):label.hide()
	tabletop=TableLayout.new();add_child(tabletop);tabletop.build(catalog,state)
	camera=Camera3D.new();camera.name="TourCamera";camera.near=.04;camera.fov=48;add_child(camera);camera.current=true
	for i in 6:
		var anchor: Node3D=seats.anchors[i]
		var face: Vector3=seats.eye_positions[i]-anchor.global_basis.z*.035
		subjects.append(face)
		var location: Vector3=face+anchor.global_basis.z*1.35+Vector3(0,.055,0)
		poses.append(Transform3D(Basis.looking_at(face-Vector3(0,.09,0)-location),location))
	var c: Array=catalog.room.board_center;subjects.append(Vector3(c[0],c[1],c[2]))
	poses.append(Transform3D.IDENTITY);resize_framing(1.3);apply_time(0)

func resize_framing(ratio: float) -> void:
	aspect=maxf(.45,ratio)
	if poses.size()!=SHOT_COUNT:return
	# Reserve the left of the full-bleed image for the floating menu.
	var distance: float=maxf(1.9,tabletop.board_size.x*1.10/(2*tan(deg_to_rad(camera.fov/2))*aspect*.48))
	var board: Vector3=subjects[6]
	var location:=board+Vector3(0,distance,.30)
	poses[6]=Transform3D(Basis.looking_at(board-location),location)
	apply_time(elapsed)

func smooth_move(t: float) -> float:
	# Quintic smoothstep: zero velocity and acceleration at each move boundary.
	return t*t*t*(t*(t*6-15)+10)

func portrait_pose(index: int, drift: float) -> Transform3D:
	var pose: Transform3D=poses[index]
	var location: Vector3=pose.origin+pose.basis.x*drift
	var target: Vector3=subjects[index]-(Vector3(0,.09,0) if index<6 else Vector3.ZERO)
	var basis:=Basis.looking_at(target-location)
	# Off-axis composition: the subject sits at 72% of the image width, while
	# keeping the original face-facing orientation and a continuous camera path.
	var half_width: float=location.distance_to(target)*tan(deg_to_rad(camera.fov/2))*aspect
	return Transform3D(basis,location-basis.x*half_width*.44)

func pose_at(time: float) -> Transform3D:
	var t: float=fposmod(time,SHOT_DURATION*SHOT_COUNT)
	var index: int=int(t/SHOT_DURATION)
	var local: float=fposmod(t,SHOT_DURATION)
	if local<HOLD:
		return portrait_pose(index,lerpf(.07,-.07,smooth_move(local/HOLD)))
	var from: Transform3D=portrait_pose(index,-.07)
	var to: Transform3D=portrait_pose((index+1)%SHOT_COUNT,.07)
	return from.interpolate_with(to,smooth_move((local-HOLD)/TRAVEL))

func apply_time(time: float) -> void:
	elapsed=fposmod(time,SHOT_DURATION*SHOT_COUNT)
	camera.transform=pose_at(elapsed)
	var index: int=int(elapsed/SHOT_DURATION)
	# Name the arriving subject once the camera is past the transition midpoint.
	if fposmod(elapsed,SHOT_DURATION)>=HOLD+TRAVEL*.5:index=(index+1)%SHOT_COUNT
	if index!=shot_index:shot_index=index;shot_changed.emit(index)

func _process(delta: float) -> void:
	if active and not paused and Motion.enabled and is_instance_valid(camera):apply_time(elapsed+minf(delta,.10))

func set_active(value: bool) -> void:
	active=value
	process_mode=Node.PROCESS_MODE_INHERIT if value else Node.PROCESS_MODE_DISABLED
