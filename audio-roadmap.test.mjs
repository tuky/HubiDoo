import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {decorateAudio} from './dist/voice-roles.mjs';

const requests=[],starts=[],reports=[],utterances=[];
globalThis.CustomEvent=class {constructor(type,{detail}){this.type=type;this.detail=detail}};
globalThis.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};
globalThis.window={
 AudioContext:class {constructor(){this.state='running';this.destination={};this.currentTime=1}
 async resume(){}
 async decodeAudioData(){return {duration:60}}
 createBufferSource(){return {connect(){},start(t,offset,duration){starts.push({t,offset,duration});setTimeout(()=>this.onended?.(),0)},stop(){}}}
 },
 dispatchEvent(e){reports.push(e.detail)},
 speechSynthesis:{cancel(){},getVoices(){return []},speak(u){utterances.push(u);setTimeout(()=>u.onend(),0)}}
};
globalThis.fetch=async path=>{
 requests.push(path);path=path.split('?')[0];
 if(path.endsWith('manifest.json')){const json=JSON.parse(await fs.readFile(new URL('./dist/'+path.slice(2),import.meta.url)));return {ok:true,json:async()=>json}}
 return {ok:true,arrayBuffer:async()=>new ArrayBuffer(16)}
};
const {play,stop}=await import('./dist/audio.mjs');
const de=JSON.parse(await fs.readFile(new URL('./dist/audio/manifest.json',import.meta.url)));
test('role audio uses decoded sprites with exact offsets, keeps voices when ambience off',async()=>{
 const keys=['hint-door','animal-black-owl','and','animal-bat','figure-red','next'];
 const decorated=decorateAudio(keys,'owl',false);assert.ok(decorated.some(k=>k.startsWith('role-owl-')));assert.ok(!decorated.some(k=>k.startsWith('fx-')));
 const index=starts.length;await play(keys,'Test',{lang:'de',role:'owl',effects:false});
 assert.equal(reports.at(-1),'clips');assert.equal(starts.length-index,decorated.length);
 assert.ok(requests.some(p=>p.includes('/roles-')));
 for(let i=0;i<decorated.length;i++){const e=de[decorated[i]];if('start' in e){assert.equal(starts[index+i].offset,e.start);assert.ok(Math.abs(starts[index+i].duration-e.duration)<1e-8)}}
});
test('text-only fallback uses the selected language and resolves',async()=>{
 await play([],'Keep going!',{lang:'en'});assert.equal(reports.at(-1),'fallback');assert.equal(utterances.at(-1).lang,'en-US');assert.equal(utterances.at(-1).text,'Keep going!');
});
test('stopping an announcement resolves its promise even during loading',async()=>{
 const p=play(['figure-red','next'],'Rote Maus ist dran.',{lang:'de'});stop();await p;
});
test('localized audio resolves to locale sprites and bounded segments',async()=>{
 const m=JSON.parse(await fs.readFile(new URL('./dist/audio-locales/manifest.json',import.meta.url)));
 for(const lang of ['en','es']){
 const keys=['figure-red','next'],idx=starts.length;await play(keys,'test',{lang,role:'owl'});
 assert.equal(reports.at(-1),'clips');assert.equal(starts.length-idx,2);
 for(let i=0;i<2;i++){const e=m[lang][keys[i]];assert.equal(starts[idx+i].offset,e.start);assert.ok(Math.abs(starts[idx+i].duration-e.duration)<1e-8)}
 }
});
