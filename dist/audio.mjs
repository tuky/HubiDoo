// One gesture-unlocked Web Audio context, cached decoded clips, interruptible sequences.
let ctx,serial=0,sources=[],buffers=new Map();
const report=(mode)=>window.dispatchEvent(new CustomEvent('spuk-audio',{detail:mode}));
export function unlock(){
 try{const AudioContext=window.AudioContext||window.webkitAudioContext;if(!AudioContext)return;ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume().catch(()=>{});}catch{}
}
export function stop(){serial++;for(const s of sources){try{s.stop()}catch{}}sources=[];window.speechSynthesis?.cancel()}
async function get(k){
 if(!/^[a-zA-Z0-9-]+$/.test(k))throw Error('Ungültiger Audioclip');
 if(!buffers.has(k)){
 const pending=fetch('./audio/'+k+'.mp3').then(r=>{if(!r.ok)throw Error('Clip fehlt');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b));
 buffers.set(k,pending);pending.catch(()=>{if(buffers.get(k)===pending)buffers.delete(k)});
 }
 return buffers.get(k);
}
function fallback(text){
 if(!('speechSynthesis' in window))return;try{const u=new SpeechSynthesisUtterance(text.replace(/\b([ABCD])([1-4])\b/g,'$1 $2'));u.lang='de-DE';u.rate=.91;const voice=speechSynthesis.getVoices().find(v=>v.lang.startsWith('de')&&v.localService)||speechSynthesis.getVoices().find(v=>v.lang.startsWith('de'));if(voice)u.voice=voice;speechSynthesis.speak(u)}catch{}
}
export async function play(keys,text){
 stop();unlock();const token=serial;
 try{
 if(!ctx||!keys?.length)throw Error('Keine Clips');await ctx.resume();
 const all=await Promise.all(keys.map(get));if(token!==serial)return;report('clips');
 let t=ctx.currentTime+.035;
 for(const a of all){const s=ctx.createBufferSource();s.buffer=a;s.connect(ctx.destination);s.start(t);t+=a.duration+.045;sources.push(s);s.onended=()=>{sources=sources.filter(x=>x!==s)}}
 }catch{if(token===serial){report('fallback');fallback(text)}}
}
