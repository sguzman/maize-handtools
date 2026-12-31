"""Generate the lab's documented assumptions and design register."""
from pathlib import Path
import json
import sys

ROOT = Path(__file__).resolve().parents[1]
def p(key, label, unit, lo, hi, step, value):
    return dict(key=key, label=label, unit=unit, min=lo, max=hi, step=step, value=value)

specs = []
def add(id, milestone, title, family, input, output, mechanism, equation, assumptions,
        failure, calibrate, params, sweep, dt, duration):
    parts = [f.name for f in sorted((ROOT / "models" / id).glob("*.stl"))] if id.startswith("P") else []
    specs.append(dict(id=id, milestone=milestone, title=title, family=family, input=input,
                      output=output, mechanism=mechanism, equation=equation, assumptions=assumptions,
                      failure=failure, calibrate=calibrate, params=params, sweep=sweep,
                      dt=dt, duration=duration, parts=parts))

add("M00","M00","Crop survey","survey",
    "A synthetic population of ear diameters and a sample size.",
    "Sample mean, standard error and fraction within a proposed fit window.",
    "Draw independent synthetic diameters and update the sample statistics as each ear is measured.",
    "Mean = sum(x)/n; standard error = sample standard deviation / sqrt(n).",
    "Normal independent draws are a teaching assumption. Real ears may be clustered by plant or row.",
    "A small or unrepresentative sample can miss extreme ears. The fit fraction is not a guarantee.",
    "Measure actual ears by row and variety, record the sampling method and compare the empirical distribution.",
    [p("mean","Population mean","mm",25,65,1,44),p("sd","Population spread","mm",1,15,1,5),
     p("count","Sample size","ears",5,100,1,30),p("fit","Upper fit limit","mm",30,70,1,50)],"sd",0.1,15)

add("P01","M01","Strapped ear grip","grip",
    "One husked ear, strap normal force and a hand-applied twist.",
    "A detached ear if the grip transmits the assumed detachment torque.",
    "The strap presses the ear into the V block. Friction transmits handle torque into the ear and stalk.",
    "Friction torque = mu N r; hand torque = F L. Angular acceleration = (min(F L, mu N r) - resisting torque) / I.",
    "Rigid contact, constant friction and resisting torque, perpendicular hand force and fixed inertia 0.04 kg m². No stalk fracture model.",
    "Slip, insufficient torque, or exceeding the assumed attachment torque limit stops the model.",
    "Measure strap force, friction, stalk detachment torque and insert strength on matched ears.",
    [p("normal","Strap normal force","N",10,250,5,180),p("mu","Friction coefficient","",0.1,0.9,0.05,0.45),
     p("radius","Ear contact radius","mm",12,35,1,22),p("hand","Twist force","N",10,150,5,60),
     p("lever","Effective handle arm","mm",30,120,5,70),p("resist","Detachment torque","N m",0.2,8,0.1,1.5),
     p("limit","Assumed attachment limit","N m",1,15,0.5,6)],"mu",0.02,5)

add("P02","M03","Blunt husk opener","wedge",
    "A loosened husk leaf, peel resistance and insertion force.",
    "A lifted leaf over the wedge stroke or a stalled insertion.",
    "The blunt wedge converts forward force into leaf lift. Friction increases the required push.",
    "Required push = W tan(alpha + atan(mu)); root bending stress = 6 W L / (b t²).",
    "Rigid wedge, single contact, constant peel load. Rectangular root b=18 mm, t=8 mm, L=40 mm. Allowable is hypothetical.",
    "Stall if push is insufficient. A stress limit is an assumed screening threshold, not a material rating.",
    "Measure peel force and friction; inspect the actual tip and root under controlled loads.",
    [p("load","Leaf resistance","N",2,100,1,20),p("mu","Friction coefficient","",0.1,0.9,0.05,0.35),
     p("hand","Push force","N",5,150,5,50),p("angle","Wedge angle","deg",2,30,1,7),
     p("allow","Assumed bending limit","MPa",2,80,1,25)],"load",0.02,10)

