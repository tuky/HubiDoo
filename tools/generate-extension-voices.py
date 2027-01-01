#!/usr/bin/env python3
"""Append original German/English/Spanish extension speech to the existing manifests.
Usage: python tools/generate-extension-voices.py /path/to/hubidoo-voice-cache
Uses the pinned local models described in AUDIO_LOCALES.md and the DE voice hash
below. No external API or original-game recordings. Existing clips/offsets unchanged.
The source vocabulary is tools/extension-phrases.json; generated as language triples
from dist/i18n.mjs by the command described in EXTENSION_AUDIO.txt.
"""
import json,pathlib,subprocess,hashlib,io,wave,concurrent.futures,sys
import numpy as np
import onnxruntime
from piper import PiperVoice,SynthesisConfig
from piper_tts.config import PiperConfig
ROOT=pathlib.Path(__file__).resolve().parents[1]
CACHE=pathlib.Path(sys.argv[1])
TEXTS=json.loads((ROOT/'tools/extension-phrases.json').read_text())
# Optional isolated append: generate one new event without rebuilding the
# existing extension sprites or changing previously published offsets.
ONLY=sys.argv[2] if len(sys.argv)>2 else None
if ONLY:
    if not ONLY.startswith('extension-') or any(ONLY not in t for t in TEXTS.values()):raise ValueError('Unknown extension key')
    TEXTS={lang:{ONLY:t[ONLY]} for lang,t in TEXTS.items()}
MODEL={
 'de':(CACHE/'voice.onnx','ac8452dff937ed5f796618f1752f808c725af386962248ad1f15413a4ffb09fc'),
 'en':(CACHE/'i18n/en_US-ljspeech-medium.onnx','6f52a751e2349abe7a76735eb09dc1875298c77ea2342ffd2fef79ff81b87f22'),
 'es':(CACHE/'i18n/es_ES-davefx-medium.onnx','d2c9224e122321aac3c33343957fff4d0f465226cb74c66b0f520ca3f8c0dd07')
}
def render(lang):
    target=ROOT/'dist'/('audio' if lang=='de' else 'audio-locales')
    model,h=MODEL[lang]
    with model.open('rb') as f:actual=hashlib.file_digest(f,'sha256').hexdigest()
    if actual!=h:raise RuntimeError('Model checksum mismatch '+lang)
    cfg=json.loads(pathlib.Path(str(model)+'.json').read_text())
    opts=onnxruntime.SessionOptions();opts.intra_op_num_threads=2;opts.inter_op_num_threads=1
    voice=PiperVoice(session=onnxruntime.InferenceSession(str(model),sess_options=opts,providers=['CPUExecutionProvider']),config=PiperConfig.from_dict(cfg))
    rate=24000 if lang=='de' else 16000
    br='56k' if lang=='de' else '32k'
    maxframes=rate*(9 if lang=='de' else 16)
    padding=bytes(int(.15*rate)*2)
    entries={};group=bytearray();marks=[];idx=0
    def flush():
      nonlocal group,marks,idx
      if not group:return
      idx+=1; name=f'{lang}-{ONLY}-{idx:02d}.mp3' if ONLY else f'{lang}-extension-{idx:02d}.mp3'; path=target/name
      subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','s16le','-ar',str(rate),'-ac','1','-i','pipe:0','-c:a','libmp3lame','-b:a',br,str(path)],input=bytes(group),check=True)
      decoded=subprocess.check_output(['ffmpeg','-hide_banner','-loglevel','error','-i',str(path),'-f','s16le','-ar',str(rate),'-ac','1','pipe:1'])
      samples=np.frombuffer(decoded,dtype='<i2').astype('int32')
      if abs(len(samples)-len(group)//2)>rate*.08:raise RuntimeError('Unexpected decoder length')
      for key,start,size,text,mood in marks:
        part=samples[start:start+size]
        peak=np.max(np.abs(part))
        if peak==0 or peak>=32767 or len(part)<size-rate*.04:raise RuntimeError('Invalid signal '+key)
        entries[key]={'file':name,'start':round(start/rate,6),'duration':round(size/rate,6)}
        if lang=='de':entries[key].update(text=text,mood=mood)
        print(lang,key,round(size/rate,2),round(20*np.log10(peak/32767),2),flush=True)
      group=bytearray();marks=[]
    for key,text in TEXTS[lang].items():
      mood='amused' if ('power' in key or 'win' in key or 'start' in key) else 'neutral'
      sp=cfg.get('speaker_id_map',{}).get(mood) if lang=='de' else None
      b=io.BytesIO()
      with wave.open(b,'wb') as w:voice.synthesize_wav(text,w,SynthesisConfig(speaker_id=sp,length_scale=1.0,volume=.72,sentence_silence=.08))
      raw=subprocess.check_output(['ffmpeg','-hide_banner','-loglevel','error','-i','pipe:0','-ac','1','-ar',str(rate),'-f','s16le','pipe:1'],input=b.getvalue())
      raw=padding+raw+padding;size=len(raw)//2
      if (len(group)+len(raw))//2>maxframes and group:flush()
      marks.append((key,len(group)//2,size,text,mood));group.extend(raw)
    flush();return lang,entries
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    result=dict(pool.map(render,['de','en','es']))
de=ROOT/'dist/audio/manifest.json'; locales=ROOT/'dist/audio-locales/manifest.json'
d=json.loads(de.read_text());l=json.loads(locales.read_text())
# Refuse to overwrite any legacy key by accident; repeated extension runs safe.
for lang,entries in result.items():
    target=d if lang=='de' else l[lang]
    for key,entry in entries.items():
        if key in target and not target[key]['file'].startswith(f'{lang}-extension-'):raise RuntimeError('Refusing to overwrite '+key)
        target[key]=entry
de.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
locales.write_text(json.dumps(l,ensure_ascii=False,indent=2)+'\n')
print({lang:len(entries) for lang,entries in result.items()})
