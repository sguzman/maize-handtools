"""Render the simulation specification from the same register used by the site."""
from pathlib import Path
import json
import sys

root = Path(__file__).resolve().parents[1]
specs = json.loads((root / "web/lab/specs.json").read_text())
lines = [
    "# Simulation specifications",
    "",
    "The [design laboratory](https://sguzman.github.io/maize-handtools/lab/) runs deterministic, reduced-order models of the proposed devices. Select a design to inspect its actual STL components and their modeled assembly, play the state-driven mechanism schematic, change inputs, or run a nine-point sweep and a two-input stress matrix.",
    "",
    "## What the results establish",
    "",
    "A completed run establishes that the stated equations and thresholds reach the stated output under the selected assumptions. A failed run identifies a modeled limit. An incomplete run reached the time horizon. None establishes that a fabricated device works, that its materials are safe, or that food is safe. No measured reliability or throughput is available.",
    "",
    "The meshes are actual exported CAD components. WebGL renders them when available. A perspective canvas renderer provides orbit, pan, zoom and wireframe when WebGL is unavailable. Assembly placement follows the OpenSCAD reference where modeled. Purchased hardware and workpieces are omitted. The animated cross-section is illustrative and driven by numerical state; it is not a contact solver or a moving CAD assembly. The simulation does not import mesh geometry into a physics solver. Dimensions used in equations are stated below or in the engine. The [stage audit](stage-audit.md) identifies gaps between these proxies and the complete process. The [sheller mechanics review](sheller-mechanics.md) explains the conditional contact screen.",
    "",
    "## Reproduce a run",
    "",
    "§§§sh",
    "node tools/simulate.mjs --id P04",
    "node tools/simulate.mjs --id P04 --set diam=55 --json",
    "node tools/simulate.mjs --id P04 --sweep",
    "node tools/simulate.mjs --report",
    "node tools/simulate.mjs --check-report",
    "node tools/stress_study.mjs --check",
    "node tools/test_lab.mjs",
    "§§§",
    "",
    "The default seed is 1701. Use §--seed§ for another unsigned 32-bit seed. Each run records its parameters, time history and final state. The browser also exports JSON. The code uses fixed time steps and a seeded linear congruential generator, so the same version, parameters and seed reproduce the results. Trace display is downsampled to about 360 frames; integration still uses the stated step.",
    "",
    "## Methods and limitations",
    "",
    "| Model | Numerical assumptions |",
    "| --- | --- |",
    "| Grip | Constant friction and resisting torque, 0.04 kg m² inertia and 60° detachment angle. |",
    "| Wedge | Coulomb friction and a rectangular cantilever root. Constant resistance and an assumed 50 mm/s unloaded insertion speed. |",
    "| Rub | Friction-limited stroke, assumed damage threshold and exponential release with travel. |",
    "| Shell | Circular ear and core envelopes, 144 sampled kernels, four flat crowns, linear local stiffness and Coulomb friction. Rotation and axial feed are prescribed. Detachment requires assumed force and sliding-work thresholds. The screen omits tooth flank bearing and actual fracture. |",
    "| Carry | Equal load sharing, 10 mm sleeve eccentricity and a simply supported 8 mm bar over 100 mm. |",
    "| Sort | Seeded independent defect and detection draws. Hidden hazards are independent of visible defects. |",
    "| Dry | Exponential dry-basis moisture exchange with constant equilibrium; four timber rails share the load. |",
    "| Screen | 240 equal-mass particles, eight contacts per screen, size-dependent independent passage. |",
    "| Beam | Simply supported 720 mm span, 40 × 20 mm slats, central load and equal sharing. |",
    "| Heat | Lumped heat capacity with assumed water, grain and pot heat capacities. No chemistry or boil model. |",
    "| Drain | Orifice flow with discharge coefficient 0.6 and a 40 × 3 mm plate strip beam proxy. |",
    "| Mill | Constant feed per revolution, 0.15 kg m² inertia, a cadence cap and a board cantilever proxy. |",
    "| Dose | Cylindrical 20 mm radius × 40 mm high cup with constant pour rate and transfer loss. |",
    "| Portion | 47.73 mL nominal cavity, independent underfill, constant density and release fraction. |",
    "| Wash | Eight 6 mm rods over 220 mm, equal loading and constant assumed evaporation. |",
    "",
    "The model omits fatigue, impact, wear, contact deformation, joint failure, detailed particle motion, operator variability and sanitation validation. A one-variable sweep is a sensitivity check. It cannot establish probability of failure or a safe operating envelope. See the [baseline and stress findings](simulation-findings.md) and [future validation plan](validation-plan.md).",
    "",
    "## Sources",
    "",
    "The equations use standard simplified mechanics and transport relationships. The numerical material, crop and human inputs are illustrative until measured.",
    "",
    "- [OpenStax, friction](https://openstax.org/books/university-physics-volume-1/pages/6-2-friction)",
    "- [OpenStax, Bernoulli applications](https://openstax.org/books/college-physics/pages/12-3-the-most-general-applications-of-bernoullis-equation)",
    "- [OpenStax, calorimetry](https://openstax.org/books/university-physics-volume-2/pages/1-4-heat-transfer-specific-heat-and-calorimetry)",
    "- [FAO, moisture and storage](https://www.fao.org/4/t1838e/t1838e0u.htm)",
    "- [FAO, grain cleaning](https://www.fao.org/4/t0522e/t0522e0b.htm)",
    "- [WHO, mycotoxins](https://www.who.int/news-room/fact-sheets/detail/mycotoxins)",
    "",
    "## Design specifications",
    ""
]
for s in specs:
    lines += [
        f"### {s['id']} · {s['title']} · {s['milestone']}",
        "",
        f"**Input state** — {s['input']}",
        "",
        f"**Expected output** — {s['output']}",
        "",
        f"**Mechanism** — {s['mechanism']}",
        "",
        f"**Equation** — {s['equation']}",
        "",
        f"**Assumptions** — {s['assumptions']}",
        "",
        f"**Failure conditions** — {s['failure']}",
        "",
        f"**Measurements needed** — {s['calibrate']}",
        "",
        f"Integration step {s['dt']} s. Horizon {s['duration']} s. Stress sweep §{s['sweep']}§.",
        "",
        "| Parameter | Range | Default | Step |",
        "| --- | --- | --- | --- |",
    ]
    for p in s["params"]:
        unit = (" " + p["unit"]) if p["unit"] else ""
        lines.append(f"| {p['label']} (§{p['key']}§) | {p['min']}–{p['max']}{unit} | {p['value']}{unit} | {p['step']}{unit} |")
    if s["parts"]:
        lines += ["", "Meshes " + ", ".join(f"§{p}§" for p in s["parts"]) + ".", ""]
    else:
        lines += [""]
target = root / "docs/simulation-specs.md"
content = "\n".join(lines).replace("§", chr(96)).rstrip() + "\n"
if "--check" in sys.argv:
    if not target.exists() or target.read_text() != content:
        raise SystemExit("Simulation specification is out of date")
else:
    target.write_text(content)
