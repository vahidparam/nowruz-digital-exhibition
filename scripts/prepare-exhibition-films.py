"""Prepare the supplied exhibition films for reversible browser seeking.

Originals are never modified. Run with --ffmpeg pointing to a full local build.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import argparse
import json
import subprocess

parser = argparse.ArgumentParser()
parser.add_argument('--ffmpeg', required=True)
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
output = root / 'assets/media'
output.mkdir(parents=True, exist_ok=True)

jobs = [dict(name='instruments', source='Instruments.mp4', crop='crop=1280:576:0:72', posters=[
    ('tar', .65), ('setar', 2.9), ('kamancheh', 5.1), ('tombak', 7.05), ('santur', 9.4)])]


def run(*arguments):
    subprocess.run([args.ffmpeg, '-hide_banner', '-loglevel', 'error', '-y', *arguments], check=True)


def prepare(job):
    target = output / (job['name'] + '-scroll.mp4')
    filters = ([job['crop']] if job['crop'] else []) + ['setsar=1']
    run('-i', str(root / 'Videos' / job['source']), '-t', '10', '-vf', ','.join(filters),
        '-an', '-c:v', 'libx264', '-preset', 'fast', '-crf', '16', '-g', '4',
        '-keyint_min', '4', '-sc_threshold', '0', '-bf', '0', '-threads', '2',
        '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(target))
    for slug, time in job['posters']:
        run('-ss', str(time), '-i', str(target), '-frames:v', '1', '-quality', '87',
            str(output / f"{job['name']}-{slug}.webp"))
    return dict(source='Videos/' + job['source'], delivery=target.relative_to(root).as_posix(),
                bytes=target.stat().st_size, sourceResolution=[1280, 720], fps=24,
                audio=False, codec='libx264', crf=16, preset='fast', keyframeInterval=4,
                crop=job['crop'], posterTimes=dict(job['posters']))


with ThreadPoolExecutor(max_workers=2) as pool:
    results = list(pool.map(prepare, jobs))
(output / 'film-preparation.json').write_text(json.dumps(results, indent=2) + '\n', encoding='utf8')
for result in results:
    print(result['delivery'], f"{result['bytes']:,} bytes")
