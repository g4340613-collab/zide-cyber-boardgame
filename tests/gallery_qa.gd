extends "res://tests/special_qa.gd"
func tiles() -> Array:
	return app.overlay.find_children("*","Button",true,false).filter(func(b):return b.has_meta("held_special_uid"))
func run(main: Node) -> void:
	app=main;OUT="res://qa/gallery_20261018/";DirAccess.make_dir_recursive_absolute(OUT);app.cloud.use_development();await settle(.3)
	for mode in ["game1","game2"]:
		get_window().size=Vector2i(1280,720);await visible_fixture(mode);app.purchase_flow.cancel()
		var a: int=actor_for(app.session)
		var held: Array=[]
		for id in ["special_001","special_013","special_007"]:held.append(gift(app.session,id,a))
		if mode=="game2":gift(app.session,"special_008",actor_for(app.session,"security"))
		app.special_ui.inspect(held[0],a);await settle(.3)
		for size_ in [Vector2i(1280,720),Vector2i(793,678),Vector2i(667,375)]:
			get_window().size=size_;await settle(.3)
			check(tiles().size()==3,"only held cards for current team appear "+mode+str(size_))
			check(get_viewport().get_visible_rect().encloses(app.overlay.get_child(0).get_child(0).get_global_rect()),"gallery fits viewport "+mode+str(size_))
			var tile: Button=tiles().filter(func(b):return b.get_meta("held_special_uid")==held[1].uid)[0]
			app.special_ui.scroll.ensure_control_visible(tile);await settle(.25);await shot("01_gallery_"+mode+str(size_.x))
			await click_control(tile)
			check(app.special_ui.art.texture_normal==app.catalog.texture(held[1].asset),"thumbnail changes full card "+mode+str(size_))
			check(tiles().filter(func(b):return b.get_meta("selected")).size()==1,"one selected highlight")
			check(app.session.specials.hand(a).size()==3 and app.session.specials.effects.is_empty(),"switching does not use or discard cards")
		# Applied trigger history retains an illustrated route back to held cards.
		gift(app.session,"special_009",a);app.session.specials.activate_triggers(a,1);app.session.specials.acknowledge()
		app.special_ui.inspect_revealed(app.session.specials.visible_cards()[0]);await settle(.3)
		check(tiles().size()==3,"trigger history shows held thumbnail gallery")
		await click_control(tiles()[0]);check(app.special_ui.art.texture_normal==app.catalog.texture(held[0].asset),"history thumbnail returns to held card")
	app.show_lobby()
	FileAccess.open(OUT+"results.json",FileAccess.WRITE).store_string(JSON.stringify({"checks":results.size(),"failed":failed,"results":results,"physical_touch":false},"  "))
	print("GALLERY_QA ",results.size()," checks; failures=",failed);get_tree().quit(1 if failed else 0)
