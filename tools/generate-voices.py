"""Generate original German phrase clips with local Piper, then encode to MP3.
Usage: python tools/generate-voices.py /path/to/de_DE-thorsten_emotional-medium.onnx
Requires piper-tts, ffmpeg and the matching .onnx.json model config.
"""
import json, pathlib, sys, tempfile, subprocess, wave, re
from piper import PiperVoice, SynthesisConfig
ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / 'dist' / 'audio'
OUT.mkdir(exist_ok=True, parents=True)
model = pathlib.Path(sys.argv[1])
cfg=json.loads(pathlib.Path(str(model)+'.json').read_text())
speakers=cfg.get('speaker_id_map',{})
voice=PiperVoice.load(model)
# Three moods from expressive Thorsten model, with polite narration for directions.
clips = {
 'figure-green':'Grüner Hase.', 'figure-red':'Rote Maus.',
 'figure-yellow':'Gelbe Maus.', 'figure-blue':'Blauer Hase.',
 'dir-N':'nach oben', 'dir-S':'nach unten', 'dir-W':'nach links', 'dir-E':'nach rechts',
 'begin':'Schleicht herein, ihr mutigen Spukdetektive!',
 'door-search':'Findet die geheime Zaubertür!', 'door-search-plural':'Findet alle geheimen Zaubertüren!',
 'starts':'Du darfst anfangen!', 'next':'Du bist jetzt dran!', 'continue':'Du darfst gleich weiterziehen!',
 'outer-wall':'Huch! Das ist die Außenwand. Versuch es in einer anderen Richtung!',
 'insert':'Steckt dieses Wandteil ein:', 'already':'Dort kennt ihr die Wand schon:',
 'wall-open':'Ein freier Durchgang.', 'wall-wall':'Eine dicke Mauer.', 'wall-mouse':'Ein Mauseloch.', 'wall-hare':'Ein Hasenfenster.', 'wall-door':'Eine Zaubertür!',
 'move-to':'Ziehe in', 'stay':'Du bleibst stehen in', 
 'need-partner':'Eine zweite Figur muss auf die andere Seite der Tür. Zusammen schafft ihr das!',
 'door-open':'Knarr, knarr! Die Tür ist offen. Prima!',
 'ghost-awake':'Oha! Jetzt ist das Gespenst erwacht.',
 'ghost-here':'Huch, ihr habt das Gespenst entdeckt! Ruft Verstärkung!',
 'ghost-moved':'Huiii! Mich kriegt ihr nicht so leicht!',
 'hint-door':'Ganz leise! Die nächste Zaubertür liegt zwischen',
 'hint-ghost':'Ganz leise! Das Gespenst wurde gesehen in',
 'hint-used':'Hier habt ihr schon gefragt. Versucht es mal in einem anderen Raum!',
 'and':'und', 'win':'Hurra! Ihr habt das Gespenst geschnappt. Gut gemacht, ihr Spukdetektive!',
 'lost':'Mitternacht! Das Gespenst ist entwischt. Beim nächsten Mal!',
 'location':'Du stehst in', 'correction':'Gut! Die Figur steht jetzt in',
 'egg-1':'Ganz leise! Jemand hat heimlich Käse im Schrank versteckt.',
 'egg-2':'Schnarch! Selbst ein Gespenst braucht eine Pause.',
 'egg-3':'Ich wollte einen Witz über Mauern erzählen, aber der kommt nicht durch!'
}
for letter,spoken in zip("ABCD",["A","Be","Ce","De"]):
    for n,num in enumerate(["eins","zwei","drei","vier"],1): clips[f"room-{letter}{n}"]=f"Raum {spoken} {num}"
