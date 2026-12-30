"""Generate role voices + original non-musical effects from verified local assets.
python tools/generate-roles.py /path/to/voice.onnx
Requires Piper, ffmpeg with rubberband. Does not modify baseline voice clips.
"""
import json, pathlib, sys, tempfile, subprocess, wave, struct, random, math, concurrent.futures
from piper import PiperVoice, SynthesisConfig
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/'dist'/'audio'
P=OUT/'manifest.json'
manifest=json.loads(P.read_text())
model=pathlib.Path(sys.argv[1])
cfg=json.loads(pathlib.Path(str(model)+'.json').read_text())
voice=PiperVoice.load(model)
# Pitch/formant shifts create four differentiated timbres from the same
# licensed trained speaker, not four original actor performances.
profiles={
 'owl':(.88,.94,'lowpass=f=5200'),
 'toad':(.95,.86,'equalizer=f=250:t=q:w=0.9:g=3,lowpass=f=5900'),
 'bat':(1.17,1.04,'highpass=f=135'),
 'millipede':(1.055,1.14,'equalizer=f=1300:t=q:w=1:g=2'),
 'hubi':(1.12,1.00,'highpass=f=115,lowpass=f=6500'),
}
role_keys=['insert','already','wall-open','wall-wall','wall-mouse','wall-hare','wall-door',
 'move-ok','stay-put','need-partner','door-open','outer-wall','continue',
 'hint-door','hint-ghost-animal','hint-used','guard-hubi','and']
role_keys += [k for k in manifest if k.startswith('animal-')]
greetings={
 'owl':'Guten Abend! Die Eule weiß etwas.',
 'toad':'Hallo, ihr Lieben! Die Kröte hat aufgepasst.',
 'bat':'Huhu! Die Fledermaus hat etwas entdeckt.',
 'millipede':'Na sowas! Ich, der Tausendfüßler, habe etwas gehört.',
}
def ff(infile,outfile,filters=None):
 cmd=['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(infile)]
 if filters:cmd+=['-af',filters]
 cmd+=['-ar','24000','-ac','1','-c:a','libmp3lame','-b:a','56k',str(outfile)]
 subprocess.run(cmd,check=True)
def process(src,key,role):
 pitch,tempo,eq=profiles[role]
 ff(src,OUT/f'{key}.mp3',
    f'rubberband=pitch={pitch}:tempo={tempo}:formant=shifted:pitchq=quality,{eq},alimiter=limit=0.71:level=false')
def speech(tmp,key,text,role,mood='amused'):
 src=tmp/f'{key}.wav'
 with wave.open(str(src),'wb') as w:
    voice.synthesize_wav(text,w,SynthesisConfig(speaker_id=cfg['speaker_id_map'][mood],length_scale=.99,volume=.72,sentence_silence=.08))
 process(src,key,role)
 return {'file':f'{key}.mp3','text':text,'role':role,'mood':mood}
def effect(tmp,key,kind,dur):
 # Dry, quiet sound effects: filtered noise and envelopes simulating wood,
 # air or soft applause. No music, notes, samples, or external material.
 sr=24000; rng=random.Random(key); n=int(sr*dur); low=0.; slower=0.; data=[]
 pulses={'discovery':[.09,.21],'win':[.07,.20,.32,.49,.59],
         'repeat':[.06,.16]}.get(kind,[])
 phase=0.
 for j in range(n):
    t=j/sr; x=rng.uniform(-1,1); low=.96*low+.04*x; slower=.995*slower+.005*x
    taper=min(1.,t/.018,max(0.,(dur-t)/.10))
    if kind=='creak':
       # Frictiony wood with a rough, changing squeal.
       f=390+290*math.sin(math.pi*t/dur)**2+70*low;phase+=2*math.pi*f/sr
       v=(.025*math.sin(phase)+.014*math.sin(phase*1.49)+.115*(low-slower))*(.5+.5*math.sin(math.pi*t/dur))
    elif kind=='whoosh':
       v=.23*(low-slower)*math.sin(math.pi*t/dur)**1.5
    else:
       env=sum(math.exp(-(t-p)/.025) for p in pulses if 0<=t-p<.15)
       v=(.022*x+.09*low)*env
    data.append(int(max(-1,min(1,v*taper))*32767))
 src=tmp/f'{key}.wav'
 with wave.open(str(src),'wb') as w:
    w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr)
    w.writeframes(struct.pack(f'<{len(data)}h',*data))
 ff(src,OUT/f'{key}.mp3')
 return {'file':f'{key}.mp3','text':f'Geräusch: {kind}','kind':'effect'}
with tempfile.TemporaryDirectory() as d:
 tmp=pathlib.Path(d)
 # Small, original spoken greetings and personalized ghost entrance first.
 for role,text in greetings.items():
    key=f'role-{role}-greet'
    manifest[key]=speech(tmp,key,text,role)
 key='role-hubi-enter';manifest[key]=speech(tmp,key,'Huhu! Ich bin Hubi. Lust auf Verstecken?', 'hubi')
 for key,kind,duration in [('fx-creak','creak',.82),('fx-ghost','whoosh',.62),('fx-discovery','discovery',.43),('fx-repeat','repeat',.35),('fx-win','win',.80)]:
    manifest[key]=effect(tmp,key,kind,duration)
 tasks=[(role,key) for role in greetings for key in role_keys]+[('hubi','ghost-moved')]
 def make(task):
    role,key=task; new=f'role-{role}-{key}'
    process(OUT/manifest[key]['file'],new,role)
    return new, dict(manifest[key],file=f'{new}.mp3',role=role)
 with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    for key,entry in pool.map(make,tasks):manifest[key]=entry; print(key,flush=True)
 P.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
