#!/usr/bin/env python3
"""Bundle index.html + styles.css + main.js + assets/ into one self-contained page
for publishing as a claude.ai artifact (no <html>/<head>/<body>; assets as data URIs).
Usage: python3 tools/build-artifact.py  ->  dist/yago-maquette.html"""
import base64, pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
html = (root / "index.html").read_text()
css = (root / "styles.css").read_text()
js = (root / "main.js").read_text()


def inline_assets(text):
    def sub(m):
        data = (root / m.group(0)).read_bytes()
        return "data:image/svg+xml;base64," + base64.b64encode(data).decode()
    return re.sub(r"assets/[A-Za-z0-9_.-]+\.svg", sub, text)


css, js, html = inline_assets(css), inline_assets(js), inline_assets(html)

head = re.search(r"<head>(.*?)</head>", html, re.S).group(1)
body_tag = re.search(r"<body([^>]*)>", html)
attrs = dict(re.findall(r'data-([a-z]+)="([^"]*)"', body_tag.group(1)))
body = html[body_tag.end():html.index("</body>")]

title = re.search(r"<title>.*?</title>", head, re.S).group(0)
fonts = re.search(r'<link href="https://fonts\.googleapis\.com[^>]*>', head).group(0)

set_body = (
    "<script>document.documentElement.lang='fr';"
    f"Object.assign(document.body.dataset,{attrs!r});</script>"
).replace("'", '"')

body = body.replace('<script src="main.js"></script>', f"<script>\n{js}\n</script>")
body = body.replace("© 2026 Yago the Bear. Tous droits réservés.",
                    "© 2026 Yago the Bear. Maquette de travail, Sharpunk.")

out = f"""{title}
{fonts}
<style>
:root{{color-scheme:dark}}
{css}
</style>
{set_body}
{body}"""

dist = root / "dist"
dist.mkdir(exist_ok=True)
(dist / "yago-maquette.html").write_text(out)
print(dist / "yago-maquette.html", len(out.encode()) // 1024, "KB")
