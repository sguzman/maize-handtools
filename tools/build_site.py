"""Render the repository's limited Markdown subset to a static site."""
from pathlib import Path
from html import escape
import hashlib
from urllib.parse import urlsplit, urlunsplit
import posixpath
import re
import shutil

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "_site"
PAGES = [ROOT / "README.md", *sorted((ROOT / "docs").glob("*.md")),
         *sorted((ROOT / "designs").glob("*.md"))]

def destination(path):
    return "index.html" if path == "README.md" else str(Path(path).with_suffix(".html"))

def site_url(url):
    parts = urlsplit(url)
    if parts.scheme or parts.netloc or not parts.path:
        return url
    path = parts.path
    if path.endswith(".md"):
        path = posixpath.join(posixpath.dirname(path), "index.html") if posixpath.basename(path) == "README.md" else path[:-3] + ".html"
    return urlunsplit((parts.scheme, parts.netloc, path, parts.query, parts.fragment))

def inline(value):
    tokens = []
    def token(markup):
        tokens.append(markup)
        return "\x00" + str(len(tokens)-1) + "\x00"
    value = re.sub(r"`([^`]+)`", lambda m: token("<code>"+escape(m[1])+"</code>"), value)
    def link(m):
        image, label, target = m.groups()
        url = escape(site_url(target), quote=True)
        if image:
            return token(f'<a href="{url}"><img loading="lazy" src="{url}" alt="{escape(label, quote=True)}"></a>')
        return token(f'<a href="{url}">{escape(label)}</a>')
    value = re.sub(r"(!?)\[([^\]]+)\]\(([^\s)]+)\)", link, value)
    value = escape(value)
    value = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", value)
    return re.sub(r"\x00(\d+)\x00", lambda m: tokens[int(m[1])], value)

def render(source):
    lines = source.splitlines()
    out = []
    i = 0
    def cells(line):
        return [inline(c.strip()) for c in line.strip().strip("|").split("|")]
    while i < len(lines):
        line = lines[i].strip()
        if not line:
            i += 1
        elif line.startswith("```"):
            code = []
            i += 1
            while i < len(lines) and not lines[i].strip().startswith("```"):
                code.append(lines[i])
                i += 1
            out.append("<pre><code>"+escape("\n".join(code))+"</code></pre>")
            i += 1
        elif re.match(r"^#{1,6} ", line):
            level = len(line) - len(line.lstrip("#"))
            out.append(f"<h{level}>{inline(line[level+1:])}</h{level}>")
            i += 1
        elif line.startswith("|") and i+1 < len(lines) and re.match(r"^\|[ |:-]+\|?$", lines[i+1].strip()):
            out.append('<div class="table"><table><thead><tr>' + "".join("<th>"+c+"</th>" for c in cells(line)) + "</tr></thead><tbody>")
            i += 2
            while i < len(lines) and lines[i].strip().startswith("|"):
                out.append("<tr>"+"".join("<td>"+c+"</td>" for c in cells(lines[i]))+"</tr>")
                i += 1
            out.append("</tbody></table></div>")
        elif re.match(r"^(- |\d+\. )", line):
            ordered = bool(re.match(r"^\d+\. ", line))
            tag = "ol" if ordered else "ul"
            pattern = r"^\d+\. " if ordered else r"^- "
            out.append("<"+tag+">")
            while i < len(lines) and re.match(pattern, lines[i].strip()):
                out.append("<li>"+inline(re.sub(pattern, "", lines[i].strip()))+"</li>")
                i += 1
            out.append("</"+tag+">")
        else:
            para = [line]
            i += 1
            while i < len(lines) and lines[i].strip() and not re.match(r"^(#|\||```|- |\d+\. )", lines[i].strip()):
                para.append(lines[i].strip())
                i += 1
            out.append("<p>"+inline(" ".join(para))+"</p>")
    return "\n".join(out)

