"""Recalculate field prototype allowances from data/field-costs.json."""
from pathlib import Path
import json

data = json.loads((Path(__file__).resolve().parents[1] / "data/field-costs.json").read_text())
for name in ("P05", "P06"):
    spec = data[name]
    stock, shop = spec["stock"], spec["shop"]
    assert 0 < stock["used_mm"] <= stock["length_mm"]
    allocated = stock["price"] * stock["used_mm"] / stock["length_mm"]
    low = sum(i["qty"] * i["low"] for i in spec["items"])
    high = sum(i["qty"] * i["high"] for i in spec["items"])
    labor_low = shop["hours_low"] * shop["rate_low"]
    labor_high = shop["hours_high"] * shop["rate_high"]
    print(f"{name} stock allocation {allocated:.2f} {data['currency']}")
    print(f"  Materials {allocated+low:.2f}–{allocated+high:.2f}")
    print(f"  Shop labor {labor_low:.2f}–{labor_high:.2f}")
    print(f"  Allocated total {allocated+low+labor_low:.2f}–{allocated+high+labor_high:.2f}")
    print(f"  Full stock cash plus materials {stock['price']+low:.2f}–{stock['price']+high:.2f}")