add("P03","M06","Rubbing board","rub",
    "A dry ear, normal force and a sliding stroke across the ribs.",
    "Estimated released kernel mass and residual mass after a stroke, or a slip or damage warning.",
    "Normal force and rib contact generate tangential traction. The ear is rolled between strokes.",
    "Available tangential force = mu N. When traction exceeds release demand, R = 1 − exp(−k x) estimates the released fraction over stroke x.",
    "Rib engagement is represented by friction alone. Release rate k is assumed per mm, with uniform kernels and one 280 mm stroke. No measured damage model.",
    "Low traction stalls release. Excess force or recovery below the chosen target stops the model.",
    "Measure force versus kernel release, breakage and time over multiple strokes and ears.",
    [p("normal","Normal force","N",5,200,5,60),p("mu","Friction coefficient","",0.1,0.9,0.05,0.5),
     p("release","Local release force","N",2,90,1,20),p("damage","Assumed damage threshold","N",10,220,5,110),
     p("speed","Stroke speed","mm/s",20,250,10,100),
     p("rate","Assumed release rate","1/mm",0.001,0.08,0.001,0.025),
     p("kernel","Available kernel mass","g",40,350,5,160),
     p("target","Required recovery","%",50,100,1,95)],"normal",0.02,20)

add("P04","M06","Tubular sheller","shell",
    "A dry ear with a measured diameter, an axial push and internal tooth contact.",
    "Estimated released and residual kernel mass after travel, or bypass, jam or force-limit failure.",
    "Four fixed ramps engage kernels as the ear advances and turns. Opposed crowns leave a nominal 38.8 mm opening.",
    "Radial interference = (diameter - 38.8)/2. Normal force = stiffness × interference. Push demand = mu N + release force. Released fraction = 1 − exp(−rate × travel).",
    "Square opening is approximated by a circular throat. Stiffness, release force and release rate per mm are assumptions. Rotation and breakage are unresolved.",
    "An ear over 46.8 mm cannot enter the bare flats. Excess force or recovery below the chosen target stops the model.",
    "Measure ear and core diameters, torque, axial force, kernel damage and tooth retention. Fit stiffness from observations.",
    [p("diam","Ear diameter","mm",30,55,1,41),p("stiff","Contact stiffness","N/mm",1,60,1,12),
     p("mu","Friction coefficient","",0.1,0.9,0.05,0.35),p("release","Kernel release force","N",5,120,5,30),
     p("hand","Axial push force","N",10,200,5,75),p("travel","Ear length","mm",80,260,5,180),
     p("limit","Assumed tooth normal limit","N",10,250,5,180),
     p("rate","Assumed release rate","1/mm",0.001,0.08,0.001,0.025),
     p("kernel","Available kernel mass","g",40,350,5,160),
     p("target","Required recovery","%",50,100,1,95)],"diam",0.02,30)

add("P04R1","M06","Small-bore tubular sheller","shell",
    "A smaller dry ear, an axial push and contact with four fixed teeth.",
    "Estimated released and residual kernel mass for smaller ears, or a bypass, jam or force-limit warning.",
    "The R1 tube has a smaller bore than R0. The same tooth geometry engages the ear as it turns and advances.",
    "Bare opening = 34.1 mm; opposing crowns = 26.1 mm. Interference = (diameter - 26.1)/2. Push demand = mu k interference + release force.",
    "Same circular throat, linear stiffness and assumed release rate as R0. Rotation and kernel damage are unresolved.",
    "An ear above 34.1 mm cannot enter the bare flats. A diameter at or below 26.1 mm bypasses the crowns. Recovery below the chosen target also fails.",
    "Verify local tube stock, actual clearances, tooth retention and force versus recovery on matched ears.",
    [p("diam","Ear diameter","mm",22,40,1,30),p("stiff","Contact stiffness","N/mm",1,60,1,12),
     p("mu","Friction coefficient","",0.1,0.9,0.05,0.35),p("release","Kernel release force","N",5,120,5,30),
     p("hand","Axial push force","N",10,200,5,75),p("travel","Ear length","mm",80,260,5,180),
     p("limit","Assumed tooth normal limit","N",10,250,5,180),
     p("rate","Assumed release rate","1/mm",0.001,0.08,0.001,0.025),
     p("kernel","Available kernel mass","g",40,350,5,160),
     p("target","Required recovery","%",50,100,1,95)],"diam",0.02,30)

