"""Check binary STL topology and basic geometry. This does not validate engineering fit."""
from pathlib import Path
from collections import Counter
import math
import struct

ROOT = Path(__file__).resolve().parents[1]
files = sorted((ROOT / "models").rglob("*.stl"))
if not files:
    raise SystemExit("No STL meshes found")

for path in files:
    data = path.read_bytes()
    if len(data) < 84:
        raise SystemExit(f"{path}: truncated STL")
    count = struct.unpack_from("<I", data, 80)[0]
    if count == 0 or len(data) != 84 + 50 * count:
        raise SystemExit(f"{path}: invalid binary STL size")
    edges, directed, parent = Counter(), Counter(), {}
    points = set()

    def root(point):
        parent.setdefault(point, point)
        while parent[point] != point:
            parent[point] = parent[parent[point]]
            point = parent[point]
        return point

    for i in range(count):
        values = struct.unpack_from("<12fH", data, 84 + 50*i)
        tri = [tuple(values[k:k+3]) for k in (3, 6, 9)]
        if len(set(tri)) != 3 or not all(math.isfinite(v) for p in tri for v in p):
            raise SystemExit(f"{path}: invalid triangle")
        points.update(tri)
        for a, b in zip(tri, tri[1:] + tri[:1]):
            edges[tuple(sorted((a, b)))] += 1
            directed[a, b] += 1
            parent[root(a)] = root(b)
    if any(n != 2 for n in edges.values()):
        raise SystemExit(f"{path}: non-manifold or open edge")
    if any(directed[a, b] != directed[b, a] for a, b in edges):
        raise SystemExit(f"{path}: inconsistent triangle orientation")
    if len({root(p) for p in points}) != 1:
        raise SystemExit(f"{path}: disconnected components")
    bounds = [max(p[i] for p in points)-min(p[i] for p in points) for i in range(3)]
    print(f"OK {path.relative_to(ROOT)}  {count} triangles  "
          f"{' x '.join(f'{v:.2f}' for v in bounds)} mm")
