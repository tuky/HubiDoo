import test from 'node:test';
import assert from 'node:assert/strict';
import {FIGURES,EDGES,key,newGame,act,powerDirections,powerDestination,rng,reachable} from './dist/engine.mjs';

const seed=0x8d8a39cc;
const all={wanderingWalls:'chaos',twinGhost:true,enchantedFigures:true,timeMode:'none'};
const options={...all};
const game=(level=1,ids=FIGURES.map(p=>p.id),first=ids[0],wanderingWalls='chaos')=>newGame({seed,level,ids,first,options:{...options,wanderingWalls}});
const step=(p,d)=>{const x=p%4+({E:1,W:-1}[d]||0),y=Math.floor(p/4)+({N:-1,S:1}[d]||0);return x>=0&&x<4&&y>=0&&y<4?x+y*4:null};
test('reported card does not replace the wall just announced or alter another figure',()=>{
 let s=game();
 for(const dir of ['E','W'])s=act(s,{type:'move',dir});
 assert.equal(s.players[s.turn].id,'yellow');
 assert.equal(s.walls['14-15'],'wall');
 const n=act(s,{type:'move',dir:'W'});
 assert.ok(n.audio.includes('insert'));assert.ok(n.audio.includes('wall-wall'));assert.ok(n.audio.includes('stay-put'));
 assert.equal(n.walls['14-15'],'wall');
 assert.deepEqual(n.players,s.players);
 assert.ok(!n.wallSwap?.edges.includes('14-15'));
});
test('wall swaps exclude edges touched by either step of a turn, including power paths',()=>{
 let s=game(1,['green','red']);s.known=EDGES.slice();s.turns=2;s.walls['0-1']='open';
 s=act(s,{type:'move',dir:'E'});assert.equal(s.extraMoveUsed,true);assert.ok(s.turnTouched.includes('0-1'));
 let n=act(s,{type:'move',dir:'E'});assert.ok(n.wallSwap);assert.ok(n.wallSwap.edges.every(k=>!['0-1','1-2'].includes(k)));
 s=game(1,['green','red']);s.known=EDGES.slice();s.turns=2;
 assert.ok(powerDirections(s).includes('E'));n=act(s,{type:'power',dir:'E'});
 assert.equal(n.wallSwap,null);assert.equal(n.turn,0);assert.equal(n.players[0].pos,2);assert.equal(n.players[1].pos,3);n=act(n,{type:'hint'});assert.ok(n.wallSwap);assert.ok(n.wallSwap.edges.every(k=>!['0-1','1-2'].includes(k)));
});
test('physical-board independent ledger stays synchronized on reported card in every difficulty/cadence and player count',()=>{
 let swaps=0,powers=0,steps=0,knownSteps=0;
 const idsFor=[['green','red'],['green','red','blue'],FIGURES.map(p=>p.id)];
 for(const level of [1,2,3])for(const ids of idsFor)for(const first of ids)for(const cadence of ['occasional','regular','chaos'])for(let run=0;run<8;run++){
  let s=game(level,ids,first,cadence);const physical={},positions=Object.fromEntries(s.players.map(p=>[p.id,p.pos])),r=rng(seed^run^level^ids.length);
  for(let i=0;i<180&&!['win','lost'].includes(s.phase);i++){
   const p=s.players[s.turn],from=positions[p.id],dirs=['N','E','S','W'],possible=powerDirections(s);
   const a=possible.length&&r()<.18?{type:'power',dir:possible[Math.floor(r()*possible.length)]}:r()<.1?{type:'hint'}:{type:'move',dir:dirs[Math.floor(r()*4)]};
   const n=act(s,a);let dest=from;const touched=new Set(s.turnTouched);
   if(a.type==='move'){
    const next=step(from,a.dir);
    if(next!==null){const k=key(from,next),fresh=!(k in physical),type=s.walls[k];touched.add(k);
     assert.equal(n.audio.includes('insert'),fresh);assert.equal(n.audio.includes('already'),!fresh);assert.equal(n.audio.includes('wall-'+type),true);
     if(fresh)physical[k]=type;
     const can=type==='open'||type===p.kind||type==='door'&&(s.opened.includes(k)||s.players.some(q=>q.id!==p.id&&positions[q.id]===next));
     if(can){dest=next;steps++;if(!fresh)knownSteps++}
     if(fresh&&!(type==='door'&&can))assert.ok(n.turn!==s.turn||['win','lost'].includes(n.phase));
    }
   }else if(a.type==='power'){
    const via=step(from,a.dir),type=physical[key(from,via)];dest=p.kind==='hare'&&(type==='open'||type==='hare'||type==='door'&&s.opened.includes(key(from,via)))?step(via,a.dir):via;
    assert.equal(powerDestination(s,a.dir),dest);touched.add(key(from,via));if(via!==dest)touched.add(key(via,dest));
    powers++;
   }
   positions[p.id]=dest;
   for(const q of n.players)assert.equal(q.pos,positions[q.id],'Unexpected figure movement');
   if(n.wallSwap&&n.wallSwap.turn!==s.wallSwap?.turn){
    const [a,b]=n.wallSwap.edges;assert.ok(a in physical&&b in physical);assert.ok(!touched.has(a)&&!touched.has(b));assert.deepEqual(n.wallSwap.before,[physical[a],physical[b]]);
    [physical[a],physical[b]]=[physical[b],physical[a]];swaps++;
   }
   assert.deepEqual(new Set(Object.keys(physical)),new Set(n.known));
   for(const [k,type] of Object.entries(physical))assert.equal(n.walls[k],type,'Physical wall drift');
   assert.equal(reachable(n.walls,'hare').size,16);assert.equal(reachable(n.walls,'mouse').size,16);
   s=JSON.parse(JSON.stringify(n));
  }
 }
 assert.ok(swaps>200&&powers>50&&steps>200&&knownSteps>100);
});
