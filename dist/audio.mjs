// Gesture-unlocked Web Audio, cached decoded clips and cancellable playback.
// Resolves after the complete announcement finishes or is cancelled.
import {decorateAudio} from './voice-roles.mjs?hubidoo-release=v0.5.3';
import {LANGUAGES,speechText} from './i18n.mjs?hubidoo-release=v0.5.3';
import {APP_RELEASE} from './updates.mjs?hubidoo-release=v0.5.3';
const revision=path=>path+'?hubidoo-release='+APP_RELEASE;
let ctx,serial=0,sources=[],buffers=new Map(),finish=null,manifests=new Map();
const report=mode=>window.dispatchEvent(new CustomEvent('spuk-audio',{detail:mode}));
export function unlock(){
 try{const AudioContext=window.AudioContext||window.webkitAudioContext;if(!AudioContext)return;ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume().catch(()=>{});}catch{}
}
export function stop(){serial++;finish?.();finish=null;for(const s of sources){try{s.stop()}catch{}}sources=[];window.speechSynthesis?.cancel()}
function cached(map,key,load){
 if(!map.has(key)){const promise=load();map.set(key,promise);promise.catch(()=>{if(map.get(key)===promise)map.delete(key)})}
 return map.get(key);
}
const manifest=dir=>cached(manifests,dir,()=>fetch(revision('./'+dir+'/manifest.json')).then(r=>{if(!r.ok)throw Error('Missing audio manifest');return r.json()}));
async function get(k,lang){
 if(!/^[a-zA-Z0-9-]+$/.test(k))throw Error('Invalid audio key');
 const dir=lang==='de'?'audio':'audio-locales';
 const m=await manifest(dir);
 const entry=lang==='de'?m[k]:m[lang]?.[k];
 if(!entry||!/^[-a-zA-Z0-9_.]+\.mp3$/.test(entry.file))throw Error('Missing audio clip');
 const path='./'+dir+'/'+entry.file;
 const buffer=await cached(buffers,path,()=>fetch(revision(path)).then(r=>{if(!r.ok)throw Error('Missing audio clip');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)));
 const offset=Number(entry.start??0),length=Math.min(buffer.duration-offset,Number(entry.duration??buffer.duration));
 if(!Number.isFinite(offset)||offset<0||!Number.isFinite(length)||length<=0)throw Error('Invalid audio segment');
 return {buffer,offset,length,effect:k.startsWith('fx-')};
}
function fallback(text,lang,done){
 if(!('speechSynthesis' in window)){done();return}
 try{
 const locale=LANGUAGES.find(v=>v.id===lang)?.locale??'de-DE';
 const clean=lang==='de'?text.replace(/\bps+s*t[!.…]*\s*/gi,'Ganz leise! ').replace(/\b([ABCD])([1-4])\b/g,'$1 $2'):text;
 if(!clean){done();return}
 const u=new SpeechSynthesisUtterance(clean);u.lang=locale;u.rate=.91;
 const prefix=locale.split('-')[0];
 const voices=window.speechSynthesis.getVoices();const voice=voices.find(v=>v.lang.startsWith(prefix)&&v.localService)||voices.find(v=>v.lang.startsWith(prefix));if(voice)u.voice=voice;
 u.onend=u.onerror=done;window.speechSynthesis.speak(u)
 }catch{done()}
}
export function play(keys,text,{lang='de',role='host',effects=true}={}){
 stop();unlock();const token=serial;
 const baseline=Array.isArray(keys)?keys:[];
 const words=lang==='de'?String(text??''):speechText(baseline,lang)||String(text??'');
 const commonFx={insert:'fx-discovery','door-open':'fx-creak','ghost-moved':'fx-ghost',continue:'fx-repeat',win:'fx-win','ghost-awake':'fx-ghost'};
 const decorated=lang==='de'?decorateAudio(baseline,role,effects):
   baseline.flatMap(k=>effects&&commonFx[k]?[commonFx[k],k]:[k]);
 const decode=k=>get(k,k.startsWith('fx-')?'de':lang);
 
 return new Promise(resolve=>{
 let timer;const done=()=>{clearTimeout(timer);if(finish===done)finish=null;resolve()};finish=done;
 const timeout=ms=>{clearTimeout(timer);timer=setTimeout(()=>{if(token===serial)stop();else done()},ms)};
 timeout(12000);
 (async()=>{
 try{
 if(!ctx||!decorated.length)throw Error('No clips');await ctx.resume();
 let all;try{all=await Promise.all(decorated.map(decode))}catch(e){
 // A missing optional role clip must not spoil an otherwise usable announcement.
 if(token!==serial)return;all=await Promise.all(baseline.map(k=>get(k,lang)));
 }
 if(token!==serial)return;report('clips');
 let t=ctx.currentTime+.035;
 all.forEach((a,i)=>{const s=ctx.createBufferSource();s.buffer=a.buffer;if(a.effect&&ctx.createGain){const gain=ctx.createGain();gain.gain.value=2;gain.connect(ctx.destination);s.connect(gain);s.gainNode=gain}else s.connect(ctx.destination);s.start(t,a.offset,a.length);t+=a.length+.045;sources.push(s);s.onended=()=>{sources=sources.filter(x=>x!==s);s.gainNode?.disconnect();if(i===all.length-1)done()}});
 timeout(Math.ceil((t-ctx.currentTime)*1000)+2500)
 }catch{if(token===serial){report('fallback');timeout(Math.max(10000,words.length*130));fallback(words,lang,done)}}
 })();
 })
}
