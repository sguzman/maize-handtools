"""Check repository links and SVG syntax without external dependencies."""
from pathlib import Path
from urllib.parse import urlsplit, unquote
import re
import subprocess
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
pages = [ROOT / "README.md", *sorted((ROOT / "docs").glob("*.md")),
         *sorted((ROOT / "designs").glob("*.md"))]
errors = []
links = 0
for page in pages:
    for url in re.findall(r"!?\[[^\]]+\]\(([^\s)]+)\)", page.read_text()):
        parts = urlsplit(url)
        if parts.scheme or parts.netloc or not parts.path:
            continue
        links += 1
        path = (page.parent / unquote(parts.path)).resolve()
        if not path.is_relative_to(ROOT) or not path.exists():
            errors.append(f"{page.relative_to(ROOT)}: missing {url}")
for svg in sorted((ROOT / "drawings").glob("*.svg")):
    try:
        root = ET.parse(svg).getroot()
        if root.tag != "{http://www.w3.org/2000/svg}svg" or not root.get("viewBox"):
            errors.append(f"{svg.name}: invalid SVG root or missing viewBox")
    except ET.ParseError as exc:
        errors.append(f"{svg.name}: {exc}")
if errors:
    raise SystemExit("\n".join(errors))
print(f"OK: {len(pages)} Markdown files, {links} local links, {len(list((ROOT / 'drawings').glob('*.svg')))} SVG drawings")

subprocess.run([sys.executable, str(ROOT / "tools" / "drawings.py"), "--check"], check=True)
print("OK: SVG drawings match their generator")

subprocess.run([sys.executable, str(ROOT / "tools" / "field_drawings.py"), "--check"], check=True)
print("OK: field drawings match their generator")

subprocess.run([sys.executable, str(ROOT / "tools" / "station_drawings.py"), "--check"], check=True)
print("OK: station drawings match their generator")