def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()
    shutil.copytree(ROOT / "drawings", OUT / "drawings")
    shutil.copytree(ROOT / "models", OUT / "models")
    shutil.copytree(ROOT / "data", OUT / "data")
    shutil.copytree(ROOT / "web" / "lab", OUT / "lab")
    shutil.copytree(ROOT / "web" / "corn", OUT / "corn")
    theme_hash = hashlib.sha256()
    for name in ("theme.js", "theme.css"):
        source = ROOT / "web" / name
        theme_hash.update(source.read_bytes())
        shutil.copy2(source, OUT / name)
    theme_version = theme_hash.hexdigest()[:12]
    # Version every lab asset, including transitive modules and STL requests.
    # Pages and browsers may cache individual files across deployments.
    digest = hashlib.sha256()
    for path in sorted([*(ROOT / "web" / "lab").rglob("*"), *(ROOT / "models").rglob("*.stl")]):
        if path.is_file():
            digest.update(path.relative_to(ROOT).as_posix().encode())
            digest.update(path.read_bytes())
    version = digest.hexdigest()[:12]
    lab = OUT / "lab"
    html = (lab / "index.html").read_text()
    html = html.replace('href="style.css"', f'href="style.css?v={version}"')
    html = html.replace('src="app.mjs"', f'src="app.mjs?v={version}"')
    html = html.replace("BUILD_VERSION", version)
    for name in ("theme.js", "theme.css"):
        html = html.replace(f"../{name}", f"../{name}?v={theme_version}")
    (lab / "index.html").write_text(html)
    for module in lab.glob("*.mjs"):
        source = module.read_text()
        source = re.sub(r'(\./[\w.-]+\.mjs)(["\'])', lambda m: m[1] + "?v=" + version + m[2], source)
        module.write_text(source)
    corn = OUT / "corn"
    corn_hash = hashlib.sha256()
    for source in sorted((ROOT / "web" / "corn").rglob("*")):
        if source.is_file():
            corn_hash.update(source.relative_to(ROOT / "web" / "corn").as_posix().encode())
            corn_hash.update(source.read_bytes())
    corn_version = corn_hash.hexdigest()[:12]
    corn_html = (corn / "index.html").read_text()
    for name in ("theme.js", "theme.css"):
        corn_html = corn_html.replace(f"../{name}", f"../{name}?v={theme_version}")
    for name in ("style.css", "app.mjs"):
        corn_html = corn_html.replace(f'"{name}"', f'"{name}?v={corn_version}"')
    (corn / "index.html").write_text(corn_html)
    for module in corn.glob("*.mjs"):
        source = module.read_text()
        source = re.sub(r'(\./[\w.-]+\.mjs)(["\'])', lambda m: m[1] + "?v=" + corn_version + m[2], source)
        module.write_text(source)
    shutil.copy2(ROOT / "tools" / "site.css", OUT / "site.css")
    for page in PAGES:
        rel = page.relative_to(ROOT).as_posix()
        target = destination(rel)
        folder = posixpath.dirname(target) or "."
        css = posixpath.relpath("site.css", folder)
        nav = []
        for item in PAGES:
            item_rel = item.relative_to(ROOT).as_posix()
            dest = destination(item_rel)
            title = item.read_text().splitlines()[0].lstrip("# ")
            href = posixpath.relpath(dest, folder)
            active = ' aria-current="page"' if item == page else ""
            nav.append(f'<a href="{href}"{active}>{escape(title)}</a>')
        content = render(page.read_text())
        if rel.startswith("designs/"):
            design_id = page.name.split("-")[0]
            lab = posixpath.relpath("lab/index.html", folder)
            content = f'<p><a href="{lab}?design={design_id}">Open 3D viewer and simulation</a></p>\n' + content
        lab = posixpath.relpath("lab/index.html", folder)
        title = escape(page.read_text().splitlines()[0].lstrip("# "))
        theme_script = posixpath.relpath("theme.js", folder)
        theme_css = posixpath.relpath("theme.css", folder)
        corn_link = posixpath.relpath("corn/index.html", folder)
        html = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} · Maize Handtools</title><script src="{theme_script}?v={theme_version}"></script><link rel="stylesheet" href="{theme_css}?v={theme_version}"><link rel="stylesheet" href="{css}"></head>
<body><header><strong>Maize Handtools</strong><span>White maize · concept library</span><a href="{lab}">Design laboratory</a><a href="{corn_link}">Corn studies</a><label class="theme-control">Theme <select data-theme-select aria-label="Color theme"><option value="system">System</option><option value="day">Day</option><option value="night">Night</option></select></label></header>
<div class="layout"><nav aria-label="Project pages">{''.join(nav)}</nav><main>{content}</main></div>
<footer>Concept designs · dimensions in millimetres unless specified</footer></body></html>
"""
        dest = OUT / target
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(html)
    print(f"Built {len(PAGES)} pages in {OUT}")

if __name__ == "__main__":
    main()
