"""Pack only generated role/effect MP3s into compact indexed MP3 sprites.
Run after generate-roles.py; baseline assets remain byte-for-byte unchanged.
All offsets are seconds of decoded 24 kHz mono PCM including original clip silence.
"""
import pathlib,json,subprocess,concurrent.futures
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/'dist'/'audio'; P=OUT/'manifest.json'
manifest=json.loads(P.read_text())
keys=[k for k in manifest if k.startswith(('role-','fx-')) and 'start' not in manifest[k]]
rate=24000; gap=b'\0'*(int(rate*.12)*2); limit=rate*2*9
def pcm(key):
 return key,subprocess.check_output(['ffmpeg','-hide_banner','-loglevel','error','-i',str(OUT/manifest[key]['file']),'-f','s16le','-ac','1','-ar',str(rate),'-'])
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
 chunks=list(pool.map(pcm,keys))
sprites=[]; buf=bytearray(); segments=[]
for key,clip in chunks:
 if len(buf)+len(clip)+len(gap)>limit and segments:
    sprites.append((bytes(buf),segments));buf=bytearray();segments=[]
 segments.append((key,len(buf)/2/rate,len(clip)/2/rate))
 buf.extend(clip);buf.extend(gap)
if segments:sprites.append((bytes(buf),segments))
for idx,(pcm_bytes,segments) in enumerate(sprites,1):
 name=f'roles-{idx:02d}.mp3'; file=OUT/name
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','s16le','-ac','1','-ar',str(rate),'-i','-','-c:a','libmp3lame','-b:a','56k',str(file)],input=pcm_bytes,check=True)
 decoded=subprocess.check_output(['ffmpeg','-hide_banner','-loglevel','error','-i',str(file),'-f','s16le','-ac','1','-ar',str(rate),'-'])
 assert abs(len(decoded)-len(pcm_bytes))<=2304,(name,len(decoded),len(pcm_bytes))
 for key,start,duration in segments:
    assert duration>0 and start+duration<=len(decoded)/2/rate
    manifest[key].update(file=name,start=start,duration=duration)
 print(name,len(segments),file.stat().st_size,flush=True)
# Delete only the individual copies we have now packed and verified.
P.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
for key in keys:(OUT/f'{key}.mp3').unlink()
print('packed',len(keys),'keys in',len(sprites),'sprites')
