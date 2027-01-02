# Maize Handtools

Open design workspace for one-person harvesting and processing of white maize into fresh masa. The first designs address removing ears, opening husks, and shelling dry ears by hand.

**Status** — Experimental designs with editable CAD, meshes and drawings. No tool has been fabricated or tested. Dimensions are starting values in millimetres, subject to measurement and revision.

## Corn studies

[Explore the corn at every milestone](https://sguzman.github.io/maize-handtools/corn/). Inspect illustrative material meshes, adjust mechanical and transport assumptions, and compare each stage with its device. The [study notes](docs/corn-studies.md) and [measurement plan](docs/corn-method.md) record the evidence and limitations.

## Design laboratory

[Open the interactive 3D viewer and simulation](https://sguzman.github.io/maize-handtools/lab/). Select each design to inspect its STL assembly, play its mechanism model, change assumptions and run stress sweeps.

- [Stage audit and remaining work](docs/stage-audit.md)
- [Sheller mechanics review](docs/sheller-mechanics.md)
- [Simulation specifications](docs/simulation-specs.md)
- [Stress findings and R1 sheller decision](docs/simulation-findings.md)
- [P04 R1 small-bore sheller](designs/P04R1-small-bore-sheller.md)

## Start here

- [Process and milestones](docs/process.md)
- [P01 ear grip](designs/P01-ear-grip.md)
- [P02 husk opener](designs/P02-husk-opener.md)
- [P03 rubbing board](designs/P03-rubbing-board.md)
- [P04 tubular sheller](designs/P04-tubular-sheller.md)
- [P05 palm husker](designs/P05-palm-husker.md)
- [P06 ear-grip pliers](designs/P06-ear-grip-pliers.md)
- [P07 receiving grip](designs/P07-crate-grip.md)
- [P08 sorting tray](designs/P08-sorting-tray.md)
- [P09 drying rack](designs/P09-drying-rack.md)
- [Receiving, sorting and drying costs](docs/station-costs.md)
- [Field-tool costs](docs/field-costs.md)
- [Future validation plan](docs/validation-plan.md)
- [Engineering roadmap](docs/engineering-roadmap.md)
- [P04 cost worksheet](docs/P04-cost.md)
- [Earlier fabrication estimates](docs/fabrication-estimates.md)
- [Test plan](docs/testing.md)
- [Food handling and safety](docs/safety.md)
- [Downstream design queue](docs/design-queue.md)
- [Sources and assumptions](docs/sources.md)
- [System planning](docs/system-planning.md)
- [Project state](docs/state.md)
- [Publishing the site](docs/publishing.md)

## Design goals

- One operator, hand power, repairable parts and locally available stock.
- Handle mature white maize intended for nixtamal and masa. Record variety and moisture because ear and kernel behavior vary.
- Keep food-contact parts removable, washable and suitable for their intended use.
- Measure total labor, losses and fatigue against hand processing before claiming an improvement.

## Process at a glance

1. Assess maturity and harvest ears.
2. Remove husks and inspect ears.
3. Dry and store ears or shell and dry grain as conditions require.
4. Shell, clean, sort and weigh grain.
5. Cook with food-grade lime, steep, drain and rinse.
6. Wet-grind nixtamal, adjust water and knead into masa.
7. Use promptly or follow a validated chilled storage procedure.

The main route assumes mature grain. Fresh green maize is a separate process and is outside the initial scope.

## Local checks and site

Run `python3 tools/check.py` and `python3 tools/build_site.py`. Then run `python3 tools/check_site.py`. Open `_site/index.html` in a browser. The site is built from the same Markdown, SVG and mesh files in this repository. Serve it with `python3 -m http.server --directory _site` to use the lab. Run `node tools/test_lab.mjs` and `node tools/simulate.mjs --check-report` for the simulation checks.

## Design status

| Design | Purpose | Status |
| --- | --- | --- |
| P01 | Grip and detach a husked ear | Concept, untested |
| P02 | Open loosened husk leaves | Concept, untested |
| P03 | Rub kernels from dry ears | Concept, untested |
| P04 | Test a researched tubular sheller mechanism | R0 CAD and cost worksheet, untested |
| P05 | Lift loosened husks with a palm tool | R0 CAD and cost worksheet, untested |
| P06 | Grip an ear with padded levers | R0 CAD and cost worksheet, untested |
| P07 | Carry ears in a ventilated crate | R0 optional grip and purchased crate, untested |
| P08 | Inspect and separate material | R0 CAD and cost worksheet, untested |
| P09 | Dry ears on sheltered ventilated trays | R0 CAD and cost worksheet, untested |
| [P10](designs/P10-cleaning-screens.md) | Screen grain and debris | R0, untested |
| [P11](designs/P11-storage-riser.md) | Raise dry grain bins | R0, untested |
| [P12](designs/P12-cold-cooking-station.md) | Weigh and cook nixtamal | R0, untested |
| [P13](designs/P13-drain-station.md) | Support draining | R0, untested |
| [P14](designs/P14-wet-mill-station.md) | Mount a wet mill | R0, untested |
| [P15](designs/P15-water-dosing-cup.md) | Measure mixing water | R0, untested |
| [P16](designs/P16-portion-form.md) | Portion masa | R0, untested |
| [P17](designs/P17-wash-waste-station.md) | Wash, dry and segregate waste | R0, untested |

The [engineering roadmap](docs/engineering-roadmap.md) tracks research, fabrication, costs and validation for the complete process. No manufacturing release or food-contact certification is implied. See each drawing and test plan before making a prototype.

## License

No license has been selected. Public visibility alone does not grant reuse rights. Choose a suitable hardware and documentation license before inviting reuse.

## CAD and fabrication

The [engineering roadmap](docs/engineering-roadmap.md) records the full process, design gates and remaining work. P01–P17 have editable OpenSCAD files and exported STL meshes in their design pages. P04 includes a [fabrication dossier](designs/P04-tubular-sheller.md) and [cost worksheet](docs/P04-cost.md).

Run `python3 tools/check_meshes.py` for basic mesh checks and `python3 tools/cost_p04.py` to recalculate the P04 estimate. To regenerate meshes with OpenSCAD, run `sh tools/export_models.sh`. The board export can take about a minute. Mesh checks do not establish strength, food safety or field effectiveness.

P05 and P06 also include nominal DXF cutting profiles. Run `python3 tools/cost_field.py` for their cost ranges and `python3 tools/check_field_profiles.py` for profile bounds.

P07–P17 include editable CAD, dimensioned drawings and a [station cost worksheet](docs/station-costs.md). P09 uses purchased food-contact trays. Run `python3 tools/cost_stations.py` to recalculate costs.

## White maize visualization

The [corn studies viewer](https://sguzman.github.io/maize-handtools/corn/) includes white dent and flint forms, rotatable stage meshes and GIF and OBJ export. See the [visual references and rendering notes](docs/white-maize-visuals.md) for assumptions and limitations.
