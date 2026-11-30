class_name AssetCatalog
extends RefCounted

var manifest: Dictionary
var cards: Dictionary = {}
var pools: Dictionary = {}
var textures: Dictionary = {}
var characters: Array
var room: Dictionary
var card_frames: Dictionary
var rules: Dictionary
var special_rules: Dictionary

func _init() -> void:
	manifest = JSON.parse_string(FileAccess.get_file_as_string("res://data/assets.json"))
	characters = JSON.parse_string(FileAccess.get_file_as_string("res://data/characters.json"))
	room = JSON.parse_string(FileAccess.get_file_as_string("res://data/room.json"))
	card_frames = JSON.parse_string(FileAccess.get_file_as_string("res://data/card_frames.json"))
	for card in manifest.cards:
		cards[card.id] = card
		if not pools.has(card.kind): pools[card.kind] = []
		pools[card.kind].append(card.id)
	rules=JSON.parse_string(FileAccess.get_file_as_string("res://data/card_rules.json"))
	special_rules=JSON.parse_string(FileAccess.get_file_as_string("res://data/special_rules.json")).cards
	for id in special_rules.keys():
		if not cards.has(id) or cards[id].sha256!=special_rules[id].source_sha256:
			push_error("Special source mismatch: "+id);special_rules.erase(id)
		else:
			cards[id].label=special_rules[id].label;cards[id].effect_verified=true
	for group in ["technical","events"]:
		for id in rules[group].keys():
			# A replaced source requires another card-face review before using these rules.
			if not cards.has(id) or cards[id].sha256!=rules[group][id].source_sha256:
				push_error("Card rules source mismatch: "+id);rules[group].erase(id)
			else:cards[id].label=rules[group][id].label

func card_rule(id: String) -> Dictionary:
	return rules.events.get(id,{})

func method_label(id: String) -> String:
	return rules.technical.get(id,{}).get("label",id)

func region_name(id: String) -> String:
	for region in room.regions:
		if region.id==id:return region.name
	return id

func texture(id: String) -> Texture2D:
	var path: String = cards[id].texture if cards.has(id) else id
	if not textures.has(path):
		var source: Texture2D=load(path)
		if card_frames.has(path):
			var frame: Dictionary=card_frames[path]
			var rect: Array=frame.rect
			var img: Image=source.get_image()
			if img.is_compressed():img.decompress()
			img.clear_mipmaps()
			img=img.get_region(Rect2i(rect[0],rect[1],rect[2],rect[3]));img.convert(Image.FORMAT_RGBA8)
			# Only outside the continuous card outline becomes transparent. Interior whites stay intact.
			var bytes: PackedByteArray=img.get_data()
			var w: int=img.get_width()
			for y in img.get_height():
				var span: Array=frame.outline[y]
				for x in int(span[0]):bytes[(y*w+x)*4+3]=0
				for x in range(int(span[1])+1,w):bytes[(y*w+x)*4+3]=0
			img=Image.create_from_data(w,img.get_height(),false,Image.FORMAT_RGBA8,bytes);img.generate_mipmaps()
			textures[path]=ImageTexture.create_from_image(img)
		else:textures[path]=source
	return textures[path]

func back(kind_or_id: String) -> Texture2D:
	var kind: String=cards[kind_or_id].kind if cards.has(kind_or_id) else kind_or_id
	return texture(manifest.backs[kind].texture)

func role_card(role: String) -> String:
	return {"chief":"role_chief","engineer":"role_engineer","insider":"role_insider"}[role]

# Visual palette follows the verified event artwork borders; it does not alter scoring rules.
func event_color(id: String) -> Color:
	return {1:Color("58bde3"),2:Color("f1d044"),3:Color("f3a04a"),4:Color("e96268")}.get(int(card_rule(id).get("score",0)),Color("f6e4bc"))
func event_background(id: String) -> Color:
	return event_color(id).lerp(Color("fffaf0"),.65)
