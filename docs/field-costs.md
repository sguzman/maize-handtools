# Field-tool cost worksheet

All values are MXN. Supplier listings were checked on 31 December 2026. Prices can change. The offcut, hardware, machining and shop-rate ranges are planning allowances. Obtain a local quote before spending money.

## Stock references

| Stock | Listed full length | Allocation |
| --- | --- | --- |
| [A36 1/8 × 1 inch flat bar](https://surtiaceros.com/en/producto/so-00181000-20/) | 153 including IVA for 6.10 m | P05 uses 60 mm plus 2 mm kerf, 1.56 |
| [A36 3/16 × 5 inch flat bar](https://surtiaceros.com/en/producto/so-03165000-20/) | 993 including IVA for 6.10 m | P06 uses two 210 mm blanks plus 2 mm kerf each, 69.02 |

P06 blanks each need 80 mm of the 127 mm bar width. The allocation charges the full width over the used length. Remaining width and length are available only if they can be reused. The supplier lists full-length sales. Ask a local shop about offcuts and cutting charges.

## P05 materials

| Item | Quantity | Unit allowance |
| --- | --- | --- |
| HDPE grip offcut | 1 | 20–80 |
| A36 tongue stock | 62 mm of full bar | 1.56 allocated |
| M4 pan screw | 2 | 8–20 |
| M4 locknut | 2 | 3–8 |
| M4 washer | 2 | 1.5–4 |
| Release strap | 1 | 25–90 |
| Consumables | 1 lot | 10–30 |

[HDPE sheet listing](https://avanceytec.com.mx/descripcion/18956/0371-5621-0100/tabla-de-polietileno-para-picar-verdura-y-alimentos) is a sourcing lead. The displayed sheet price does not establish the price of the 12 mm option or an offcut. Confirm thickness and local availability.

P05 materials total 81.56–265.56 with allocated bar. Shop time is assumed at 1–2 hours and 150–350 per hour. The resulting total is 231.56–965.56. Buying the full bar instead of allocating it raises material cash outlay to 233–417 before labor.

## P06 materials

| Item | Quantity | Unit allowance |
| --- | --- | --- |
| A36 plate stock | 424 mm of full bar | 69.02 allocated |
| M8 bolt | 1 | 15–40 |
| M8 locknut | 1 | 8–25 |
| Pivot washers and separator | 1 set | 4–12 |
| Machined pivot sleeve | 1 | 50–150 |
| M6 bolts | 2 | 8–25 |
| M6 locknuts | 2 | 4–12 |
| Pad washers | 4 | 2–8 |
| Machined pad spacers | 4 | 10–30 |
| Rubber sleeves | 4 | 5–20 |
| Grip wrap | 1 set | 20–70 |
| Corrosion finish | 1 lot | 20–60 |
| Consumables | 1 lot | 20–60 |

P06 materials total 298.02–792.02 with allocated bar. Shop time for cutting, hole finishing and assembly is assumed at 2–4 hours and 150–350 per hour. Machined sleeves are separate purchased allowances. The resulting total is 598.02–2,192.02. Buying the full bar raises material cash outlay to 1,222–1,716 before labor.

## Reusable equipment

A vise, caliper, saw, drill press, drills, flat-bottom counterbore, files and wrenches are needed for P05. P06 also needs profile cutting and accurately sized sleeves. Use a machine shop if those tools are unavailable. Reusable equipment is excluded from the per-tool totals. See the [P04 tooling allowances](P04-cost.md) for rough workshop budgets.

Shipping, tax on shop services and failed parts are excluded. The listed stock prices include IVA. Hardware and labor prices are assumptions. The [cost data](../data/field-costs.json) can be edited and recalculated with `python3 tools/cost_field.py`.

## Decision

P05 has a low material allocation, but its benefit depends on whether it opens local husks without extra handling. P06 needs more machined parts. Compare its total cost with bare-hand harvesting and a simpler grip before building it. No saving has been demonstrated.
