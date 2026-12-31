# P05 Palm husker

**Status** — R0 field-tool concept. CAD, a tongue cutting profile and dimensions are available. No physical trial or load analysis has been performed.

## Mechanism and research

Historic Bethlehem Museums documents a hand-held husking peg retained by a leather finger loop. The peg helped lift dry husks. P05 explores a broader palm strap and a blunt, replaceable tongue. The museum example establishes the historical mechanism, not the effectiveness of this version.

[Read the museum reference](https://www.historicbethlehem.org/about-us/blog-post/husking-pegs)

P02 requires a separate grip on its wedge. P05 aims to reduce repeated pick-up time while leaving the fingers available for peeling. The tongue is deliberately blunt and may fail on tight husks. Bare-hand peeling remains the baseline.

## Geometry

![P05 dimensioned plan and side views](../drawings/P05-palm-husker.svg)

The grip datum is its back end at x=0. The centerline is y=0. The underside of the tongue is z=0. The 80 × 42 × 12 mm HDPE grip sits above the 3.175 mm tongue. The tongue runs from x=48 to x=108. The final 20 mm narrows to a rounded 6 mm tip. Round the tip through its thickness by hand.

The two strap slots are 22 × 4 mm with rounded ends, centered at x=27 and y=±14.5. The screw centers are x=56 and 70, y=0. The grip has Ø4.5 through holes and Ø9.5 × 3.5 top recesses for pan heads.

## CAD and cutting files

- [Editable assembly](../models/P05/palm-husker.scad)
- [Grip mesh](../models/P05/body.stl)
- [Tongue mesh](../models/P05/tongue.stl)
- [Tongue profile](../models/P05/tongue-profile.dxf)

Select `body`, `tongue`, `tongue_profile` or `assembly` in OpenSCAD. Import the DXF in millimetres and verify its 60 mm length. It is a nominal profile without cutting kerf compensation.

## Bill of materials

| Item | Quantity | Specification |
| --- | --- | --- |
| Grip | 1 | HDPE offcut, 80 × 42 × 12 finished |
| Tongue | 1 | A36 steel, 60 × 16 × 3.175 finished envelope |
| Pan-head screw | 2 | M4 × 20, trim under-head length to 19 after checking hardware |
| Washer and locknut | 2 each | M4 washer 0.8 thick and nylon-insert nut about 5 high |
| Release strap | 1 | 20 mm hook-and-loop webbing, about 250 mm long |

The A36 tongue is for field use only. Keep it clean and dry, inspect for corrosion and replace if pitted. A stainless tongue is an option with a separate quote. The strap is manually releasable and has no certified breakaway rating.

## Tools and fabrication

Use a vise, saw, caliper, square, drill press, Ø4 and Ø4.5 drills, Ø9.5 flat-bottom counterbore or suitable end mill, files, deburring abrasive and the matching screwdriver and nut driver. Use eye protection and secure work during cutting and drilling.

1. Cut and round the grip. Drill the slot ends, remove the web between them and smooth the slots.
2. Cut the tongue from 1/8 inch steel bar. Shape the taper and round every edge and the tip. Do not form a cutting edge.
3. Drill the two screw holes through the grip and tongue using the same datum. Counterbore the grip for the pan heads.
4. Check the actual head height and nut stack. Trim the screws only if needed, then deburr the ends. Fit washers and locknuts below the tongue. Keep hardware away from the projecting working tip.
5. Thread the strap through the slots so it crosses the back of the hand and releases with the other hand. Check for snagging and trapped fingers. Inspect fasteners before use.

Proposed hole centers are ±0.2 mm and other non-mating dimensions ±0.5 mm. Check actual webbing thickness before cutting the slots. The CAD omits purchased hardware and the strap.

## Cost and use

See the [field-tool cost worksheet](../docs/field-costs.md). P05 is intended to lift an already loosened leaf away from the supporting hand, then let the operator peel the husk. Stop if the strap catches or the tongue binds. Keep the field tool away from cleaned grain.

Later comparisons should record pickup time, total husking time, remaining silk, slips and discomfort. No improvement has been measured.
