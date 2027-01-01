// Updating code must never clear localStorage or reload a game automatically.
export const APP_RELEASE='v0.4.6';
export function getWorkerRelease(worker,timeout=1400){
 if(!worker||typeof MessageChannel==='undefined')return Promise.resolve(null);
 return new Promise(resolve=>{
  const channel=new MessageChannel();
  const done=release=>{clearTimeout(timer);channel.port1.close();resolve(release)};
  const timer=setTimeout(()=>done(null),timeout);
  channel.port1.onmessage=e=>done(e.data?.type==='HUBIDOO_VERSION'?e.data.release:null);
  try{worker.postMessage({type:'HUBIDOO_VERSION'},[channel.port2])}catch{done(null)}
 });
}
export async function registerWorker(sw=navigator.serviceWorker){
 if(!sw)return null;
 const current=await getWorkerRelease(sw.controller);
 if(current===APP_RELEASE&&sw.getRegistration){const existing=await sw.getRegistration('./');if(existing)return existing}
 if(current&&current.localeCompare(APP_RELEASE,undefined,{numeric:true})>0&&sw.getRegistration){const existing=await sw.getRegistration('./');if(existing)return existing}
 return sw.register('./sw.js?hubidoo-release='+APP_RELEASE,{scope:'./',updateViaCache:'none'});
}
export async function waitForRelease(sw,target=APP_RELEASE,{timeout=120000,onProgress=()=>{}}={}){
 const expires=Date.now()+timeout;
 while(Date.now()<expires){
  const found=await getWorkerRelease(sw.controller,Math.min(1400,Math.max(1,expires-Date.now())));
  if(found===target)return found;
  onProgress(found);
  await new Promise(resolve=>setTimeout(resolve,300));
 }
 return null;
}
export function attachUpdateControl({button,status,translate=x=>x,canReload=()=>true}){
 if(!button||!status||!('serviceWorker' in navigator)){if(button)button.hidden=true;return}
 const sw=navigator.serviceWorker;
 let registration=null,available=false,checking=false,lastCheck=0;
 const setStatus=label=>status.textContent=translate(label);
 const setButton=label=>button.textContent=translate(label);
 const hint=()=>{available=true;setStatus('Neue Version ist bereit.');setButton('Neue Version laden')};
 async function inspect(){
  const release=await getWorkerRelease(sw.controller);
  if(release&&release!==APP_RELEASE)hint();
  return release;
 }
 async function check(manual=false){
  if(checking)return;
  checking=true;lastCheck=Date.now();
  if(manual){button.disabled=true;setStatus('Suche nach Updates …')}
  try{
   registration??=await registerWorker(sw);
   await registration?.update();
   const release=await inspect();
   if(manual&&!available)setStatus(registration?.installing?'Update wird geladen …':release===APP_RELEASE?'Diese Version ist aktuell.':'Update wird geprüft. Öffne bei Bedarf die Update-Hilfe.');
  }catch{if(manual&&!available)setStatus('Update-Prüfung nicht möglich. Bitte online erneut versuchen.')}
  finally{checking=false;button.disabled=false}
 }
 button.addEventListener('click',()=>{if(available){if(canReload())location.reload();else setStatus('Bitte warte, bis die Ansage endet.')}else check(true)});
 setButton('Nach Updates suchen');
 sw.addEventListener('controllerchange',()=>inspect().catch(()=>{}));
 window.addEventListener('online',()=>check());
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastCheck>60000)check()});
 check();
 return {refreshLabels(){setButton(available?'Neue Version laden':'Nach Updates suchen');if(available)setStatus('Neue Version ist bereit.')}};
}
