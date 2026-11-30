extends SceneTree
var n:=0
var errors:=0
func check(ok: bool,label: String) -> void:
	n+=1
	if not ok:errors+=1;push_error(label)
func run() -> void:
	var cat:=AssetCatalog.new()
	for mode in ["game1","game2"]:
		var s:=PrototypeSession.new(cat);s.start(mode,5 if mode=="game1" else 4,2,714);s.specials.initial_checked=true
		s.pause_reading_clock();check(s.reading_paused_at==0,"ready state never creates clock pause")
		s.begin_round();s.deadline_ms=Time.get_ticks_msec()+200;s.pause_reading_clock()
		var left:=s.seconds_left();var original:=s.deadline_ms
		check(is_equal_approx(left,s.seconds_left(Time.get_ticks_msec()+90000)),"clock freezes even beyond original timeout")
		var phase:=s.round_state;s.expire_round();s.finish_phase();check(s.round_state==phase and s.played.is_empty(),"no forced progression while reading")
		while Time.get_ticks_msec()<original+150:await process_frame
		s.resume_reading_clock();check(s.deadline_ms>original+300 and s.seconds_left()>0,"remaining time survives reading beyond old deadline")
		var resumed:=s.deadline_ms;s.resume_reading_clock();check(s.deadline_ms==resumed,"closing twice does not add time twice")
		s.pause_reading_clock();s.start_clock();var fresh:=s.deadline_ms;s.resume_reading_clock();check(s.reading_paused_at==0 and s.deadline_ms==fresh,"new phase discards obsolete pause")
		s.pause_reading_clock();s.start(mode,5 if mode=="game1" else 4,2,715);s.resume_reading_clock();check(s.reading_paused_at==0 and s.deadline_ms==0,"new game cannot inherit old clock")
		s.specials.initial_checked=true;s.begin_round();s.deadline_ms=Time.get_ticks_msec()-1;s.pause_reading_clock();check(s.reading_paused_at==0,"expired clock cannot be revived by opening manual")
	print("MANUAL_CLOCK_QA ",n," checks; failures=",errors);quit(1 if errors else 0)
func _initialize() -> void:call_deferred("run")
