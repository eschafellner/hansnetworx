"""Validate the report's links, capture manifests and untouched tracked files."""
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import struct
from urllib.parse import unquote, urlsplit

root = Path(__file__).resolve().parent.parent.parent
analysis = root / 'analyse'
report = analysis / 'BERICHT.md'
report_text = report.read_text()
verified_links = 0


class Links(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.targets = []
        self.ids = set()
        self.feed(path.read_text())

    def handle_starttag(self, _tag, attrs):
        for key, value in attrs:
            if key in {'href', 'src'} and value:
                self.targets.append(value)
            if key == 'id':
                self.ids.add(value)


def verify_link(source, target):
    global verified_links
    url = urlsplit(target)
    assert not url.scheme and not url.netloc, (source, target)
    path = (source.parent / unquote(url.path)).resolve() if url.path else source
    assert path.is_file(), (source, target)
    line = re.fullmatch(r'L(\d+)', url.fragment)
    if line and path.suffix in {'.js', '.html', '.md', '.css', '.mjs'}:
        assert 1 <= int(line[1]) <= len(path.read_text().splitlines()), (source, target)
    elif url.fragment and path.suffix == '.html':
        assert url.fragment in Links(path).ids, (source, target)
    verified_links += 1


for target in re.findall(r'\[[^\]\n]+\]\(([^)]+)\)', report_text):
    verify_link(report, target)
for html in analysis.rglob('*.html'):
    for target in Links(html).targets:
        verify_link(html, target)


def verify_png(path, size):
    with path.open('rb') as image:
        header = image.read(24)
    assert header[:8] == b'\x89PNG\r\n\x1a\n', path
    assert struct.unpack('>II', header[16:24]) == size, path


def load(name):
    return json.loads((analysis / 'messungen' / f'{name}.json').read_text())


matrix = load('bildmatrix')
for shot in matrix['captures']:
    verify_png(analysis / 'screenshots' / shot['path'], (shot['width'], shot['height']))
assert len(matrix['captures']) == 130 and not matrix['log']
mockups = load('mockups')
assert len(mockups['renders']) == 90 and not mockups['log']
assert len({row['id'] for row in mockups['renders']}) == 10
for row in mockups['renders']:
    verify_png(analysis / 'mockups' / row['file'], (row['width'], row['height']))
    assert row['logical'] == [480, 270] and not row['outsidePalette']
    assert row['rendered'] in ([480, 270], [960, 540])
assert len(list((analysis / 'mockups/png').glob('*.png'))) == len(mockups['renders'])
assert len(re.findall(r'^### [A-Z0-9]+-\d\d ·', report_text, re.M)) == 12
assert len(re.findall(r'^\| \[ \] \|', report_text, re.M)) == 12
assert 'REAKTION' not in report_text
originals = (analysis / 'messungen/spiel-dateien.sha256').read_text().splitlines()
for entry in originals:
    digest, path = entry.split('  ', 1)
    assert hashlib.sha256((root / path).read_bytes()).hexdigest() == digest, path
bot = load('bot')
assert bot['runs'][1]['final'] == 'end'
assert sum(level['switches'] for level in bot['runs'][1]['levels']) == 18
assert len(load('leistung')['result']) == 4
print(f'{verified_links} Verweise gültig · {len(matrix["captures"])} Spielaufnahmen · '
      f'{len(mockups["renders"])} Mockup-PNGs · {len(originals)} Spieldateien bytegleich')
