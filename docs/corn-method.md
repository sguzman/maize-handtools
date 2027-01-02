# Corn measurement and calibration plan

## Scope and evidence

The [corn studies](corn-studies.md) cover M00 through M14. Each study describes material entering and leaving the operation, its structure, a conditional calculation and the missing measurements. The [interactive section](https://sguzman.github.io/maize-handtools/corn/) includes rotatable meshes and OBJ export.

The meshes are generated from illustrative dimensions. They are not scans, measured specimens or validated finite-element meshes. The ear has 12 illustrative rows around the cob and 16 axial positions. Real ears vary. The kernel cutaway uses approximate regions for pericarp, endosperm and germ. Its colors distinguish structures without claiming their measured boundaries.

All default material parameters are assumptions. No local white-maize specimens, force curves, moisture distributions or texture measurements have been collected. Published studies constrain the choice of mechanisms and methods. They do not establish values for this crop.

## Sampling

Assign a lot ID and an ear ID before taking kernels. Record variety if known, field and row, harvest date, maturity, storage history, moisture basis and method. Sample across rows and ear positions. Keep kernels from the same ear identified so repeated measurements are not treated as independent ears.

Measure length and diameters at several positions, cob diameter, kernel length, width and thickness, kernel mass and moisture. Record uncertainty and instrument resolution. Retain photos with a scale and note damaged or rejected specimens. Use the [blank measurement register](../data/corn-measurements.csv) for observations. Leave unmeasured fields blank.

## Kernel attachment

A kernel connects through a pedicel at its base. A tooth can compress the exposed kernel, shear the attachment, or apply a bending moment. The surrounding kernels and cob can carry part of the load. A force measured on an isolated kernel can differ from the force needed in an intact ear.

Su and colleagues report 4.71–7.94 N for one kernel in the 19.24–22.50% wet-basis moisture range in their study of 28 cultivars. They also report directional differences. This range is not a dry white-maize design limit. Zhu, Chi and Ma measured normal and directional shear loads after removing neighboring kernels. Their method and moisture conditions differ from intact-ear shelling.

The M06 screen approximates the root as a circular section. With area A, radius c = √(A/π) and second moment I = A²/(4π), a sideways force F acting with arm h produces average shear F/A and bending stress F h c/I. The assumed combined failure criterion is the sum of squared stress-to-strength ratios reaching one. Outward pull uses a separate assumed tensile strength. A friction-only grip limits force to μN or the available hand force, whichever is smaller. Contact pressure N divided by contact area is screened against an assumed crushing limit.

The default scenario gives a 9.38 N combined root threshold and an 8 N grip limit, so it slips in this model. Both values are hypothetical. Changing the root area, arm, direction or strengths changes the result. The device laboratory has its own simplified contact screen. Its force and work thresholds are independent assumptions. A passing device screen cannot override this material screen or establish actual release.

### Connection to the small-bore sheller

The [P04 R1 force-path example](sheller-mechanics.md) assumes 23.4 N normal force and a friction coefficient of 0.45, giving a 10.53 N total sliding-friction bound. Its example resolves about 10.2 N tangentially. If the corn study's assumed root area and strengths are retained and its lever arm is changed from 1.5 mm to 4 mm, the combined shear and bending threshold is approximately 5.11 N. The example tangential force exceeds that hypothetical threshold. This comparison does not establish release. Neighboring kernels can carry load, tooth flank bearing can change the force direction, and the assumed root properties and lever arm are unmeasured. The device screen uses a separate assumed sliding-work criterion. Neither model supplies measured fracture energy or demonstrates that the tooth delivers this load to the root. Record those quantities before using either result to predict recovery.

Measure force versus displacement in circumferential, axial and outward directions with a calibrated force gauge and controlled fixture. Record the direction in the ear coordinate system, contact position, lever arm, rate, peak load and failure mode. Repeat with neighbors present and with isolated kernels. Record whether the pedicel, kernel or cob failed. Compare distributions by ear and moisture. Use a separate compression test for crushing and a contact test for friction or tooth bearing. A strength interaction rule needs validation against those observations.

## Other material transitions

- M00–M02 require ear dimensions, shank section and handling loads. A cantilever and equal-load model cannot capture twisting, impacts or uneven packing.
- M03 requires peel force versus distance and angle. Test leaf initiation, steady peeling and root tearing separately. Published husk tensile tests do not measure peel energy.
- M04 requires documented visible defects and appropriate independent assessment of suspect lots. Appearance cannot rule out mycotoxins.
- M05 and M08 require moisture and temperature at multiple locations, ambient humidity and drying or storage history. Fit the rate and equilibrium separately. The model does not certify safe storage.
- M07 requires grain and debris size distributions and measured passage and blockage. The projection model omits lengthwise tilt and bridging.
- M09 and M10 require tested recipe records, time and temperature, water uptake, pericarp condition and wash losses. The slab assumes fixed surface moisture and spatially uniform temperature, with diffusivity varying by an assumed Arrhenius relation. Calcium uptake, starch transitions and swelling require separate evidence.
- M11 requires torque, speed, throughput and particle-size distributions before and after grinding. Fit the energy coefficient for the actual mill and material. The target size is an input.
- M12 and M13 require bulk water balance, mixing work, consistency, portion mass and sticking. M12 uses an assumed linear shear model to screen torque and viscous dissipation. Equal moisture does not establish equal texture.
- M14 requires measured solids and water in each waste stream, separate pH measurement and appropriate disposal. Mass balance cannot establish sanitation or neutralization.

## Model limits and reproducibility

Run `python3 tools/make_corn_geometry.py --check`, `node tools/build_corn_docs.mjs --check` and `node tools/test_corn.mjs` from the repository root. Geometry is generated by `tools/make_corn_geometry.py`. The stage definitions and source notes are in `web/corn/studies.mjs`, and the equations are implemented in `web/corn/physics.mjs`.

The models are reduced-order screens. Their curves are conditional scenarios. A modeled threshold does not prove that a biological specimen fails at that load. Refit parameters only after recording specimen conditions and uncertainty. Compare predictions with held-out ears or lots and record mismatches before revising a device.