add("P05","M03","Palm husker","wedge",
    "A loose husk leaf, palm push and replaceable steel tongue.",
    "A lifted leaf over the tongue stroke or a stall or bending warning.",
    "The strapped palm guides a blunt tongue under a leaf. The tip lifts the leaf while the tongue bends at its support.",
    "Required push = W tan(alpha + atan(mu)); root stress = 6 W L / (b t²).",
    "Equivalent wedge angle is assumed. Steel tongue width 16 mm, thickness 3.175 mm, effective loaded length 20 mm. No strap snag model.",
    "Insufficient push or assumed bending limit stops the stroke. Fastener pullout is outside this model.",
    "Measure leaf lift force, effective lever length, tongue deflection and screw retention.",
    [p("load","Leaf resistance","N",2,100,1,20),p("mu","Friction coefficient","",0.1,0.9,0.05,0.35),
     p("hand","Push force","N",5,150,5,45),p("angle","Equivalent wedge angle","deg",2,30,1,8),
     p("allow","Assumed bending limit","MPa",10,200,5,100)],"load",0.02,10)

add("P06","M01","Padded ear-grip pliers","grip",
    "One husked ear, squeeze force and a hand-applied twist.",
    "A detached ear if jaw friction transmits the required torque.",
    "Lever arms amplify squeeze force at the pads. Pad friction carries the twist into the ear.",
    "N = squeeze force × lever ratio × efficiency. Torque capacity = mu N r. Angular acceleration = (drive - resistance) / I.",
    "Combined jaw normal force is represented by N. Constant lever ratio and efficiency, inertia 0.04 kg m². Pad pressure distribution is omitted.",
    "Pad slip, stall or exceeding the assumed lever torque limit prevents release.",
    "Measure actual jaw force through the range of openings, pad slip, lever bending and pivot wear.",
    [p("squeeze","Squeeze force","N",5,150,5,45),p("ratio","Lever ratio","",1,8,0.5,3),
     p("eff","Lever efficiency","",0.3,1,0.05,0.8),p("mu","Friction coefficient","",0.1,0.9,0.05,0.45),
     p("radius","Ear contact radius","mm",12,35,1,22),p("hand","Twist force","N",10,150,5,60),
     p("lever","Effective twist arm","mm",30,120,5,70),p("resist","Detachment torque","N m",0.2,8,0.1,0.8),
     p("limit","Assumed lever torque limit","N m",1,15,0.5,6)],"mu",0.02,5)

add("P07","M02","Receiving crate grip","carry",
    "A loaded crate with two round handles and clamped sleeves.",
    "A lifted crate if the assumed sleeve friction and bar bending limits permit.",
    "Hand force lifts the existing handle through the sleeve. Eccentric loading can rotate the sleeve around the bar.",
    "Per-handle load = mg/2. Sleeve torque = load × eccentricity. Friction torque = mu N r. Bar stress = 32 M/(pi d³), M=F L/4.",
    "Quasi-static lift, equal load sharing, 100 mm simply supported round bar and 10 mm eccentricity. Actual crate handles differ.",
    "Sleeve rotation or assumed bar stress limit stops the lift. This cannot establish the crate's rated capacity.",
    "Confirm handle geometry and manufacturer rating. Measure slip, grip comfort and deflection.",
    [p("mass","Loaded crate mass","kg",1,30,1,8),p("normal","Clamp normal force per sleeve","N",10,800,10,250),
     p("mu","Friction coefficient","",0.1,0.9,0.05,0.5),p("allow","Assumed bar stress limit","MPa",5,150,5,60)],"mass",0.02,5)

add("P08","M04","Sorting tray","sort",
    "A lot of ears with visible defects and possibly invisible hazards.",
    "Accepted, rejected and missed visible defects with a separate hidden-hazard count.",
    "The tray spreads the lot. A person inspects each ear and moves suspect material to a separate container.",
    "Each ear is sampled from a seeded distribution. Detection and false rejection use independent assumed probabilities.",
    "Human detection is a scenario input. Hidden hazards are independent of appearance and cannot be detected by this model.",
    "Missed defects and accepted hidden hazards are reported. No result certifies food safety.",
    "Measure sorting time and agreement against an appropriate independent assessment. Use qualified food testing where warranted.",
    [p("count","Ears in lot","ears",10,300,10,100),p("defects","Visible defect fraction","%",0,60,1,12),
     p("detect","Detection probability","%",20,100,1,85),p("false","False rejection probability","%",0,40,1,5),
     p("hidden","Hidden hazard fraction","%",0,30,1,3),p("rate","Inspection rate","ears/s",0.5,5,0.1,2)],"detect",0.1,650)

