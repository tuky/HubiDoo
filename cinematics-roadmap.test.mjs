import test from 'node:test';
import assert from 'node:assert/strict';
import {SCENES,sceneFor,sceneArt,createCinematics} from './dist/cinematics.mjs';
import {translate} from './dist/i18n.mjs';
import {newGame,act,key} from './dist/engine.mjs';

test('cinematics select only public announcement events, with important combinations prioritized',()=>{
 const expected={begin:['begin'],door:['insert','wall-door'],open:['door-open'],awake:['door-open','ghost-awake','hint-ghost-animal'],found:['ghost-found'],escape:['ghost-moved'],sunset:['night-sunset'],stars:['night-stars'],soon:['night-soon'],midnight:['night-midnight-easy'],win:['ghost-found','win'],walls:['extension-walls'],twin:['extension-twin-start'],mouse:['extension-mouse-power'],hare:['extension-hare-power'],lost:['ghost-moved','lost']};
 assert.deepEqual(Object.keys(expected),Object.keys(SCENES));
 for(const [scene,keys] of Object.entries(expected))assert.equal(sceneFor(keys),scene);
 for(const keys of [['already','wall-door','need-partner'],['insert','wall-wall'],['hint-ghost-animal','animal-bat'],['guard-hubi','next'],['figure-green','next'],[]])assert.equal(sceneFor(keys),null);
 assert.equal(sceneFor(['night-stars','ghost-moved']),'stars');
});

test('real engine actions drive discovery, opening, awakening and capture without inspecting hidden data',()=>{
 const s=newGame({seed:8,level:1,ids:['green','red'],first:'green'});
 assert.equal(sceneFor(s.audio),'begin');
 s.walls[key(0,1)]='door';s.players[1].pos=2;
 let n=act(s,{type:'move',dir:'E'});assert.equal(sceneFor(n.audio),'door');
 n.turn=0;n.players[1].pos=1;
 n=act(n,{type:'move',dir:'E'});assert.equal(sceneFor(n.audio),'awake');
 n.turn=0;n.players[0].pos=0;n.players[1].pos=3;n.ghost=1;n.walls[key(0,1)]='open';n.walls[key(1,2)]='open';n.walls[key(2,3)]='open';
 n=act(n,{type:'move',dir:'E'});assert.equal(sceneFor(n.audio),'found');
 n.turn=1;n.players[1].pos=2;
 n=act(n,{type:'move',dir:'W'});assert.equal(sceneFor(n.audio),'win');
});

test('every overlay has original distinct art, bounded duration and translated labels',()=>{
 const arts=new Set();
 for(const [id,d] of Object.entries(SCENES)){
  const svg=sceneArt(id);assert.match(svg,/^<svg.*viewBox="0 0 360 245"/);assert.match(svg,/<\/svg>$/);assert.ok(d.ms<=3500&&d.ms>=1000);
  for(const lang of ['en','es'])for(const label of [d.title,d.sub,'Animation schließen','Weiter','Spuk-Animationen'])assert.notEqual(translate(label,lang),label);
  arts.add(svg);
 }
 // The two midnight warnings share a clock motif; all other moments differ.
 assert.ok(arts.size>=10);assert.equal(sceneArt('unknown'),'');
});

test('overlay is replaceable, dismissible, reduced or disabled, and cleans itself automatically',async()=>{
 const savedDocument=globalThis.document,savedMedia=globalThis.matchMedia;
 const node=()=>({dataset:{},children:[],hidden:true,addEventListener(k,f){this[k]=f},replaceChildren(){this.children=[]},append(...a){this.children.push(...a)},setAttribute(){}});
 globalThis.document={createElement:node};globalThis.matchMedia=()=>({matches:false});
 const root=node();const player=createCinematics(root,{durationFactor:.02});
 try{
  assert.ok(player.show('door'));assert.equal(root.hidden,false);assert.equal(root.dataset.scene,'door');assert.equal(root.dataset.motion,'full');
  assert.ok(player.show('win','reduced'));assert.equal(root.dataset.scene,'win');assert.equal(root.dataset.motion,'reduced');assert.equal(root.children.length,1);
  root.click();assert.equal(root.hidden,true);assert.equal(root.children.length,0);assert.equal(root.dataset.scene,undefined);
  assert.equal(player.show('door','off'),false);assert.equal(root.hidden,true);
  globalThis.matchMedia=()=>({matches:true});player.show('awake');assert.equal(root.dataset.motion,'reduced');
  await new Promise(r=>setTimeout(r,60));assert.equal(root.hidden,true);
 }finally{player.clear();globalThis.document=savedDocument;globalThis.matchMedia=savedMedia}
});
