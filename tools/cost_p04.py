"""Recalculate P04 planning costs. Prices and assumptions are in data/P04-costs.json."""
from pathlib import Path
import json

data = json.loads((Path(__file__).resolve().parents[1] / "data/P04-costs.json").read_text())
tube, bar, shop = (data[k] for k in ("tube_stock", "bar_stock", "shop_assumptions"))
tube_used = tube["blank_mm"] + tube["kerf_mm"]
bar_used = bar["pieces"] * (bar["blank_mm"] + bar["kerf_mm"])
assert 0 < tube_used <= tube["length_mm"] and 0 < bar_used <= bar["length_mm"]
tube_cost = tube["price"] * tube_used / tube["length_mm"]
bar_cost = bar["price"] * bar_used / bar["length_mm"]
hardware = sum(item["quantity"] * item["unit_price"] for item in data["hardware_assumptions"])
material = tube_cost + bar_cost + hardware
cash = tube["price"] + bar["price"] + hardware
low = shop["hours_low"] * shop["rate_low"]
high = shop["hours_high"] * shop["rate_high"]
for label, value in [
    ("Allocated tube", tube_cost), ("Allocated bar", bar_cost),
    ("Hardware and consumables", hardware), ("Allocated material", material),
    ("Full stock purchase and hardware", cash),
    ("Allocated material plus shop, low", material + low),
    ("Allocated material plus shop, high", material + high),
    ("Full stock plus shop, low", cash + low), ("Full stock plus shop, high", cash + high)
]:
    print(f"{label}: {value:.2f} {data['currency']}")
