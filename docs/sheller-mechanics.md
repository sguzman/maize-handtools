# Sheller mechanics review

## What holds a kernel

A kernel is attached to the cob through its pedicel at the base. Adjacent kernels constrain movement. A tooth touching the exposed crown can compress the kernel without detaching it. To shell, the applied contact force must produce sufficient shear, bending or other failure at the attachment while avoiding unacceptable kernel crushing and cob damage. The force depends on direction, moisture, variety and support from neighboring kernels.

Zhu, Chi and Ma measured normal, axial-shear and radial-shear pedicel breaking behavior in different varieties and moisture conditions. Su and colleagues also studied direction and moisture effects. These studies concern their own materials and conditions, including higher-moisture maize. Their measurements cannot be treated as calibrated values for local dry white maize.

- [Zhu, Chi and Ma, 2023, Agronomy](https://doi.org/10.3390/agronomy13020545)
- [Su et al., 2021, Journal of Food Process Engineering](https://doi.org/10.1111/jfpe.13778)

## Proposed force path

![Schematic of a kernel attachment and contact force](../drawings/sheller-force-path.svg)

The operator holds the tube and turns the ear while feeding it axially. The tube reacts the applied torque and push. Each tooth transmits contact force through its fasteners into the tube. Contact on a sloped flank can produce a bearing force as well as friction. The tangential component can load a kernel sideways at a distance from the pedicel. The axial component can load it along the ear. Neighboring kernels may block motion or transfer load. The direction and magnitude at the base depend on actual contact and geometry.

The four teeth occupy one 24 mm axial station. The crown is 10 mm wide in the tangential direction. The sloping profile is tangential. The CAD has no designed axial lead-in on the ends of the teeth. An axial push alone can catch or crush a kernel at the end face. The direction of turning matters for which flank is loaded. The square opening has different clearance on flats and diagonals. Taper, eccentricity, core size and screw seating can change the result.

## Geometry and screening model

| Quantity | P04 R0 | P04 R1 |
| --- | --- | --- |
| Tube outer flats | 50.8 mm | 38.1 mm |
| Nominal wall | 2 mm | 2 mm |
| Bare inner flats | 46.8 mm | 34.1 mm |
| Tooth height | 4 mm | 4 mm |
| Opposed crown gap | 38.8 mm | 26.1 mm |

The gaps are nominal opposing-flat distances. They are not a complete passage test for an irregular ear. The screen uses circular ear and core envelopes and a staggered lattice of 144 equal-mass kernel locations. It approximates each crown as a flat 10 mm wide contact at the 24 mm station. It ignores flank bearing, entry impact, neighboring support, taper and damage evolution.

For a kernel at radius r and angle delta from a tooth flat, the screen uses penetration d = max(0, r cos(delta) − crown gap / 2) within the crown width. Normal load N = k d and friction magnitude = mu N. With angular speed omega and axial feed v, tangential speed is r omega. The friction vector is resolved along the combined sliding velocity. Axial force and torque are summed across active contacts, with torque = tangential force × radius. The model stops if the assumed hand force, hand torque, local compression limit or per-tooth load limit is exceeded.

A sampled kernel is counted as conditionally detached only when tangential force meets an assumed threshold and accumulated tangential sliding work meets a second assumed threshold. Sliding work is a proxy for energy delivered to the attachment. It can overestimate that energy. No constitutive law or measured fracture energy is available. A counted kernel is removed from later contacts. These assumptions make the result sensitive to sampling and time step.

For example, R1 at 30 mm diameter has a 1.95 mm penetration at the center of a flat. With assumed k = 12 N/mm and mu = 0.45, N = 23.4 N and friction magnitude = 10.53 N for that one contact. At 30 rpm and 12 mm/s feed, the tangential speed is about 47.1 mm/s. The tangential friction component is about 10.2 N, the axial component about 2.6 N and the torque about 0.15 N m. These numbers are conditional calculations. They do not establish the force at the pedicel or that it fails.

## Load at the attachment

If a sideways force F acts at distance h from the attachment, the bending moment about the attachment is approximately F h. A first screening estimate of average shear stress is F/A, where A is the effective attachment area. For a simple beam section the bending stress estimate is M c/I. Real pedicels are irregular biological structures, and their effective area, section geometry and failure strength are unknown here.

The contact force is not necessarily the force at the pedicel. Neighboring kernels and contact with the cob can carry some of the load. The tooth flank may also create a bearing force that the friction-only screen excludes. A usable failure criterion needs directional force–displacement measurements with the surrounding kernels present, plus separate observations of kernel crushing and cob damage.

For illustration only, a 10.2 N sideways force acting 4 mm above an isolated attachment would give 40.8 N mm of bending moment. Neither the 4 mm lever arm nor the isolated attachment assumption has been measured for the intended maize. This calculation cannot establish detachment.

## Why the earlier result was inadequate

The earlier model assumed an exponential increase in recovery with stroke and a constant release force. It did not calculate rotation, the load at an attachment or whether any kernel actually detached. A smaller bore improved nominal contact only. The current screen removes the exponential release assumption and can fail on torque, compression, contact thresholds or clearance. It still cannot prove shelling.

## Evidence and revision criteria

1. Record ear and core diameters along representative dry white-maize ears, moisture basis and sample method.
2. Determine force-displacement curves at the pedicel in relevant directions with and without adjacent kernels. Record kernel crushing and cob fracture separately.
3. Measure contact friction and compare a real tooth profile against the ear envelope, including axial entry, rotational direction and jams. Establish screw retention and material limits.
4. If the loads cannot be transmitted without damage, consider a rounded axial lead-in, adjustable or interchangeable teeth, or another shelling mechanism. Update CAD, drawings, fastener analysis and costs for any revision.
5. Compare matched lots with bare-hand shelling and a commercial sheller. Record recovered, residual and spilled kernels at the same moisture, breakage, active time, force, slips and cleaning time. Repeat across lots and report variation.
6. Keep physical testing deferred until requested. No load rating, recovery percentage or field reliability has been established.

## Reproduce the conditional screen

```sh
node tools/simulate.mjs --id P04R1
node tools/simulate.mjs --id P04R1 --set rpm=0
node tools/simulate.mjs --id P04R1 --set shear=20
node tools/simulate.mjs --id P04R1 --set torque=0
```

The default inputs are illustrative and unmeasured. A successful screen is conditional on those inputs and the omitted mechanics. It is not a measured recovery prediction.
