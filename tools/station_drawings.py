"""Generate dimensioned field-tool reference drawings from the R0 design coordinates."""
from pathlib import Path
from html import escape
import math
import sys

ROOT = Path(__file__).resolve().parents[1]
INK, DIM, FILL = "#193044", "#17667c", "#dcebf0"

class Sheet:
    def __init__(self, title, height):
        self.s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 {height}" role="img">',
            f'<title>{escape(title)}</title>',
            '<defs><marker id="a" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto-start-reverse"><path d="M0 0 L6 3 L0 6 Z" fill="#17667c"/></marker></defs>',
            f'<rect width="920" height="{height}" fill="white"/>',
            '<g font-family="Arial,sans-serif">']
        self.text(24,30,title,21)
        self.text(24,51,"R0 · dimensions in mm · untested",12,DIM)

    def text(self,x,y,t,size=14,color=INK):
        self.s.append(f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}">{escape(t)}</text>')

    def line(self,x1,y1,x2,y2,dim=False,dash=False):
        extra = ' marker-start="url(#a)" marker-end="url(#a)"' if dim else ''
        if dash: extra += ' stroke-dasharray="4 4"'
        self.s.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{DIM if dim else INK}" stroke-width="1.2"{extra}/>')

    def rect(self,x,y,w,h,fill=FILL,r=0,dash=False):
        extra = ' stroke-dasharray="5 4"' if dash else ''
        self.s.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{INK}" stroke-width="1.4"{extra}/>')

    def circle(self,x,y,r,fill="white"):
        self.s.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{INK}" stroke-width="1.4"/>')

    def poly(self,points,fill=FILL):
        pts = " ".join(f"{x:.2f},{y:.2f}" for x,y in points)
        self.s.append(f'<polygon points="{pts}" fill="{fill}" stroke="{INK}" stroke-width="1.4"/>')

    def hd(self,x1,x2,y,b1,b2,label):
        self.line(x1,b1,x1,y+4)
        self.line(x2,b2,x2,y+4)
        self.line(x1,y,x2,y,True)
        self.text((x1+x2)/2-4*len(label),y-6,label,13,DIM)

    def save(self,name):
        path=ROOT/"drawings"/name
        value="\n".join(self.s+["</g></svg>",""])
        if "--check" in sys.argv:
            if not path.exists() or path.read_text()!=value:
                raise SystemExit(f"Outdated drawing: {name}")
        else:
            path.write_text(value)

d=Sheet("P07 · Crate grip sleeve",515)
d.text(75,85,"Plan · upper half",15)
X=lambda x: 75+5*(x+50)
Y=lambda y: 200-5*y
d.rect(X(-50),Y(18),500,180,FILL,12)
d.line(X(-50),Y(0),X(50),Y(0),dash=True)
for x in [-34,34]:
    for y in [-10,10]:
        d.circle(X(x),Y(y),21.25)
        d.circle(X(x),Y(y),11.25)
d.line(X(-50),Y(4.25),X(50),Y(4.25),dash=True)
d.line(X(-50),Y(-4.25),X(50),Y(-4.25),dash=True)
d.hd(X(-50),X(50),322,Y(-18),Y(-18),"100")
d.text(610,115,"Two halves per grip")
d.text(610,143,"Blank 100 × 36 × 32")
d.text(610,171,"Bore Ø8.5 along length")
d.text(610,199,"4 holes Ø4.5 through")
d.text(610,227,"Centers x=±34, y=±10")
d.text(610,255,"Upper recess Ø8.5 to z=9")
d.text(610,283,"Lower hex 7.2 AF to z=−11.5")
d.text(75,367,"End section",15)
d.rect(110,389,144,128/2,FILL,12)
d.line(110,421,254,421,dash=True)
d.circle(182,421,17)
d.text(300,410,"Split gap 0.5")
d.text(300,435,"Section through grip axis")
d.text(300,460,"Bar Ø8 nominal · verify fit")
d.text(610,355,"Dimensions from grip center")
d.text(610,382,"M4 × 25 socket screws")
d.text(610,409,"and M4 nuts · 4 per grip")
d.save("P07-crate-grip.svg")

