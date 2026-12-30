#!/usr/bin/env python3
"""Generate original EN/ES phrase sprites from the localized source vocabulary.
Usage: tools/generate-locales.py <directory with ONNX and ONNX.json files> [en|es]
Requires Python with piper-tts, node, FFmpeg (libmp3lame), numpy, onnxruntime.
Sprites pack padded speech segments into 16-second groups; no music or borrowed recordings.
"""
import argparse, io, json, os, pathlib, subprocess, wave, hashlib
import numpy as np
import onnxruntime
from piper import PiperVoice, SynthesisConfig
from piper_tts.config import PiperConfig

ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/'dist'/'audio-locales'
RATE=16000
PAD_FRAMES=2400  # 150 ms silence on either side keeps MP3 decoder priming/adjacent segments safe
MAX_FRAMES=16*RATE
MAX_BYTES=75*1024
MODELS={'en':('en_US-ljspeech-medium','6f52a751e2349abe7a76735eb09dc1875298c77ea2342ffd2fef79ff81b87f22'),
        'es':('es_ES-davefx-medium','d2c9224e122321aac3c33343957fff4d0f465226cb74c66b0f520ca3f8c0dd07')}

def sha256(path):
    with open(path,'rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()

def speech_pcm(voice,text):
    buf=io.BytesIO()
    with wave.open(buf,'wb') as wav: voice.synthesize_wav(text,wav,SynthesisConfig(length_scale=1.0,volume=.72,sentence_silence=.08))
    raw=subprocess.check_output(['ffmpeg','-hide_banner','-loglevel','error','-i','pipe:0','-ac','1','-ar',str(RATE),'-f','s16le','pipe:1'],input=buf.getvalue())
    samples=np.frombuffer(raw,dtype='<i2')
    if len(samples)==0 or not np.any(samples):raise RuntimeError('Empty speech')
    return bytes(PAD_FRAMES*2)+raw+bytes(PAD_FRAMES*2)

def write_sprite(path,data,expected):
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','s16le','-ar',str(RATE),'-ac','1','-i','pipe:0','-c:a','libmp3lame','-b:a','32k',str(path)],input=data,check=True)
    if path.stat().st_size>MAX_BYTES: raise RuntimeError(f'{path} exceeds {MAX_BYTES} bytes')
    decoded=subprocess.check_output(['ffmpeg','-hide_banner','-loglevel','error','-i',str(path),'-f','s16le','-ar',str(RATE),'-ac','1','pipe:1'])
    if abs(len(decoded)//2-expected)>RATE*.08:raise RuntimeError(f'Unexpected MP3 decoder length {path}')
    return np.frombuffer(decoded,dtype='<i2')

def load_voice(lang,model_dir):
    model_name,expected_hash=MODELS[lang]; model=model_dir/(model_name+'.onnx'); config=pathlib.Path(str(model)+'.json')
    if sha256(model)!=expected_hash:raise RuntimeError(f'Wrong model SHA-256 for {lang}; update script intentionally if changing model.')
    opts=onnxruntime.SessionOptions();opts.intra_op_num_threads=2;opts.inter_op_num_threads=1
    return PiperVoice(session=onnxruntime.InferenceSession(str(model),sess_options=opts,providers=['CPUExecutionProvider']),config=PiperConfig.from_dict(json.loads(config.read_text())))

def render(lang,model_dir,texts):
    voice=load_voice(lang,model_dir)
    index={};group=bytearray();group_number=1;marks=[]
    def flush():
        nonlocal group,group_number,marks
        if not group:return
        filename=f'{lang}-{group_number:02}.mp3'; decoded=write_sprite(OUT/filename,bytes(group),len(group)//2)
        for key,start,size in marks:
            # Boundary padding means even decoder delay or rounding differences cannot cross into the adjacent phrase.
            part=decoded[start:start+size]
            if not np.any(part):raise RuntimeError(f'{filename} {key} has no decoded signal')
            index[key]={'file':filename,'start':round(start/RATE,6),'duration':round(size/RATE,6)}
        group_number+=1;group=bytearray();marks=[]
    for key,text in texts.items():
        # Legacy room keys alias the exact same audible location description, never coordinates.
        if key.startswith('room-'):continue
        pcm=speech_pcm(voice,text);frames=len(pcm)//2
        if frames>MAX_FRAMES:raise RuntimeError('Phrase too long: '+key)
        if (len(group)+len(pcm))//2>MAX_FRAMES:flush()
        marks.append((key,len(group)//2,frames));group.extend(pcm)
        print(lang,key,round(frames/RATE,2),flush=True)
    flush()
    for key in texts:
        if key.startswith('room-'): index[key]=dict(index['pos-'+key[5:]])
    (OUT/f'{lang}.json').write_text(json.dumps(index,ensure_ascii=False,indent=2)+'\n')

def render_existing_sprite(lang,model_dir,texts,filename):
    """Regenerate an existing group's speech, retaining the group assignment."""
    index_path=OUT/f'{lang}.json'
    index=json.loads(index_path.read_text()) if index_path.exists() else json.loads((OUT/'manifest.json').read_text())[lang]
    keys=sorted((k for k,v in index.items() if v['file']==filename and not k.startswith('room-')),key=lambda k:index[k]['start'])
    if not keys:raise RuntimeError('No matching group in locale index')
    voice=load_voice(lang,model_dir);group=bytearray();marks=[]
    for key in keys:
        pcm=speech_pcm(voice,texts[key]);marks.append((key,len(group)//2,len(pcm)//2));group.extend(pcm)
    if len(group)//2>MAX_FRAMES:raise RuntimeError('Group now too long; regenerate the full language')
    write_sprite(OUT/filename,bytes(group),len(group)//2)
    for key,start,size in marks:index[key]={'file':filename,'start':round(start/RATE,6),'duration':round(size/RATE,6)}
    for key in texts:
        if key.startswith('room-'):index[key]=dict(index['pos-'+key[5:]])
    (OUT/f'{lang}.json').write_text(json.dumps(index,ensure_ascii=False,indent=2)+'\n')

if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('model_dir',type=pathlib.Path);parser.add_argument('lang',nargs='?',choices=['en','es']);parser.add_argument('--sprite',help='Regenerate existing sprite filename only (requires locale index and lang)');args=parser.parse_args()
    OUT.mkdir(exist_ok=True,parents=True)
    script="import {speechKeys,speechPhrase} from './dist/i18n.mjs'; console.log(JSON.stringify(Object.fromEntries(['en','es'].map(l=>[l,Object.fromEntries(speechKeys.map(k=>[k,speechPhrase(k,l)]))]))));"
    texts=json.loads(subprocess.check_output(['node','--input-type=module','-e',script],cwd=ROOT))
    langs=[args.lang] if args.lang else ['en','es']
    if args.sprite:
        if not args.lang:raise RuntimeError('--sprite requires a language')
        render_existing_sprite(args.lang,args.model_dir,texts[args.lang],args.sprite)
    else:
        for lang in langs:render(lang,args.model_dir,texts[lang])
    # Separate temporary indexes permit independently regenerating either language.
    manifest=OUT/'manifest.json'; merged=json.loads(manifest.read_text()) if manifest.exists() else {}
    for lang in ('en','es'):
        index_path=OUT/f'{lang}.json'
        if index_path.exists(): merged[lang]=json.loads(index_path.read_text());index_path.unlink()
    manifest.write_text(json.dumps(merged,ensure_ascii=False,indent=2)+'\n')
    # Remove stale output from full-language regeneration.
    for lang in langs:
        keep={meta['file'] for meta in merged[lang].values()}
        for path in OUT.glob(f'{lang}-*.mp3'):
            if path.name not in keep:path.unlink()
