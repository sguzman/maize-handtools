"""Generate illustrative, unmeasured maize meshes and stage assemblies."""
from pathlib import Path
import json
import math
import random
import sys

ROOT = Path(__file__).resolve().parents[1]
meshes = {}
scenes = {}
N = 10


def loft(name, rings, closed=True):
    """Each ring is a list of 3D vertices. Cap both ends for a closed solid."""
    vertices = [list(p) for ring in rings for p in ring]
    n = len(rings[0])
    faces = []
    for j in range(len(rings) - 1):
        for i in range(n):
            a, b = j * n + i, j * n + (i + 1) % n
            faces.extend([[a, b, b + n], [a, b + n, a + n]])
    if closed:
        for j, reverse in ((0, True), (len(rings) - 1, False)):
            center = [sum(p[k] for p in rings[j]) / n for k in range(3)]
            c = len(vertices)
            vertices.append(center)
            for i in range(n):
                a, b = j * n + i, j * n + (i + 1) % n
                faces.append([c, b, a] if reverse else [c, a, b])
    meshes[name] = {"v": [[round(x, 4) for x in p] for p in vertices], "f": faces}


def ring_z(z, x, y, rx, ry, n=N):
    return [(x + rx * math.cos(2 * math.pi * i / n),
             y + ry * math.sin(2 * math.pi * i / n), z) for i in range(n)]


def ring_x(x, ry, rz, half=False):
    if half:
        # A closed half-section with a flat cut at y=0.
        return [(x, ry * math.sin(math.pi * i / N),
                 rz * math.cos(math.pi * i / N)) for i in range(N + 1)]
    return [(x, ry * math.cos(2 * math.pi * i / N),
             rz * math.sin(2 * math.pi * i / N)) for i in range(N)]


kernel = [(0, .45, .65), (.35, .8, 1.1), (1.2, 1.65, 2.0),
          (2.7, 2.45, 3.05), (4.2, 2.3, 3.2), (5.1, 1.45, 2.1), (5.4, .18, .3)]
loft("kernel", [ring_x(x, y, z) for x, y, z in kernel])
loft("halfKernel", [ring_x(x, y, z, True) for x, y, z in kernel])
loft("pedicel", [ring_x(x, r, r * .85) for x, r in
                 [(0, 1.0), (.35, .8), (.85, .6), (1.25, .55)]])
loft("cob", [ring_z(z, 0, 0, r, r, 16) for z, r in
             [(-80, 5), (-73, 8.5), (-55, 10.2), (-20, 11), (20, 10.8),
              (55, 9.8), (72, 7.4), (80, 3)]])
loft("cobSlice", [ring_z(z, 0, 0, 8, 8, 16) for z in [-8, 8]])
loft("stalk", [ring_z(z, x, 0, r, r * .8) for z, x, r in
               [(-140, -18, 8), (-100, -17, 7), (-45, -15, 6), (15, -13, 5), (60, -12, 4)]])
loft("leaf", [ring_z(z, x, 0, t, w) for z, x, t, w in
              [(-85, 5, .3, 1), (-72, 12, .5, 5), (-48, 17, .7, 8),
               (-10, 18, .7, 9), (30, 17, .6, 8), (60, 12, .5, 5),
               (79, 4, .25, .5)]])
loft("openLeaf", [ring_z(z, x, 0, t, w) for z, x, t, w in
                  [(-85, 5, .3, 1), (-72, 13, .5, 5), (-48, 25, .7, 8),
                   (-10, 38, .7, 9), (30, 52, .6, 8), (60, 63, .5, 5),
                   (79, 70, .25, .5)]])
# Rounded, slightly irregular generic solids for germ, fragments and dough.
rng = random.Random(41)
def blob(name, rx, ry, rz, rough=0):
    rings = []
    for j in range(9):
        a = -math.pi / 2 + .025 + (math.pi - .05) * j / 8
        ring = []
        for i in range(14):
            b = 2 * math.pi * i / 14
            d = 1 + rough * (2 * rng.random() - 1)
            ring.append((rx * math.cos(a) * math.cos(b) * d,
                         ry * math.cos(a) * math.sin(b) * d,
                         rz * math.sin(a) * d))
        rings.append(ring)
    loft(name, rings)

blob("germ", 1.8, .28, 2.0)
blob("fragment", 2.3, 1.7, 2.0, .35)
blob("dough", 35, 26, 12, .045)
blob("portion", 24, 24, 12, .035)
blob("drop", 1.8, 1.8, 2.6)
blob("debris", 4.5, 2.5, 1.0, .4)

def instance(shape, pos=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), mat="kernel", motion=None):
    d = {"shape": shape, "p": list(pos), "r": list(rot), "s": list(scale), "mat": mat}
    if motion:
        d["motion"] = motion
    return d


