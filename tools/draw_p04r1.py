"""Dimensioned R1 interface drawing. All dimensions are nominal millimetres."""
from pathlib import Path
import sys
root = Path(__file__).resolve().parents[1]
# Cross section uses 5 px/mm. Axial view uses 4 px/mm.
s = ['<svg xmlns="http://www.w3.org/2000/svg" width="820" height="485" viewBox="0 0 820 485" role="img">',
     '<title>P04 R1 small-bore sheller interfaces</title>',
     '<rect width="820" height="485" fill="white"/>',
     '<defs><marker id="a" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 1 L7 4 L0 7Z" fill="#126883"/></marker></defs>',
     '<g font-family="Arial,sans-serif" fill="#193044">']
def label(x,y,t,size=14,anchor="start",color="#193044"):
    s.append(f'<text x="{x}" y="{y}" font-size="{size}" text-anchor="{anchor}" fill="{color}">{t}</text>')
def line(x,y,X,Y,dim=False):
    extra=' marker-start="url(#a)" marker-end="url(#a)"' if dim else ''
    s.append(f'<line x1="{x}" y1="{y}" x2="{X}" y2="{Y}" stroke="#126883" stroke-width="1.3"{extra}/>')
def rect(x,y,w,h,c):
    s.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}" stroke="#193044" stroke-width="1.5"/>')
label(24,30,"P04 R1 | Small-bore sheller",20)
label(24,52,"CONCEPT / dimensions in mm / untested",12,color="#126883")
label(80,82,"End view",15)
# 38.1 outer, 34.1 inner and 26.1 crown opening.
cx,cy,scale=190,220,5
for size,r,col in [(38.1,3.5,"#cbdde5"),(34.1,1.5,"white")]:
    z=size*scale
    s.append(f'<rect x="{cx-z/2}" y="{cy-z/2}" width="{z}" height="{z}" rx="{r*scale}" fill="{col}" stroke="#193044" stroke-width="1.6"/>')
for x,y,w,h in [(cx-25,cy-85.25,50,20),(cx-25,cy+65.25,50,20),
                (cx-85.25,cy-25,20,50),(cx+65.25,cy-25,20,50)]:
    rect(x,y,w,h,"#b9d5df")
line(124.75,220,255.25,220,True)
label(190,211,"26.1",13,"middle","#126883")
line(94.75,315.25,94.75,345);line(285.25,315.25,285.25,345)
line(94.75,340,285.25,340,True);label(190,333,"38.1",13,"middle","#126883")
label(375,82,"Axial tube face",15)
rect(385,128,300,152,"#e4eef2")
for x in [507,563]:
    s.append(f'<circle cx="{x}" cy="204" r="9" fill="white" stroke="#193044" stroke-width="1.5"/>')
line(385,280,385,315);line(685,280,685,315);line(385,310,685,310,True)
label(535,303,"75",13,"middle","#126883")
line(507,190,507,112);line(563,190,563,112);line(507,118,563,118,True)
label(535,109,"14",13,"middle","#126883")
label(375,350,"Two Ø4.5 holes per face, centered on each face.",13)
label(375,371,"Hole centers 30.5 and 44.5 from one end.",13)
label(24,405,"Tube wall 2.0 nominal. Bare inner flats 34.1. Four 4 mm teeth use the R0 profile.",14)
label(24,429,"Measure the actual tube and hardware. Confirm corner radii, screw seating and tooth retention.",13)
label(24,453,"End view is schematic. Tooth ramp and fastener details are in the R0 tooth drawing.",13)
s.append("</g></svg>")
content="\n".join(s)+"\n"
p=root/"drawings/P04R1-small-bore.svg"
if "--check" in sys.argv:
    if not p.exists() or p.read_text()!=content: raise SystemExit("R1 drawing is out of date")
else: p.write_text(content)
