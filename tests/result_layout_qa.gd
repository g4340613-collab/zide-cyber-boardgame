extends SceneTree
var failures:=[]
var samples:=0
var fx: RoundEffects
var view: SeatCamera
func check(ok: bool,label: String) -> void:
	if not ok and not failures.has(label):failures.append(label);push_error(label)
func run() -> void:
	root.theme=PartyTheme.make_theme()
	view=SeatCamera.new();root.add_child(view);view.overview=true
	var anchor:=Node3D.new();root.add_child(anchor)
	fx=RoundEffects.new();root.add_child(fx)
	var token:=GradientTexture2D.new()
	var variants: Array=[['失敗感染！','設備區 · 新增感染','新增感染',false,false],['成功守住！','應用系統區 · 保持安全','＋4 分',true,false],['駭客團隊勝出！','應用系統區 · 奪取控制權','＋4 分',false,false],['資安團隊獲勝','網路區 · 取得控制權','＋4 分',true,true]]
	for dims in [Vector2i(1408,650),Vector2i(1280,720),Vector2i(793,678),Vector2i(667,375)]:
		root.size=dims;await process_frame
		for data in variants:
			fx.celebrate(data[0],data[1],data[2],1,data[3],data[4],token,anchor,view)
			for frame in 20:
				await process_frame;samples+=1
				if not fx.visible:continue
				check(fx.panel.size.y<160,'bounded height '+str(dims)+data[0])
				check(root.get_visible_rect().encloses(fx.panel.get_global_rect()),'panel within viewport '+str(dims))
				check(fx.panel.scale==Vector2.ONE,'no panel scale overshoot')
				# Every text block must fit the panel after the first layout frames.
				if frame>3:
					for label in [fx.title,fx.subtitle,fx.reward,fx.eyebrow]:check(fx.panel.get_global_rect().grow(1).encloses(label.get_global_rect()),'text fits '+str(dims)+data[0])
			# Resize mid-animation from large to compact and back.
			for size_ in [Vector2i(844,390),dims]:
				root.size=size_;fx.fit(Vector2(size_))
				for frame in 6:await process_frame
				check(fx.panel.size.y<160,'resize does not retain stale height '+str(dims))
			fx.dismiss()
	# A late continuation must not revive an abandoned result.
	fx.celebrate('失敗感染！','設備區 · 新增感染','新增感染',1,false,false,token,anchor,view);fx.dismiss()
	for frame in 4:await process_frame
	check(not fx.visible and not fx.active,'cancellation does not reveal obsolete result')
	DirAccess.make_dir_recursive_absolute('res://qa/result_layout_20261029')
	FileAccess.open('res://qa/result_layout_20261029/results.json',FileAccess.WRITE).store_string(JSON.stringify({'sampled_frames':samples,'variants':variants.size(),'failures':failures},'  '))
	print('RESULT_LAYOUT_QA frames=',samples,' failures=',failures.size())
	fx.queue_free();view.queue_free();anchor.queue_free();await process_frame;quit(0 if failures.is_empty() else 1)
func _initialize() -> void:call_deferred('run')
