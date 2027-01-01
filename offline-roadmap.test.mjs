import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import {webcrypto,createHash} from 'node:crypto';
import {APP_RELEASE,getWorkerRelease,registerWorker,waitForRelease} from './dist/updates.mjs';
const source=await fs.readFile(new URL('./dist/sw.js',import.meta.url),'utf8');

function harness(pathname='/HubiDoo/',{staleEntry=false,staleCore=false,priorMedia={}}={}){
 const handlers={},added=new Map(),deleted=[],opened=[],requests=[];
 const scope='https://example.github.io'+pathname;
 let online=true,activated=false,claimed=false;
 const cache={
  async put(input,response){added.set(String(input).replace(scope,'./'),response.clone())},
  async match(input){const p=typeof input==='string'?input:input.url;
   const response=added.get(p.replace(scope,'./'));return response?.clone()}
 };
 const previous={async match(input){const path=String(input).replace(scope,'');const data=priorMedia[path];return data===undefined?undefined:new Response(data)}};
 const context={
  crypto:webcrypto,Uint8Array,URL,Set,Object,RegExp,Promise,Response,Error,Array,
  self:{registration:{scope},clients:{claim:async()=>{claimed=true}},skipWaiting:async()=>{activated=true},addEventListener:(name,fn)=>handlers[name]=fn},
  caches:{open:async k=>{opened.push(k);return k==='hubidoo:'+pathname+':'+APP_RELEASE?cache:previous},keys:async()=>['unrelated-cache','hubidoo:/Other/:v0.1','hubidoo:'+pathname+':v0.4.0','spuk-v3-5','hubidoo:'+pathname+':'+APP_RELEASE],delete:async k=>{deleted.push(k);return true}},
  fetch:async (input,opts)=>{
   const url=new URL(typeof input==='string'?input:input.url);requests.push({url:url.href,opts});
   if(!online)throw Error('offline');
   const path=url.pathname.slice(pathname.length)||'index.html';
   if((path==='index.html'||path==='app.mjs')&&(staleEntry||url.searchParams.get('hubidoo-release')!==APP_RELEASE))return new Response('v0.4.0 stale content');
   if(staleCore&&path==='engine.mjs')return new Response('stale engine');
   const bytes=await fs.readFile(new URL('./dist/'+path,import.meta.url));return new Response(bytes);
  }
 };
 vm.runInNewContext(source,context);
 const dispatch=(name,request)=>{let promise;handlers[name]({request,waitUntil:p=>promise=p,respondWith:p=>promise=p});return promise};
 return {dispatch,handlers,added,deleted,opened,scope,requests,goOffline(){online=false},get activated(){return activated},get claimed(){return claimed}}
}
test('offline install precaches a single fresh version of shell, German roles and localized sprites under project scope',async()=>{
 const h=harness();await h.dispatch('install');assert.ok(h.activated);
 for(const p of ['./app.mjs','./history.mjs','./i18n.mjs','./voice-roles.mjs','./cinematics.mjs','./cinematics.css','./updates.mjs','./update.html'])assert.ok(h.added.has(p),p);
 assert.ok(h.requests.length>100);
 for(const {url,opts} of h.requests){assert.equal(new URL(url).searchParams.get('hubidoo-release'),APP_RELEASE);assert.equal(opts.cache,'reload')}
 for(const [dir,lang] of [['audio',null],['audio-locales','en'],['audio-locales','es']]){
 const m=JSON.parse(await fs.readFile(new URL('./dist/'+dir+'/manifest.json',import.meta.url)));
 for(const entry of Object.values(lang?m[lang]:m))assert.ok(h.added.has('./'+dir+'/'+entry.file),entry.file);
 }
 h.goOffline();
 const get=path=>h.dispatch('fetch',{method:'GET',url:h.scope+path,mode:'navigate'});
 const home=await (await get('')).text();assert.ok(home.includes(APP_RELEASE));assert.ok(!home.includes('v0.4.0'));
 assert.match(home,/id="source-link" href="https:\/\/github\.com\/tuky\/HubiDoo" target="_blank" rel="noopener noreferrer"><svg[^>]*aria-hidden="true"[^>]*>.*?<\/svg><span>GitHub<\/span><\/a>/);
 const app=await (await get('app.mjs?hubidoo-release='+APP_RELEASE)).text();assert.ok(app.includes('attachUpdateControl'));
 assert.ok((await (await get('update.html?hubidoo-release='+APP_RELEASE)).text()).includes('Update installieren'));
});
test('stale release on CDN fails installation without activating or deleting prior caches',async()=>{
 const h=harness('/HubiDoo/',{staleEntry:true});await assert.rejects(h.dispatch('install'),/Release mismatch/);
 assert.equal(h.activated,false);assert.deepEqual(h.deleted,[]);
});
test('activation never deletes unrelated caches on GitHub Pages shared origin',async()=>{
 const h=harness();await h.dispatch('install');await h.dispatch('activate');
 assert.deepEqual(h.deleted,['hubidoo:/HubiDoo/:v0.4.0']);assert.ok(h.claimed);
});
test('worker answers version messages, page can identify installed release',async()=>{
 const h=harness();let reply;
 h.handlers.message({data:{type:'HUBIDOO_VERSION'},ports:[{postMessage:m=>reply=m}]});assert.equal(reply.release,APP_RELEASE);
 const mock={postMessage:(m,ports)=>h.handlers.message({data:m,ports})};
 assert.equal(await getWorkerRelease(mock,50),APP_RELEASE);
 assert.equal(await waitForRelease({controller:mock},APP_RELEASE,{timeout:100}),APP_RELEASE);
 assert.equal(await getWorkerRelease({postMessage(){}},10),null);
});
test('both apps always request worker updates without HTTP cache',async()=>{
 const sw={register:async(path,opts)=>({path,opts})};
 const r=await registerWorker(sw);assert.equal(r.path,'./sw.js?hubidoo-release='+APP_RELEASE);assert.equal(r.opts.updateViaCache,'none');assert.equal(r.opts.scope,'./');
 const html=await fs.readFile(new URL('./dist/index.html',import.meta.url),'utf8');
 const update=await fs.readFile(new URL('./dist/update.html',import.meta.url),'utf8');
 assert.ok(html.includes('name="hubidoo-version" content="'+APP_RELEASE+'"'));
 assert.ok(html.includes('app.mjs?hubidoo-release='+APP_RELEASE));
 assert.ok(update.includes('updates.mjs?hubidoo-release='+APP_RELEASE));
 assert.doesNotMatch(update,/localStorage\.(clear|removeItem)|caches\.delete|\.unregister\(/);
});

test('old offline media reused only if its bytes match the new release SHA-256 manifest',async()=>{
 const manifest=JSON.parse(await fs.readFile(new URL('./dist/media-integrity.json',import.meta.url)));
 const [matching,corrupt]=Object.keys(manifest).slice(0,2);
 const bytes=await fs.readFile(new URL('./dist/'+matching,import.meta.url));
 const h=harness('/HubiDoo/',{priorMedia:{[matching]:bytes,[corrupt]:'corrupt'}});
 await h.dispatch('install');assert.ok(h.activated);
 assert.ok(h.added.has('./'+matching));
 assert.ok(!h.requests.some(r=>new URL(r.url).pathname.endsWith('/'+matching)));
 assert.ok(h.requests.some(r=>new URL(r.url).pathname.endsWith('/'+corrupt)));
 for(const [file,sha] of Object.entries(manifest)){
  const content=await fs.readFile(new URL('./dist/'+file,import.meta.url));
  assert.equal(createHash('sha256').update(content).digest('hex'),sha,file);
 }
});

test('a stale transitive engine module cannot activate a new offline release',async()=>{
 const h=harness('/HubiDoo/',{staleCore:true});await assert.rejects(h.dispatch('install'),/Shell integrity mismatch: .*engine.mjs/);
 assert.equal(h.activated,false);assert.deepEqual(h.deleted,[]);
});
test('all relative static module imports and audio fetches are release-bound',async()=>{
 const names=['app.mjs','audio.mjs','engine.mjs','i18n.mjs'];
 for(const name of names){
  const body=await fs.readFile(new URL('./dist/'+name,import.meta.url),'utf8');
  for(const [,path] of body.matchAll(/from '\.(\/[^']+)'/g)){
   assert.ok(path.endsWith('?hubidoo-release='+APP_RELEASE),name+' '+path);
  }
 }
 const audio=await fs.readFile(new URL('./dist/audio.mjs',import.meta.url),'utf8');
 assert.match(audio,/fetch\(revision\(/);assert.ok(audio.includes("path+'?hubidoo-release='+APP_RELEASE"));
 const shell=JSON.parse(await fs.readFile(new URL('./dist/release-integrity.json',import.meta.url)));
 assert.equal(shell.release,APP_RELEASE);
 for(const [path,digest] of Object.entries(shell.files)){
  const bytes=await fs.readFile(new URL('./dist/'+path,import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),digest,path);
 }
});
