"""Verify links in the built site, including image and stylesheet paths."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1] / "_site"
errors = []
count = 0

class Links(HTMLParser):
    def __init__(self, page):
        super().__init__()
        self.page = page

    def handle_starttag(self, tag, attrs):
        global count
        for key, value in attrs:
            if key not in ("href", "src") or not value:
                continue
            parts = urlsplit(value)
            if parts.scheme or parts.netloc or not parts.path:
                continue
            count += 1
            target = (self.page.parent / unquote(parts.path)).resolve()
            if not target.is_relative_to(ROOT) or not target.is_file():
                errors.append(f"{self.page.relative_to(ROOT)}: {value}")

for page in ROOT.rglob("*.html"):
    parser = Links(page)
    parser.feed(page.read_text())
if errors:
    raise SystemExit("\n".join(errors))
if not count:
    raise SystemExit("No site links found. Build the site first.")
print(f"OK: {count} local site links")
