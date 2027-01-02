# P04 Tubular sheller

**Status** — R0 experimental design. CAD and meshes exist. No physical build, load test, food-contact validation or shelling trial has been performed.

## Mechanism and evidence

A tubular hand sheller surrounds a dry ear. Internal teeth engage kernels as the operator rotates and advances the ear relative to the tube. P04 tests four replaceable stainless ramps in a square tube. The square body permits flat, bolted tooth seats.

Pongen and Temjennungsang reported a field demonstration in Nagaland with a different tubular sheller. Their reported rates were 31.36 kg/h with the tool and 13.11 kg/h by hand. Those rates do not predict P04 performance or performance on local white maize. The study describes four internal teeth. P04 geometry is an original proposal.

[Read the field study](https://ndpublisher.in/files/html/PerformanceEvaluationofTubularMaizeShellerunderFrontlineDemonstration.html)

The proposed load path and the limits of the conditional contact screen are documented in the [sheller mechanics review](../docs/sheller-mechanics.md). The original exponential recovery estimate was removed because it did not establish pedicel failure. Neither R0 nor R1 has demonstrated kernel removal.

## Fit before fabrication

Measure at least 30 dry ears from the intended variety. Record maximum kernel diameter, core diameter, length and moisture. P04 has 46.8 mm nominal inside flats and 38.8 mm between opposing tooth crowns. An ear wider than the bare opening will not pass freely. A core near the crown clearance may jam. Small ears may never engage. Test a commercial sheller and revise the tube size or tooth height if the measured range does not fit.

The model assumes a 50.8 mm square tube with 2.0 mm walls. Measure the actual purchased tube, including seam, corner radii and wall thickness. The gauge label alone does not establish the wall thickness. Reject or adjust the model if the seating faces are not flat.

## Drawings

![P04 assembly and face views](../drawings/P04-assembly.svg)

![P04 tooth working face and section](../drawings/P04-tooth.svg)

## 3D files

- [Parametric assembly and parts](../models/P04/sheller.scad)
- [Tube mesh](../models/P04/tube.stl)
- [Tooth mesh](../models/P04/tooth.stl)

Open the SCAD file in OpenSCAD. Select `assembly`, `exploded`, `tube` or `tooth` with the `part` variable. STL files use millimetres by convention. The tube and tooth meshes are reference geometry for fabrication in metal. They are not instructions to print food-contact parts.

## Bill of materials

| Part | Quantity | Specification |
| --- | --- | --- |
| Tube | 1 | 304 stainless square tube, 50.8 × 50.8 × 2.0 nominal, cut to 75 mm |
| Teeth | 4 | 304 stainless, 20 tangential × 24 axial × 4 radial mm, profiled as drawn |
| Screws | 8 | M4 × 16 stainless countersunk socket screws, 90° head, up to Ø8 mm |
| Washers | 8 | M4 stainless flat washers |
| Nuts | 16 | M4 stainless nuts, two per screw for a jam-nut pair |

Verify screw head angle, head diameter, nut height and thread engagement with the actual parts. Countersunk screw length includes the head. With the assumed 4 mm tooth, 2 mm wall, 0.8 mm washer and two 3.2 mm nuts, approximately 2.8 mm of screw extends beyond the second nut. Keep exposed ends smooth and away from the grip. Confirm the locking arrangement with a qualified fabricator.

## Fabrication tools

| Tool | Use | Alternative |
| --- | --- | --- |
| Caliper and square | Measure stock, centers and finished clearance | Shop measurement service |
| Metal bandsaw or hacksaw with stainless blade | Cut tube and bar blanks | Supplier cut service |
| Milling machine and suitable cutter | Bring 6.35 mm bar to 4 mm and shape tooth ramps | Paid machine-shop service |
| Drill press, vise and clamps | Drill tube faces and tooth holes | Machine-shop service |
| Ø4.5 mm drill, spotting drill and 90° countersink | Clearance holes and screw seats | Verify against purchased screws |
| Files and stainless-only finishing abrasives | Deburr and smooth contact edges | Shop finishing service |
| M4 hex key and two suitable wrenches | Assemble and lock nuts | Matching hand tools |
| Eye protection and suitable workholding | Protect during cutting and drilling | Required for machining |

## Fabrication sequence

1. Measure stock and hardware. Update CAD parameters and confirm the hole locations and tooth seating faces.
2. Cut and square the 75 mm tube. Deburr both ends. Mark the centerline of each face.
3. On each face, drill Ø4.5 mm holes centered across the face at 30.5 and 44.5 mm from the same end. Clamp the tube and drill only one wall at a time. Use an internal backing block as appropriate.
4. Mill four 20 × 24 × 4 mm teeth from 304 bar. Machine the tangential profile shown in the tooth drawing. The crown is 10 mm wide and 4 mm above the mounting face. The trailing edge is 1 mm high.
5. Drill the two tooth holes at the center of the crown, 14 mm apart along the tube axis. Their centers are 5 mm from the axial ends. Countersink for the actual screw heads until flush.
6. Smooth all contact edges without leaving burrs or reducing the screw seats. Clean metal debris and verify finish and material suitability for the intended contact.
7. Seat one tooth on each inside face. Orient all ramps in the same rotational direction. Fit screws from inside, then washers and jam nuts outside. Check fastener retention and count all hardware before and after use.
8. Measure the opposing crown clearance. Confirm no tooth rocks, no screw protrudes into the working surface and no loose part can enter grain. Inspect under a controlled non-food trial before use.

Proposed machining targets are ±0.2 mm for hole centers and tooth thickness and ±0.5 mm for non-mating envelope dimensions. These are starting tolerances. Review fit with actual stock and hardware before machining.

## Operation and test

Use dry ears only. Hold the tube at its ends, away from the nuts, and keep fingers outside the bore. Start the ear from the narrow end and rotate it by hand with light axial pressure. Stop if it jams, a tooth moves or a fastener loosens. Disassemble before clearing a jam. Check for metal fragments and do not consume material from unvalidated equipment.

Compare matched lots with bare-hand shelling and a commercial tubular sheller. Record active time, residual kernels, breakage, slips, discomfort and cleaning time. The test plan defines the measurements.

## Cost and decisions

See the [P04 cost worksheet](../docs/P04-cost.md) and [test plan](../docs/testing.md). The design may cost more than a purchased sheller. Obtain a local comparison quote before commissioning machining.
