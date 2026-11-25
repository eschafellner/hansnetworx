"""Create an offline index of the new game captures from the capture manifest."""
from collections import defaultdict
from html import escape
import json
from pathlib import Path

analysis = Path(__file__).resolve().parent.parent
data = json.loads((analysis / 'messungen/bildmatrix.json').read_text())
groups = defaultdict(list)
for shot in data['captures']:
    label, file = shot['path'].split('/')
    groups[file].append((label, shot))

blocks = []
for file, shots in groups.items():
    name = Path(file).stem.replace('-', ' ')
    tiles = []
    for label, shot in shots:
        path = escape(shot['path'])
        dimensions = f"{shot['width']}×{shot['height']}"
        note = ' · Drehhinweis' if shot['rotationBlocked'] else ''
        tiles.append(
            f'<figure><a href="{path}"><img src="{path}" loading="lazy" alt="{escape(name)} in {escape(label)}"></a>'
            f'<figcaption>{escape(label)} · {dimensions}{note}</figcaption></figure>'
        )
    blocks.append(f'<section><h2>{escape(name)}</h2><div class="grid">{"".join(tiles)}</div></section>')

html = f'''<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Hans-networX · Bildmatrix</title><style>
:root{{background:#f6efdf;color:#2b2420;font-family:system-ui,sans-serif}}body{{margin:0 auto;padding:18px;max-width:1500px}}
h1,h2{{font-family:monospace}}h2{{border-bottom:3px solid #f8ab2d;padding-bottom:8px}}p{{max-width:800px}}a{{color:#8a5a38}}
.grid{{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}}figure{{margin:0;border:1px solid #8a5a38}}
img{{display:block;width:100%;height:clamp(140px,19vw,270px);object-fit:contain;background:#b3ada1;image-rendering:pixelated}}
figcaption{{padding:7px;font-size:14px}}@media(max-width:850px){{.grid{{grid-template-columns:repeat(3,minmax(0,1fr))}}}}
@media(max-width:530px){{.grid{{grid-template-columns:repeat(2,minmax(0,1fr))}}}}
</style></head><body><header><h1>Hans-networX · Bildmatrix</h1>
<p>{len(data["captures"])} Aufnahmen aus Chromium. Die Spielwelt und Bosse sind im Hochformat durch den Drehhinweis ersetzt, Menüs bleiben sichtbar. Die Spielpositionen und Bossphasen wurden für die Matrix gezielt aufgebaut.</p>
<p><a href="../BERICHT.md">Bericht</a> · <a href="../mockups/index.html">Mockups</a> · <a href="bot-lernlauf-finale.png">Finale nach vollständigem Bot-Lauf</a></p></header>
<main>{"".join(blocks)}</main></body></html>'''
(analysis / 'screenshots/index.html').write_text(html)
