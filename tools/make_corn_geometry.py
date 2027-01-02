"""Procedural white-maize study meshes. Nominal shapes, not scans or measurements."""
from pathlib import Path
import json
import math
import random
import sys

ROOT = Path(__file__).resolve().parents[1]
TAU = 2 * math.pi


def signed_power(x, p):
    return math.copysign(abs(x) ** p, x)


def surface(rings, shades=None, close=True, double_sided=False):
    n = len(rings[0])
    vertices = [list(p) for ring in rings for p in ring]
    q = [v for row in shades for v in row] if shades else [1.] * len(vertices)
    faces = []
    for j in range(len(rings)-1):
        for i in range(n if close else n-1):
            a, b = j*n+i, j*n+(i+1) % n
            faces.extend(((a,b,b+n),(a,b+n,a+n)))
    if close:
        for j, reverse in ((0, True), (len(rings)-1, False)):
            c = len(vertices)
            vertices.append([sum(p[k] for p in rings[j])/n for k in range(3)])
            q.append(sum(q[j*n:(j+1)*n])/n)
            for i in range(n):
                a,b=j*n+i,j*n+(i+1)%n
                faces.append((c,b,a) if reverse else (c,a,b))
    return {"v": [[round(x,4) for x in p] for p in vertices], "f": faces,
            "q": [round(x,3) for x in q], "double": double_sided}


def kernel(dent=True, low=False, half=False, variant=0, medium=False):
    # x is radial distance from the pedicel, y is circumferential, z is axial.
    # Broad, rounded shoulders meet a shallow depression on a dent crown.
    profile = [(0,.48,.55),(.6,.72,.82),(1.8,1.5,1.5),(3.5,2.35,2.25),
               (5.5,3.05,2.75),(7.0,3.53,2.98),(7.85,3.65,2.93),
               (8.35,3.34,2.62),(8.62,2.65,2.0),(8.68,1.65,1.25),
               (8.69,.65,.52),(8.69,.04,.04)]
    if low:
        profile = [profile[i] for i in (0,2,4,6,8,10,11)]
    elif medium:
        profile = [profile[i] for i in (0,1,3,4,5,6,7,8,10,11)]
    n = 8 if low else (16 if medium else 24)
    if half:
        n = 5 if low else 13
    rings, shades = [], []
    for x, ry, rz in profile:
        ring, q = [], []
        for i in range(n):
            # Half section retains y >= 0 and exposes the longitudinal plane.
            a = math.pi*i/(n-1) if half else TAU*i/n
            y = ry*signed_power(math.sin(a), .50 if dent else .78)
            z = rz*signed_power(math.cos(a), .54 if dent else .82)
            crown = max(0., min(1., (x-7.5)/1.15))
            denting = ((.38+.12*variant) if dent else .07)*crown*math.exp(-((y/(1.1+.12*variant))**2+(z/2.5)**2))
            # Slight asymmetric crown and a flatter germ-facing side.
            xx = x-denting + (.08+.035*variant)*crown*(z/3)
            ring.append((xx,y,z))
            q.append((.62+.38*min(1.,x/4.0))*(1-.045*crown*math.exp(-((y/1.5)**2+(z/2.5)**2))))
        rings.append(ring)
        shades.append(q)
    mesh=surface(rings, shades, not half, half)
    mesh["f"]=[tuple(reversed(f)) for f in mesh["f"]]
    return mesh


def tip_taper(t):
    return max(0.,min(1.,(t-.86)/.14))


def bow(t):
    return (2.0*math.sin(math.pi*t)**2, .65*math.sin(2*math.pi*t))


def core_radius(t):
    return 10.6*(.90+.10*math.sin(math.pi*t))*(1-.58*t**5)*(1-.62*tip_taper(t)**1.4)


def cob(low=False, sliced=False):
    n = 16 if low else 64
    zs = [-86,-82,-75,-60,-40,-20,0,20,40,60,75,83,87]
    if sliced:
        zs=[-10,-8,0,8,10]
    rings, shades = [], []
    for z in zs:
        t = max(0.,min(1.,(z+86)/173))
        r = core_radius(t)
        if sliced:
            r=10.6
        ring,q=[],[]
        for i in range(n):
            a=TAU*i/n
            ridge=math.cos(14*a+.18*math.sin(z*.2))
            pits=math.cos(z*TAU/6.25)*.5+.5
            rr=r*(1+.035*ridge-.018*pits)
            bx,by=(0,0) if sliced else bow(t)
            ring.append((bx+rr*math.cos(a),by+rr*math.sin(a),z))
            q.append(.83+.10*ridge-.07*pits)
        rings.append(ring); shades.append(q)
    return surface(rings,shades)


