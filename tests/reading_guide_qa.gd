extends SceneTree
var n:=0
var failures:=0
func check(ok: bool, text: String) -> void:
	n+=1
	if not ok:failures+=1;push_error(text)
func labels(node: Node) -> String:
	var result:=""
	if node is Label:result+=node.text+"\n"
	for child in node.get_children():result+=labels(child)
	return result
func buttons(node: Node) -> Array:
	var result:=[]
	if node is Button:result.append(node.text)
	for child in node.get_children():result.append_array(buttons(child))
	return result
func run() -> void:
	var app=load("res://scenes/main.tscn").instantiate();root.add_child(app);await process_frame
	var book=JSON.parse_string(FileAccess.get_file_as_string("res://data/event_booklet.json"))
	check(book.events.size()==45,"45 event mappings")
	for id in book.events:
		check(ResourceLoader.exists(book.events[id].texture),"page missing: "+id)
	PictureGuide.new(app).open("game1",false,3)
	check(labels(app.overlay).contains("15 分") and buttons(app.overlay).has("遊戲 2"),"game 1 guidance and tabs")
	PictureGuide.new(app).open("game2",false,3)
	check(labels(app.overlay).contains("3 個不同區域"),"game 2 guidance")
	app.session.events=[{"asset":"event_036","uid":"test"}]
	app.show_event_reading(0)
	check(labels(app.event_reading).contains("2026") and labels(app.event_reading).contains("2010"),"year mismatch disclosed")
	check(not buttons(app.event_reading).has("閱讀原頁") and labels(app.event_reading).contains("如何防守"),"clear description and no original-page button")
	app.show_video_guide()
	check(buttons(app.overlay).has("▶  遊戲 1　資安防守戰") and buttons(app.overlay).has("▶  遊戲 2　資安攻防戰"),"two tutorial videos available")
	print("READING_GUIDE_QA ",n," checks; failures=",failures)
	app.queue_free();await process_frame;quit(1 if failures else 0)
func _initialize() -> void:call_deferred("run")
