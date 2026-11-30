class_name GameRoom
extends Node3D

func build(config: Dictionary) -> void:
	name="Room"
	var env := WorldEnvironment.new();env.environment=Environment.new()
	env.environment.background_mode=Environment.BG_COLOR;env.environment.background_color=Color("b9c6c3")
	env.environment.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR
	env.environment.ambient_light_color=Color("fff3de");env.environment.ambient_light_energy=0.65
	env.environment.tonemap_mode=Environment.TONE_MAPPER_FILMIC;add_child(env)
	var sun := DirectionalLight3D.new();sun.rotation_degrees=Vector3(-58,-30,0);sun.light_color=Color("fff1d0");sun.light_energy=1.0;sun.shadow_enabled=false;sun.directional_shadow_max_distance=15;add_child(sun)
	for x in [-2.6,2.6]:
		var light := OmniLight3D.new();light.position=Vector3(x,2.9,0);light.light_color=Color("ffdfab");light.light_energy=1.3;light.omni_range=5;add_child(light)
		Geo.cylinder(self,"Pendant",.30,.20,Vector3(x,3,0),Color("234d4d"))
		Geo.cylinder(self,"PendantGlow",.26,.014,Vector3(x,2.891,0),Color("ffdda0"))
		Geo.cylinder(self,"Cord",.012,.6,Vector3(x,3.4,0),Color("493d32"))
	Geo.box(self,"Floor",Vector3(9,.12,8),Vector3(0,-.08,0),Color("9a6846"))
	for i in 32:
		var z: float = -3.85+i*.25
		Geo.box(self,"FloorPlank",Vector3(8.95,.025,.238),Vector3(0,-.012,z),Color("a97650") if i%3 else Color("b27d53"))
		for x in [-3.2,-.3,2.4]: Geo.box(self,"Joint",Vector3(.012,.027,.24),Vector3(x+(i%2)*.5,0,z),Color("815637"))
	Geo.box(self,"BackWall",Vector3(9,3.8,.14),Vector3(0,1.9,-4),Color("e7dcca"))
	Geo.box(self,"LeftWall",Vector3(.14,3.8,8),Vector3(-4.5,1.9,0),Color("d8c8af"))
	Geo.box(self,"RightWall",Vector3(.14,3.8,8),Vector3(4.5,1.9,0),Color("e7dcca"))
	Geo.box(self,"FrontWall",Vector3(9,3.8,.14),Vector3(0,1.9,4),Color("e4d5bd"))
	Geo.box(self,"Ceiling",Vector3(9,.12,8),Vector3(0,3.85,0),Color("f1e7d4"))
	for z in [-3.96,3.96]: Geo.box(self,"Wainscot",Vector3(9,.75,.12),Vector3(0,.375,z),Color("365955"))
	for x in [-4.46,4.46]: Geo.box(self,"Wainscot",Vector3(.12,.75,8),Vector3(x,.375,0),Color("365955"))
	# Rug, table and cabinets remain separate replaceable nodes.
	var rug := Geo.cylinder(self,"Rug",1,.025,Vector3(0,.008,0),Color("466360"));rug.scale=Vector3(3.05,1,2.26)
	var border := Geo.cylinder(self,"RugBorder",1,.026,Vector3(0,.009,0),Color("ba9b68"));border.scale=Vector3(3.13,1,2.34);rug.position.y=.012
	var table := Node3D.new();table.name="OvalTable";add_child(table)
	var rim := Geo.cylinder(table,"WoodRim",1,.10,Vector3(0,config.table_height-.05,0),Color("713f27"));rim.scale=Vector3(config.table_radii[0],1,config.table_radii[1])
	var top := Geo.cylinder(table,"WoodTop",1,.026,Vector3(0,config.table_height-.005,0),Color("c39660"));top.scale=Vector3(config.table_radii[0]-.025,1,config.table_radii[1]-.025)
	for x in [-1.25,1.25]:
		Geo.box(table,"Pedestal",Vector3(.22,.67,.48),Vector3(x,.34,0),Color("754f35"))
		Geo.box(table,"Foot",Vector3(.65,.10,.85),Vector3(x,.05,0),Color("68452f"))
	var cabinet := Node3D.new();cabinet.name="DisplayCabinet";cabinet.position=Vector3(-2.6,0,-3.65);add_child(cabinet)
	for x in [-.85,.85]: Geo.box(cabinet,"Side",Vector3(.08,2.3,.5),Vector3(x,1.15,0),Color("805838"))
	for y in [.1,.7,1.3,1.9,2.3]: Geo.box(cabinet,"Shelf",Vector3(1.78,.07,.5),Vector3(0,y,0),Color("805838"))
	for i in 18:
		var x: float = -.69+(i%6)*.27;var y: float=.41+floor(i/6.0)*.6
		Geo.box(cabinet,"GameBox",Vector3(.22,.45,.29),Vector3(x,y,.02),[Color("dc9b60"),Color("528887"),Color("ba6460"),Color("e0c580")][i%4])
	Geo.box(self,"BrandSign",Vector3(2.2,.88,.08),Vector3(.3,2.22,-3.9),Color("254c49"))
	Geo.label(self,"資 得 其 樂",Vector3(.3,2.35,-3.84),80)
	Geo.label(self,"桌遊小屋  /  CYBER CLUB",Vector3(.3,2.06,-3.84),28)
	Geo.box(self,"WindowFrame",Vector3(1.4,1.7,.1),Vector3(2.65,2.0,-3.88),Color("946b44"))
	Geo.box(self,"WindowLight",Vector3(1.23,1.53,.03),Vector3(2.65,2.0,-3.81),Color("b9d5ce"))
	Geo.box(self,"WindowCross",Vector3(.07,1.55,.07),Vector3(2.65,2.0,-3.77),Color("946b44"))
	Geo.box(self,"WindowCross",Vector3(1.25,.07,.07),Vector3(2.65,2.0,-3.76),Color("946b44"))
	for x in [-3.75,3.75]:
		Geo.cylinder(self,"PlantPot",.25,.43,Vector3(x,.24,-2.7),Color("c3815a"))
		for j in 5:
			var sphere:=SphereMesh.new();sphere.radius=.25;sphere.height=.60
			Geo.mesh(self,"Plant",sphere,Vector3(x+sin(j*1.4)*.17,.75+j*.10,-2.7+cos(j*1.4)*.14),Geo.material(Color("688c59")))