add("P09","M05","Covered drying rack","dry",
    "A wet ear lot, ambient equilibrium moisture and an assumed drying coefficient.",
    "Predicted moisture, removed water and elapsed time, with a warning if the target is unreachable.",
    "Air removes water from the exposed crop. Timber rails carry the lot.",
    "On a dry basis, dX/dt = -k_eff (X-Xeq). X = moisture wet fraction / (1-moisture wet fraction). Dry solids are conserved. Rail stress = 6M/(b h²).",
    "Uniform moisture, constant ambient conditions, k_eff=k/max(1,load/5 kg). Four 40 × 40 mm rails over 920 mm share the crop load. Joints and roof are excluded.",
    "The target may be unreachable at the selected equilibrium. The target is illustrative and is not a safe-storage decision.",
    "Measure moisture at multiple tray locations over time, record weather and fit k and equilibrium independently.",
    [p("mass","Initial wet lot","kg",1,20,1,5),p("initial","Initial moisture wet basis","%",10,40,1,28),
     p("equilibrium","Equilibrium moisture wet basis","%",5,35,1,11),p("target","Target moisture wet basis","%",8,30,1,14),
     p("k","Assumed drying coefficient","1/h",0.01,0.5,0.01,0.08),
     p("E","Assumed timber modulus","MPa",2000,14000,500,8000),
     p("allow","Assumed rail stress limit","MPa",2,30,1,8),
     p("deflect","Rail deflection limit","mm",0.5,10,0.5,3)],"equilibrium",300,259200)

add("P10","M07","Interchangeable screens","screen",
    "A mixed lot with grain, fines and oversized debris, and two mesh openings.",
    "Accepted grain, rejected material and lost sound grain after repeated screen contacts.",
    "Particles encounter a coarse screen, then a fine screen. Size and orientation influence the chance of passing.",
    "Pass probability per contact = 0.85 max(0, 1 - particle size / aperture). Eight contacts per screen.",
    "One effective projected size per particle, independent contacts, 240 equal-mass particles. Shape, bridging and mesh flex are not resolved.",
    "Small sound kernels can be lost and similarly sized debris can remain. The result cannot detect toxins.",
    "Measure size distributions and pass fractions for both screens, including blockage and sound grain loss.",
    [p("mass","Lot mass","kg",1,20,1,5),p("coarse","Coarse aperture","mm",5,25,0.5,14),
     p("fine","Fine aperture","mm",1,8,0.5,3),p("grain","Mean grain size","mm",4,14,0.5,8),
     p("spread","Size spread","mm",0.2,4,0.1,1.5),p("debris","Debris fraction","%",0,40,1,12)],"fine",0.15,10)

add("P11","M08","Dry storage riser","beam",
    "Two filled bins, timber slat dimensions and measured grain moisture.",
    "A simplified slat stress and deflection estimate or a storage or load warning.",
    "The slats transfer bin weight to the end rails. A simplified beam model checks a conservative central load per effective slat.",
    "M=F L/4; stress=6M/(b h²); deflection=F L³/(48 E I), I=b h³/12.",
    "Simply supported 720 mm span, 40 × 20 mm slat, equal load over effective slats. E and limits are assumed. Joints and floor are excluded.",
    "Exceeding an assumed stress or deflection limit, or exceeding the chosen moisture gate, stops the model.",
    "Measure timber properties, load sharing, joints, deflection and storage conditions. Moisture alone cannot certify storage.",
    [p("mass","Total bin mass","kg",1,70,1,30),p("slats","Effective loaded slats","",1,8,1,4),
     p("E","Assumed timber modulus","MPa",2000,14000,500,8000),p("allow","Assumed stress limit","MPa",2,30,1,8),
     p("deflect","Deflection limit","mm",0.5,10,0.5,3),p("moisture","Measured moisture","%",8,35,1,13),
     p("target","Chosen moisture gate","%",8,20,1,14)],"mass",0.05,4)