def cob_sector(low=False):
    # A shallow radial section exposes the recessed sockets beneath the kernels.
    n=9 if low else 41
    zs=[-11,-6,0,6,11] if low else [-11+22*j/48 for j in range(49)]
    rings,shades=[],[]
    for z in zs:
        ring,q=[],[]
        for i in range(n):
            a=math.radians(-55+110*i/(n-1))
            ridge=math.cos(14*a)
            socket=(.5+.5*math.cos(14*a))**5*(.5+.5*math.cos(TAU*z/6.05))**4
            r=10.6*(1+.025*ridge-.07*socket)
            ring.append((r*math.cos(a),r*math.sin(a),z))
            q.append(.92+.045*ridge-.20*socket)
        for i in reversed(range(n)):
            a=math.radians(-55+110*i/(n-1));r=8.2
            ring.append((r*math.cos(a),r*math.sin(a),z));q.append(.78)
        rings.append(ring);shades.append(q)
    return surface(rings,shades,True,True)


def blade(opened=False, low=False):
    # A thin, curved leaf with a raised midrib and parallel venation.
    along=9 if low else 27
    across=5 if low else 19
    rings, shades=[],[]
    for j in range(along):
        t=j/(along-1)
        width=(.4+11.5*math.sin(math.pi*t)**.72)*(1-.25*t)
        if opened:
            z=-85-68*t+12*math.sin(math.pi*t)
            radius=10+55*math.sin(math.pi*t/2)
        else:
            z=-89+184*t
            radius=11+9*math.sin(math.pi*t)**.65-5*t**5
        ring,q=[],[]
        for i in range(across):
            u=2*i/(across-1)-1
            vein=math.cos(u*math.pi*8)
            x=radius-2.2*u*u+.75*math.exp(-u*u*45)+.12*vein
            y=width*u
            ring.append((x,y,z+.65*u*u))
            q.append(.83+.09*vein+.08*math.exp(-u*u*55))
        rings.append(ring);shades.append(q)
    return surface(rings,shades,False,True)


def stalk_leaf(low=False):
    along=8 if low else 25
    across=5 if low else 13
    rings,shades=[],[]
    for j in range(along):
        t=j/(along-1)
        x=86*t
        z=38*math.sin(math.pi*t*.83)-25*t*t
        width=.15+8*math.sin(math.pi*t)**.72
        row,q=[],[]
        for i in range(across):
            u=2*i/(across-1)-1
            row.append((x,3*math.sin(math.pi*t)+width*u,
                        z+1.8*abs(u)**.7+.12*math.cos(u*math.pi*6)))
            q.append(.87+.06*math.cos(u*math.pi*6)+.07*math.exp(-u*u*40))
        rings.append(row);shades.append(q)
    return surface(rings,shades,False,True)


def rod(profile, low=False):
    n=8 if low else 20
    rings=[]
    for z,x,rx,ry in profile:
        rings.append([(x+rx*math.cos(TAU*i/n),ry*math.sin(TAU*i/n),z) for i in range(n)])
    return surface(rings)


def lump(rx,ry,rz,seed,low=False,rough=.08,flat=False):
    rng=random.Random(seed)
    n=8 if low else 32
    count=5 if low else 15
    rings,shades=[],[]
    phase=rng.random()*TAU
    for j in range(count):
        a=-math.pi/2+.012+(math.pi-.024)*j/(count-1)
        ring,q=[],[]
        for i in range(n):
            b=TAU*i/n
            wobble=1+rough*(.55*math.sin(3*b+phase)*math.cos(a*3)+.3*math.cos(7*b-4*a))
            r=math.cos(a)**(.65 if flat else 1)
            x=rx*r*math.cos(b)*wobble
            y=ry*r*math.sin(b)*wobble
            z=rz*signed_power(math.sin(a),.65 if flat else 1)*wobble
            ring.append((x,y,z));q.append(.91+.07*math.cos(a)+.025*math.sin(5*b+a))
        rings.append(ring);shades.append(q)
    return surface(rings,shades)


def section_plane(scale=1., offset=-.035, low=False):
    # Longitudinal section in the x-z plane, facing negative y.
    outline=[(0,.52),(.6,.82),(1.8,1.5),(3.5,2.25),(5.5,2.75),(7.0,2.98),
             (7.85,2.93),(8.35,2.62),(8.62,2.0),(8.62,-2.0),(8.35,-2.62),
             (7.85,-2.93),(7.,-2.98),(5.5,-2.75),(3.5,-2.25),(1.8,-1.5),(.6,-.82),(0,-.52)]
    v=[(4.3+(x-4.3)*scale,offset,z*scale) for x,z in outline]
    v.append((4.3,offset,0))
    # Counterclockwise in x/z gives a negative-y normal.
    c=len(v)-1
    faces=[(c,(i+1)%c,i) for i in range(c)]
    return {"v":v,"f":faces,"q":[1.]*len(v),"double":True}


