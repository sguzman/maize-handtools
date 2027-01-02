# P04 R1 · Small-bore tubular sheller

## Decision

The [P04 R0](P04-tubular-sheller.md) simulation bypasses the teeth with a 30 mm ear. This alternative uses a smaller square tube while retaining the R0 tooth profile. It is a candidate for a separate size of ear. It does not replace R0 or establish a fit for local maize.

## Interfaces

| Interface | R1 nominal |
| --- | --- |
| 304 stainless tube | 38.1 × 38.1 × 2 × 75 mm |
| Bare inner flats | 34.1 mm |
| Four teeth | 20 × 24 × 4 mm, R0 profile |
| Opposed crown clearance | 26.1 mm |
| Tube holes | Two Ø4.5 mm per face, 30.5 and 44.5 mm from one end |
| Fasteners | Eight M4 × 16 countersunk screws, eight washers, sixteen jam nuts |

[Dimensioned drawing](../drawings/P04R1-small-bore.svg) · [Editable CAD](../models/P04R1/sheller.scad) · [Tube](../models/P04R1/tube.stl) · [Tooth](../models/P04R1/tooth.stl) · [Tooth drawing](../drawings/P04-tooth.svg)

## Input and output

Input is a dry ear with measured diameter and core profile, plus operator push and turning torque. The intended output is separated kernels and a cob. Recovery, breakage and labor are unknown.

A kernel is attached to the cob through its pedicel. As the ear turns, a tooth flank can bear against a kernel and friction can transmit tangential force. The force acts above the attachment, producing shear and bending at the base. Neighboring kernels can constrain motion. The kernel can also crush or the cob can break before the attachment fails. The operator and tube provide the opposing force and torque.

The four teeth share one axial station. The CAD has tangential slopes and no designed axial lead-in on the tooth ends. Pushing alone can catch the ear. The square bore, taper and off-center motion affect clearance. The 26.1 mm crown gap establishes only nominal geometry.

The [mechanics review](../docs/sheller-mechanics.md) documents the force path, equations, limitations and required measurements. The [laboratory](https://sguzman.github.io/maize-handtools/lab/?design=P04R1) now uses a conditional contact screen with explicit rotation, torque, force and work thresholds. Those thresholds are unmeasured, and the model omits flank bearing, entry impact and actual fracture. A passing run cannot establish recovery.

## Fabrication and cost

Use the [R0 fabrication sequence and tools](P04-tubular-sheller.md), with the R1 tube size and the drawing above. Verify the actual tube wall, corner radii, flat widths, screws and tooth seating before machining. Keep all contact surfaces smooth and account for every fastener. Use suitable stainless stock and food-contact finishing practices.

The R1 tube has no verified local quote. The following are planning allowances in MXN, not supplier prices.

| Item | Estimated cost |
| --- | --- |
| 77 mm tube including kerf | 25–80 assumed |
| Tooth stock allocation | 12.38, using the [R0 worksheet](../docs/P04-cost.md) |
| Screws, nuts, washers and consumables | 154, assumed |
| Allocated materials | 191.38–246.38 |
| Shop labor | 300–1,400, assumed |
| Allocated materials and shop labor | 491.38–1,646.38 |

Full-length purchase cost, shipping, tax on shop labor, scrap and tool purchases remain unknown. Cutting, milling, drilling, countersinking, measuring, finishing and assembly require the same tools listed for R0. Compare a local cut-off quote and a purchased sheller first.

## Limits and next evidence

The bore is square. The simulation uses a circular approximation and does not model corner clearance, ear taper, rotation, kernel damage, fastener strength or fatigue. No load rating is established. Measure actual ears and compare both sizes on matched lots before retaining either design. Record actual force, recovery, breakage, active time, comfort and fastener retention.
