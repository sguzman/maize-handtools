"""Calculate P07–P17 planning costs from purchased quantities and labor ranges."""
from pathlib import Path
import json

data = json.loads((Path(__file__).resolve().parents[1] / "data/station-costs.json").read_text())
for name in tuple(f"P{i:02}" for i in range(7, 18)):
    spec = data[name]
    for item in spec["items"]:
        assert item["qty"] > 0 and 0 <= item["low"] <= item["high"]
    materials = [sum(i["qty"] * i[key] for i in spec["items"]) for key in ("low", "high")]
    labor = [spec["hours"][i] * spec["rate"][i] for i in range(2)]
    total = [materials[i] + labor[i] for i in range(2)]
    print(f"{name} materials {materials[0]:.2f}–{materials[1]:.2f}, "
          f"labor {labor[0]:.2f}–{labor[1]:.2f}, total {total[0]:.2f}–{total[1]:.2f} {data['currency']}")