def make_meshes(low=False):
    return {
        "kernel":kernel(True,low,medium=True), "kernelB":kernel(True,low,variant=1,medium=True),
        "kernelC":kernel(True,low,variant=2,medium=True), "flint":kernel(False,low,medium=True),
        "kernelHi":kernel(True,low), "flintHi":kernel(False,low),
        "halfKernel":kernel(True,low,True), "halfFlint":kernel(False,low,True),
        "section":section_plane(1,-.02,low),
        "sectionInner":section_plane(.94,-.045,low),
        "germ":lump(1.8,.22,1.15,6,low,.04),
        "cob":cob(low), "cobSlice":cob(low,True), "cobSector":cob_sector(low),
        "pedicel":rod([(0,0,.6,.55),(.5,0,.8,.65),(1.2,0,.8,.7)],low),
        "leaf":blade(False,low), "openLeaf":blade(True,low), "stalkLeaf":stalk_leaf(low),
        "stalk":rod([(-160,-44,7,6),(-115,-43,7,6),(-90,-42,6,5),(-35,-41,6,5),(-30,-41,6.7,5.5),(25,-40,5,4.5),(30,-40,5.8,5),(90,-38,4,3.5),(115,-37,2,2)],low),
        "shank":rod([(-105,-42,3,3),(-100,-30,3.5,3),(-93,-18,4,3.5),(-85,0,4,3.5),(-80,0,3,3)],low),
        "fragment":lump(2.2,1.6,1.7,9,low,.30),
        "debris":lump(4,2.2,.8,3,low,.34),
        "dough":lump(36,27,13,42,low,.17,True),
        "portion":lump(24,24,8,13,low,.08,True),
        "doughSection":lump(30,21,11,16,low,.12,True),
        "drop":lump(1.2,1.2,1.8,20,low,.04),
        "silk":rod([(-6,0,.16,.16),(-3,.8,.13,.13),(0,1.4,.1,.1),(4,2,.04,.04)],low),
    }


def inst(shape,p=(0,0,0),r=(0,0,0),s=(1,1,1),mat="kernel",tone=1,motion=None):
    d={"shape":shape,"p":[round(x,4) for x in p],"r":[round(x,4) for x in r],
       "s":[round(x,4) for x in s],"mat":mat,"tone":round(tone,3)}
    if motion: d["motion"]=motion
    return d


def ear(husk=None, stalk=False, dry=False, damaged=False, flint=False):
    rng=random.Random(72)
    out=[inst("cob",mat="cob")]
    for row in range(28):
        z=-79+row*6.05
        t=(z+86)/173
        core=core_radius(t)
        radial=(.84+.16*math.sin(math.pi*t))*(1-.23*t**5)*(1-.46*tip_taper(t)**1.1)*(.97 if dry else 1)
        for col in range(12):
            count=12 if row<24 else (11,9,7,4)[row-24]
            if col>=count: continue
            a=360*col/count+2.6*math.sin(row*.30)+rng.uniform(-1.1,1.1)
            angle=math.radians(a)
            zz=z+(col%2-.5)*.9+rng.uniform(-.38,.38)
            radius=core-.25
            # Tangential width follows the local circumference.
            sy=(core+7.4*radial)*math.tan(math.pi/count)/3.65*.98*rng.uniform(.96,1.045)
            mat="damaged" if damaged and row in (11,12) and col in (1,2) else "kernel"
            if damaged and row==12 and col==3: continue
            shape="flint" if flint else rng.choices(["kernel","kernelB","kernelC"],[.55,.30,.15])[0]
            bx,by=bow(t)
            out.append(inst(shape,
                (bx+radius*math.cos(angle),by+radius*math.sin(angle),zz),
                (rng.uniform(-3.2,3.2),rng.uniform(-1.8,1.8),a),
                (radial*rng.uniform(.98,1.02),sy, rng.uniform(.99,1.025)),mat,
                rng.uniform(.94,1.035)))
    if husk:
        for a in range(0,360,60):
            out.append(inst("openLeaf" if husk=="open" else "leaf",r=(0,0,a),
                            mat="dryHusk" if dry else "husk",tone=rng.uniform(.93,1.06)))
        if husk=="open":
            for a in range(0,360,45):
                out.append(inst("silk",(2*math.cos(math.radians(a)),2*math.sin(math.radians(a)),87),
                                (20,25,a),mat="silk"))
    if stalk:
        out.extend([inst("stalk",mat="stalk"),inst("shank",mat="stalk")])
        for z,a in [(-35,160),(25,220),(85,120)]:
            out.append(inst("stalkLeaf",(-41,0,z),r=(0,0,a),mat="stalk"))
    return out


