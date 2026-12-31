# Future validation plan

The user has deferred physical QA and stress testing. Continue digital design and fabrication planning. No load testing, fatigue analysis, field trials or food-contact certification has been completed.

## Evidence needed later

1. Measure ear size, husk friction and detachment loads across representative varieties and moisture states. Record instrument method, uncertainty and sample count.
2. Define realistic and conservative load cases for normal use, misalignment, a jam and accidental side loading. Establish material properties from the actual stock.
3. Check bending, bearing, shear and fastener retention for the relevant parts. For P06 include lever bending, pivot bearing pressure, pad slip and hand clearance. For P05 include tongue bending, screw retention and strap snagging.
4. If hand calculations cannot resolve a stress concentration or contact problem, use an appropriate simulation with documented boundary conditions, mesh convergence and sensitivity checks.
5. Define acceptance limits and a safe fixture before any physical load test. Compare predicted and measured displacement and failure modes. Revise the design when evidence disagrees.
6. Run matched field trials against hand work and available commercial tools. Record time, losses, discomfort, failures and cleaning effort. Evaluate the whole process before claiming a gain.

## Digital checks already performed

OpenSCAD exported the individual P05 and P06 parts. The mesh checker verified closed, connected, consistently oriented meshes. The profile checker verified the DXF bounds. Reference assemblies rendered at the proposed P06 preview angles. These checks establish basic geometry only.

## Decision records

Keep each revision with its CAD, drawing, bill of materials, cost and evidence. Record the reason for keeping, changing or rejecting it. Preserve failed tests and the assumptions used in calculations.

## Station evidence for later

- P07: verify actual handle geometry, sleeve retention, clearance and crate manufacturer's limits. Compare handling time and comfort with the original handle.
- P08: check insert retention and disassembly, residue at seams and sorting time. Visual inspection cannot certify mycotoxin safety.
- P09: obtain a site-specific anchoring and roof assessment. Check tray support, stability and moisture distribution across tiers. Record weather, loading depth, drying time and losses. Stop if a lot heats or develops mould.

## Processing-station evidence for later

- P10: measure kernel and debris dimensions, screen blockage and sound-grain loss. Check mesh retention and pan support.
- P11: assess the actual shelf, bin bases and floor. Verify moisture before sealing and record storage conditions.
- P12: verify scale resolution and accuracy, actual recipe and equipment ratings. Check dust control and the cold board's fit.
- P13: have the welds, anchors, basket support and handling procedure assessed for the intended loads. Begin with cold non-food fit checks.
- P14: assess mill clamp fit, bench strength and torque, crank clearance and board attachment. Compare with the original clamp on a suitable bench.
- P15: weigh repeated water fills and record temperature and variation.
- P16: weigh repeated portions and record sticking, release time and cleaning effort.
- P17: inspect weld finish and cleanability. Verify the waste container and local disposal route for the actual liquid.

The [digital simulation](simulation-specs.md) explores assumed limits and [records failures](simulation-findings.md). No loads, temperatures, food safety outcomes or productivity gains have been physically validated.
