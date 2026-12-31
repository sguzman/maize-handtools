# P03 Rubbing board

**Status** — Concept, untested. A fixed ribbed board is intended to release kernels from a dry ear as the operator rolls and rubs it against the surface. The kernels fall into a catch pan beside the board. Shelling effectiveness is unknown.

![P03 board dimensions](../drawings/P03.svg)

[Open the board drawing](../drawings/P03.svg)

![P03 assembly layout](../drawings/P03-assembly.svg)

[Open the assembly drawing](../drawings/P03-assembly.svg)

## Parts

| Part | Starting dimensions | Material or specification |
| --- | --- | --- |
| Board | 280 × 90 × 12 mm base | Documented food-contact grade HDPE |
| Ribs | 16 ribs, 5 mm wide, 3 mm high, 15 mm pitch | Integral rounded ribs, 70 mm long |
| Crossbars | 2 at 180 × 25 × 12 mm | Suitable food-contact stock, adapt to pan rim |
| Catch pan | Nominal outer envelope 320 × 180 × 70 mm | Food-contact pan, actual rim dimensions govern |
| Fasteners | 2 removable M5 stainless through-bolts | Flush heads, compatible nuts and washers |
| Clamps | Fit to actual pan and stable bench | Secure crossbars and pan without loading weak rims |

## Geometry and assembly

The board origin is its left end and one long edge. Rib centers lie at x = 30 through 255 mm in 15 mm increments. Ribs span y = 10 through 80 mm. Round rib crowns and ends. The base is 12 mm thick and rib crowns rise 3 mm above it. Machine the valleys from suitable stock or use another documented food-contact fabrication method.

Center the board above the pan. Crossbars run across the pan at the board ends. Place bolt centers 12.5 mm from each board end and 45 mm from its long edge. Fit flush heads and deburr holes. Use removable clamps sized to the real pan and bench. Verify stability with a non-food load before trials. The pan and clamps are reference components and require fit-up.

## Trial

Use dry ears only. With the board secured, gently rub the ear across the ribs and rotate it to expose remaining kernels. Keep fingertips away from the ribs and stop if the cob slips. Collect kernels and measure residual kernels on the cob, breakage, spills and active time. Compare against hand shelling and a commercial hand sheller if available.

## Cleaning

Remove the board and fasteners after use. Inspect all holes and rib ends for trapped material. Wash, rinse and sanitize as appropriate for the materials and food-safety guidance. Dry fully before reassembly. Do not use unverified printed plastics for food trials.

## Open questions

Rib shape, friction, force and grain breakage need testing. The board may push kernels along its surface instead of releasing them. Stop if the pan or clamps move. A commercial hand sheller provides a useful comparison.

## Prototype fabrication notes

Begin with food-contact stock at least 280 × 90 × 15 mm. Machine the valleys to leave a 12 mm base and 3 mm ribs. Start with ±0.5 mm for overall dimensions and rib pitch. Use 5.5 mm clearance holes for the M5 bolts and match the countersink angle to the selected flush heads. Check the fastener manufacturer's dimensions before machining. Keep the bolt heads outside the rib field.

Crossbars and clamps must fit the actual pan and bench. The drawing shows a nominal envelope and does not define a universal clamp interface. Inspect for deformation under a non-food test load before use.

## 3D files

- [Parametric board](../models/P03/board.scad)
- [Board mesh](../models/P03/board.stl)

The board mesh includes the bolt holes. The pan, clamps and crossbars remain fit-up components. See the [fabrication estimates](../docs/fabrication-estimates.md).
