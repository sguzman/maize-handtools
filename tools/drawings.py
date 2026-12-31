"""Generate the dimensioned concept SVGs in drawings/ using only the standard library."""
from pathlib import Path
from html import escape
import sys

ROOT = Path(__file__).resolve().parents[1]
INK = "#193044"
DIM = "#126883"
FILL = "#e4eef2"

class Drawing:
    def __init__(self, title, height):
        self.parts = [f'<svg xmlns="http://www.w3.org/2000/svg" width="820" height="{height}" viewBox="0 0 820 {height}" role="img">',
                      f'<title>{escape(title)}</title>',
                      '<defs><marker id="arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 1 L7 4 L0 7 Z" fill="#126883"/></marker></defs>',
                      f'<rect width="820" height="{height}" fill="#fff"/>',
                      '<g font-family="Arial, sans-serif">']
        self.label(24, 30, title, 20)
        self.label(24, 51, "CONCEPT  /  dimensions in mm  /  untested", 12, DIM)

    def line(self, x1, y1, x2, y2, color=INK, extra=""):
        self.parts.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="1.3" {extra}/>')

    def shape(self, points, fill=FILL):
        p = " ".join(f"{x},{y}" for x,y in points)
        self.parts.append(f'<polygon points="{p}" fill="{fill}" stroke="{INK}" stroke-width="1.6" stroke-linejoin="round"/>')

    def rect(self, x, y, w, h, fill=FILL, r=0):
        self.parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{INK}" stroke-width="1.6"/>')

    def label(self, x, y, s, size=14, color=INK, anchor="start"):
        self.parts.append(f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" text-anchor="{anchor}">{escape(str(s))}</text>')

    def hd(self, x1, x2, y, base1, base2, label):
        self.line(x1, base1, x1, y-5, DIM)
        self.line(x2, base2, x2, y-5, DIM)
        self.line(x1, y, x2, y, DIM, 'marker-start="url(#arr)" marker-end="url(#arr)"')
        self.label((x1+x2)/2, y-7, label, 13, DIM, "middle")

    def vd(self, y1, y2, x, base1, base2, label):
        self.line(base1, y1, x+5, y1, DIM)
        self.line(base2, y2, x+5, y2, DIM)
        self.line(x, y1, x, y2, DIM, 'marker-start="url(#arr)" marker-end="url(#arr)"')
        self.label(x+8, (y1+y2)/2+4, label, 13, DIM)

    def save(self, name):
        self.parts.append('</g></svg>')
        path = ROOT / "drawings" / name
        content = "\n".join(self.parts) + "\n"
        if "--check" in sys.argv:
            if not path.exists() or path.read_text() != content:
                raise SystemExit(f"Drawing is out of date: {name}")
        else:
            path.write_text(content)

d=Drawing("P01  |  Ear grip", 465)
d.label(80, 75, "Side view", 14)
d.rect(80,110,180,60)
d.rect(140,170,60,200,r=10)
d.rect(145,110,50,60,"#b9d5df")
d.line(170,170,170,370,DIM,'stroke-dasharray="5 4"')
d.hd(80,260,94,110,110,"90")
d.vd(170,370,285,200,200,"100")
d.hd(140,200,405,370,370,"Ø30")
d.label(445,75,"End view of block",14)
d.shape([(455,110),(478,110),(510,142),(542,110),(565,110),(565,170),(455,170)])
d.hd(455,565,210,170,170,"55")
d.hd(478,542,94,110,110,"32")
d.vd(110,142,600,565,510,"16")
d.label(455,245,"90° V groove")
d.label(455,270,"Strap wraps around ear and block.")
d.label(455,295,"Shaded band shows strap position.")
d.label(455,320,"Handle uses a blind M6 insert.")
d.label(24,447,"Views omit the ear and buckle. Round exposed edges. Verify fit before fabrication.",12,DIM)
d.save("P01.svg")

d=Drawing("P02  |  Husk opener", 410)
d.label(80,75,"Side view",14)
d.shape([(80,112),(300,112),(300,128),(380,133),(380,139),(300,144),(300,160),(80,160)])
d.hd(80,380,97,112,133,"150")
d.vd(112,160,410,300,300,"24")
d.label(470,123,"Wedge base thickness 8")
d.label(470,145,"Tip thickness 3, edge R1.5")
d.label(80,203,"Top view",14)
d.shape([(80,228),(300,228),(300,242),(380,254),(380,266),(300,278),(300,292),(80,292)])
d.hd(80,300,325,292,292,"110")
d.hd(300,380,325,278,266,"40")
d.vd(228,292,410,300,300,"32")
d.label(470,246,"Wedge width at base 18")
d.label(470,270,"Tip width 6")
d.label(24,391,"One-piece field tool. Round grip edges and transitions. Start under an already loosened leaf.",12,DIM)
d.save("P02.svg")

d=Drawing("P03  |  Rubbing board", 485)
d.label(80,75,"Top view",14)
d.rect(80,100,560,180)
for i in range(16):
    d.rect(80+2*(30+15*i)-5,120,10,140,"#b9d5df",r=5)
d.vd(100,280,48,80,80,"90")
d.label(80,307,"16 ribs, 5 wide, 70 long, 15 pitch. First center 30 from end.")
d.label(80,335,"Side view",14)
d.rect(80,382,560,24)
for i in range(16):
    d.rect(80+2*(30+15*i)-5,376,10,6,"#b9d5df",r=2)
d.hd(80,640,443,406,406,"280")
d.vd(376,406,670,640,640,"15")
d.label(24,471,"Base thickness 12. Rib height 3. Round crowns and ends. Dimensions govern over appearance.",12,DIM)
d.save("P03.svg")

d=Drawing("P03  |  Assembly layout", 535)
d.label(70,75,"Top view of nominal pan envelope",14)
d.rect(70,100,640,360,"#f7fafb",r=8)
d.rect(110,100,50,360,"#cbdde5")
d.rect(620,100,50,360,"#cbdde5")
d.rect(110,190,560,180,FILL)
for i in range(16):
    d.rect(110+2*(30+15*i)-5,210,10,140,"#b9d5df",r=5)
for x in [135,645]:
    d.parts.append(f'<circle cx="{x}" cy="280" r="5" fill="#fff" stroke="{INK}" stroke-width="1.6"/>')
d.hd(70,710,92,100,100,"320")
d.vd(100,460,730,710,710,"180")
d.label(110,147,"Crossbar",13)
d.label(620,147,"Crossbar",13)
d.label(390,161,"Open side for kernels",14,DIM,"middle")
d.label(390,420,"Open side for kernels",14,DIM,"middle")
d.label(24,495,"Pan depth 70 nominal. Bolt centers are 12.5 from each board end, centered across its width.",12,DIM)
d.label(24,514,"Clamp the crossbars and pan to a stable setup. Adapt to the actual rim and bench.",12,DIM)
d.save("P03-assembly.svg")
