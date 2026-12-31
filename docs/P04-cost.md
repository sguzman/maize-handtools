# P04 cost worksheet

All amounts are Mexican pesos. Prices are a dated planning snapshot from public Mexican supplier listings. Confirm stock, tax, shipping, cut fees and minimum order quantities before buying. Hardware and shop rates below are assumptions, not supplier quotes.

## Stock prices

| Stock | Listed purchase | Allocation to one prototype |
| --- | --- | --- |
| [Marinos del Golfo 304 square tube, 2 in × 2 in, gauge 14](https://marinosdelgolfo.com/collections/ptr-de-acero-inoxidable) | 2,463.00 for 6 m | 31.61 for 75 mm plus 2 mm kerf |
| [Aceros Online 304 flat bar, 1/4 in × 1 1/4 in](https://acerosonline.com/tienda/largos/perfiles/solera/solera-t304-1-4-x-1-1-4/) | 429.20 listed with IVA, assuming a 3.05 m length | 12.38 for four 20 mm blanks plus 2 mm kerf each |

The tube seller states IVA is included. Confirm the flat-bar sales length with the seller. The tube wall and bar dimensions must be verified. The allocation assumes all remaining stock can be reused. It excludes setup trim and shipping. The 6.35 mm bar must be machined to 4 mm.

## Hardware and consumables

| Item | Quantity | Assumed unit cost | Total |
| --- | --- | --- | --- |
| M4 × 16 countersunk stainless screws | 8 | 8.00 | 64.00 |
| M4 stainless nuts | 16 | 3.00 | 48.00 |
| M4 stainless washers | 8 | 1.50 | 12.00 |
| Abrasives and cleaning consumables | 1 | 30.00 | 30.00 |

[Tornillos TOREC lists an A2 M4 × 16 flat socket screw](https://www.torec.mx/products/apmin4x16). The screw price above is an allowance. Verify the actual head and order minimum with the supplier.

## Scenarios

| Scenario | Estimated cost |
| --- | --- |
| Allocated stock, hardware and consumables | 197.99 |
| Cash for full stock lengths and hardware | 3,046.20 |
| Shop labor at 2–4 h and 150–350 per hour | 300–1,400 |
| Allocated material plus shop labor | 497.99–1,597.99 |
| Full stock purchase plus shop labor | 3,346.20–4,446.20 |

The shop range combines the low time and rate, and the high time and rate. It is an estimate for cutting, milling, drilling, finishing and assembly. It excludes shipping, tax on shop services and scrap from failed parts. Ask for a fixed quote for a finished set before ordering full lengths.

## Tooling ownership

The following are unquoted budget allowances for a home workshop. Do not buy a mill for one prototype without comparing a shop quote.

| Equipment | Planning allowance |
| --- | --- |
| Hacksaw and stainless blades | 150–450 |
| Vise and clamps | 300–1,000 |
| Drill press | 1,500–4,500 |
| Drills and 90° countersink | 250–750 |
| Caliper and square | 250–800 |
| Files and dedicated abrasives | 150–500 |
| Milling and finishing | Request a shop quote |

These are capital purchases or reusable tools. They are excluded from per-unit material cost. With tools already owned, record actual consumables and labor hours. With outsourced machining, record the invoice and any remaining stock.

## Recalculate

Edit `data/P04-costs.json` and run `python3 tools/cost_p04.py`. Replace allowances with local quotes, record the date and retain receipts. Compare the total cost and measured labor against a purchased sheller before deciding to build more.

## Purchased alternative

A [Mexican retailer lists a manual bench-mounted disc sheller](https://www.dovass.com/products/15molino127sm-desgranadora-de-maiz-manual-roja-karlen) at 2,749 MXN in the indexed listing. This is a different mechanism and size from P04. Confirm current price, shipping, availability and suitability for dry white maize. A commercial handheld tubular sheller is the closer comparison, and its local price remains unverified.
