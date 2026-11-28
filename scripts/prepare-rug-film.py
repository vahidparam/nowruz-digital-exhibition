"""Prepare the currently used silent rug film and its opening still."""
from pathlib import Path
import argparse
import hashlib
import json
import subprocess

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--ffmpeg', required=True)
args = parser.parse_args()
source = root / 'Videos/Moving_carpet_motifs_and_patterns_ae870426_1080p.mp4'
out = root / 'assets/media'
target = out / 'rug-scroll.mp4'
def run(*items):
    subprocess.run([args.ffmpeg, '-v', 'error', '-y', *map(str, items)], check=True)
run('-i', source, '-map', '0:v:0', '-an', '-c:v', 'libx264', '-preset', 'fast',
    '-crf', '16', '-g', '4', '-keyint_min', '4', '-sc_threshold', '0', '-bf', '0',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-threads', '2', target)
run('-ss', '.4', '-i', target, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '92', out / 'rug-whole.webp')
record = dict(source=source.name, sha256=hashlib.sha256(source.read_bytes()).hexdigest(),
              delivery=target.relative_to(root).as_posix(), width=1920, height=1080,
              fps=24, duration=4.96, crf=16, gop=4, audio=False, posters={'rug-whole':.4})
(out / 'rug-preparation.json').write_text(json.dumps(record, indent=2)+'\n', encoding='utf8')
print('Prepared rug film and opening still.')
