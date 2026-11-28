"""Prepare a silent, seek-friendly copy and inspected stills. Keep the original."""
from pathlib import Path
import argparse
import hashlib
import json
import subprocess

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--ffmpeg', required=True)
args = parser.parse_args()
source = root / 'Videos/Camera_rising_in_Persian_interior_0775ca3a_1080p.mp4'
out = root / 'assets/media/heritage'
out.mkdir(parents=True, exist_ok=True)
target = out / 'architecture-scroll.mp4'

def run(*items):
    subprocess.run([args.ffmpeg, '-v', 'error', '-y', *map(str, items)], check=True)

run('-i', source, '-map', '0:v:0', '-an', '-c:v', 'libx264', '-crf', '16',
    '-preset', 'fast', '-g', '4', '-keyint_min', '4', '-sc_threshold', '0',
    '-bf', '0', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-threads', '2', target)
posters = {'floor': .08, 'vault': 6.8}
for name, time in posters.items():
    run('-ss', time, '-i', target, '-frames:v', '1', '-vf', 'scale=1600:-2',
        '-c:v', 'libwebp', '-quality', '92', '-threads', '1', out / f'{name}.webp')
record = dict(source=source.relative_to(root).as_posix(),
              sha256=hashlib.sha256(source.read_bytes()).hexdigest(),
              delivery=target.relative_to(root).as_posix(), bytes=target.stat().st_size,
              resolution=[1920,1080], fps=24, duration=7, audio=False,
              codec='libx264', crf=16, keyframeInterval=4, bFrames=0,
              posterTimes=posters, note='Supplied illustrative footage. No real monument identification is asserted.')
(out / 'preparation.json').write_text(json.dumps(record, indent=2)+'\n', encoding='utf8')
print('Prepared architecture:', target.stat().st_size, 'bytes; two fallback stills.')