add("P12","M09","Weighing and cooking station","heat",
    "A weighed batch, pot, water and a rated heat source with assumed efficiency.",
    "A temperature trajectory and energy estimate, or a capacity or heating warning.",
    "The cold board locates closed containers in two pockets. Separate rated equipment weighs and heats the batch.",
    "Pocket radial clearance = (pocket diameter - container base diameter)/2. C dT/dt = efficiency × power - UA(T-ambient).",
    "Pockets are 75 and 95 mm. Heat model is for the separate pot, not the board. Uniform temperature; water c=4180, grain c=1600, pot c=500 J/(kg K) assumed. No boiling, lime chemistry or food-safety model.",
    "Overfilling the assumed headspace or failing to reach the demonstration temperature stops the run. Temperature does not prove nixtamalization.",
    "Use a tested recipe and rated equipment. Measure temperature at several locations, power and actual losses.",
    [p("grain","Dry maize mass","kg",0.5,5,0.5,2),p("water","Water mass","kg",0.5,8,0.5,4),
     p("power","Heat input","kW",0.3,4,0.1,2),p("eff","Heat efficiency","",0.2,0.95,0.05,0.65),
     p("loss","Heat loss coefficient","W/K",1,35,1,9),p("target","Demo target temperature","°C",60,98,1,90),
     p("small","Small container base diameter","mm",50,90,1,70),
     p("large","Large container base diameter","mm",65,110,1,90)],"power",2,7200)

add("P13","M10","Supported drain cradle","drain",
    "Free liquid in a supported basket, a catch pan and an effective open mesh area.",
    "Collected liquid and remaining free liquid, or an overflow or blockage warning.",
    "Gravity drives liquid through the mesh. The cradle supports the basket rim while the pan collects liquid. A beam proxy screens the top plate under a central load.",
    "Q = Cd A_effective sqrt(2 g h). A_effective = A (1-blockage). Head falls in proportion to remaining free liquid. Beam stress = 6M/(b h²), M=F L/4.",
    "Orifice approximation with constant discharge coefficient 0.6. Top plate represented by one 40 × 3 mm strip over 350 mm, E=193000 MPa. No weld, hot handling or solids model. Residual 0.1 L.",
    "Blocked mesh or insufficient pan volume prevents completion. No structural or burn-safety rating is calculated.",
    "Measure flow versus head and blockage using cold water, verify pan and rim fit, then assess safe handling separately.",
    [p("volume","Initial free liquid","L",0.2,10,0.2,3),p("area","Open mesh area","cm²",1,100,1,20),
     p("block","Blocked fraction","%",0,100,1,40),p("head","Initial liquid head","mm",5,150,5,50),
     p("pan","Pan capacity","L",0.5,12,0.5,5),p("load","Supported basket and contents","kg",0.5,15,0.5,5),
     p("allow","Assumed plate stress limit","MPa",10,200,5,100),
     p("deflect","Plate deflection limit","mm",0.5,10,0.5,4)],"block",0.02,120)

add("P14","M11","Wet mill station","mill",
    "Drained nixtamal, hand force, crank radius and assumed grinding energy per mass.",
    "Processed mass over crank rotations or a stall or mounting-limit warning.",
    "Crank torque turns the purchased grinding discs. The board and backing plate transfer load to the bench. Material advances by an assumed mass per revolution.",
    "Torque = F r. Resistance = friction torque + specific energy × mass per revolution / (2 pi). Angular acceleration = net torque / I. Board stress proxy = 6M/(b h²).",
    "Constant feed per revolution, inertia 0.15 kg m² and a cadence cap with excess hand torque throttled at the cap. Board is a 100 × 25 mm cantilever over 80 mm with a tip load and crank moment. Bench, bolts, texture and clogging are excluded.",
    "Insufficient torque stalls the mill. An assumed mount torque limit can be exceeded.",
    "Measure crank force, speed, mass per revolution, texture and mount motion for the actual mill.",
    [p("hand","Tangential hand force","N",5,120,5,45),p("radius","Crank radius","mm",50,200,5,120),
     p("energy","Specific grinding energy","kJ/kg",1,80,1,4),p("feed","Feed per revolution","g/rev",1,15,1,5),
     p("friction","Bearing friction torque","N m",0.1,4,0.1,0.8),p("rpm","Cadence cap","rpm",10,100,5,45),
     p("mass","Batch mass","kg",0.1,3,0.1,1),p("limit","Assumed mount torque limit","N m",1,20,0.5,10),
     p("millMass","Mill mass on overhang","kg",1,20,1,5),
     p("allow","Assumed board stress limit","MPa",2,30,1,8)],"energy",0.02,1200)