d=Sheet("P08 · Sorting tray",665)
d.text(70,82,"Plan · underside fixing centers",15)
s=1.1
X=lambda x:70+s*x
Y=lambda y:485-s*y
d.rect(X(0),Y(350),550,385,FILL,8)
d.rect(X(20),Y(330),506,341,"white",2)
for x in [40,180,320,460]:
    for y in [10,340]: d.circle(X(x),Y(y),3)
for x in [10,490]:
    for y in [80,270]: d.circle(X(x),Y(y),3)
d.hd(X(0),X(500),528,Y(0),Y(0),"500")
d.line(X(500),Y(0),645,Y(0)); d.line(X(500),Y(350),645,Y(350))
d.line(640,Y(0),640,Y(350),True); d.text(650,300,"350")
d.text(700,120,"Base 10 thick")
d.text(700,150,"Rim 20 wide")
d.text(700,180,"Rim 30 high")
d.text(700,210,"2 × long rails 500")
d.text(700,240,"2 × short rails 310")
d.text(700,270,"12 × M5 fixings")
d.text(700,300,"Insert bores Ø7.2")
d.text(700,330,"13.5 deep nominal")
d.text(70,574,"Section across width",15)
d.rect(70,620,550,11,FILL)
d.rect(70,587,22,33,FILL); d.rect(598,587,22,33,FILL)
d.text(650,600,"Base 10 · rim 30")
d.text(650,625,"Flush screws underneath")
d.save("P08-sorting-tray.svg")

d=Sheet("P09 · Drying rack elevations",485)
s=.48
d.text(70,82,"Front elevation",15)
X=lambda x:70+s*x
Z=lambda z:405-s*z
for x in [0,960]: d.rect(X(x),Z(600),40*s,600*s)
for z in [100,360]:
    d.rect(X(40),Z(z+40),920*s,40*s)
    for x in [70,430,530,890]: d.rect(X(x),Z(z+80),40*s,40*s)
    for x in [79.5,539.5]: d.rect(X(x),Z(z+95),381*s,15*s,"#e8eef0")
d.poly([(X(-50),Z(625.1)),(X(1050),Z(625.1)),(X(1050),Z(626.1)),(X(-50),Z(626.1))])
d.hd(X(0),X(1000),439,Z(0),Z(0),"1000")
d.text(70,467,"Four 381 mm trays · two per level",12,DIM)
d.text(575,82,"Side elevation",15)
Y=lambda y:575+s*y
for y in [0,560]: d.rect(Y(y),Z(600),40*s,600*s)
for z in [100,360]:
    d.rect(Y(40),Z(z+40),520*s,40*s)
    d.rect(Y(0),Z(z+80),600*s,40*s)
    d.rect(Y(109.5),Z(z+95),381*s,15*s,"#e8eef0")
d.poly([(Y(0),Z(600)),(Y(600),Z(600)),(Y(600),Z(670)),(Y(0),Z(610))])
d.line(Y(-50),Z(625.1),Y(650),Z(695.1))
d.hd(Y(0),Y(600),439,Z(0),Z(0),"600")
d.text(575,467,"Roof slope 1:10 · rear high",12,DIM)
d.save("P09-rack-elevations.svg")

d=Sheet("P09 · Rack plan and bracing",595)
d.text(65,84,"Plan at lower tier",15)
s=.62
X=lambda x:65+s*x
Y=lambda y:460-s*y
d.rect(X(0),Y(600),620,372,"white")
for x in [0,960]:
    for y in [0,560]: d.rect(X(x),Y(y+40),40*s,40*s,FILL)
for y in [0,560]: d.rect(X(40),Y(y+40),920*s,40*s,FILL)
for x in [70,430,530,890]: d.rect(X(x),Y(600),40*s,600*s,"#c8dce5")
for x in [79.5,539.5]: d.rect(X(x),Y(490.5),381*s,381*s,"none",4,True)
d.hd(X(0),X(1000),500,Y(0),Y(0),"1000")
d.text(65,537,"Dashed outlines show purchased trays",13,DIM)
d.text(65,560,"Runner centers x=90, 450, 550, 910",13,DIM)
d.text(715,110,"Rear bracing",15)
d.rect(715,128,175,100,"white")
d.line(721,222,884,134); d.line(721,134,884,222)
d.text(715,255,"2 steel straps")
d.text(715,279,"Each end has an X")
d.text(715,303,"M6 through bolts")
d.text(715,327,"2 mm spacers under")
d.text(715,351,"outer diagonals")
d.text(715,400,"Post centers")
d.text(715,424,"Rear x=19, 981")
d.text(715,448,"Ends y=19, 581")
d.text(715,472,"See cut list for sizes")
d.save("P09-rack-plan.svg")

