"""Package the current reviewed website, including only its delivery assets."""
from html import unescape
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import re
import shutil
import zipfile

root = Path(__file__).resolve().parents[1]
build = root / 'scrollcraft' / 'builds' / 'nowruz-museum'
destination = build / 'site'
destination.mkdir(parents=True, exist_ok=True)
needed = {Path('index.html'), Path('preview.py')}

def add(value):
    value = unescape(value.strip())
    if not value or value.startswith(('#', 'http:', 'https:', 'data:')):
        return
    relative = Path(urlsplit(value).path)
    absolute = (root / relative).resolve()
    assert absolute.is_relative_to(root), value
    assert absolute.is_file(), f'Missing delivery asset: {value}'
    needed.add(relative)

class Assets(HTMLParser):
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        for name in ('src', 'data-src', 'poster', 'data-poster', 'data-overview', 'data-spline-config'):
            if name in attrs:
                add(attrs[name])
        if attrs.get('href', '').startswith('assets/'):
            add(attrs['href'])
        for entry in attrs.get('srcset', '').split(','):
            if entry.strip():
                add(entry.strip().split()[0])

Assets().feed((root / 'index.html').read_text(encoding='utf8'))
for relative in list(needed):
    if relative.suffix == '.css':
        for url in re.findall(r'url\([\"\x27]?(.*?)[\"\x27]?\)', (root / relative).read_text(encoding='utf8')):
            if not url.startswith(('data:', 'http:', 'https:', '#')):
                add(str(relative.parent / url))
needed.add(Path('assets/museum/EARTH-TEXTURE-LICENSE.txt'))
# Remove stale files only from this verified generated delivery directory.
assert destination.resolve().is_relative_to(build.resolve())
for file in destination.rglob('*'):
    if file.is_file() and file.relative_to(destination) not in needed and file.name != 'README.txt':
        file.unlink()
for relative in sorted(needed):
    target = destination / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(root / relative, target)
(destination / 'README.txt').write_text(
    'Nowruz. From Cosmos to Spring\n\n'
    'Run: python preview.py\nOpen the localhost URL it prints.\n'
    'No build or package installation is needed.\n'
    'The site can also be served directly by GitHub Pages.\n'
    'Fonts and external listening links require an internet connection.\n'
    'The photographic apple/table and fire encounters use included silent films.\n'
    'Gentler still-based version: index.html?motion=reduced\n'
    'Spline is archived and is not required by this delivery.\n'
    'Earth texture attribution is in assets/museum/EARTH-TEXTURE-LICENSE.txt.\n', encoding='utf8')
archive = build / 'nowruz-museum.zip'
with zipfile.ZipFile(archive, 'w', zipfile.ZIP_DEFLATED) as bundle:
    for file in sorted(destination.rglob('*')):
        if file.is_file():
            bundle.write(file, file.relative_to(destination))
print(f'Packaged {len(needed) + 1} files; archive {archive.stat().st_size:,} bytes.')
print(destination)