add("P15","M12","Water dosing cup","dose",
    "Water, an intended addition and a fill error for the 50.27 mL nominal cup.",
    "Delivered water, spilled water and deviation from the intended addition.",
    "A hand pours water into the cylindrical cup and transfers its contents to the mixing bowl.",
    "Nominal volume = pi r² h = pi × 20² × 40 mm³ = 50.27 mL. Fill is limited by the rim.",
    "A constant pour rate, signed fill bias and fixed transfer loss are assumptions. The model has no fluid sloshing or calibration.",
    "Overfill spills. Dose error beyond the chosen tolerance is reported.",
    "Weigh repeated fills and transfers, record water temperature and use the observed variation.",
    [p("aim","Intended addition","mL",10,70,1,50),p("bias","Fill bias","mL",-8,8,0.5,0),
     p("flow","Pour rate","mL/s",1,30,1,10),p("loss","Transfer loss","%",0,20,1,2),
     p("tol","Dose tolerance","mL",0.5,10,0.5,3)],"bias",0.02,90)

add("P16","M13","Lift-off portion form","portion",
    "Masa with assumed density, fill variation and release fraction.",
    "Ten portion masses, their range and the amount retained on the form.",
    "The frame defines a cavity. Leveling fills it and lifting releases a portion onto the base.",
    "Cavity volume = [60 × 40 - 4(4² - pi × 4²/4)] × 20 = 47.73 mL. Mass = volume × density × fill fraction × release fraction.",
    "Independent seeded underfill between 1 minus variation and 1, constant density and release fraction. Adhesion and compaction are not physically resolved.",
    "Portions outside the target tolerance or material retained on the frame are reported.",
    "Weigh repeated portions at measured hydration and record release time, sticking and density.",
    [p("density","Assumed masa density","g/mL",0.7,1.5,0.05,1.1),p("variation","Fill variation","%",0,25,1,3),
     p("release","Released fraction","%",50,100,1,98),p("target","Target mass","g",25,75,1,50),
     p("tol","Mass tolerance","g",1,15,1,5)],"variation",0.1,40)

add("P17","M14","Wash and waste station","wash",
    "Clean wet utensils on the rack and a separately collected alkaline waste volume.",
    "Estimated remaining surface water, rack stress proxy and waste capacity warning.",
    "Gravity drains water from clean utensils. Air removes the remaining film while waste is collected separately.",
    "Film loss = assumed evaporation rate × area factor × time. A rod stress proxy uses M=F L/4 and stress=32 M/(pi d³).",
    "Constant evaporation and equal loading on eight 6 mm rods over 220 mm. No microbial kill or wastewater chemistry model.",
    "An assumed rod limit or waste-container overflow stops the model. Dry appearance cannot certify sanitation.",
    "Inspect welds and cleaning, measure drying conditions and verify the waste disposal route.",
    [p("film","Initial surface water","g",1,100,1,30),p("evap","Evaporation rate","g/min",0.1,10,0.1,1.5),
     p("air","Airflow factor","",0.2,3,0.1,1),p("load","Utensil load","kg",0.5,15,0.5,3),
     p("allow","Assumed rod stress limit","MPa",5,150,5,60),p("waste","Waste liquid","L",0.5,20,0.5,5),
     p("capacity","Waste container capacity","L",1,20,1,10)],"load",5,7200)

target = ROOT / "web/lab/specs.json"
content = json.dumps(specs, ensure_ascii=False, indent=2) + "\n"
if "--check" in sys.argv:
    if not target.exists() or target.read_text() != content:
        raise SystemExit("Lab specs are out of date")
else:
    target.write_text(content)
