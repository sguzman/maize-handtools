# Project state

## Existing digital work

- Mapped the mature white-maize-to-fresh-masa process and recorded design gates in the [engineering roadmap](engineering-roadmap.md).
- Created P01–P17 design records, editable CAD, dimensioned drawings and individual STL meshes.
- P04–P17 include bills of materials and cost worksheets. P05–P06 include nominal DXF cutting profiles. See [early estimates](fabrication-estimates.md), [P04 costs](P04-cost.md), [field costs](field-costs.md) and [station costs](station-costs.md).
- Added an interactive [design laboratory](https://sguzman.github.io/maize-handtools/lab/) with actual STL assembly views, state-driven mechanism schematics, deterministic simulation, stress sweeps and two-input matrices.
- Documented all model inputs, outputs, forces, equations, assumptions and limits in [simulation specifications](simulation-specs.md).
- Recorded [stress findings](simulation-findings.md) and created the P04 R1 small-bore CAD, drawing, cost estimate and comparison.
- Recorded route selection, shared equipment and future measurements in [system planning](system-planning.md).
- The [stage audit](stage-audit.md) identifies incomplete transformations and the [sheller mechanics review](sheller-mechanics.md) explains the contact-screen limitations.

## Deferred

Physical QA, physical stress testing, food-contact assessment and field trials are deferred. Digital simulations are uncalibrated reduced-order models. No design has a demonstrated load rating or productivity gain. The [future validation plan](validation-plan.md) records the evidence needed when testing is requested.

## Next work

For future iterations, record the observed or modeled problem, revision, updated CAD, drawings and cost. P09, P11, P13 and P14 also require site-specific structural or mounting assessment before use.

## Verification

Local source, site links, mesh topology, DXF bounds and cost calculations have been checked. The P06 reference assembly rendered at −5°, 0° and 12°. The simulation tests include reproducibility, boundary failures, time-step refinement, STL parsing and assembly coverage. No physical tests or finite-element analysis have been performed.