def ear(husk=None, stalk=False, dry=False, damaged=False):
    out = [instance("cob", mat="cob")]
    for row in range(16):
        z = -70 + row * 140 / 15
        # Approximation to the cob loft, with smaller kernels near the tips.
        radius = 11 - 3.0 * (abs(z) / 80) ** 3
        size = (1 - .22 * (abs(z) / 80) ** 3) * (.97 if dry else 1)
        for col in range(12):
            a = 30 * col + .7 * math.sin(row * .7)
            rad = math.radians(a)
            out.append(instance("pedicel", (radius * math.cos(rad), radius * math.sin(rad), z),
                                (0, 0, a), (size, size, size), "root"))
            mat = "damaged" if damaged and row == 7 and col in (0, 1, 2) else "kernel"
            out.append(instance("kernel", ((radius + .85 * size) * math.cos(rad),
                                           (radius + .85 * size) * math.sin(rad), z),
                                (0, 0, a), (size, size, size), mat))
    if husk:
        for a in range(0, 360, 60):
            out.append(instance("openLeaf" if husk == "open" else "leaf",
                                rot=(0, 0, a), mat="husk"))
    if stalk:
        out.append(instance("stalk", (0, 0, 0), mat="stalk"))
    return out


def transform_scene(parts, pos=(0, 0, 0), scale=1):
    # Uniform scale and translation preserve the component orientation.
    return [{**p, "p": [round(pos[i] + p["p"][i] * scale, 4) for i in range(3)],
             "s": [round(x * scale, 4) for x in p["s"]]} for p in parts]


def pile(seed, count=30, swollen=1, kind="kernel", debris=False):
    r = random.Random(seed)
    out = []
    for i in range(count):
        x, y = r.uniform(-33, 33), r.uniform(-23, 23)
        z = (1 - min(1, (x / 40) ** 2 + (y / 32) ** 2)) * r.uniform(0, 7)
        sc = swollen * r.uniform(.87, 1.1)
        shape = "debris" if debris and i % 7 == 0 else kind
        mat = "debris" if shape == "debris" else ("fragment" if kind == "fragment" else "kernel")
        out.append(instance(shape, (x, y, z), (r.uniform(-25, 25), r.uniform(-15, 15), r.uniform(0, 360)),
                            (sc, sc, sc), mat))
    return out

scenes["M00"] = {"overview": ear("closed", stalk=True), "detail": ear()}
scenes["M01"] = {"overview": ear("closed"), "detail": ear("open")}
scenes["M02"] = {"overview": transform_scene(ear("closed"), (-23, 0, 0), .72)
                + transform_scene(ear("closed"), (23, 0, 8), .72),
                "detail": ear("closed")}
scenes["M03"] = {"overview": ear("open"), "detail": ear()}
scenes["M04"] = {"overview": ear(damaged=True), "detail": pile(4, debris=True)}
scenes["M05"] = {"overview": ear(dry=True), "detail": pile(5)}
scenes["M06"] = {"overview": ear(dry=True) + transform_scene(pile(6, 16), (39, 0, -65), .8),
                "detail": [
                    instance("cobSlice", mat="cob"),
                    instance("kernel", (9.05, 0, 0), mat="kernel", motion="loaded"),
                    instance("pedicel", (7.8, 0, 0), mat="root", motion="root"),
                    instance("kernel", (8.6, 0, -7), mat="kernel"),
                    instance("kernel", (8.6, 0, 7), mat="kernel"),
                    instance("kernel", (5.8, 5.8, 0), (0, 0, 45), mat="kernel")
                ]}
scenes["M07"] = {"overview": pile(7, debris=True), "detail": pile(71)}
scenes["M08"] = {"overview": pile(8, 48), "detail": pile(81, 10)}
scenes["M09"] = {"overview": pile(9, 32, 1.18), "detail": [
    instance("halfKernel", scale=(1.18, 1.18, 1.18), mat="kernel"),
    instance("germ", (2.1, -.12, -.6), scale=(1.18, 1, 1.18), mat="germ")] }
scenes["M10"] = {"overview": pile(10, 30, 1.18), "detail": pile(101, 10, 1.18)}
scenes["M11"] = {"overview": pile(11, 80, .65, "fragment"), "detail": pile(111, 20, .65, "fragment")}
scenes["M12"] = {"overview": [instance("dough", mat="dough")],
                "detail": pile(12, 55, .45, "fragment")}
scenes["M13"] = {"overview": [instance("portion", (-24, 0, 0), mat="dough"),
                              instance("portion", (27, 0, 0), mat="dough")],
                "detail": [instance("portion", mat="dough")]}
scenes["M14"] = {"overview": pile(14, 32, .65, "fragment", debris=True),
                "detail": pile(141, 12, .65, "fragment", debris=True)}

# A separate cutaway is available for every stage where a single kernel matters.
cut = [instance("halfKernel", mat="pericarp"),
       instance("halfKernel", (.12, -.02, 0), scale=(.96, 1, .91), mat="endosperm"),
       instance("germ", (1.8, -.12, -.6), mat="germ")]
for scene in scenes.values():
    scene["kernel"] = cut

content = json.dumps({"units": "illustrative mm", "meshes": meshes, "scenes": scenes},
                     separators=(",", ":")) + "\n"
target = ROOT / "web/corn/geometry.json"
if "--check" in sys.argv:
    if not target.exists() or target.read_text() != content:
        raise SystemExit("Corn geometry is out of date")
else:
    target.write_text(content)
