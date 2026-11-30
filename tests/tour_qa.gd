extends "res://tests/runtime_qa.gd"
const TOUR_OUT="res://qa/fullscreen_entrance_20261013/"
const Motion=preload("res://scripts/ui_motion.gd")
var frames: Array=[]

func shot(label_: String) -> void:
	await get_tree().process_frame
	RenderingServer.force_draw()
	get_viewport().get_texture().get_image().save_png(TOUR_OUT+label_+".png")

func run(main: Node) -> void:
	app=main;DirAccess.make_dir_recursive_absolute(TOUR_OUT);await settle(.5)
	var tour: LobbyTour=app.lobby.tour
	tour.paused=true
	check(tour.seats.avatars.size()==6 and tour.poses.size()==7,"six original seated characters plus one board shot")
	check(tour.seats.avatars.map(func(a):return a.name)==[&"char_01",&"char_02",&"char_03",&"char_04",&"char_05",&"char_06"],"each original character appears once")
	check(Geo.font().resource_path.ends_with("GenSenRounded2TW-B.otf") and app.main_theme.get_font("font","Button").resource_path.ends_with("GenSenRounded2TW-H.otf"),"rounded bold and heavy actual fonts installed")
	for size_ in [Vector2i(1280,720),Vector2i(844,390),Vector2i(667,375),Vector2i(743,680)]:
		get_window().size=size_;await settle(.5);app.show_lobby();await settle(.5)
		var screen:=get_viewport().get_visible_rect()
		check(app.lobby.hero.get_global_rect().is_equal_approx(screen),"camera image fills the entire entrance "+str(size_))
		check(app.lobby.find_children("TourFrame","",true,false).is_empty(),"no inset tour frame")
		check(screen.encloses(app.lobby.account.get_global_rect()) and not app.lobby.footer.get_global_rect().intersects(app.lobby.account.get_global_rect()),"account area and footer fit "+str(size_))
		check(app.lobby.find_children("*","Button",true,false).all(func(b):return b.text!="暫停運鏡" and b.text!="繼續運鏡"),"no pause camera control")
		for i in 7:
			tour.apply_time(i*tour.SHOT_DURATION+tour.HOLD*.5);await settle(.12)
			var view_size:=Vector2(app.lobby.stage_view.size)
			var face:=tour.camera.unproject_position(tour.subjects[i])
			check(Rect2(Vector2.ZERO,view_size).grow(-15).has_point(face),"subject in frame %d %s"%[i,str(size_)])
			check(not app.lobby.menu.get_global_rect().has_point(face) and not app.lobby.account.get_global_rect().has_point(face),"subject remains clear of floating menu %d %s"%[i,str(size_)])
			if i<6:
				check(tour.seats.anchors[i].global_basis.z.dot((tour.camera.position-tour.subjects[i]).normalized())>.8,"face seen from front %d"%i)
			else:
				var board: Vector3=tour.subjects[6]
				for x in [-1,1]:
					for z in [-1,1]:
						var corner:=board+Vector3(x*tour.tabletop.board_size.x/2,0,z*tour.tabletop.board_size.y/2)
						check(Rect2(Vector2.ZERO,view_size).grow(-3).has_point(tour.camera.unproject_position(corner)),"full board corner %s %s"%[Vector2(x,z),size_])
			if size_==Vector2i(1280,720) or i in [0,6]:await shot("shot_%02d_%dx%d"%[i+1,size_.x,size_.y])
			frames.append({"shot":i+1,"screen":str(size_),"subject_pixel":str(face),"viewport":str(view_size)})
	# Sample the whole cycle, including its seam, to detect position/rotation discontinuities.
	var max_step:=0.0;var max_angle:=0.0
	var previous: Transform3D=tour.pose_at(0)
	for i in range(1,int(tour.SHOT_DURATION*7*60)+1):
		var current: Transform3D=tour.pose_at(i/60.0)
		max_step=maxf(max_step,current.origin.distance_to(previous.origin))
		max_angle=maxf(max_angle,previous.basis.get_rotation_quaternion().angle_to(current.basis.get_rotation_quaternion()))
		previous=current
	check(max_step<.08 and max_angle<.08,"all seven camera paths continuous at 60 samples/second")
	check(tour.pose_at(0).is_equal_approx(tour.pose_at(tour.SHOT_DURATION*7)),"last shot loops to first without a cut")
	tour.apply_time(tour.HOLD+tour.TRAVEL*.6)
	check(tour.shot_index==1,"caption identifies arriving character after transition midpoint")
	tour.apply_time(tour.SHOT_DURATION*6+tour.HOLD+tour.TRAVEL*.6)
	check(tour.shot_index==0,"caption returns to first character during final transition")
	tour.paused=false;var time_before:=tour.elapsed;await settle(.25)
	check(tour.elapsed>time_before,"tour advances while visible")
	Motion.enabled=false;time_before=tour.elapsed;await settle(.25)
	check(tour.elapsed==time_before,"reduced motion freezes camera without hiding scene")
	check(app.lobby.floating_menu.position.y==0,"reduced motion also stops menu floating")
	Motion.enabled=true
	app.cloud.use_development();app.session.start("game1",5,2,719);app.rebuild_table();app.enter_seat();time_before=tour.elapsed;await settle(.3)
	check(not tour.active and tour.elapsed==time_before and app.lobby.stage_view.render_target_update_mode==SubViewport.UPDATE_DISABLED,"preview stops processing and drawing during gameplay")
	app.show_lobby();await settle(.25);check(tour.active and tour.elapsed>time_before,"returning to entrance resumes existing tour")
	var report={"checks":results.size(),"failed":failed,"checks_detail":results,"frames":frames,"max_position_step":max_step,"max_angular_step":max_angle}
	FileAccess.open(TOUR_OUT+"results.json",FileAccess.WRITE).store_string(JSON.stringify(report,"  "))
	print("TOUR_QA ",results.size()," checks; failures=",failed)
	get_tree().quit(0 if failed==0 else 1)
