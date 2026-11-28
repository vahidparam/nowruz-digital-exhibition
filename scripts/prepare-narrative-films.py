"""Prepare silent, dense-keyframe copies of the supplied November narrative films."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import argparse, subprocess, json, hashlib

root=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser();parser.add_argument('--ffmpeg',required=True)
parser.add_argument('--only',nargs='+');parser.add_argument('--crf',type=int,default=14)
args=parser.parse_args()
out=root/'assets/media/story';out.mkdir(parents=True,exist_ok=True)
sources={
 'courtyard':next((root/'Videos').glob('Apple_falling_in_courtyard*')),
 'bowl':next((root/'Videos').glob('Apple_falling_toward_silver_bowl*')),
 'table':next((root/'Videos').glob('Create_a_sophisticated_cinematic_journey*')),
 'flame':next((root/'Videos').glob('Fire_beneath_star-filled*')),
 'family':next((root/'Videos').glob('Family_celebrating_Chaharshanbe*')),
 'jump':next((root/'Videos').glob('Person_jumping_through_fire*')),
}
posters={'courtyard': {'courtyard': 0.125, 'courtyard-apple': 4.6}, 'bowl': {'bowl': 1.25}, 'table': {'seeb': 0.75, 'sabzeh': 1.2, 'samanu': 1.75, 'sir': 2.35, 'household': 3.1, 'somaq': 3.65, 'serkeh': 4.5, 'table-wide': 5.75}, 'flame': {'flame': 2.5}, 'family': {'gathering': 5.75}, 'jump': {'jump': 2.65}}

def prepare(item):
 name,source=item;target=out/(name+'.mp4')
 subprocess.run([args.ffmpeg,'-v','error','-y','-i',str(source),'-map','0:v:0','-an','-c:v','libx264','-crf',str(args.crf),'-preset','fast','-g','4','-keyint_min','4','-sc_threshold','0','-bf','0','-pix_fmt','yuv420p','-movflags','+faststart','-threads','2',str(target)],check=True)
 for poster,time in posters[name].items():
  subprocess.run([args.ffmpeg,'-v','error','-y','-ss',str(time),'-i',str(source),'-frames:v','1','-vf','scale=1600:-2','-c:v','libwebp','-quality','92','-threads','1',str(out/(poster+'.webp'))],check=True)
 return {'name':name,'source':source.name,'sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'delivery':str(target.relative_to(root)).replace('\\','/'),'bytes':target.stat().st_size,'crf':args.crf,'posters':posters[name]}
selected={name:source for name,source in sources.items() if not args.only or name in args.only}
records=list(ThreadPoolExecutor(max_workers=2).map(prepare,selected.items()))
manifest=out/'preparation.json'
if args.only and manifest.exists():
 records += [record for record in json.loads(manifest.read_text(encoding='utf8')) if record['name'] not in selected]
(out/'preparation.json').write_text(json.dumps(records,ensure_ascii=False,indent=2),encoding='utf8')
for record in records: print(record['name'],record['bytes'],flush=True)
