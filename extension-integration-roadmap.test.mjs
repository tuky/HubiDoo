import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {newGame,act,key,reachable,powerDirections} from './dist/engine.mjs';
import {speechKeys,speechPhrase,speechText} from './dist/i18n.mjs';
import {freshHistory,recordAction,undoAction,replayFrames} from './dist/history.mjs';
import {sceneFor} from './dist/cinematics.mjs';

test('ordinary family fixture opens an undiscovered magic door and keeps the opener active',()=>{
 const s=newGame({seed:0x20,level:1,ids:['green','red'],first:'green'});
 let n=s;
 for(const dir of ['E','W','E'])n=act(n,{type:'move',dir});
 assert.equal(n.phase,'chase');assert.equal(n.players[n.turn].id,'green');
 assert.ok(n.audio.includes('door-open'));assert.equal(sceneFor(n.audio),'awake');assert.equal(n.audio.at(-1),'continue');
 n=act(n,{type:'move',dir:'W'});assert.equal(n.players[n.turn].id,'red');
});
test('all extension combinations can be serialized, replayed and undone; all discovered pieces remain synchronized',()=>{
 for(let mask=0;mask<8;mask++)for(let seed=0;seed<30;seed++){
  const options={wanderingWalls:mask&1?'chaos':'off',twinGhost:!!(mask&2),enchantedFigures:!!(mask&4)};
  let n=newGame({seed,level:1,ids:['green','red'],first:'green',options}),h=freshHistory(n);
  for(let i=0;i<80&&n.phase!=='win';i++){
   const possible=powerDirections(n),a=possible.length&&i%3===0?{type:'power',dir:possible[0]}:i%7===0?{type:'hint'}:{type:'move',dir:['N','W','E','S'][(i*13+seed)%4]};
   const before=n,after=act(n,a),f={text:after.notice,keys:after.audio,role:'host'};
   h=recordAction(h,before,after,a,f);
   const snapshot=JSON.parse(JSON.stringify(after));
   assert.deepEqual(snapshot,after);assert.deepEqual(undoAction(h,after).state,before);
   assert.ok(replayFrames(h,after).length);
   assert.equal(reachable(after.walls,'hare').size,16);
   assert.equal(reachable(after.walls,'mouse').size,16);
   for(const k of after.audio)assert.ok(speechKeys.includes(k),k);
   if(after.wallSwap&&after.wallSwap.turn!==before.wallSwap?.turn){assert.ok(after.wallSwap.edges.every(k=>after.known.includes(k)));assert.ok(after.audio.includes('extension-walls'))}
   n=after;
  }
 }
});
test('every expansion speech phrase has original audio in all three languages and the reproducible phrase file is in sync',async()=>{
 const phraseFile=JSON.parse(await fs.readFile(new URL('./tools/extension-phrases.json',import.meta.url)));
 const de=JSON.parse(await fs.readFile(new URL('./dist/audio/manifest.json',import.meta.url)));
 const locales=JSON.parse(await fs.readFile(new URL('./dist/audio-locales/manifest.json',import.meta.url)));
 const keys=speechKeys.filter(k=>k.startsWith('extension-'));
 assert.equal(keys.length,27);
 for(const lang of ['de','en','es'])for(const k of keys){
  assert.equal(phraseFile[lang][k],speechPhrase(k,lang));
  const entry=(lang==='de'?de:locales[lang])[k];
  assert.ok(entry?.file&&entry.duration>0.2,lang+' '+k);
  assert.ok((await fs.stat(new URL('./dist/'+(lang==='de'?'audio':'audio-locales')+'/'+entry.file,import.meta.url))).size>1000);
  assert.ok(speechText([k],lang));
 }
});
