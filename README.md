# Maize Handtools

Open design workspace for one-person harvesting and processing of white maize into fresh masa. The first designs address removing ears, opening husks, and shelling dry ears by hand.

**Status** — Concept drawings only. No tool has been fabricated or tested. Dimensions are starting values in millimetres, subject to measurement and revision.

## Start here

- [Process and milestones](docs/process.md)
- [P01 ear grip](designs/P01-ear-grip.md)
- [P02 husk opener](designs/P02-husk-opener.md)
- [P03 rubbing board](designs/P03-rubbing-board.md)
- [Test plan](docs/testing.md)
- [Food handling and safety](docs/safety.md)
- [Downstream design queue](docs/design-queue.md)
- [Sources and assumptions](docs/sources.md)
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

Run `python3 tools/check.py` and `python3 tools/build_site.py`. Then run `python3 tools/check_site.py`. Open `_site/index.html` in a browser. The site is built from the same Markdown and SVG files in this repository.

## Design status

| Design | Purpose | Status |
| --- | --- | --- |
| P01 | Grip and detach a husked ear | Concept, untested |
| P02 | Open loosened husk leaves | Concept, untested |
| P03 | Rub kernels from dry ears | Concept, untested |

No manufacturing release or food-contact certification is implied. See each drawing and test plan before making a prototype.

## License

No license has been selected. Public visibility alone does not grant reuse rights. Choose a suitable hardware and documentation license before inviting reuse.
