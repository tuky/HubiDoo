// One complete, release-scoped offline snapshot. Never cache stale HTTP-cache
// copies under a newer release name or delete another site's shared-origin data.
const RELEASE='v0.4.2';
const ROOT=new URL(self.registration.scope);
const PREFIX='hubidoo:'+ROOT.pathname+':';
const CACHE=PREFIX+RELEASE;
const ASSETS=['./','./index.html','./style.css','./cinematics.css','./cinematics.mjs','./app.mjs','./engine.mjs','./board.mjs','./audio.mjs','./history.mjs','./i18n.mjs','./voice-roles.mjs','./updates.mjs','./update.html','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','./audio/manifest.json','./audio-locales/manifest.json'];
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
 // Verify BOTH entry URLs and the update module before downloading media.
 // If a CDN is still rolling out, fail installation and keep the old worker.
 for(const path of ['./','./index.html','./updates.mjs','./app.mjs']){
  const r=await fresh(path),body=await r.clone().text();
  const marker=path==='./updates.mjs'?"APP_RELEASE='"+RELEASE+"'":path==='./app.mjs'?'./updates.mjs?hubidoo-release='+RELEASE:'name="hubidoo-version" content="'+RELEASE+'"';
  if(!body.includes(marker))throw Error('Release mismatch: '+path);
  await c.put(canonical(path),r);
 }
 async function cacheBatch(paths){
  await Promise.all(paths.map(async path=>{const r=await fresh(path);await c.put(canonical(path),r)}));
 }
 const core=ASSETS.filter(p=>!['./','./index.html','./updates.mjs','./app.mjs'].includes(p));
 for(let i=0;i<core.length;i+=8)await cacheBatch(core.slice(i,i+8));
 const de=await (await c.match(canonical('./audio/manifest.json'))).json();
 const locales=await (await c.match(canonical('./audio-locales/manifest.json'))).json();
 const files=[...new Set([...audioFiles(de,'audio'),...Object.values(locales).flatMap(m=>audioFiles(m,'audio-locales'))])];
 for(let i=0;i<files.length;i+=12)await cacheBatch(files.slice(i,i+12));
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
 const response=await fetch(e.request);
 if(response.ok&&url.pathname.endsWith('.mp3')&&!requested)await c.put(url.href,response.clone());
 return response;
 }catch{
 if(recovery){const cached=await c.match(canonical('./update.html'));if(cached)return cached}
 return e.request.mode==='navigate'?(await c.match(canonical('./index.html'))||Response.error()):Response.error();
 }
 })());
});
