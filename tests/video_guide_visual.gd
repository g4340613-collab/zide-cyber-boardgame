extends SceneTree
func shot(path: String) -> void:
	await process_frame;RenderingServer.force_draw();root.get_texture().get_image().save_png(path)
func run() -> void:
	root.size=Vector2i(793,680)
	var app=load("res://scenes/main.tscn").instantiate();root.add_child(app);await create_timer(1.2).timeout
	app.show_video_guide();await create_timer(.3).timeout;await shot("res://qa/video_guide_20261027/video_menu.png")
	app.entered=true;app.session.events=[{"asset":"event_018","uid":"test"}];app.show_event_reading(0);await create_timer(.3).timeout;await shot("res://qa/video_guide_20261027/event_explainer.png")
	root.size=Vector2i(844,390);await create_timer(.3).timeout;app.show_event_reading(0);await create_timer(.3).timeout;await shot("res://qa/video_guide_20261027/event_landscape.png")
	app.queue_free();await process_frame;quit()
func _initialize() -> void:call_deferred("run")