d=Sheet("P10 · Interchangeable screen frame",575)
d.text(70,82,"Plan · one ring",15)
s=1.35
X=lambda x:70+s*x
Y=lambda y:510-s*y
d.rect(X(0),Y(300),400*s,300*s)
d.rect(X(30),Y(270),340*s,240*s,"white")
for x in [50,150,250,350]:
    for y in [10,290]: d.circle(X(x),Y(y),3)
for x in [10,390]:
    for y in [100,200]: d.circle(X(x),Y(y),3)
d.hd(X(0),X(400),550,Y(0),Y(0),"400")
d.text(640,112,"Ring 400 × 300 × 8")
d.text(640,142,"Opening 340 × 240")
d.text(640,172,"12 × Ø4.5 holes")
d.text(640,202,"Mesh 370 × 270")
d.text(640,232,"Clamp between rings")
d.text(640,262,"2 rings per screen")
d.text(640,292,"See design for centers")
d.text(640,355,"Pan is purchased")
d.text(640,385,"Verify rim support")
d.save("P10-screen-frame.svg")

d=Sheet("P11 · Storage riser",480)
d.text(70,82,"Plan",15)
s=.7
X=lambda x:70+s*x
Y=lambda y:405-s*y
for y in [0,51,102,153,204,255,306,360]: d.rect(X(0),Y(y+40),800*s,40*s)
d.hd(X(0),X(800),440,Y(0),Y(0),"800")
d.text(665,112,"Slats 800 × 40 × 20")
d.text(665,142,"8 slats · 11–14 gaps")
d.text(665,172,"Depth 400")
d.text(665,202,"Top z=120")
d.text(665,252,"Bins Ø336 nominal")
d.text(665,282,"Two bins · centers 200, 600")
d.text(665,312,"Check actual bases")
d.text(70,82,"Plan",15)
d.save("P11-storage-riser.svg")

d=Sheet("P12 · Cold dosing board",555)
d.text(70,82,"Plan",15)
s=1.8
X=lambda x:70+s*x
Y=lambda y:490-s*y
d.rect(X(0),Y(220),300*s,220*s,FILL,11)
d.circle(X(65),Y(110),75*s/2)
d.circle(X(205),Y(110),95*s/2)
d.hd(X(0),X(300),520,Y(0),Y(0),"300")
d.text(650,120,"Board 300 × 220 × 12")
d.text(650,150,"Pockets 4 deep")
d.text(650,180,"Ø75 at (65,110)")
d.text(650,210,"Ø95 at (205,110)")
d.text(650,250,"Sealed containers only")
d.text(650,280,"Scale stays separate")
d.text(650,310,"Keep away from heat")
d.save("P12-cold-dosing-board.svg")

d=Sheet("P13 · Stainless drain cradle",600)
d.text(70,82,"Plan",15)
s=.85
X=lambda x:70+s*x
Y=lambda y:450-s*y
d.rect(X(0),Y(400),400*s,400*s)
d.circle(X(200),Y(200),135*s,"white")
d.hd(X(0),X(400),492,Y(0),Y(0),"400")
d.text(450,115,"Top plate 400 × 400 × 3")
d.text(450,145,"Opening Ø270 centered")
d.text(450,175,"4 legs · 25 square tube")
d.text(450,205,"Wall 2 · length 160")
d.text(450,235,"Feet 50 × 50 × 3")
d.text(450,265,"8 triangular gussets")
d.text(450,295,"Gussets 40 × 40 × 3")
d.text(450,335,"Pan ≤300 × 300 × 55")
d.text(450,365,"Basket body Ø≤260")
d.text(450,395,"Rim Ø≥300 and ≤390")
d.text(70,535,"Overall height 166. Anchor feet to a suitable bench.",13,DIM)
d.text(70,561,"Pan and basket dimensions are fit targets. Confirm actual equipment.",13,DIM)
d.save("P13-drain-cradle.svg")

