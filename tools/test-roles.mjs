import fs from 'node:fs';
import assert from 'node:assert/strict';
import {decorateAudio} from '../dist/voice-roles.mjs';
const m=JSON.parse(fs.readFileSync(new URL('../dist/audio/manifest.json',import.meta.url),'utf8'));
const baseKeys=Object.keys(m).filter(k=>!k.startsWith('role-')&&!k.startsWith('fx-'));
for(let r of ['owl','toad','bat','millipede','host','narrator','bad'])for(let enabled of [true,false]){
 const result=decorateAudio(baseKeys,r,enabled);
 assert.ok(result.every(k=>m[k]&&fs.existsSync(new URL('../dist/audio/'+m[k].file,import.meta.url))),r);
 if(!enabled)assert.ok(!result.some(k=>k.startsWith('fx-')||k.endsWith('-greet')||k==='role-hubi-enter'));
}
assert.deepEqual(decorateAudio(['hint-door','animal-black-owl','and','animal-bat','figure-red','next'],'owl'),['role-owl-greet','role-owl-hint-door','role-owl-animal-black-owl','role-owl-and','role-owl-animal-bat','figure-red','next']);
assert.deepEqual(decorateAudio(['ghost-moved','win'],'host',false),['role-hubi-ghost-moved','win']);
assert.deepEqual(decorateAudio(['unknown'],'nonsense'),['unknown']);
console.log('All role mappings verified; no missing clips.');
