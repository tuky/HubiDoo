// One complete, release-scoped offline snapshot. Never cache stale HTTP-cache
// copies under a newer release name or delete another site's shared-origin data.
const RELEASE='v0.5.3';
const ROOT=new URL(self.registration.scope);
const PREFIX='hubidoo:'+ROOT.pathname+':';
const CACHE=PREFIX+RELEASE;
const ASSETS=['./','./index.html','./style.css','./cinematics.css','./cinematics.mjs','./app.mjs','./engine.mjs','./board.mjs','./audio.mjs','./history.mjs','./i18n.mjs','./voice-roles.mjs','./updates.mjs','./update.html','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','./release-integrity.json','./media-integrity.json','./audio/manifest.json','./audio-locales/manifest.json'];
const audioFiles=(manifest,dir)=>[...new Set(Object.values(manifest).filter(x=>x?.file).map(x=>'./'+dir+'/'+x.file))];
const canonical=path=>new URL(path,ROOT).href;
async function fresh(path){
 const url=new URL(path,ROOT);url.searchParams.set('hubidoo-release',RELEASE);
 // The service worker's own fetch bypasses the old worker. The release query
 // also separates CDN cache entries; reload bypasses the browser HTTP cache.
 const response=await fetch(url.href,{cache:'reload',credentials:'same-origin'});
 if(!response.ok)throw Error('Release asset unavailable: '+path);
 return response;
}
async function install(){
 const c=await caches.open(CACHE);
 const integrityResponse=await fresh('./release-integrity.json'),shell=await integrityResponse.clone().json();
 if(shell.release!==RELEASE||!shell.files)throw Error('Release mismatch: integrity manifest');
 const sha256=async response=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');
 const checkShell=async(path,response)=>{
  const mustCheck=/\.(?:mjs|css)$/.test(path)||['./media-integrity.json','./audio/manifest.json','./audio-locales/manifest.json'].includes(path);
  if(mustCheck&&(!shell.files[path.slice(2)]||await sha256(response)!==shell.files[path.slice(2)]))throw Error('Shell integrity mismatch: '+path);
 };
 await c.put(canonical('./release-integrity.json'),integrityResponse);
 // Verify BOTH entry URLs and the update module before downloading media.
 // If a CDN is still rolling out, fail installation and keep the old worker.
 for(const path of ['./','./index.html','./updates.mjs','./app.mjs']){
  const r=await fresh(path),body=await r.clone().text();
  const marker=path==='./updates.mjs'?"APP_RELEASE='"+RELEASE+"'":path==='./app.mjs'?'./updates.mjs?hubidoo-release='+RELEASE:'name="hubidoo-version" content="'+RELEASE+'"';
  if(!body.includes(marker))throw Error('Release mismatch: '+path);
  await checkShell(path,r);await c.put(canonical(path),r);
 }
 async function cacheBatch(paths){
  await Promise.all(paths.map(async path=>{const r=await fresh(path);await checkShell(path,r);await c.put(canonical(path),r)}));
 }
 const core=ASSETS.filter(p=>!['./','./index.html','./updates.mjs','./app.mjs','./release-integrity.json'].includes(p));
 for(let i=0;i<core.length;i+=8)await cacheBatch(core.slice(i,i+8));
 const de=await (await c.match(canonical('./audio/manifest.json'))).json();
 const locales=await (await c.match(canonical('./audio-locales/manifest.json'))).json();
 const files=[...new Set([...audioFiles(de,'audio'),...Object.values(locales).flatMap(m=>audioFiles(m,'audio-locales'))])];
 const integrity=await (await c.match(canonical('./media-integrity.json'))).json();
 const oldNames=(await caches.keys()).filter(k=>k!==CACHE&&(k.startsWith(PREFIX)||ROOT.pathname==='/'&&/^spuk-v\d+-\d+$/.test(k)));
 const previous=await Promise.all(oldNames.map(k=>caches.open(k)));
 async function verified(response,path){
  const expected=integrity[path.replace(/^\.\//,'')];
  if(!expected||!response)return false;
  const bytes=await response.clone().arrayBuffer();
  const actual=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
  return actual===expected;
 }
 async function media(path){
  for(const old of previous){
   const cached=await old.match(canonical(path));
   if(await verified(cached,path)){await c.put(canonical(path),cached);return}
  }
  const r=await fresh(path);if(!await verified(r,path))throw Error('Media integrity mismatch: '+path);
  await c.put(canonical(path),r);
 }
 for(let i=0;i<files.length;i+=12)await Promise.all(files.slice(i,i+12).map(media));
 await self.skipWaiting();
}
self.addEventListener('install',e=>e.waitUntil(install()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE||ROOT.pathname==='/'&&/^spuk-v\d+-\d+$/.test(k))await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('message',e=>{
 if(e.data?.type==='HUBIDOO_VERSION')e.ports?.[0]?.postMessage({type:'HUBIDOO_VERSION',release:RELEASE});
});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(ROOT.href))return;
 e.respondWith((async()=>{
 const c=await caches.open(CACHE),url=new URL(e.request.url),requested=url.searchParams.get('hubidoo-release');
 // The recovery page must always come from the network while online.
 // The versioned URLs for this release are aliases of the validated snapshot.
 const recovery=url.pathname===new URL('./update.html',ROOT).pathname;
 if(requested===RELEASE&&Array.from(url.searchParams).length===1)url.search='';
 if(!recovery){const cached=await c.match(url.href);if(cached)return cached}
 try{
 const response=await fetch(e.request,recovery?{cache:'reload'}:undefined);
 if(response.ok&&url.pathname.endsWith('.mp3')&&!requested)await c.put(url.href,response.clone());
 return response;
 }catch{
 if(recovery){const cached=await c.match(canonical('./update.html'));if(cached)return cached}
 return e.request.mode==='navigate'?(await c.match(canonical('./index.html'))||Response.error()):Response.error();
 }
 })());
});
