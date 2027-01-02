# Corn study notes

This is the material counterpart to the device audit. The [interactive corn studies](https://sguzman.github.io/maize-handtools/corn/) provide rotatable meshes, OBJ export, adjustable response curves and links to each device. The meshes are illustrative geometry, not scans of local maize. See the [measurement plan](corn-method.md) for calibration and evidence gaps.

Every numerical default is a scenario assumption. Published observations are described in the source notes and do not calibrate the local crop. The models do not establish food safety, tool reliability or actual yield.

## M00 · Standing ear and crop survey

**Input state** — Standing mature plant and attached ear.

**Expected output** — A recorded crop description and candidate dimensions.

**Material structure** — The ear includes cob, kernels, husk and a shank connecting it to the stalk. Ear diameter changes along its length.

**Mechanism** — A survey measures geometry and moisture before selecting a tool. The ellipsoid is a rough envelope, not the internal cob.

**Model** — V = π L D² / 6. Assumed mass = V × bulk density.

**Limits** — A single ellipsoid misses taper, irregular rows and variation between plants.

**Measurements** — Record variety, row, maturity, moisture method and diameters at the base, middle and tip. Weigh ear and cob separately.

[Open this study](https://sguzman.github.io/maize-handtools/corn/?stage=M00).

| Parameter | Scenario range | Default |
| --- | --- | --- |
| Envelope length | 80–300 mm | 180 mm |
| Envelope diameter | 25–65 mm | 42 mm |
| Assumed bulk density | 0.4–1.3 g/cm³ | 0.8 g/cm³ |

Sources FAO · Maize in Human Nutrition, post-harvest technology · Su et al. · Maize kernel and pedicel properties.

## M01 · Ear shank and detachment

**Input state** — Ear attached to the standing plant.

**Expected output** — Detached ear and a remaining stalk.

**Material structure** — The ear shank joins the ear to the plant. Its cross-section and attachment differ from a kernel pedicel.

**Mechanism** — A hand twist or bend loads the shank. This screen treats a circular section as a cantilever under perpendicular force.

**Model** — M = F L. I = π d⁴ / 64. Bending stress = M d / (2 I).

**Limits** — The plant can bend, twist or uproot. Shank strength, section shape and failure mode are unmeasured.

**Measurements** — Measure shank dimensions, force direction, lever arm and force versus displacement. Record stalk damage and slips.

Related device P06. [Open this study](https://sguzman.github.io/maize-handtools/corn/?stage=M01).

| Parameter | Scenario range | Default |
| --- | --- | --- |
| Peak hand force | 5–150 N | 40 N |
| Perpendicular lever arm | 10–150 mm | 60 mm |
| Equivalent shank diameter | 4–30 mm | 12 mm |
| Assumed bending strength | 1–80 MPa | 15 MPa |

Sources FAO · Maize in Human Nutrition, post-harvest technology.

## M02 · Ears during carrying

**Input state** — Detached ears in a supported load.

**Expected output** — Transported ears with recorded loss and damage.

**Material structure** — Husks cushion exposed kernels. Kernel and cob contact areas are uneven and change with packing.

**Mechanism** — A simplified equal-load contact screen divides weight over supported ears and a chosen contact area.

**Model** — F per ear = m g / n. Pressure = F / A.

**Limits** — Real packing has force chains and impacts. The crate handle rating is a separate question.

**Measurements** — Record load, packing depth, impacts, contact marks and damage before and after transport.

Related device P07. [Open this study](https://sguzman.github.io/maize-handtools/corn/?stage=M02).

| Parameter | Scenario range | Default |
| --- | --- | --- |
| Supported mass | 1–30 kg | 8 kg |
| Load-bearing ears | 1–40  | 12  |
| Contact area per ear | 1–500 mm² | 80 mm² |
| Assumed pressure limit | 0.01–5 MPa | 0.5 MPa |

Sources FAO · Maize in Human Nutrition, post-harvest technology · Su et al. · HANDY kernel crushing study.

## M03 · Husk leaves and silk

**Input state** — Husked ear with overlapping leaves and silk.

**Expected output** — Exposed ear and separated husk leaves.

**Material structure** — Husk leaves overlap around the ear. Fibers run preferentially along the leaf, so tearing direction matters.

**Mechanism** — A lifted leaf can peel from the ear. An ideal flexible strip gives an energy-release estimate for a steady peel angle.

**Model** — G = F (1 − cos θ) / b. Width b is in metres for G in J/m².

**Limits** — The model omits leaf stretching, root tearing, friction and multiple leaves. Tensile strength is not peel resistance.

**Measurements** — Measure force versus peel distance and angle for inner and outer leaves. Separate starting force from steady peeling.

Related device P05. [Open this study](https://sguzman.github.io/maize-handtools/corn/?stage=M03).

| Parameter | Scenario range | Default |
| --- | --- | --- |
| Peel force | 1–100 N | 15 N |
| Engaged leaf width | 5–80 mm | 25 mm |
| Final peel angle | 0–180 deg | 90 deg |
| Assumed peel resistance | 10–5000 J/m² | 500 J/m² |

Sources Guimarães et al. · Corn Husks Mechanical Characterization · FAO · Maize in Human Nutrition, post-harvest technology.

## M04 · Visible kernel defects

**Input state** — Exposed ears with possible surface defects.

**Expected output** — Recorded accepted and segregated lots.

**Material structure** — A crack, missing piece or discolored surface can be visible. Internal damage and toxins may be invisible.

**Mechanism** — An ellipsoidal cavity estimates missing volume. Contact force and area give a separate pressure proxy.

**Model** — V = 4π a b c / 3. Pressure = F / A.

**Limits** — Defect shape is idealized. No geometric inspection can establish absence of mycotoxins.

**Measurements** — Photograph defects, record location and compare with an appropriate independent assessment of suspect lots.

Related device P08. [Open this study](https://sguzman.github.io/maize-handtools/corn/?stage=M04).

| Parameter | Scenario range | Default |
| --- | --- | --- |
| Defect radius X | 0.1–4 mm | 1 mm |
| Defect radius Y | 0.1–4 mm | 1.5 mm |
| Defect radius Z | 0.1–4 mm | 0.8 mm |
| Assumed kernel volume | 20–500 mm³ | 100 mm³ |
| Contact force | 1–100 N | 10 N |
| Contact area | 1–50 mm² | 10 mm² |

Sources FAO · Maize in Human Nutrition, post-harvest technology · Su et al. · HANDY kernel crushing study.

## M05 · Drying the ear

**Input state** — Moist ears or grain exposed to air.

**Expected output** — A drier lot with measured moisture distribution.

**Material structure** — Water moves from the kernel interior toward the surface and air. The cob and husk can impede airflow.

**Mechanism** — A first-order dry-basis model approaches a supplied equilibrium moisture at a constant rate.

**Model** — X = w / (1 − w). X(t) = Xe + (X0 − Xe) exp(−k t).

**Limits** — The rate and equilibrium are assumed. Weather, air speed, tray position and internal gradients are omitted.

**Measurements** — Weigh matched samples over time and measure wet-basis moisture at multiple tray positions. Record air temperature and humidity.

Related device P09. [Open this study](https://sguzman.github.io/maize-handtools/corn/?stage=M05).

| Parameter | Scenario range | Default |
| --- | --- | --- |
| Initial moisture | 5–40 % wet basis | 25 % wet basis |
| Assumed equilibrium moisture | 5–35 % wet basis | 12 % wet basis |
| Assumed exchange rate | 0.001–0.2 1/h | 0.025 1/h |
| Initial lot mass | 1–30 kg | 5 kg |
| Drying duration | 1–120 h | 36 h |

Sources Experimental analysis of corn drying and desorption · FAO · Maize in Human Nutrition, post-harvest technology.

## M06 · Kernel attachment and shelling

**Input state** — Dry ear with kernels attached through their pedicels.

**Expected output** — Loose kernels and a cob, with residual and damaged kernels recorded.

**Material structure** — The pedicel joins the kernel base to the cob. Neighboring kernels support and constrain it. The pericarp covers the kernel, while germ and endosperm occupy its interior.

**Mechanism** — A sideways tooth force produces shear and a bending moment at the attachment. An axial load acts in a different direction. An outward pull loads the attachment in tension. Friction can slip and pressure can crush the kernel before the root fails.

**Model** — I = A² / (4π) for a circular section. Side or axial failure uses (F / τA)² + (F h c / σI)² = 1. Pull uses F = σt A. Available friction = μN. These are assumed criteria.

**Limits** — No measured local pedicel geometry, directional strength or contact area. The interaction rule is hypothetical. Tooth flank bearing, neighboring support and fracture energy are omitted.

**Measurements** — Measure directional force–displacement curves on dry white ears, both isolated and intact. Record moisture, contact geometry, root failure, crushing and retained kernels.

Related device P04R1. [Open this study](https://sguzman.github.io/maize-handtools/corn/?stage=M06).

| Parameter | Scenario range | Default |
| --- | --- | --- |
| Load direction | Circumferential shear / bending / Axial shear / bending / Outward tension | Circumferential shear / bending |
| Effective root area | 0.5–12 mm² | 4 mm² |
| Assumed side shear strength | 0.5–15 MPa | 3 MPa |
| Assumed axial shear strength | 0.5–15 MPa | 4 MPa |
| Assumed bending strength | 2–60 MPa | 20 MPa |
| Assumed tensile strength | 0.5–20 MPa | 3 MPa |
| Effective moment arm | 0.5–6 mm | 1.5 mm |
| Assumed contact stiffness | 0.5–30 N/mm | 5 N/mm |
| Normal contact force | 0–100 N | 20 N |
| Friction coefficient | 0.05–1  | 0.4  |
| Available force per contact | 0–50 N | 15 N |
| Contact area | 1–50 mm² | 10 mm² |
| Assumed crushing pressure | 0.2–20 MPa | 5 MPa |
| Imposed travel | 0.5–10 mm | 4 mm |

Sources Su et al. · Maize kernel and pedicel properties · Zhu, Chi & Ma · Mechanical properties of corn · Su et al. · HANDY kernel crushing study.

## M07 · Clean grain and debris

**Input state** — Loose kernels mixed with cob, husk and fines.

**Expected output** — Separated grain and measured reject fractions.

**Material structure** — A kernel has unequal dimensions. Debris can have the same projected size as sound grain.

**Mechanism** — An elliptical projection estimates passage through a square aperture at a range of in-plane angles.

**Model** — w′ = √(w² cos² θ + t² sin² θ). h′ = √(w² sin² θ + t² cos² θ). Both must fit.

**Limits** — The projection ignores the third axis, mesh wire, bridging and orientation bias. It cannot identify toxins.

**Measurements** — Measure length, width and thickness distributions for grain and debris. Weigh sound grain in both fractions.

Related device P10. [Open this study](https://sguzman.github.io/maize-handtools/corn/?stage=M07).

| Parameter | Scenario range | Default |
| --- | --- | --- |
| Kernel width | 3–14 mm | 8 mm |
| Kernel thickness | 1–9 mm | 4 mm |
| Square aperture | 1–16 mm | 8 mm |

Sources FAO · Maize in Human Nutrition, post-harvest technology.

## M08 · Stored dry grain

**Input state** — Clean grain in a storage container.

**Expected output** — A lot with recorded moisture and storage conditions.

**Material structure** — Grain exchanges moisture with surrounding air. Local moisture and temperature can vary within a bin.

**Mechanism** — A first-order exchange scenario shows possible moisture change toward an assumed equilibrium.

**Model** — X(t) = Xe + (X0 − Xe) exp(−k t), with X on a dry basis.

**Limits** — No microbial growth, condensation, insects or spatial gradients are modeled. No result establishes safe storage.

**Measurements** — Record grain temperature, moisture at several locations, ambient humidity and storage duration.

Related device P11. [Open this study](https://sguzman.github.io/maize-handtools/corn/?stage=M08).

| Parameter | Scenario range | Default |
| --- | --- | --- |
| Initial moisture | 5–40 % wet basis | 25 % wet basis |
| Assumed equilibrium moisture | 5–35 % wet basis | 12 % wet basis |
| Assumed exchange rate | 0.001–0.2 1/h | 0.025 1/h |
| Initial lot mass | 1–30 kg | 5 kg |
| Storage duration | 1–90 days | 14 days |

Sources FAO · Maize in Human Nutrition, post-harvest technology · Experimental analysis of corn drying and desorption.

## M09 · Lime-cooked nixtamal

**Input state** — Clean grain, water and food-grade lime under a tested recipe.

**Expected output** — Cooked kernels in alkaline cooking liquid.

**Material structure** — The pericarp, germ and endosperm respond differently to heat, water and alkali. The outer layer can change structure.

**Mechanism** — A fixed-surface slab diffusion model illustrates how a moisture gradient can develop through a kernel. Diffusivity varies with temperature under an assumed Arrhenius relation.

**Model** — Mean uptake fraction = 1 − (8 / π²) Σ exp[−(2n+1)² π² D t / (4 L²)] / (2n+1)².

**Limits** — Temperature is uniform and constant. Diffusivity at 80 °C and activation energy are assumed. Calcium uptake, pericarp breakdown, swelling and starch transitions require separate models.

**Measurements** — Record time, temperature, lime and water masses, kernel moisture and pericarp condition using a tested recipe.

Related device P12. [Open this study](https://sguzman.github.io/maize-handtools/corn/?stage=M09).

| Parameter | Scenario range | Default |
| --- | --- | --- |
| Initial grain mass | 0.5–10 kg | 2 kg |
| Initial moisture | 5–25 % wet basis | 12 % wet basis |
| Assumed surface equilibrium | 26–70 % wet basis | 55 % wet basis |
| Slab half-thickness | 0.5–5 mm | 2 mm |
| Assumed diffusivity at 80 °C | 0.1–30 10⁻¹⁰ m²/s | 3 10⁻¹⁰ m²/s |
| Kernel temperature | 60–100 °C | 85 °C |
| Assumed activation energy | 5–80 kJ/mol | 30 kJ/mol |
| Exposure time | 1–180 min | 45 min |

Sources Gutiérrez-Cortez et al. · Maize pericarp during lime cooking · Valderrama-Bravo et al. · Calcium uptake in nixtamalization · Enríquez-Castro et al. · Traditional and extrusion nixtamalization.

## M10 · Steeped and rinsed nixtamal

**Input state** — Cooked kernels and retained cooking liquid.

**Expected output** — Rinsed kernels, separated liquid and lost solids.

**Material structure** — Steeping continues water and mineral redistribution. Rinsing removes some loosened pericarp and liquid.

**Mechanism** — A fixed-surface slab estimates moisture uptake during steeping. Each ideal mixed rinse then dilutes retained soluble material. A separate assumed fraction accounts for grain solids lost per rinse.

**Model** — Steeping uses the slab uptake model from M09. Sₙ = S₀ [Vr / (Vr + Vw)]ⁿ. Grain solids = M₀ (1 − ℓ)ⁿ.

**Limits** — Steeping temperature is constant. The Arrhenius parameters are assumed. Real rinses are not perfectly mixed. Soluble material is a separate pool and does not measure pH. Moisture lost with solids is omitted.

**Measurements** — Weigh retained liquid, rinse water and dry solids in each discharge. Measure pH separately.

Related device P13. [Open this study](https://sguzman.github.io/maize-handtools/corn/?stage=M10).

| Parameter | Scenario range | Default |
| --- | --- | --- |
| Initial kernel moisture | 10–35 % wet basis | 25 % wet basis |
| Assumed surface equilibrium | 36–70 % wet basis | 55 % wet basis |
| Slab half-thickness | 0.5–5 mm | 2 mm |
| Assumed diffusivity at 80 °C | 0.1–30 10⁻¹⁰ m²/s | 2 10⁻¹⁰ m²/s |
| Steeping temperature | 15–90 °C | 30 °C |
| Assumed activation energy | 5–80 kJ/mol | 30 kJ/mol |
| Steeping time | 1–900 min | 360 min |
| Time per rinse | 1–20 min | 3 min |
| Initial soluble material | 1–200 g | 20 g |
| Retained liquid | 0.1–3 L | 0.5 L |
| Water per rinse | 0.1–5 L | 1 L |
| Rinse cycles | 1–8  | 3  |
| Initial grain dry solids | 0.5–10 kg | 2 kg |
| Assumed solids loss per rinse | 0–20 % | 2 % |

Sources Gutiérrez-Cortez et al. · Maize pericarp during lime cooking · Valderrama-Bravo et al. · Calcium uptake in nixtamalization.

## M11 · Wet-ground nixtamal

**Input state** — Drained nixtamal with a measured moisture state.

**Expected output** — Wet ground material with a measured particle-size distribution.

**Material structure** — The softened kernel contains endosperm, germ and remaining pericarp. Grinding fractures and deforms these components.

**Mechanism** — A Rittinger-style energy screen relates added surface area to assumed specific energy. Crank torque follows power divided by angular speed.

**Model** — E = K (1 / d₁ − 1 / d₀). T = E × mass flow / ω + bearing torque. F = T / crank radius.

**Limits** — Wet maize is deformable and heterogeneous. K is unmeasured, and the target size is prescribed rather than predicted.

**Measurements** — Measure torque, rpm, throughput, water addition, temperature and particle sizes after each pass.

Related device P14. [Open this study](https://sguzman.github.io/maize-handtools/corn/?stage=M11).

| Parameter | Scenario range | Default |
| --- | --- | --- |
| Input particle size | 3–12 mm | 6 mm |
| Target particle size | 0.1–3 mm | 0.8 mm |
| Assumed energy coefficient | 0.1–30 kJ mm/kg | 3 kJ mm/kg |
| Mass flow | 1–30 kg/h | 5 kg/h |
| Crank speed | 10–100 rpm | 45 rpm |
| Bearing torque | 0–5 N m | 0.8 N m |
| Crank radius | 50–250 mm | 120 mm |
| Available hand force | 5–150 N | 45 N |

Sources Enríquez-Castro et al. · Traditional and extrusion nixtamalization.

## M12 · Hydrated and kneaded masa

**Input state** — Wet-ground nixtamal and measured added water.

**Expected output** — Masa with recorded bulk moisture and consistency.

**Material structure** — Masa contains hydrated particles, starch, germ and pericarp fragments. Its texture depends on treatment and mixing.

**Mechanism** — A water balance gives the addition for a target bulk moisture. Torque and rotation give mechanical work. An ideal Kelvin–Voigt shear model screens peak torque and viscous dissipation.

**Model** — Water added = M (wt − w0) / (1 − wt). Work = torque × angular speed × time. Peak shear stress = strain × √(G² + (ηω)²). Torque ≈ stress × area × radius.

**Limits** — Bulk moisture cannot establish uniformity or texture. The homogeneous linear shear model, modulus, viscosity and geometry are illustrative and uncalibrated.

**Measurements** — Record water additions, kneading time, force and a repeatable texture test. Compare multiple lots.

Related device P15. [Open this study](https://sguzman.github.io/maize-handtools/corn/?stage=M12).

| Parameter | Scenario range | Default |
| --- | --- | --- |
| Initial masa mass | 0.5–10 kg | 2 kg |
| Initial moisture | 20–65 % | 48 % |
| Target moisture | 25–70 % | 56 % |
| Assumed mixing torque | 0.1–20 N m | 3 N m |
| Mixing rate | 5–100 rpm | 30 rpm |
| Mixing time | 1–30 min | 5 min |
| Assumed shear modulus | 1–100 kPa | 15 kPa |
| Assumed shear viscosity | 0.1–30 kPa s | 4 kPa s |
| Shear strain amplitude | 0.05–1  | 0.35  |
| Effective sheared area | 5–100 cm² | 20 cm² |
| Effective mixing radius | 20–150 mm | 60 mm |
| Assumed masa density | 0.6–1.6 kg/L | 1.1 kg/L |

Sources Enríquez-Castro et al. · Traditional and extrusion nixtamalization · Mixing effect on corn dough rheology.

## M13 · Portioned fresh masa

**Input state** — Mixed masa at a measured hydration.

**Expected output** — Portions with measured mass and retained material.

**Material structure** — Masa is a cohesive wet particulate dough. Density and sticking vary with hydration and compaction.

**Mechanism** — A filled cavity gives a volume estimate. Assumed density and release fraction determine the portion mass.

**Model** — Mass = volume × density × fill fraction. Released mass = mass × release fraction. Pressure = F / A.

**Limits** — Density, adhesion and release are inputs. The model does not predict dough rheology.

**Measurements** — Weigh repeated fills and releases at recorded moisture. Record residue and time.

Related device P16. [Open this study](https://sguzman.github.io/maize-handtools/corn/?stage=M13).

| Parameter | Scenario range | Default |
| --- | --- | --- |
| Cavity volume | 10–100 mL | 48 mL |
| Assumed density | 0.6–1.6 g/mL | 1.1 g/mL |
| Fill fraction | 50–100 % | 98 % |
| Released fraction | 50–100 % | 98 % |
| Compaction force | 1–150 N | 20 N |
| Loaded area | 100–5000 mm² | 2400 mm² |

Sources Enríquez-Castro et al. · Traditional and extrusion nixtamalization · Mixing effect on corn dough rheology.

## M14 · Masa residue and wash water

**Input state** — Residual masa, utensils and wash water.

**Expected output** — Separated solids and collected wastewater.

**Material structure** — Wet residues contain water and maize solids. Cooking liquid may contain alkali and dissolved material.

**Mechanism** — A mass balance separates assumed captured solids from solids remaining in wash water.

**Model** — Solids = M × solids fraction. Captured solids = solids × capture fraction. Account for added water separately.

**Limits** — Capture is assumed. No pH, sanitation or wastewater safety is established by the balance.

**Measurements** — Weigh collected solids and liquid, record water use and measure pH with a suitable method. Follow local disposal guidance.

Related device P17. [Open this study](https://sguzman.github.io/maize-handtools/corn/?stage=M14).

| Parameter | Scenario range | Default |
| --- | --- | --- |
| Wet residue mass | 0.1–5 kg | 1 kg |
| Residue solids | 5–80 % | 40 % |
| Added wash water | 0.5–20 kg | 5 kg |
| Solids captured | 0–100 % | 80 % |

Sources FAO · Maize in Human Nutrition, post-harvest technology · Valderrama-Bravo et al. · Calcium uptake in nixtamalization.

## Research sources

- [FAO · Maize in Human Nutrition, post-harvest technology](https://www.fao.org/4/t0395e/T0395E04.htm) — Process overview and storage context. Values depend on conditions.
- [Guimarães et al. · Corn Husks Mechanical Characterization](https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/26705/1/Proci08.00080.PDF) — Tensile tests compare directions relative to husk fibers. A conference report, not a peel-force calibration.
- [Su et al. · Maize kernel and pedicel properties](https://doi.org/10.1111/jfpe.13778) — Study of 28 cultivars at 19.24–36.64% moisture, wet basis. The authors report 4.71–7.94 N for one kernel at 19.24–22.50% moisture. This is not a calibration for local dry white maize.
- [Zhu, Chi & Ma · Mechanical properties of corn](https://doi.org/10.3390/agronomy13020545) — Measures normal and directional shear failure. Adjacent kernels were removed for pedicel tests, limiting transfer to an intact ear.
- [Su et al. · HANDY kernel crushing study](https://doi.org/10.1186/s13007-021-00729-2) — Impact damage assessment. Impact results cannot directly calibrate slow compression.
- [Experimental analysis of corn drying and desorption](https://doi.org/10.3390/pr11010184) — Thin-layer and elevated-temperature experiments. Not a calibration for a sheltered local ear rack.
- [Gutiérrez-Cortez et al. · Maize pericarp during lime cooking](https://www.sciencedirect.com/science/article/abs/pii/S0733521009001465) — Microscopy of QPM during cooking. Pericarp changes depend on treatment.
- [Valderrama-Bravo et al. · Calcium uptake in nixtamalization](https://www.sciencedirect.com/science/article/pii/S0260877409006116) — Reports mechanisms beyond simple diffusion, including changes in the pericarp.
- [Enríquez-Castro et al. · Traditional and extrusion nixtamalization](https://doi.org/10.1155/2020/5927670) — Compares products from white maize. Rheology depends on processing and starch changes.
- [Mixing effect on corn dough rheology](https://www.scielo.org.mx/scielo.php?pid=S1665-14562021000200096&script=sci_arttext) — White-corn dough study with controlled mixing and water addition. Its conditions are not universal.
