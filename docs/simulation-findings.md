# Simulation findings and design decisions

These results use the [simulation specification](simulation-specs.md), seed 1701 and the illustrative defaults. The [baseline](../data/simulation-baseline.json) contains all nine-point sweeps. The [stress study](../data/simulation-stress-study.json) includes four two-input matrices and 100-seed studies. These are model results and do not establish physical reliability.

## Results

With model version 1.1, 18 of 19 defaults reach their stated model targets. P04 R0 fails its conditional contact screen. Across 171 one-input scenarios, 63 fail or reach the time horizon. These counts describe the chosen scenarios and cannot be interpreted as failure probabilities.

| Design | Scenario | Model result | Decision |
| --- | --- | --- | --- |
| P04 R0 | 30 mm ear | Bypasses 38.8 mm crown opening | Add a smaller-bore candidate |
| P04 R1 | 30 mm ear, assumed contact properties and 30 rpm | 144 of 144 sampled kernels meet the assumed force and work thresholds in 17 s; peak modeled torque 0.90 N m | Conditional screen only. No measured attachment or recovery evidence |
| P04 R0 | 41 mm default ear | No sampled kernel reaches the assumed shear threshold | Reconsider tooth engagement and measure attachment force |
| P04 R0 | 49 mm ear | Exceeds 46.8 mm bare opening | Do not force the ear through |
| P04 R1 | 36 mm ear | Exceeds 34.1 mm bare opening | Keep both size ranges separate |
| P09 | 20% equilibrium, 14% target | 20.028% after the 72-hour horizon | Investigate weather and alternative drying conditions |
| P12 | 90 mm base in 75 mm pocket | −7.5 mm radial clearance | Measure containers and resize pockets before cutting |
| P13 | 15 kg basket and contents | 214.6 MPa plate proxy and 7.57 mm deflection exceed defaults | Review plate support and welds before increasing load |
| P14 | 11 kJ/kg assumed grinding energy | 9.55 N m demand exceeds 5.4 N m hand torque | Measure actual grinding energy and compare feed or crank options |
| P15 | 70 mL requested | 19.73 mL spills and 49.26 mL is delivered | Use multiple calibrated fills or a larger cup |
| P17 | 20 L waste and 1 L container | Capacity warning | Provide sufficient separate collection capacity |

R1 changes the 50.8 mm outer tube to a proposed 38.1 mm tube while retaining the tooth profile. The earlier exponential release estimate has been removed for P04 and R1. The new screen uses sampled contact, rotation, torque and assumed force/work thresholds. Its apparent recovery is conditional on unmeasured inputs and omits actual fracture, flank bearing and damage. See the [mechanics review](sheller-mechanics.md) and [stage audit](stage-audit.md). Neither revision has demonstrated kernel removal. P03 still uses an assumed exponential release rate.

## Repeatability studies

The same input and seed reproduce the same result. The following ranges describe 100 seeded synthetic runs under the assumed distributions.

| Model | Quantity | Minimum | Maximum | Mean |
| --- | --- | --- | --- | --- |
| P08 | Missed visible defects per lot | 0 | 7 | 1.8 |
| P08 | Accepted hidden hazards per lot | 0 | 7 | 2.46 |
| P10 | Sound grain retained from a 5 kg lot | 4.0 kg | 4.5 kg | 4.208 kg |
| P16 | Mean portion mass | 50.379 g | 51.022 g | 50.684 g |

The hidden-hazard model is independent of visual appearance. No result provides a food-safety assurance. These seeded ranges are conditional on assumed distributions and do not estimate field performance.

## Reproduce

```sh
node tools/simulate.mjs --id P04 --set diam=30
node tools/simulate.mjs --id P04R1 --set diam=30
node tools/simulate.mjs --id P14 --set energy=11
node tools/simulate.mjs --check-report
node tools/stress_study.mjs --check
node tools/test_lab.mjs
```

The matrix changes two parameters across five levels each. The lab lets you select any two inputs and inspect an individual cell. The studies use fixed steps and stated seeds. No physical fatigue, finite-element analysis, field trials or food testing has been performed.