d=Sheet("P14 · Mill mounting board",550)
d.text(70,82,"Plan · front edge at y=0",15)
s=1.05
X=lambda x:70+s*x
Y=lambda y:420-s*y
d.rect(X(0),Y(300),500*s,300*s,FILL,6)
d.rect(X(0),Y(80),500*s,80*s,"none",0,True)
d.rect(X(200),Y(70),100*s,70*s,"none",0,True)
for x in [25,475]:
    for y in [110,270]: d.circle(X(x),Y(y),4.5*s)
for x in [210,290]:
    for y in [10,60]: d.circle(X(x),Y(y),2.75*s)
d.hd(X(0),X(500),462,Y(0),Y(0),"500")
d.text(630,112,"Board 500 × 300 × 25")
d.text(630,142,"Bench edge at y=80")
d.text(630,172,"4 × Ø9 bench holes")
d.text(630,202,"4 × Ø5.5 plate holes")
d.text(630,232,"Backing plate 100 × 70 × 3")
d.text(630,262,"Mill clamps at front")
d.text(630,292,"Verify jaw reach and fit")
d.text(70,515,"Bench attachment and clamp fit require an actual mill and bench assessment.",13,DIM)
d.save("P14-mill-mount.svg")

d=Sheet("P15 · Water dosing cup",500)
d.text(70,82,"Plan",15)
s=3.8
X=lambda x:175+s*x
Y=lambda y:220-s*y
d.circle(X(0),Y(0),25*s,FILL)
d.rect(X(22),Y(8),91*s,16*s,FILL,25)
d.circle(X(0),Y(0),20*s,"white")
d.text(655,120,"Bore Ø40")
d.text(655,150,"Outer Ø50")
d.text(655,180,"Height 45")
d.text(655,210,"Bottom 5")
d.text(655,240,"Nominal 50.27 mL")
d.text(70,365,"Section through cup",15)
d.rect(100,385,110,99,FILL)
d.rect(111,385,88,88,"white")
d.text(340,415,"Bore depth 40")
d.text(340,445,"Calibrate with water by mass")
d.save("P15-water-cup.svg")

d=Sheet("P16 · Lift-off portion form",500)
d.text(70,82,"Plan",15)
s=4
X=lambda x:100+s*x
Y=lambda y:390-s*y
d.rect(X(0),Y(70),100*s,70*s,FILL,24)
d.rect(X(20),Y(55),60*s,40*s,"white",16)
d.hd(X(0),X(100),430,Y(0),Y(0),"100")
d.text(560,115,"Frame 100 × 70 × 20")
d.text(560,145,"Opening 60 × 40 · R4")
d.text(560,175,"Base 100 × 70 × 6")
d.text(560,205,"Nominal 47.73 mL")
d.text(560,235,"Weigh portions to calibrate")
d.text(560,265,"Lift frame vertically")
d.save("P16-portion-form.svg")

d=Sheet("P17 · Clean utensil rack",560)
d.text(70,82,"Plan · rod centerlines",15)
s=1.7
X=lambda x:85+s*x
Y=lambda y:465-s*y
for y in [0,40,110,180,220]: d.line(X(0),Y(y),X(300),Y(y))
for x in [0,30,90,150,210,270,300]: d.line(X(x),Y(0),X(x),Y(220))
for x in [30,90,150,210,270]:
    for y in [40,110,180]: d.circle(X(x),Y(y),5,FILL)
d.hd(X(0),X(300),505,Y(0),Y(0),"300")
d.text(650,115,"Width 220 centerline")
d.text(650,145,"All rods Ø6")
d.text(650,175,"15 pegs · 100 long")
d.text(650,205,"4 feet · 18 long")
d.text(650,235,"Weld and finish smooth")
d.text(650,265,"Use clean catch pan")
d.text(650,295,"Keep waste separate")
d.save("P17-clean-rack.svg")
