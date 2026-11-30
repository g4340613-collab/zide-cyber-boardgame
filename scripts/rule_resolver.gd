class_name RuleResolver
extends RefCounted
# Local adjudication only. Repeated requirements consume separate cards.
static func coverage(required: Array, cards: Array, allow_root: bool=false) -> Dictionary:
	var available: Dictionary={}
	var roots:=0
	for card in cards:
		var id: String=card.asset
		if id=="root_001" and allow_root:roots+=1
		else:available[id]=int(available.get(id,0))+1
	var missing: Array=[]
	var substituted: Array=[]
	for id in required:
		if int(available.get(id,0))>0:available[id]-=1
		else:missing.append(id)
	# Ordinary cards are matched first; a ROOT fills exactly one remaining requirement.
	while roots>0 and not missing.is_empty():
		substituted.append(missing.pop_front());roots-=1
	return {"complete":missing.is_empty(),"missing":missing,"substituted":substituted,"required":required.duplicate()}