def pile(seed,count=45,kind="kernel",swollen=1,debris=False):
    rng=random.Random(seed)
    out=[]
    # Overlapping layers create a loose heap without a uniform scatter.
    for i in range(count):
        a=rng.random()*TAU
        r=math.sqrt(rng.random())
        x,y=40*r*math.cos(a),31*r*math.sin(a)
        z=(1-r*r)*rng.uniform(0,9)+rng.uniform(-1,1)
        shape="debris" if debris and i%9==0 else kind
        mat="debris" if shape=="debris" else ("fragment" if kind=="fragment" else "kernel")
        size=swollen*rng.uniform(.89,1.09)
        out.append(inst(shape,(x,y,z),(rng.uniform(-85,85),rng.uniform(-32,32),rng.uniform(0,360)),
                        (size,size,size),mat,rng.uniform(.94,1.04)))
    return out


def shifted(parts, pos, scale=1):
    return [{**p,"p":[round(pos[i]+p["p"][i]*scale,4) for i in range(3)],
             "s":[round(x*scale,4) for x in p["s"]]} for p in parts]


def build():
    scenes={}
    scenes["M00"]={"overview":ear("open",True),"detail":ear(dry=True)}
    scenes["M01"]={"overview":ear("open",True),"detail":ear("open",True)}
    scenes["M02"]={"overview":shifted(ear("closed"),(-24,0,0),.72)+shifted(ear("closed"),(24,0,8),.72),
                    "detail":ear("closed")}
    scenes["M03"]={"overview":ear("open"),"detail":ear(dry=True)}
    scenes["M04"]={"overview":ear(dry=True,damaged=True),"detail":pile(4,kind="kernel",debris=True)}
    scenes["M05"]={"overview":ear(dry=True),"detail":pile(5)}
    scenes["M06"]={"overview":ear(dry=True)+shifted(pile(6,14),(43,0,-65),.8),
        "detail":[inst("cobSector",mat="cob"),inst("kernel",(12.1,0,0),mat="kernel",motion="loaded"),
                  inst("pedicel",(10.5,0,0),r=(0,90,0),s=(1,1,1.35),mat="root",motion="root"),
                  inst("kernel",(10.7,0,-6),mat="kernel",tone=.97),
                  inst("kernel",(10.7,0,6),mat="kernel",tone=1.02),
                  inst("kernel",(7.2,7.2,0),r=(0,0,45),mat="kernel")]}
    scenes["M07"]={"overview":pile(7,50,debris=True),"detail":pile(71,16)}
    scenes["M08"]={"overview":pile(8,70),"detail":pile(81,18)}
    scenes["M09"]={"overview":pile(9,40,swollen=1.15),"detail":[inst("halfKernel",s=(1.15,)*3,mat="kernel"),
         inst("section",s=(1.15,)*3,mat="pericarp"),inst("sectionInner",s=(1.15,)*3,mat="endosperm"),
         inst("germ",(3.0,-.08,-.3),mat="germ")]}
    scenes["M10"]={"overview":pile(10,42,swollen=1.17),"detail":pile(101,16,swollen=1.17)}
    scenes["M11"]={"overview":pile(11,90,"fragment",.85),"detail":pile(111,24,"fragment",.85)}
    scenes["M12"]={"overview":[inst("dough",mat="dough")],"detail":[inst("doughSection",mat="dough")]}
    scenes["M13"]={"overview":[inst("portion",(-27,0,0),mat="dough"),inst("portion",(27,0,0),mat="dough",tone=.98)],
                    "detail":[inst("portion",mat="dough")]}
    scenes["M14"]={"overview":pile(14,35,"fragment",.75,True),"detail":pile(141,15,"fragment",.75,True)}
    cut=[inst("halfKernel",mat="pericarp"),inst("section",mat="pericarp"),
         inst("sectionInner",mat="endosperm"),inst("germ",(3.0,-.08,-.35),mat="germ")]
    for key,scene in scenes.items():
        scene["kernel"]=cut if key not in ("M12","M13","M14") else scene["detail"]
    return {"units":"nominal mm, illustrative white maize","meshes":make_meshes(),
            "lod":make_meshes(True),"scenes":scenes}


content=json.dumps(build(),separators=(",",":"))+"\n"
target=ROOT/"web/corn/geometry.json"
if "--check" in sys.argv:
    if not target.exists() or target.read_text()!=content:
        raise SystemExit("Corn geometry is out of date")
else:
    target.write_text(content)
