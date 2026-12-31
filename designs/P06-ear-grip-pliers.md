# P06 Ear-grip pliers

**Status** — R0 field concept. This is an untested alternative to the strapped P01 grip. The assembly is modeled for fit review. Grip force, strength and field performance remain unverified.

## Mechanism and research

FAO describes manual maize harvest by pulling ears from the stalk without a tool. That is the primary baseline. Commercial strap wrenches also illustrate the use of friction to grip a surface. P06 instead uses two hand-operated levers and compliant pads. Its grip on a husk has not been measured.

- [FAO harvest methods](https://www.fao.org/4/t0522e/t0522e05.htm)
- [RIDGID strap wrench reference](https://www.ridgid.com/mx/en/strap-wrenches)

The purpose is to test whether a squeeze-and-release grip avoids fastening a strap around each ear. Bare hands may be faster and cheaper. The proposed jaws have no cutting edges.

## Drawings

![P06 lever drawing](../drawings/P06-lever.svg)

![P06 assembly at zero degrees](../drawings/P06-assembly.svg)

The two levers are identical profiles. One is flipped over and stacked above the other with a 1 mm separator. Each has a pivot hole at the origin and a pad bolt hole at x=57, y=32 mm. The profile spans 200 × 73 mm. Use 3/16 inch steel, nominally 4.7625 mm thick.

At the reference angle of 0°, the pad-to-pad gap is 46 mm. For the proposed preview range of −5° to 12°, the geometric gap is about 35.8–68.3 mm before pad compression. The angle is a CAD viewing parameter. The tool has no physical travel stop. Actual usable ear size and hand span remain unknown.

## CAD and cutting files

- [Editable assembly and plate](../models/P06/ear-grip-pliers.scad)
- [Lever mesh](../models/P06/lever.stl)
- [Two-dimensional lever profile](../models/P06/lever-profile.dxf)

Select `profile`, `plate` or `assembly` in OpenSCAD. Set `angle` to inspect the reference positions. The DXF is a nominal outline with holes. Import in millimetres and verify the 200 mm length. The cutting shop must account for kerf.

## Bill of materials

| Item | Quantity | Specification |
| --- | --- | --- |
| Lever | 2 | A36 steel plate or flat bar, 4.7625 mm nominal |
| Pivot bolt and nut | 1 each | M8 × 25 hex bolt and M8 nylon-insert nut |
| Pivot sleeve | 1 | Steel, Ø10 OD × Ø8.3 ID, length 2 × measured plate thickness + 1.2 mm |
| Pivot washers | 3 | One Ø10.5 ID × 1 mm separator, two Ø8.4 ID × 1.6 mm outer washers |
| Pad bolts and nuts | 2 each | M6 × 40 hex bolts and M6 nylon-insert nuts |
| Pad spacers | 4 | Steel, Ø8 OD × Ø6.4 ID × 12 mm long |
| Rubber sleeves | 4 | Ø18 OD × Ø8.2 ID × 12.4 mm free length |
| Pad washers | 4 | Ø18 OD × Ø6.4 ID × 1.2 mm thick |
| Grip wrap | 2 | Removable textured tape for handle ends |

Verify all hardware dimensions. The rubber is intended to compress slightly between the plate and outer washer when the steel spacers are clamped. Whether this prevents sleeve rotation depends on the rubber and assembly. The CAD uses simplified hardware with small display gaps.

## Tools and fabrication

Use a caliper, vise, cutting service or metal saw, drill press, Ø6.5 and Ø10.2 drills, suitable reamer if needed, files, deburring abrasives, wrenches and eye protection. The sleeve and spacer dimensions may require a lathe or a machine-shop order. Confirm the price for these small parts before cutting plate.

1. Measure plate thickness. Cut two identical lever profiles from the DXF. Drill or finish the holes to size after cutting.
2. Deburr the profiles and round the handle edges. Keep the pad and pivot seating faces flat.
3. Fit the pivot sleeve through both plates and the separator. Put the outer washers and nut on the M8 bolt. Tightening must clamp the sleeve while leaving the plates free to rotate.
4. Fit one M6 bolt through each plate and the two spacer-and-rubber stacks. Add the outer washers and nuts. Check actual thread engagement and that the rubber does not roll freely.
5. Wrap the handle ends. Inspect the pivot, pad retention and exposed threads. Stop if the plates bind or the pads move. Keep fingers away from the pivot and jaws.

Proposed hole-center tolerance is ±0.2 mm. Verify the Ø10.2 pivot fit against the measured sleeve and finish the bore if needed. Size the sleeve from actual plate thickness. The 1 mm separator and 0.2 mm axial clearance are design targets.

## Cost and use

See the [field-tool cost worksheet](../docs/field-costs.md). Hold the handles, close the pads around the husked ear and use a controlled twist to detach it. Stop if the ear slips or the stalk uproots. Keep the tool away from cleaned grain.

Later compare with bare-hand harvesting and P01. Record time per ear, attachment time, slips, stalk damage and discomfort. Strength and retention need a defined load case and physical validation before making performance claims.
