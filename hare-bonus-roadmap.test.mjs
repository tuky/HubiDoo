import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,act,key,powerDirections,powerMove,powerRemaining} from './dist/engine.mjs';
function game({chase=false,level=1}={}){
 const s=newGame({seed:0x8d8a39cc,level,ids:['green','red'],first:'green',options:{enchantedFigures:true}});
 // Isolate a straight, fully known three-edge route on the top row.
 for(const k of ['0-1','1-2','2-3'])s.walls[k]='open';
 s.known=['0-1','1-2','2-3'];if(chase){s.phase='chase';s.ghost=2;s.players[1].pos=15}
 return s;
}
test('hare jumps at the start of a turn, keeps its turn, and can move a total of three rooms',()=>{
 for(const level of [1,2,3]){
  const s=game({level});const n=act(s,{type:'power',dir:'E'});
  assert.equal(n.players[0].pos,2);assert.equal(n.turn,0);assert.equal(n.turns,0);assert.equal(n.extraMoveUsed,true);assert.ok(n.audio.includes('continue'));assert.deepEqual(powerDirections(n),[]);
  const m=act(JSON.parse(JSON.stringify(n)),{type:'move',dir:'E'});
  assert.equal(m.players[0].pos,3);assert.equal(m.turn,1);assert.equal(m.turns,1);assert.equal(m.extraMoveUsed,false);assert.ok(!m.audio.includes('continue'));
 }
});
test('hare can also jump as the ordinary bonus step, but cannot take a fourth step',()=>{
 const s=game(),n=act(s,{type:'move',dir:'E'});assert.equal(n.turn,0);assert.equal(n.extraMoveUsed,true);
 const m=act(n,{type:'power',dir:'E'});assert.equal(m.players[0].pos,3);assert.equal(m.turn,1);assert.equal(m.turns,1);assert.ok(!m.audio.includes('continue'));
});
test('first ghost encounter cancels bonus after hare jump; a cooperative catch still wins',()=>{
 let s=game({chase:true}),n=act(s,{type:'power',dir:'E'});
 assert.equal(n.players[0].pos,2);assert.equal(n.turn,1);assert.equal(n.turns,1);assert.equal(n.ghost,2);assert.equal(n.seenGhost,true);assert.ok(n.audio.includes('ghost-found'));assert.ok(!n.audio.includes('continue'));
 s=game({chase:true});s.players[1].pos=2;s.seenGhost=true;n=act(s,{type:'power',dir:'E'});
 assert.equal(n.phase,'win');assert.ok(n.audio.includes('win'));assert.ok(!n.audio.includes('continue'));
});
test('first hare jump counts no chase turn; the final normal move advances the chase exactly once',()=>{
 const s=game({chase:true});s.ghost=15;s.players[1].pos=12;
 const n=act(s,{type:'power',dir:'E'});assert.equal(n.chaseTurns,0);assert.equal(n.turns,0);
 const m=act(n,{type:'move',dir:'E'});assert.equal(m.chaseTurns,1);assert.equal(m.turns,1);assert.equal(m.turn,1);
});

test('double jump needs two passable known edges; a blocked first edge offers only a single wall hop',()=>{
 const types=['open','hare','mouse','wall','door'];
 for(const a of types)for(const b of types)for(const openedA of [false,true])for(const openedB of [false,true]){
  const s=game();s.walls['0-1']=a;s.walls['1-2']=b;s.opened=[...(openedA&&a==='door'?['0-1']:[]),...(openedB&&b==='door'?['1-2']:[])];
  const pass=(type,opened)=>type==='open'||type==='hare'||type==='door'&&opened;
  const mode=a==='wall'||a==='mouse'?'single':pass(a,openedA)&&pass(b,openedB)?'double':null;
  assert.equal(powerMove(s,'E')?.mode??null,mode);
  assert.equal(powerDirections(s).includes('E'),mode!==null);
  if(mode==='double'){const n=act(s,{type:'power',dir:'E',mode:'double'});assert.equal(n.players[0].pos,2);assert.equal(n.turn,0);assert.deepEqual(n.powerUsed,['green'])}
  if(mode==='single'){const n=act(s,{type:'power',dir:'E',mode:'single'});assert.equal(n.players[0].pos,1);assert.equal(n.turn,1);assert.equal(n.turns,1);assert.deepEqual(n.powerUsed,['green']);assert.ok(n.audio.includes('extension-hare-wall'));assert.ok(!n.audio.includes('extension-hare-power'));assert.equal(powerRemaining(n,'green'),0)}
  if(mode!=='double')assert.deepEqual(act(s,{type:'power',dir:'E',mode:'double'}),s,'Rejected double jump changes nothing');
  if(mode!=='single')assert.deepEqual(act(s,{type:'power',dir:'E',mode:'single'}),s);
 }
});

test('reported obstacle pattern: known mouse hole followed by solid wall permits just a single hop, shared hare charge',()=>{
 const s=newGame({seed:0xe2e870fc,level:1,ids:['red','blue'],first:'blue',options:{enchantedFigures:true}});
 s.players[s.turn].pos=10;s.walls['6-10']='mouse';s.walls['2-6']='wall';s.known=['6-10','2-6'];
 assert.deepEqual(powerDirections(s),['N']);
 assert.deepEqual(powerMove(s,'N'),{mode:'single',dest:6,distance:1});
 assert.deepEqual(act(s,{type:'power',dir:'N',mode:'double'}),s);
 const n=act(s,{type:'power',dir:'N',mode:'single'});assert.equal(n.players.find(p=>p.id==='blue').pos,6);
 assert.equal(powerRemaining(n,'blue'),0);n.turn=s.turn;assert.deepEqual(powerDirections(n),[]);
});
test('mouse has two independent uses, including after loading an old single-use save; undo restores charge',async()=>{
 const {freshHistory,recordAction,undoAction}=await import('./dist/history.mjs');
 let s=game();s.turn=1;s.players[1].pos=1;s.walls['0-1']='wall';s.known=['0-1'];let h=freshHistory(s);
 assert.equal(powerRemaining(s),2);const a={type:'power',dir:'W',mode:'slip'},n=act(s,a);
 assert.deepEqual(n.powerUsed,['red']);assert.equal(powerRemaining(n,'red'),1);
 h=recordAction(h,s,n,a,{text:n.notice,keys:n.audio,role:'host'});assert.equal(powerRemaining(undoAction(h,n).state,'red'),2);
 const resumed=JSON.parse(JSON.stringify(n));resumed.turn=1;assert.equal(powerRemaining(resumed),1);
 const second=act(resumed,{type:'power',dir:'E',mode:'slip'});assert.deepEqual(second.powerUsed,['red','red']);second.turn=1;assert.equal(powerRemaining(second),0);assert.deepEqual(act(second,{type:'power',dir:'W',mode:'slip'}),second);
});
test('unknown edges and closed doors cannot enable a single or double jump',()=>{
 const s=game();s.known=[];s.walls['0-1']='wall';assert.deepEqual(powerDirections(s),[]);
 s.known=['0-1'];assert.equal(powerMove(s,'E').mode,'single');
 s.walls['0-1']='door';assert.deepEqual(powerDirections(s),[]);s.opened=['0-1'];assert.deepEqual(powerDirections(s),[]);
 s.known.push('1-2');assert.equal(powerMove(s,'E').mode,'double');
});
