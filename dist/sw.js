// Scope cache names so HubiDoo never deletes caches of unrelated GitHub Pages apps.
const scope=new URL(self.registration.scope).pathname;
const PREFIX='hubidoo:'+scope+':';
const CACHE=PREFIX+'v0.4.1';
const ASSETS=['./','./index.html','./style.css','./cinematics.css','./cinematics.mjs','./app.mjs','./engine.mjs','./board.mjs','./audio.mjs','./history.mjs','./i18n.mjs','./voice-roles.mjs','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','./audio/manifest.json','./audio-locales/manifest.json'];
const audioFiles=(manifest,dir)=>[...new Set(Object.values(manifest).filter(x=>x?.file).map(x=>'./'+dir+'/'+x.file))];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 await c.addAll(ASSETS);
 const de=await (await c.match('./audio/manifest.json')).json();
 const locales=await (await c.match('./audio-locales/manifest.json')).json();
 const files=[...audioFiles(de,'audio'),...Object.values(locales).flatMap(m=>audioFiles(m,'audio-locales'))];
 // Batch downloads to avoid a hundred simultaneous requests on poor connections.
 for(let i=0;i<files.length;i+=12)await c.addAll([...new Set(files.slice(i,i+12))]);
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE||scope==='/'&&/^spuk-v\d+-\d+$/.test(k))await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{
 const c=await caches.open(CACHE),cached=await c.match(e.request);
 if(cached)return cached;
 try{const response=await fetch(e.request);
 if(response.ok&&new URL(e.request.url).pathname.endsWith('.mp3'))await c.put(e.request,response.clone());
 return response;
 }catch{return e.request.mode==='navigate'?(await c.match('./index.html')||Response.error()):Response.error()}
 })());
});
