"""Check the nominal DXF outline bounds and hole count of the field parts."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
for name, bounds in [
    ("models/P05/tongue-profile.dxf", (48,108,-8,8)),
    ("models/P06/lever-profile.dxf", (-130,70,-30,43)),
]:
    lines = (ROOT / name).read_text().splitlines()
    if len(lines) % 2:
        raise SystemExit(f"{name}: incomplete DXF group")
    pairs = [(lines[i].strip(),lines[i+1].strip()) for i in range(0,len(lines),2)]
    start = next(i for i in range(len(pairs)-1)
                 if pairs[i] == ("2","ENTITIES")) + 1
    entities = []
    current = None
    for code, value in pairs[start:]:
        if code == "0":
            if current is not None:
                entities.append(current)
            if value == "ENDSEC":
                break
            current = {"kind":value}
        elif current is not None:
            current[code] = value
    if not entities or any(e["kind"] != "LINE" for e in entities):
        raise SystemExit(f"{name}: expected line entities")
    xs = [float(e[c]) for e in entities for c in ("10","11")]
    ys = [float(e[c]) for e in entities for c in ("20","21")]
    actual = min(xs),max(xs),min(ys),max(ys)
    if any(abs(a-b) > 0.02 for a,b in zip(actual,bounds)):
        raise SystemExit(f"{name}: bounds {actual} differ from {bounds}")
    adjacency = {}
    for entity in entities:
        a = tuple(round(float(entity[c]),4) for c in ("10","20"))
        b = tuple(round(float(entity[c]),4) for c in ("11","21"))
        adjacency.setdefault(a,[]).append(b)
        adjacency.setdefault(b,[]).append(a)
    if any(len(neighbors) != 2 for neighbors in adjacency.values()):
        raise SystemExit(f"{name}: open or branching contour")
    remaining = set(adjacency)
    contours = 0
    while remaining:
        contours += 1
        stack = [remaining.pop()]
        while stack:
            for point in adjacency[stack.pop()]:
                if point in remaining:
                    remaining.remove(point)
                    stack.append(point)
    if contours != 3:
        raise SystemExit(f"{name}: expected an outline and two holes, found {contours}")
    print(f"OK {name} bounds {actual} mm, {contours} closed contours")
