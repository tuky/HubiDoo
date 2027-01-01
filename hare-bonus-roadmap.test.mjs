import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,act,key,powerDirections} from './dist/engine.mjs';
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
