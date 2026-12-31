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

d=Sheet("P05 · Palm husker",565)
d.text(100,78,"Plan view")
x=lambda v: 100+5*v
y=lambda v: 200-5*v
d.s.append('<path d="M340 160 H540 L625 185 A15 15 0 0 1 625 215 L540 240 H340 Z" fill="#e4ab58" stroke="#193044" stroke-width="1.4"/>')
d.rect(x(0),y(21),400,210,FILL,15)
for cy in [-14.5,14.5]:
    d.rect(x(16),y(cy+2),110,20,"white",10)
for cx in [56,70]:
    d.circle(x(cx),y(0),23.75)
    d.circle(x(cx),y(0),11.25)
d.line(x(48),y(8),x(80),y(8),dash=True)
d.line(x(48),y(-8),x(80),y(-8),dash=True)
d.hd(x(0),x(80),330,y(-21),y(-21),"80")
d.hd(x(0),x(108),363,y(-21),y(0),"108")
d.text(680,125,"Body 80 × 42 × 12",15)
d.text(680,150,"2 slots 22 × 4")
d.text(680,175,"Slot centers x=27, y=±14.5")
d.text(680,200,"Screws x=56 and 70")
d.text(680,225,"Top recess Ø9.5 × 3.5")
d.text(680,250,"Tongue 3.175 thick")
d.text(100,403,"Side view")
d.rect(x(48),474.125,300,15.875,"#e4ab58")
d.rect(x(0),414.125,400,60,FILL,4)
d.line(x(0),490,x(108),490)
d.text(680,430,"Tongue under body")
d.text(680,455,"Round tip and edges")
d.text(680,480,"Strap omitted")
d.text(24,540,"Datum x=0 at the back of the grip. Steel tongue starts at x=48 and ends at x=108.",12,DIM)
d.save("P05-palm-husker.svg")

profile=[(-130,-30),(-130,-17),(-40,-9),(-22,8),(-12,13),(8,14),(27,15),
         (44,43),(70,43),(70,25),(47,25),(31,3),(14,-11),(-12,-13),(-40,-21)]
def mapped(points, ox, oy, scale, mirror=False):
    return [(ox+scale*x,oy+scale*y*(1 if mirror else -1)) for x,y in points]

d=Sheet("P06 · Lever plate",445)
d.text(80,78,"One plate · cut two identical pieces")
ox,oy,k=450,235,2.8
d.poly(mapped(profile,ox,oy,k))
d.circle(ox,oy,5.1*k)
d.circle(ox+57*k,oy-32*k,3.25*k)
d.hd(ox-130*k,ox+70*k,362,oy+30*k,oy-25*k,"200")
d.text(710,120,"Plate thickness 4.7625")
d.text(710,145,"Pivot Ø10.2")
d.text(710,170,"Pad bolt Ø6.5")
d.text(710,195,"Pad center 57, 32")
d.text(710,220,"Pivot at 0, 0")
d.text(710,245,"Overall height 73")
d.text(24,418,"Use the DXF for the outline. Verify 200 mm overall after import. Round exposed edges.",12,DIM)
d.save("P06-lever.svg")

d=Sheet("P06 · Reference assembly",445)
ox,oy,k=450,245,2.6
d.text(80,79,"Plan view at 0° · opposite plates are stacked")
d.poly(mapped(profile,ox,oy,k),FILL)
d.poly(mapped(profile,ox,oy,k,True),"#e4ab58")
d.circle(ox,oy,5.1*k,"#b8d4de")
for sign in [-1,1]:
    d.circle(ox+57*k,oy+sign*32*k,9*k,"#687b84")
    d.circle(ox+57*k,oy+sign*32*k,3.25*k,"white")
xpad=ox+57*k
d.line(xpad,oy-23*k,665,oy-23*k)
d.line(xpad,oy+23*k,665,oy+23*k)
d.line(660,oy-23*k,660,oy+23*k,True)
d.text(670,oy+4,"46 nominal",13,DIM)
d.text(710,110,"Rubber pads Ø18")
d.text(710,135,"Two plates, 4.76 each")
d.text(710,160,"1 mm spacer gap")
d.text(710,185,"M8 pivot sleeve")
d.text(710,210,"M6 pad bolts")
d.text(24,420,"No physical angle stop is included. Pad gap varies with lever angle and rubber compression.",12,DIM)
d.save("P06-assembly.svg")