# Board-location vocabulary (new-edition layout, green corner at upper left).
board = [
 ['white-owl','black-millipede','white-toad','black-owl'],
 ['black-toad','white-bat','black-bat','white-millipede'],
 ['white-millipede','black-bat','white-bat','black-toad'],
 ['black-owl','white-toad','black-millipede','white-owl'],
]
names = {'owl':('Eule','f'), 'bat':('Fledermaus','f'), 'toad':('Kröte','f'), 'millipede':('Tausendfüßler','m')}
colors={'white':'weiß','black':'schwarz'}
for animal,(noun,gender) in names.items():
    clips[f'animal-{animal}']=f"{'einer' if gender=='f' else 'einem'} {noun}"
    for color,adj in colors.items():
        clips[f'animal-{color}-{animal}']=f"{'einer' if gender=='f' else 'einem'} {adj}en {noun}"
for row,entries in enumerate(board):
    for col,entry in enumerate(entries):
        key=f"pos-{'ABCD'[row]}{col+1}"
        corner_color=('grünen' if col<2 else 'roten') if row<2 else ('blauen' if col<2 else 'gelben')
        if row in (0,3) and col in (0,3):
            clips[key]=f"Du stehst am {corner_color} Startfeld."
        else:
            c,a=entry.split('-'); noun,gender=names[a]
            clips[key]=f"Du stehst bei {'der' if gender=='f' else 'dem'} {colors[c]}en {noun} nahe dem {corner_color} Startfeld."
clips.update({
 'move-ok':'Du kannst durchgehen!', 'stay-put':'Du bleibst stehen.',
 'hint-ghost-animal':'Ich habe Hubi ganz in der Nähe gesehen, bei',
 'land-N':'Richtung Meer', 'land-E':'Richtung Wald',
 'land-S':'Richtung Berge', 'land-W':'Richtung Dorf',
 'ghost-found':'Hubi ist hier! Holt eine zweite Figur herbei.',
 'guard-hubi':'Gut gemacht! Du bewachst Hubi. Bleib hier, bis Hilfe kommt.',
 'night-sunset':'Draußen versinkt die Sonne. Im Spukhaus wird es langsam dunkel.',
 'night-stars':'Schaut, die ersten Sterne funkeln am Himmel!',
 'night-soon':'Bald schlägt es Mitternacht. Jetzt müsst ihr euch beeilen!',
 'night-midnight-easy':'Schon Mitternacht! Aber keine Sorge, ihr habt noch Zeit. Haltet zusammen!',
})
def choose(key):
    if key in ['night-sunset','night-stars','ghost-moved','ghost-awake','egg-1','egg-2','egg-3','hint-door','hint-ghost','hint-ghost-animal']: return 'whisper'
    if key in ['win','door-open','begin','continue','starts','guard-hubi','night-midnight-easy']: return 'amused'
    if key in ['ghost-here','ghost-found','night-soon']: return 'surprised'
    if key=='lost': return 'neutral'
    return 'neutral'
def id_for(mood):
    for name,i in speakers.items():
        if mood in name.lower(): return i
    return next(iter(speakers.values()),0) if speakers else None
only=set(sys.argv[sys.argv.index('--only')+1:]) if '--only' in sys.argv else set()
if only-set(clips): raise ValueError(f'Unbekannte Clips: {only-set(clips)}')
manifest=json.loads((OUT/'manifest.json').read_text()) if ('--missing' in sys.argv or only) and (OUT/'manifest.json').exists() else {}
with tempfile.TemporaryDirectory() as temp:
    for key,text in clips.items():
        if only and key not in only: continue
        if '--missing' in sys.argv and key in manifest and (OUT/f'{key}.mp3').is_file(): continue
        mood=choose(key); sid=id_for(mood)
        wav=pathlib.Path(temp)/f'{key}.wav'
        with wave.open(str(wav),'wb') as f:
            voice.synthesize_wav(text,f,SynthesisConfig(speaker_id=sid,length_scale=1.02 if mood=='neutral' else .96,volume=.72, sentence_silence=.08))
        # Standardized mono MP3; avoid trimming words, remove only leading silence.
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(wav),'-ac','1','-ar','24000','-c:a','libmp3lame','-b:a','56k',str(OUT/f'{key}.mp3')],check=True)
        manifest[key]={'file':f'{key}.mp3','text':text,'mood':mood}
        print(key,flush=True)
(OUT/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
