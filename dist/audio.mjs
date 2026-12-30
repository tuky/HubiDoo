// One gesture-unlocked Web Audio context, cached decoded clips and cancellable playback.
// The returned promise settles only once the entire announcement has finished or is cancelled.
let ctx,serial=0,sources=[],buffers=new Map(),finish=null;
const report=(mode)=>window.dispatchEvent(new CustomEvent('spuk-audio',{detail:mode}));
export function unlock(){
 try{const AudioContext=window.AudioContext||window.webkitAudioContext;if(!AudioContext)return;ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume().catch(()=>{});}catch{}
}
export function stop(){serial++;finish?.();finish=null;for(const s of sources){try{s.stop()}catch{}}sources=[];window.speechSynthesis?.cancel()}
async function get(k){
 if(!/^[a-zA-Z0-9-]+$/.test(k))throw Error('Ungültiger Audioclip');
 if(!buffers.has(k)){
 const pending=fetch('./audio/'+k+'.mp3').then(r=>{if(!r.ok)throw Error('Clip fehlt');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b));
 buffers.set(k,pending);pending.catch(()=>{if(buffers.get(k)===pending)buffers.delete(k)});
 }
 return buffers.get(k);
}
function fallback(text,done){
 if(!('speechSynthesis' in window)){done();return}
 try{const u=new SpeechSynthesisUtterance(text.replace(/\bps+s*t[!.…]*\s*/gi,'Ganz leise! ').replace(/\b([ABCD])([1-4])\b/g,'$1 $2'));u.lang='de-DE';u.rate=.91;const voice=speechSynthesis.getVoices().find(v=>v.lang.startsWith('de')&&v.localService)||speechSynthesis.getVoices().find(v=>v.lang.startsWith('de'));if(voice)u.voice=voice;u.onend=u.onerror=done;speechSynthesis.speak(u)}catch{done()}
}
export function play(keys,text){
 stop();unlock();const token=serial;
 return new Promise(resolve=>{
 let timer;const done=()=>{clearTimeout(timer);if(finish===done)finish=null;resolve()};finish=done;
 const timeout=ms=>{clearTimeout(timer);timer=setTimeout(()=>{if(token===serial)stop();else done()},ms)};
 timeout(12000);
 (async()=>{
 try{
 if(!ctx||!keys?.length)throw Error('Keine Clips');await ctx.resume();
 const all=await Promise.all(keys.map(get));if(token!==serial)return;report('clips');
 let t=ctx.currentTime+.035;
 all.forEach((a,i)=>{const s=ctx.createBufferSource();s.buffer=a;s.connect(ctx.destination);s.start(t);t+=a.duration+.045;sources.push(s);s.onended=()=>{sources=sources.filter(x=>x!==s);if(i===all.length-1)done()}});
 timeout(Math.ceil((t-ctx.currentTime)*1000)+2500)
 }catch{if(token===serial){report('fallback');timeout(Math.max(10000,text.length*130));fallback(text,done)}}
 })();
 })
}
