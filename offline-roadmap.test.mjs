import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
const source=await fs.readFile(new URL('./dist/sw.js',import.meta.url),'utf8');

function harness(pathname='/HubiDoo/'){
 const eventHandlers={},added=new Set(),deleted=[],opened=[];
 const scope='https://example.github.io'+pathname;
 const cache={
  async addAll(paths){for(const p of paths){await fs.access(new URL('./dist/'+p.replace(/^\.\//,''),import.meta.url));added.add(p)}},
  async match(input){const p=typeof input==='string'?input:input.url.replace(scope,'./');
   if(!added.has(p))return undefined;
   if(p.endsWith('.json'))return {json:async()=>JSON.parse(await fs.readFile(new URL('./dist/'+p.replace(/^\.\//,''),import.meta.url),'utf8'))};
   return {cached:p}
  }
 };
 const context={
  URL,Set,Object,RegExp,Promise,Response,
  self:{registration:{scope},clients:{claim:async()=>{}},skipWaiting:async()=>{},addEventListener:(name,fn)=>eventHandlers[name]=fn},
  caches:{open:async k=>{opened.push(k);return cache},keys:async()=>['unrelated-cache','hubidoo:/Other/:v0.1','hubidoo:'+pathname+':v0.3.4','spuk-v3-5',opened.at(-1)],delete:async k=>{deleted.push(k);return true}},
  fetch:async()=>{throw Error('offline')}
 };
 vm.runInNewContext(source,context);
 const dispatch=(name,request)=>{let promise;eventHandlers[name]({request,waitUntil:p=>promise=p,respondWith:p=>promise=p});return promise};
 return {dispatch,added,deleted,opened,scope}
}
test('offline install precaches all German role and localized sprite files under project scope',async()=>{
 const h=harness();await h.dispatch('install');
 assert.ok(h.added.has('./app.mjs'));assert.ok(h.added.has('./history.mjs'));assert.ok(h.added.has('./i18n.mjs'));assert.ok(h.added.has('./voice-roles.mjs'));assert.ok(h.added.has('./cinematics.mjs'));assert.ok(h.added.has('./cinematics.css'));
 for(const [dir,lang] of [['audio',null],['audio-locales','en'],['audio-locales','es']]){
 const m=JSON.parse(await fs.readFile(new URL('./dist/'+dir+'/manifest.json',import.meta.url)));
 for(const entry of Object.values(lang?m[lang]:m))assert.ok(h.added.has('./'+dir+'/'+entry.file),entry.file);
 }
 const response=await h.dispatch('fetch',{method:'GET',url:h.scope+'app.mjs',mode:'cors'});assert.equal(response.cached,'./app.mjs');
});
test('activation never deletes unrelated caches on GitHub Pages shared origin',async()=>{
 const h=harness();await h.dispatch('install');await h.dispatch('activate');
 assert.deepEqual(h.deleted,['hubidoo:/HubiDoo/:v0.3.4']);
});
