# Stage audit

## Verdict

The digital register covers M00–M14, but the complete maize-to-masa process is **not engineered or demonstrated end to end**. The 19 laboratory entries comprise a synthetic survey and 18 design variants. Some entries model a fixture or an assumed operation rather than the transformation in the milestone. No physical throughput, recovery, structural rating, food safety or repeatability has been demonstrated.

This audit compares the process and roadmap with the design records, CAD source, laboratory equations and tests. Mesh and software checks establish digital consistency only. The [sheller mechanics review](sheller-mechanics.md) explains the specific gap that prompted this audit.

## Stage decisions

| Stage | Digital evidence | Finding | Required before claiming completion |
| --- | --- | --- | --- |
| M00 Survey | Synthetic sample and fit statistics | No measured local white-maize population or paired ear/core profile | Define sampling by row and maturity, record moisture method, diameters along each ear and uncertainty |
| M01 Harvest | P01 strap and P06 pliers CAD, friction/torque screens | Assumed detachment torque and contact radius. Neither model resolves stalk bending, gripping pressure, hand span or cycle time | Map lever geometry and pad contact through opening range, define detachment and slip cases, compare bare-hand handling and full cycle |
| M02 Carry | P07 sleeve CAD and bar/friction proxy | Sleeve fits only straight round handles. Manufacturer handle strength, uneven loading and full transport are unresolved | Specify actual crate interface and rated load, include asymmetric lift and handling time or select the original handle |
| M03 Husk | P02 wedge, P05 palm tongue and wedge proxy | Only a loosened leaf is lifted. Root separation, silk and strap snagging remain manual and unmodeled | Separate initial opening from peeling, record leaf force and damage, account for handling and compare with hand peeling |
| M04 Inspect | P08 tray and synthetic detection | Detection rates are inputs. Invisible toxins cannot be certified by sorting | Define reject and quarantine rules, cleanable seams and independent assessment for suspect lots |
| M05 Dry | P09 rack and uniform moisture model | Constant equilibrium and drying coefficient omit weather, air paths and tray variation. The rail proxy omits joints, roof and anchorage | Model feasible weather and loading scenarios, map moisture across trays, assess site-specific structure and alternative drying |
| M06 Shell | P03 board and P04/R1 tube CAD | P03 assumes exponential release. Tube model now screens conditional friction and work, but lacks measured attachment and contact behavior | Resolve pedicel loading, tooth entry and bearing, taper, jams and damage. Compare actual recovery, losses and labor across size and moisture |
| M07 Clean | P10 rings and probabilistic screen passage | Apertures and particle size distributions are assumed. Similar-sized debris can remain. The model cannot detect toxins | Measure local grain/debris dimensions, select mesh and quantify good grain in rejects and blockage |
| M08 Store | P11 riser and slat beam proxy | Slat load sharing and timber properties are assumed. Bin, joint and floor assessments are missing. Moisture gate is illustrative | Define storage duration and local guidance, verify moisture and conditions, assess actual supports and pest control |
| M09 Nixtamalize | P12 cold dosing board, separate lumped heating model | The board only locates containers. Heating does not model lime uptake, cooking, steeping, recipe suitability or safety | Select a tested recipe, specify grain/water/lime, time-temperature history, endpoint and rated cookware. Model uncertainty in energy and capacity |
| M10 Steep, drain, rinse | P13 cradle and free-liquid flow proxy | No steeping or rinsing transformation, absorption, kernel retention, hot transfer or weld/anchor analysis | Specify steep endpoint and rinse procedure, water and solids balance, supported handling and actual basket/pan interfaces |
| M11 Wet-grind | P14 mount and purchased mill torque proxy | Feed per revolution and grinding energy are assumed. Texture, clogging, actual mill fit and mount loads are unresolved | Define texture and throughput targets, compare rated wet mills and repeat passes, establish mount and crank clearance |
| M12 Hydrate and knead | P15 cup volume and transfer model | Only water delivery is simulated. No kneading, water absorption, consistency endpoint or feedback from the mill | Specify measured incremental water addition, mixing method and consistency check. Include scale, rework and total labor |
| M13 Portion and use | P16 frame volume and assumed fill/release | Density, sticking and release are assumed. Safe holding conditions and time are separate decisions | Define target mass and holding procedure, measure hydration-dependent release and compare with a scoop and scale |
| M14 Clean and waste | P17 rack and film evaporation proxy | Drying film does not establish sanitation. Wash/rinse effectiveness, weld cleanability and alkaline disposal are unmodeled | Define cleaning and inspection procedure, segregate waste, record volume and verify local disposal requirements |

## Cross-stage findings

- The route has stage labels and candidate hardware, but no measured lot or end-to-end mass, water, labor and energy balance. Record wet and dry basis separately. Cooking water increases masa mass without increasing dry-grain recovery.
- CAD and meshes represent proposed parts. Purchased equipment, fixtures and interfaces still need measured dimensions. A closed mesh does not establish fit, strength, food suitability or buildability.
- Most model inputs are illustrative. A deterministic repeat is a software property. It cannot estimate field reliability without measured distributions and comparison data.
- Cost sheets contain allocations, assumptions and some listing references. They do not establish local quotes, minimum purchase quantities, actual labor, tool access or a system price. Count shared items once and compare existing or purchased tools.
- The laboratory's completion flag means its own equations reached a target. Several targets cover only a proxy. The site must not be used as evidence that a device works.

## Remaining digital work

1. Establish a local crop and batch specification, including uncertainty and data fields for measurements that are currently missing.
2. Resolve M06 contact mechanics and compare P03, P04 and simpler purchased or manual alternatives. Preserve failed scenarios and revise CAD only with a stated mechanism.
3. Complete the process models for M09–M12, including recipe-dependent state changes, steeping, rinsing, grinding texture and mixing. Mark unknown coefficients explicitly.
4. Resolve actual interfaces, load cases and procurement for P01–P17. Record what each cost includes and excludes.
5. Connect stage outputs to downstream inputs and run a conditional full-lot balance with sensitivity to missing measurements.
6. Defer physical validation until requested. The [validation plan](validation-plan.md) records the evidence needed to establish reliability and safe operation.
