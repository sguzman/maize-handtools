# Simulation specifications

The [design laboratory](https://sguzman.github.io/maize-handtools/lab/) runs deterministic, reduced-order models of the proposed devices. Select a design to inspect its actual STL components and their modeled assembly, play the state-driven mechanism schematic, change inputs, or run a nine-point sweep and a two-input stress matrix.

## What the results establish

A completed run establishes that the stated equations and thresholds reach the stated output under the selected assumptions. A failed run identifies a modeled limit. An incomplete run reached the time horizon. None establishes that a fabricated device works, that its materials are safe, or that food is safe. No measured reliability or throughput is available.

The meshes are actual exported CAD components. WebGL renders them when available. A perspective canvas renderer provides orbit, pan, zoom and wireframe when WebGL is unavailable. Assembly placement follows the OpenSCAD reference where modeled. Purchased hardware and workpieces are omitted. The animated cross-section is illustrative and driven by numerical state; it is not a contact solver or a moving CAD assembly. The simulation does not import mesh geometry into a physics solver. Dimensions used in equations are stated below or in the engine. The [stage audit](stage-audit.md) identifies gaps between these proxies and the complete process. The [sheller mechanics review](sheller-mechanics.md) explains the conditional contact screen.

## Reproduce a run

```sh
node tools/simulate.mjs --id P04
node tools/simulate.mjs --id P04 --set diam=55 --json
node tools/simulate.mjs --id P04 --sweep
node tools/simulate.mjs --report
node tools/simulate.mjs --check-report
node tools/stress_study.mjs --check
node tools/test_lab.mjs
```

The default seed is 1701. Use `--seed` for another unsigned 32-bit seed. Each run records its parameters, time history and final state. The browser also exports JSON. The code uses fixed time steps and a seeded linear congruential generator, so the same version, parameters and seed reproduce the results. Trace display is downsampled to about 360 frames; integration still uses the stated step.

## Methods and limitations

| Model | Numerical assumptions |
| --- | --- |
| Grip | Constant friction and resisting torque, 0.04 kg m² inertia and 60° detachment angle. |
| Wedge | Coulomb friction and a rectangular cantilever root. Constant resistance and an assumed 50 mm/s unloaded insertion speed. |
| Rub | Friction-limited stroke, assumed damage threshold and exponential release with travel. |
| Shell | Circular ear and core envelopes, 144 sampled kernels, four flat crowns, linear local stiffness and Coulomb friction. Rotation and axial feed are prescribed. Detachment requires assumed force and sliding-work thresholds. The screen omits tooth flank bearing and actual fracture. |
| Carry | Equal load sharing, 10 mm sleeve eccentricity and a simply supported 8 mm bar over 100 mm. |
| Sort | Seeded independent defect and detection draws. Hidden hazards are independent of visible defects. |
| Dry | Exponential dry-basis moisture exchange with constant equilibrium; four timber rails share the load. |
| Screen | 240 equal-mass particles, eight contacts per screen, size-dependent independent passage. |
| Beam | Simply supported 720 mm span, 40 × 20 mm slats, central load and equal sharing. |
| Heat | Lumped heat capacity with assumed water, grain and pot heat capacities. No chemistry or boil model. |
| Drain | Orifice flow with discharge coefficient 0.6 and a 40 × 3 mm plate strip beam proxy. |
| Mill | Constant feed per revolution, 0.15 kg m² inertia, a cadence cap and a board cantilever proxy. |
| Dose | Cylindrical 20 mm radius × 40 mm high cup with constant pour rate and transfer loss. |
| Portion | 47.73 mL nominal cavity, independent underfill, constant density and release fraction. |
| Wash | Eight 6 mm rods over 220 mm, equal loading and constant assumed evaporation. |

The model omits fatigue, impact, wear, contact deformation, joint failure, detailed particle motion, operator variability and sanitation validation. A one-variable sweep is a sensitivity check. It cannot establish probability of failure or a safe operating envelope. See the [baseline and stress findings](simulation-findings.md) and [future validation plan](validation-plan.md).

## Sources

The equations use standard simplified mechanics and transport relationships. The numerical material, crop and human inputs are illustrative until measured.

- [OpenStax, friction](https://openstax.org/books/university-physics-volume-1/pages/6-2-friction)
- [OpenStax, Bernoulli applications](https://openstax.org/books/college-physics/pages/12-3-the-most-general-applications-of-bernoullis-equation)
- [OpenStax, calorimetry](https://openstax.org/books/university-physics-volume-2/pages/1-4-heat-transfer-specific-heat-and-calorimetry)
- [FAO, moisture and storage](https://www.fao.org/4/t1838e/t1838e0u.htm)
- [FAO, grain cleaning](https://www.fao.org/4/t0522e/t0522e0b.htm)
- [WHO, mycotoxins](https://www.who.int/news-room/fact-sheets/detail/mycotoxins)

## Design specifications

### M00 · Crop survey · M00

**Input state** — A synthetic population of ear diameters and a sample size.

**Expected output** — Sample mean, standard error and fraction within a proposed fit window.

**Mechanism** — Draw independent synthetic diameters and update the sample statistics as each ear is measured.

**Equation** — Mean = sum(x)/n; standard error = sample standard deviation / sqrt(n).

**Assumptions** — Normal independent draws are a teaching assumption. Real ears may be clustered by plant or row.

**Failure conditions** — A small or unrepresentative sample can miss extreme ears. The fit fraction is not a guarantee.

**Measurements needed** — Measure actual ears by row and variety, record the sampling method and compare the empirical distribution.

Integration step 0.1 s. Horizon 15 s. Stress sweep `sd`.

| Parameter | Range | Default | Step |
| --- | --- | --- | --- |
| Population mean (`mean`) | 25–65 mm | 44 mm | 1 mm |
| Population spread (`sd`) | 1–15 mm | 5 mm | 1 mm |
| Sample size (`count`) | 5–100 ears | 30 ears | 1 ears |
| Upper fit limit (`fit`) | 30–70 mm | 50 mm | 1 mm |

### P01 · Strapped ear grip · M01

**Input state** — One husked ear, strap normal force and a hand-applied twist.

**Expected output** — A detached ear if the grip transmits the assumed detachment torque.

**Mechanism** — The strap presses the ear into the V block. Friction transmits handle torque into the ear and stalk.

**Equation** — Friction torque = mu N r; hand torque = F L. Angular acceleration = (min(F L, mu N r) - resisting torque) / I.

**Assumptions** — Rigid contact, constant friction and resisting torque, perpendicular hand force and fixed inertia 0.04 kg m². No stalk fracture model.

**Failure conditions** — Slip, insufficient torque, or exceeding the assumed attachment torque limit stops the model.

**Measurements needed** — Measure strap force, friction, stalk detachment torque and insert strength on matched ears.

Integration step 0.02 s. Horizon 5 s. Stress sweep `mu`.

| Parameter | Range | Default | Step |
| --- | --- | --- | --- |
| Strap normal force (`normal`) | 10–250 N | 180 N | 5 N |
| Friction coefficient (`mu`) | 0.1–0.9 | 0.45 | 0.05 |
| Ear contact radius (`radius`) | 12–35 mm | 22 mm | 1 mm |
| Twist force (`hand`) | 10–150 N | 60 N | 5 N |
| Effective handle arm (`lever`) | 30–120 mm | 70 mm | 5 mm |
| Detachment torque (`resist`) | 0.2–8 N m | 1.5 N m | 0.1 N m |
| Assumed attachment limit (`limit`) | 1–15 N m | 6 N m | 0.5 N m |

Meshes `block.stl`, `handle.stl`.

### P02 · Blunt husk opener · M03

**Input state** — A loosened husk leaf, peel resistance and insertion force.

**Expected output** — A lifted leaf over the wedge stroke or a stalled insertion.

**Mechanism** — The blunt wedge converts forward force into leaf lift. Friction increases the required push.

**Equation** — Required push = W tan(alpha + atan(mu)); root bending stress = 6 W L / (b t²).

**Assumptions** — Rigid wedge, single contact, constant peel load. Rectangular root b=18 mm, t=8 mm, L=40 mm. Allowable is hypothetical.

**Failure conditions** — Stall if push is insufficient. A stress limit is an assumed screening threshold, not a material rating.

**Measurements needed** — Measure peel force and friction; inspect the actual tip and root under controlled loads.

Integration step 0.02 s. Horizon 10 s. Stress sweep `load`.

| Parameter | Range | Default | Step |
| --- | --- | --- | --- |
| Leaf resistance (`load`) | 2–100 N | 20 N | 1 N |
| Friction coefficient (`mu`) | 0.1–0.9 | 0.35 | 0.05 |
| Push force (`hand`) | 5–150 N | 50 N | 5 N |
| Wedge angle (`angle`) | 2–30 deg | 7 deg | 1 deg |
| Assumed bending limit (`allow`) | 2–80 MPa | 25 MPa | 1 MPa |

Meshes `opener.stl`.

### P03 · Rubbing board · M06

**Input state** — A dry ear, normal force and a sliding stroke across the ribs.

**Expected output** — Estimated released kernel mass and residual mass after a stroke, or a slip or damage warning.

**Mechanism** — Normal force and rib contact generate tangential traction. The ear is rolled between strokes.

**Equation** — Available tangential force = mu N. When traction exceeds release demand, R = 1 − exp(−k x) estimates the released fraction over stroke x.

**Assumptions** — Rib engagement is represented by friction alone. Release rate k is assumed per mm, with uniform kernels and one 280 mm stroke. No measured damage model.

**Failure conditions** — Low traction stalls release. Excess force or recovery below the chosen target stops the model.

**Measurements needed** — Measure force versus kernel release, breakage and time over multiple strokes and ears.

Integration step 0.02 s. Horizon 20 s. Stress sweep `normal`.

| Parameter | Range | Default | Step |
| --- | --- | --- | --- |
| Normal force (`normal`) | 5–200 N | 60 N | 5 N |
| Friction coefficient (`mu`) | 0.1–0.9 | 0.5 | 0.05 |
| Local release force (`release`) | 2–90 N | 20 N | 1 N |
| Assumed damage threshold (`damage`) | 10–220 N | 110 N | 5 N |
| Stroke speed (`speed`) | 20–250 mm/s | 100 mm/s | 10 mm/s |
| Assumed release rate (`rate`) | 0.001–0.08 1/mm | 0.025 1/mm | 0.001 1/mm |
| Available kernel mass (`kernel`) | 40–350 g | 160 g | 5 g |
| Required recovery (`target`) | 50–100 % | 95 % | 1 % |

Meshes `board.stl`.

### P04 · Tubular sheller · M06

**Input state** — A dry ear envelope, core envelope, hand force and torque, feed and rotation rates, and assumed contact properties.

**Expected output** — Conditional detached and residual mass estimates, or a fit, load or detachment warning. Actual recovery is unknown.

**Mechanism** — Four fixed crowns contact individual kernel locations as the ear turns and advances. Friction supplies a tangential load in this simplified screen. The real tooth may also apply bearing forces.

**Equation** — Bare flats 46.8 mm and opposed crowns 38.8 mm. For each sampled kernel, N = k max(0, r cos(delta) - crown/2) within the 10 mm crown. Friction = mu N, resolved along axial and circumferential sliding. Sum axial forces and torques. Detach only when tangential force and accumulated sliding-work proxy both exceed assumed thresholds.

**Assumptions** — A staggered 12 by 12 kernel lattice and circular envelopes approximate contact with flat crowns. Stiffness, shear, work and compression limits are unmeasured. Sliding work is only a proxy for energy delivered to the pedicel. Tooth flanks, axial entry, kernel shape, neighbor support, bearing, cob damage and slip are unresolved.

**Failure conditions** — Reject incompatible envelopes, excessive assumed contact loads or hand force/torque, and insufficient conditional detachment. A passing screen cannot prove shelling or safe loads.

**Measurements needed** — Measure ear and core profiles, pedicel detachment force in relevant directions, force versus displacement, hand torque and axial force, breakage, residual kernels and repeated-lot variability.

Integration step 0.01 s. Horizon 180 s. Stress sweep `diam`.

| Parameter | Range | Default | Step |
| --- | --- | --- | --- |
| Ear envelope diameter (`diam`) | 30–55 mm | 41 mm | 1 mm |
| Core envelope diameter (`core`) | 10–45 mm | 32 mm | 1 mm |
| Assumed stiffness per contact (`stiff`) | 1–40 N/mm | 12 N/mm | 1 N/mm |
| Friction coefficient (`mu`) | 0.1–0.9 | 0.45 | 0.05 |
| Rotation rate (`rpm`) | 0–90 rpm | 30 rpm | 5 rpm |
| Axial feed rate (`feed`) | 2–30 mm/s | 12 mm/s | 2 mm/s |
| Available axial force (`hand`) | 10–200 N | 75 N | 5 N |
| Available hand torque (`torque`) | 0–10 N m | 4 N m | 0.25 N m |
| Assumed tangential detachment threshold (`shear`) | 1–30 N | 6 N | 1 N |
| Assumed contact work threshold (`fracture`) | 1–100 N mm | 20 N mm | 1 N mm |
| Assumed kernel compression limit (`crush`) | 5–100 N | 45 N | 5 N |
| Assumed normal limit per tooth (`limit`) | 10–250 N | 180 N | 5 N |
| Kernel-bearing length (`travel`) | 80–260 mm | 180 mm | 5 mm |
| Available kernel mass (`kernel`) | 40–350 g | 160 g | 5 g |
| Required recovery (`target`) | 50–100 % | 95 % | 1 % |

Meshes `tooth.stl`, `tube.stl`.

### P04R1 · Small-bore tubular sheller · M06

**Input state** — A dry ear envelope, core envelope, hand force and torque, feed and rotation rates, and assumed contact properties.

**Expected output** — Conditional detached and residual mass estimates, or a fit, load or detachment warning. Actual recovery is unknown.

**Mechanism** — Four fixed crowns contact individual kernel locations as the ear turns and advances. Friction supplies a tangential load in this simplified screen. The real tooth may also apply bearing forces.

**Equation** — Bare flats 34.1 mm and opposed crowns 26.1 mm. For each sampled kernel, N = k max(0, r cos(delta) - crown/2) within the 10 mm crown. Friction = mu N, resolved along axial and circumferential sliding. Sum axial forces and torques. Detach only when tangential force and accumulated sliding-work proxy both exceed assumed thresholds.

**Assumptions** — A staggered 12 by 12 kernel lattice and circular envelopes approximate contact with flat crowns. Stiffness, shear, work and compression limits are unmeasured. Sliding work is only a proxy for energy delivered to the pedicel. Tooth flanks, axial entry, kernel shape, neighbor support, bearing, cob damage and slip are unresolved.

**Failure conditions** — Reject incompatible envelopes, excessive assumed contact loads or hand force/torque, and insufficient conditional detachment. A passing screen cannot prove shelling or safe loads.

**Measurements needed** — Measure ear and core profiles, pedicel detachment force in relevant directions, force versus displacement, hand torque and axial force, breakage, residual kernels and repeated-lot variability.

Integration step 0.01 s. Horizon 180 s. Stress sweep `diam`.

| Parameter | Range | Default | Step |
| --- | --- | --- | --- |
| Ear envelope diameter (`diam`) | 22–40 mm | 30 mm | 1 mm |
| Core envelope diameter (`core`) | 10–34 mm | 22 mm | 1 mm |
| Assumed stiffness per contact (`stiff`) | 1–40 N/mm | 12 N/mm | 1 N/mm |
| Friction coefficient (`mu`) | 0.1–0.9 | 0.45 | 0.05 |
| Rotation rate (`rpm`) | 0–90 rpm | 30 rpm | 5 rpm |
| Axial feed rate (`feed`) | 2–30 mm/s | 12 mm/s | 2 mm/s |
| Available axial force (`hand`) | 10–200 N | 75 N | 5 N |
| Available hand torque (`torque`) | 0–10 N m | 4 N m | 0.25 N m |
| Assumed tangential detachment threshold (`shear`) | 1–30 N | 6 N | 1 N |
| Assumed contact work threshold (`fracture`) | 1–100 N mm | 20 N mm | 1 N mm |
| Assumed kernel compression limit (`crush`) | 5–100 N | 45 N | 5 N |
| Assumed normal limit per tooth (`limit`) | 10–250 N | 180 N | 5 N |
| Kernel-bearing length (`travel`) | 80–260 mm | 180 mm | 5 mm |
| Available kernel mass (`kernel`) | 40–350 g | 160 g | 5 g |
| Required recovery (`target`) | 50–100 % | 95 % | 1 % |

Meshes `tooth.stl`, `tube.stl`.

### P05 · Palm husker · M03

**Input state** — A loose husk leaf, palm push and replaceable steel tongue.

**Expected output** — A lifted leaf over the tongue stroke or a stall or bending warning.

**Mechanism** — The strapped palm guides a blunt tongue under a leaf. The tip lifts the leaf while the tongue bends at its support.

**Equation** — Required push = W tan(alpha + atan(mu)); root stress = 6 W L / (b t²).

**Assumptions** — Equivalent wedge angle is assumed. Steel tongue width 16 mm, thickness 3.175 mm, effective loaded length 20 mm. No strap snag model.

**Failure conditions** — Insufficient push or assumed bending limit stops the stroke. Fastener pullout is outside this model.

**Measurements needed** — Measure leaf lift force, effective lever length, tongue deflection and screw retention.

Integration step 0.02 s. Horizon 10 s. Stress sweep `load`.

| Parameter | Range | Default | Step |
| --- | --- | --- | --- |
| Leaf resistance (`load`) | 2–100 N | 20 N | 1 N |
| Friction coefficient (`mu`) | 0.1–0.9 | 0.35 | 0.05 |
| Push force (`hand`) | 5–150 N | 45 N | 5 N |
| Equivalent wedge angle (`angle`) | 2–30 deg | 8 deg | 1 deg |
| Assumed bending limit (`allow`) | 10–200 MPa | 100 MPa | 5 MPa |

Meshes `body.stl`, `tongue.stl`.

### P06 · Padded ear-grip pliers · M01

**Input state** — One husked ear, squeeze force and a hand-applied twist.

**Expected output** — A detached ear if jaw friction transmits the required torque.

**Mechanism** — Lever arms amplify squeeze force at the pads. Pad friction carries the twist into the ear.

**Equation** — N = squeeze force × lever ratio × efficiency. Torque capacity = mu N r. Angular acceleration = (drive - resistance) / I.

**Assumptions** — Combined jaw normal force is represented by N. Constant lever ratio and efficiency, inertia 0.04 kg m². Pad pressure distribution is omitted.

**Failure conditions** — Pad slip, stall or exceeding the assumed lever torque limit prevents release.

**Measurements needed** — Measure actual jaw force through the range of openings, pad slip, lever bending and pivot wear.

Integration step 0.02 s. Horizon 5 s. Stress sweep `mu`.

| Parameter | Range | Default | Step |
| --- | --- | --- | --- |
| Squeeze force (`squeeze`) | 5–150 N | 45 N | 5 N |
| Lever ratio (`ratio`) | 1–8 | 3 | 0.5 |
| Lever efficiency (`eff`) | 0.3–1 | 0.8 | 0.05 |
| Friction coefficient (`mu`) | 0.1–0.9 | 0.45 | 0.05 |
| Ear contact radius (`radius`) | 12–35 mm | 22 mm | 1 mm |
| Twist force (`hand`) | 10–150 N | 60 N | 5 N |
| Effective twist arm (`lever`) | 30–120 mm | 70 mm | 5 mm |
| Detachment torque (`resist`) | 0.2–8 N m | 0.8 N m | 0.1 N m |
| Assumed lever torque limit (`limit`) | 1–15 N m | 6 N m | 0.5 N m |

Meshes `lever.stl`.

### P07 · Receiving crate grip · M02

**Input state** — A loaded crate with two round handles and clamped sleeves.

**Expected output** — A lifted crate if the assumed sleeve friction and bar bending limits permit.

**Mechanism** — Hand force lifts the existing handle through the sleeve. Eccentric loading can rotate the sleeve around the bar.

**Equation** — Per-handle load = mg/2. Sleeve torque = load × eccentricity. Friction torque = mu N r. Bar stress = 32 M/(pi d³), M=F L/4.

**Assumptions** — Quasi-static lift, equal load sharing, 100 mm simply supported round bar and 10 mm eccentricity. Actual crate handles differ.

**Failure conditions** — Sleeve rotation or assumed bar stress limit stops the lift. This cannot establish the crate's rated capacity.

**Measurements needed** — Confirm handle geometry and manufacturer rating. Measure slip, grip comfort and deflection.

Integration step 0.02 s. Horizon 5 s. Stress sweep `mass`.

| Parameter | Range | Default | Step |
| --- | --- | --- | --- |
| Loaded crate mass (`mass`) | 1–30 kg | 8 kg | 1 kg |
| Clamp normal force per sleeve (`normal`) | 10–800 N | 250 N | 10 N |
| Friction coefficient (`mu`) | 0.1–0.9 | 0.5 | 0.05 |
| Assumed bar stress limit (`allow`) | 5–150 MPa | 60 MPa | 5 MPa |

Meshes `lower.stl`, `upper.stl`.

### P08 · Sorting tray · M04

**Input state** — A lot of ears with visible defects and possibly invisible hazards.

**Expected output** — Accepted, rejected and missed visible defects with a separate hidden-hazard count.

**Mechanism** — The tray spreads the lot. A person inspects each ear and moves suspect material to a separate container.

**Equation** — Each ear is sampled from a seeded distribution. Detection and false rejection use independent assumed probabilities.

**Assumptions** — Human detection is a scenario input. Hidden hazards are independent of appearance and cannot be detected by this model.

**Failure conditions** — Missed defects and accepted hidden hazards are reported. No result certifies food safety.

**Measurements needed** — Measure sorting time and agreement against an appropriate independent assessment. Use qualified food testing where warranted.

Integration step 0.1 s. Horizon 650 s. Stress sweep `detect`.

| Parameter | Range | Default | Step |
| --- | --- | --- | --- |
| Ears in lot (`count`) | 10–300 ears | 100 ears | 10 ears |
| Visible defect fraction (`defects`) | 0–60 % | 12 % | 1 % |
| Detection probability (`detect`) | 20–100 % | 85 % | 1 % |
| False rejection probability (`false`) | 0–40 % | 5 % | 1 % |
| Hidden hazard fraction (`hidden`) | 0–30 % | 3 % | 1 % |
| Inspection rate (`rate`) | 0.5–5 ears/s | 2 ears/s | 0.1 ears/s |

Meshes `base.stl`, `long.stl`, `short.stl`.

### P09 · Covered drying rack · M05

**Input state** — A wet ear lot, ambient equilibrium moisture and an assumed drying coefficient.

**Expected output** — Predicted moisture, removed water and elapsed time, with a warning if the target is unreachable.

**Mechanism** — Air removes water from the exposed crop. Timber rails carry the lot.

**Equation** — On a dry basis, dX/dt = -k_eff (X-Xeq). X = moisture wet fraction / (1-moisture wet fraction). Dry solids are conserved. Rail stress = 6M/(b h²).

**Assumptions** — Uniform moisture, constant ambient conditions, k_eff=k/max(1,load/5 kg). Four 40 × 40 mm rails over 920 mm share the crop load. Joints and roof are excluded.

**Failure conditions** — The target may be unreachable at the selected equilibrium. The target is illustrative and is not a safe-storage decision.

**Measurements needed** — Measure moisture at multiple tray locations over time, record weather and fit k and equilibrium independently.

Integration step 300 s. Horizon 259200 s. Stress sweep `equilibrium`.

| Parameter | Range | Default | Step |
| --- | --- | --- | --- |
| Initial wet lot (`mass`) | 1–20 kg | 5 kg | 1 kg |
| Initial moisture wet basis (`initial`) | 10–40 % | 28 % | 1 % |
| Equilibrium moisture wet basis (`equilibrium`) | 5–35 % | 11 % | 1 % |
| Target moisture wet basis (`target`) | 8–30 % | 14 % | 1 % |
| Assumed drying coefficient (`k`) | 0.01–0.5 1/h | 0.08 1/h | 0.01 1/h |
| Assumed timber modulus (`E`) | 2000–14000 MPa | 8000 MPa | 500 MPa |
| Assumed rail stress limit (`allow`) | 2–30 MPa | 8 MPa | 1 MPa |
| Rail deflection limit (`deflect`) | 0.5–10 mm | 3 mm | 0.5 mm |

Meshes `batten.stl`, `edge.stl`, `long.stl`, `post.stl`, `rearstrap.stl`, `runner.stl`, `short.stl`, `sidestrap.stl`, `wedge.stl`.

### P10 · Interchangeable screens · M07

**Input state** — A mixed lot with grain, fines and oversized debris, and two mesh openings.

**Expected output** — Accepted grain, rejected material and lost sound grain after repeated screen contacts.

**Mechanism** — Particles encounter a coarse screen, then a fine screen. Size and orientation influence the chance of passing.

**Equation** — Pass probability per contact = 0.85 max(0, 1 - particle size / aperture). Eight contacts per screen.

**Assumptions** — One effective projected size per particle, independent contacts, 240 equal-mass particles. Shape, bridging and mesh flex are not resolved.

**Failure conditions** — Small sound kernels can be lost and similarly sized debris can remain. The result cannot detect toxins.

**Measurements needed** — Measure size distributions and pass fractions for both screens, including blockage and sound grain loss.

Integration step 0.15 s. Horizon 10 s. Stress sweep `fine`.

| Parameter | Range | Default | Step |
| --- | --- | --- | --- |
| Lot mass (`mass`) | 1–20 kg | 5 kg | 1 kg |
| Coarse aperture (`coarse`) | 5–25 mm | 14 mm | 0.5 mm |
| Fine aperture (`fine`) | 1–8 mm | 3 mm | 0.5 mm |
| Mean grain size (`grain`) | 4–14 mm | 8 mm | 0.5 mm |
| Size spread (`spread`) | 0.2–4 mm | 1.5 mm | 0.1 mm |
| Debris fraction (`debris`) | 0–40 % | 12 % | 1 % |

Meshes `ring.stl`.

### P11 · Dry storage riser · M08

**Input state** — Two filled bins, timber slat dimensions and measured grain moisture.

**Expected output** — A simplified slat stress and deflection estimate or a storage or load warning.

**Mechanism** — The slats transfer bin weight to the end rails. A simplified beam model checks a conservative central load per effective slat.

**Equation** — M=F L/4; stress=6M/(b h²); deflection=F L³/(48 E I), I=b h³/12.

**Assumptions** — Simply supported 720 mm span, 40 × 20 mm slat, equal load over effective slats. E and limits are assumed. Joints and floor are excluded.

**Failure conditions** — Exceeding an assumed stress or deflection limit, or exceeding the chosen moisture gate, stops the model.

**Measurements needed** — Measure timber properties, load sharing, joints, deflection and storage conditions. Moisture alone cannot certify storage.

Integration step 0.05 s. Horizon 4 s. Stress sweep `mass`.

| Parameter | Range | Default | Step |
| --- | --- | --- | --- |
| Total bin mass (`mass`) | 1–70 kg | 30 kg | 1 kg |
| Effective loaded slats (`slats`) | 1–8 | 4 | 1 |
| Assumed timber modulus (`E`) | 2000–14000 MPa | 8000 MPa | 500 MPa |
| Assumed stress limit (`allow`) | 2–30 MPa | 8 MPa | 1 MPa |
| Deflection limit (`deflect`) | 0.5–10 mm | 3 mm | 0.5 mm |
| Measured moisture (`moisture`) | 8–35 % | 13 % | 1 % |
| Chosen moisture gate (`target`) | 8–20 % | 14 % | 1 % |

Meshes `leg.stl`, `long.stl`, `short.stl`, `slat.stl`.

### P12 · Weighing and cooking station · M09

**Input state** — A weighed batch, pot, water and a rated heat source with assumed efficiency.

**Expected output** — A temperature trajectory and energy estimate, or a capacity or heating warning.

**Mechanism** — The cold board locates closed containers in two pockets. Separate rated equipment weighs and heats the batch.

**Equation** — Pocket radial clearance = (pocket diameter - container base diameter)/2. C dT/dt = efficiency × power - UA(T-ambient).

**Assumptions** — Pockets are 75 and 95 mm. Heat model is for the separate pot, not the board. Uniform temperature; water c=4180, grain c=1600, pot c=500 J/(kg K) assumed. No boiling, lime chemistry or food-safety model.

**Failure conditions** — Overfilling the assumed headspace or failing to reach the demonstration temperature stops the run. Temperature does not prove nixtamalization.

**Measurements needed** — Use a tested recipe and rated equipment. Measure temperature at several locations, power and actual losses.

Integration step 2 s. Horizon 7200 s. Stress sweep `power`.

| Parameter | Range | Default | Step |
| --- | --- | --- | --- |
| Dry maize mass (`grain`) | 0.5–5 kg | 2 kg | 0.5 kg |
| Water mass (`water`) | 0.5–8 kg | 4 kg | 0.5 kg |
| Heat input (`power`) | 0.3–4 kW | 2 kW | 0.1 kW |
| Heat efficiency (`eff`) | 0.2–0.95 | 0.65 | 0.05 |
| Heat loss coefficient (`loss`) | 1–35 W/K | 9 W/K | 1 W/K |
| Demo target temperature (`target`) | 60–98 °C | 90 °C | 1 °C |
| Small container base diameter (`small`) | 50–90 mm | 70 mm | 1 mm |
| Large container base diameter (`large`) | 65–110 mm | 90 mm | 1 mm |

Meshes `board.stl`.

### P13 · Supported drain cradle · M10

**Input state** — Free liquid in a supported basket, a catch pan and an effective open mesh area.

**Expected output** — Collected liquid and remaining free liquid, or an overflow or blockage warning.

**Mechanism** — Gravity drives liquid through the mesh. The cradle supports the basket rim while the pan collects liquid. A beam proxy screens the top plate under a central load.

**Equation** — Q = Cd A_effective sqrt(2 g h). A_effective = A (1-blockage). Head falls in proportion to remaining free liquid. Beam stress = 6M/(b h²), M=F L/4.

**Assumptions** — Orifice approximation with constant discharge coefficient 0.6. Top plate represented by one 40 × 3 mm strip over 350 mm, E=193000 MPa. No weld, hot handling or solids model. Residual 0.1 L.

**Failure conditions** — Blocked mesh or insufficient pan volume prevents completion. No structural or burn-safety rating is calculated.

**Measurements needed** — Measure flow versus head and blockage using cold water, verify pan and rim fit, then assess safe handling separately.

Integration step 0.02 s. Horizon 120 s. Stress sweep `block`.

| Parameter | Range | Default | Step |
| --- | --- | --- | --- |
| Initial free liquid (`volume`) | 0.2–10 L | 3 L | 0.2 L |
| Open mesh area (`area`) | 1–100 cm² | 20 cm² | 1 cm² |
| Blocked fraction (`block`) | 0–100 % | 40 % | 1 % |
| Initial liquid head (`head`) | 5–150 mm | 50 mm | 5 mm |
| Pan capacity (`pan`) | 0.5–12 L | 5 L | 0.5 L |
| Supported basket and contents (`load`) | 0.5–15 kg | 5 kg | 0.5 kg |
| Assumed plate stress limit (`allow`) | 10–200 MPa | 100 MPa | 5 MPa |
| Plate deflection limit (`deflect`) | 0.5–10 mm | 4 mm | 0.5 mm |

Meshes `foot.stl`, `gusset.stl`, `leg.stl`, `top.stl`.

### P14 · Wet mill station · M11

**Input state** — Drained nixtamal, hand force, crank radius and assumed grinding energy per mass.

**Expected output** — Processed mass over crank rotations or a stall or mounting-limit warning.

**Mechanism** — Crank torque turns the purchased grinding discs. The board and backing plate transfer load to the bench. Material advances by an assumed mass per revolution.

**Equation** — Torque = F r. Resistance = friction torque + specific energy × mass per revolution / (2 pi). Angular acceleration = net torque / I. Board stress proxy = 6M/(b h²).

**Assumptions** — Constant feed per revolution, inertia 0.15 kg m² and a cadence cap with excess hand torque throttled at the cap. Board is a 100 × 25 mm cantilever over 80 mm with a tip load and crank moment. Bench, bolts, texture and clogging are excluded.

**Failure conditions** — Insufficient torque stalls the mill. An assumed mount torque limit can be exceeded.

**Measurements needed** — Measure crank force, speed, mass per revolution, texture and mount motion for the actual mill.

Integration step 0.02 s. Horizon 1200 s. Stress sweep `energy`.

| Parameter | Range | Default | Step |
| --- | --- | --- | --- |
| Tangential hand force (`hand`) | 5–120 N | 45 N | 5 N |
| Crank radius (`radius`) | 50–200 mm | 120 mm | 5 mm |
| Specific grinding energy (`energy`) | 1–80 kJ/kg | 4 kJ/kg | 1 kJ/kg |
| Feed per revolution (`feed`) | 1–15 g/rev | 5 g/rev | 1 g/rev |
| Bearing friction torque (`friction`) | 0.1–4 N m | 0.8 N m | 0.1 N m |
| Cadence cap (`rpm`) | 10–100 rpm | 45 rpm | 5 rpm |
| Batch mass (`mass`) | 0.1–3 kg | 1 kg | 0.1 kg |
| Assumed mount torque limit (`limit`) | 1–20 N m | 10 N m | 0.5 N m |
| Mill mass on overhang (`millMass`) | 1–20 kg | 5 kg | 1 kg |
| Assumed board stress limit (`allow`) | 2–30 MPa | 8 MPa | 1 MPa |

Meshes `board.stl`, `plate.stl`.

### P15 · Water dosing cup · M12

**Input state** — Water, an intended addition and a fill error for the 50.27 mL nominal cup.

**Expected output** — Delivered water, spilled water and deviation from the intended addition.

**Mechanism** — A hand pours water into the cylindrical cup and transfers its contents to the mixing bowl.

**Equation** — Nominal volume = pi r² h = pi × 20² × 40 mm³ = 50.27 mL. Fill is limited by the rim.

**Assumptions** — A constant pour rate, signed fill bias and fixed transfer loss are assumptions. The model has no fluid sloshing or calibration.

**Failure conditions** — Overfill spills. Dose error beyond the chosen tolerance is reported.

**Measurements needed** — Weigh repeated fills and transfers, record water temperature and use the observed variation.

Integration step 0.02 s. Horizon 90 s. Stress sweep `bias`.

| Parameter | Range | Default | Step |
| --- | --- | --- | --- |
| Intended addition (`aim`) | 10–70 mL | 50 mL | 1 mL |
| Fill bias (`bias`) | -8–8 mL | 0 mL | 0.5 mL |
| Pour rate (`flow`) | 1–30 mL/s | 10 mL/s | 1 mL/s |
| Transfer loss (`loss`) | 0–20 % | 2 % | 1 % |
| Dose tolerance (`tol`) | 0.5–10 mL | 3 mL | 0.5 mL |

Meshes `cup.stl`.

### P16 · Lift-off portion form · M13

**Input state** — Masa with assumed density, fill variation and release fraction.

**Expected output** — Ten portion masses, their range and the amount retained on the form.

**Mechanism** — The frame defines a cavity. Leveling fills it and lifting releases a portion onto the base.

**Equation** — Cavity volume = [60 × 40 - 4(4² - pi × 4²/4)] × 20 = 47.73 mL. Mass = volume × density × fill fraction × release fraction.

**Assumptions** — Independent seeded underfill between 1 minus variation and 1, constant density and release fraction. Adhesion and compaction are not physically resolved.

**Failure conditions** — Portions outside the target tolerance or material retained on the frame are reported.

**Measurements needed** — Weigh repeated portions at measured hydration and record release time, sticking and density.

Integration step 0.1 s. Horizon 40 s. Stress sweep `variation`.

| Parameter | Range | Default | Step |
| --- | --- | --- | --- |
| Assumed masa density (`density`) | 0.7–1.5 g/mL | 1.1 g/mL | 0.05 g/mL |
| Fill variation (`variation`) | 0–25 % | 3 % | 1 % |
| Released fraction (`release`) | 50–100 % | 98 % | 1 % |
| Target mass (`target`) | 25–75 g | 50 g | 1 g |
| Mass tolerance (`tol`) | 1–15 g | 5 g | 1 g |

Meshes `base.stl`, `frame.stl`.

### P17 · Wash and waste station · M14

**Input state** — Clean wet utensils on the rack and a separately collected alkaline waste volume.

**Expected output** — Estimated remaining surface water, rack stress proxy and waste capacity warning.

**Mechanism** — Gravity drains water from clean utensils. Air removes the remaining film while waste is collected separately.

**Equation** — Film loss = assumed evaporation rate × area factor × time. A rod stress proxy uses M=F L/4 and stress=32 M/(pi d³).

**Assumptions** — Constant evaporation and equal loading on eight 6 mm rods over 220 mm. No microbial kill or wastewater chemistry model.

**Failure conditions** — An assumed rod limit or waste-container overflow stops the model. Dry appearance cannot certify sanitation.

**Measurements needed** — Inspect welds and cleaning, measure drying conditions and verify the waste disposal route.

Integration step 5 s. Horizon 7200 s. Stress sweep `load`.

| Parameter | Range | Default | Step |
| --- | --- | --- | --- |
| Initial surface water (`film`) | 1–100 g | 30 g | 1 g |
| Evaporation rate (`evap`) | 0.1–10 g/min | 1.5 g/min | 0.1 g/min |
| Airflow factor (`air`) | 0.2–3 | 1 | 0.1 |
| Utensil load (`load`) | 0.5–15 kg | 3 kg | 0.5 kg |
| Assumed rod stress limit (`allow`) | 5–150 MPa | 60 MPa | 5 MPa |
| Waste liquid (`waste`) | 0.5–20 L | 5 L | 0.5 L |
| Waste container capacity (`capacity`) | 1–20 L | 10 L | 1 L |

Meshes `foot.stl`, `long.stl`, `peg.stl`, `short.stl`.
