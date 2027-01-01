import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,act,key,normalizeOptions,reachable,EDGES,powerDirections,chaseLimit,neighbors} from './dist/engine.mjs';
import {locationKey} from './dist/board.mjs';
const game=(options={},seed=12,level=1)=>newGame({seed,level,ids:['green','red'],first:'green',options});
const copy=s=>JSON.parse(JSON.stringify(s));
function hunt(s,stage=1){s.phase='chase';s.ghostStage=stage;s.ghost=1;s.players[0].pos=0;s.players[1].pos=1;s.walls[key(0,1)]='open';s.known.push(key(0,1));return s}
test('extensions default off and normalize strictly',()=>{
 assert.deepEqual(normalizeOptions({wanderingWalls:'bad',twinGhost:1,enchantedFigures:'true'}),{hintHelp:'default',ghostSpeed:'default',timeMode:'default',wanderingWalls:'off',twinGhost:false,enchantedFigures:false});
 assert.deepEqual(powerDirections(game()),[]);
 const s=hunt(game());const n=act(s,{type:'move',dir:'E'});assert.equal(n.phase,'win');assert.equal(n.ghostStage,1);assert.ok(n.audio.includes('win'));assert.ok(!n.audio.includes('extension-twin-win'));
});
test('wandering swaps only known distinct non-door pieces at cadence, preserves inventory and reachability',()=>{
 for(let seed=0;seed<80;seed++){
  const s=game({wanderingWalls:'chaos'},seed);s.turns=2;s.known=EDGES.slice();
  const n=act(s,{type:'hint'});assert.equal(n.turns,3);assert.ok(n.wallSwap);
  assert.deepEqual(n,act(copy(s),{type:'hint'}));assert.equal(n.wallSwap.turn,3);
  const [a,b]=n.wallSwap.edges;
  assert.notEqual(a,b);assert.ok(s.known.includes(a)&&s.known.includes(b));assert.notEqual(s.walls[a],s.walls[b]);assert.notEqual(s.walls[a],'door');assert.notEqual(s.walls[b],'door');
  assert.deepEqual(n.wallSwap.before,[s.walls[a],s.walls[b]]);assert.equal(n.walls[a],s.walls[b]);assert.equal(n.walls[b],s.walls[a]);
  for(const k of EDGES.filter(k=>k!==a&&k!==b))assert.equal(n.walls[k],s.walls[k]);
  assert.equal(reachable(n.walls,'mouse').size,16);assert.equal(reachable(n.walls,'hare').size,16);
  assert.ok(n.audio.includes('extension-walls'));assert.equal(n.audio.filter(k=>k.startsWith('extension-location-')).length,4);
 }
});
test('no wall swaps on bonus, before cadence, or no permissible pair; known edges only',()=>{
 let s=game({wanderingWalls:'regular'});s.turns=5;const edge=Object.keys(s.walls).find(k=>s.walls[k]==='open');s.known=[edge];
 let n=act(s,{type:'hint'});assert.equal(n.wallSwap,null);assert.deepEqual(n.walls,s.walls);
 s=game({wanderingWalls:'chaos'});s.turns=2;s.known=EDGES.slice();s.walls[key(0,1)]='open';n=act(s,{type:'move',dir:'E'});assert.equal(n.turns,2);assert.equal(n.wallSwap,null);
 s=game({wanderingWalls:'occasional'});s.known=EDGES.slice();for(let i=0;i<8;i++){s=act(s,{type:'hint'});assert.equal(s.wallSwap,null)}s=act(s,{type:'hint'});assert.ok(s.wallSwap);const event=copy(s.wallSwap);s=act(s,{type:'hint'});assert.deepEqual(s.wallSwap,event);assert.ok(!s.audio.includes('extension-walls'));
});
test('twin first capture ends turn and spawns unoccupied, resets hunt state and gives a full fresh budget',()=>{
 let s=hunt(game({twinGhost:true},14,3));s.chaseTurns=chaseLimit(s)-1;s.ghostMoves=8;s.pinned=4;s.seenGhost=true;s.askedGhost=[0];s.lastGhostMoveTurn=20;
 let n=act(s,{type:'move',dir:'E'});assert.equal(n.phase,'chase');assert.equal(n.ghostStage,2);assert.equal(n.firstHuntTurns,48);assert.equal(n.turns,1);assert.equal(n.turn,1);assert.equal(n.chaseTurns,0);assert.equal(n.ghostMoves,0);assert.equal(n.lastGhostMoveTurn,0);assert.equal(n.pinned,0);assert.equal(n.seenGhost,false);assert.deepEqual(n.askedGhost,[]);assert.ok(!n.players.some(p=>p.pos===n.ghost));
 assert.ok(n.audio.includes('extension-twin-start'));assert.ok(n.audio.includes('extension-twin-hint'));assert.ok(!n.audio.includes('win'));assert.deepEqual(n,act(copy(s),{type:'move',dir:'E'}));
 n=hunt(n,2);n.turn=0;n=act(n,{type:'move',dir:'E'});assert.equal(n.phase,'win');assert.ok(n.audio.includes('extension-twin-win'));assert.ok(n.audio.includes('win'));
});
test('twin clue, found and guard audio and no immediate escape',()=>{
 let s=hunt(game({twinGhost:true},18),2);s.players[1].pos=3;s.chaseTurns=100;
 const n=act(s,{type:'move',dir:'E'});assert.equal(n.ghost,1);assert.ok(n.audio.includes('extension-twin-found'));assert.ok(!n.audio.includes('extension-twin-moved'));
 n.turn=0;const guard=act(n,{type:'hint'});assert.ok(guard.audio.includes('extension-twin-guard'));
 s.players[0].pos=0;s.players[1].pos=3;assert.ok(act(s,{type:'hint'}).audio.includes('extension-twin-hint'));
});
test('mouse crosses only known, otherwise blocked non-door walls, twice per game, no extra bonus',()=>{
 let s=game({enchantedFigures:true});s.turn=1;const edge=key(3,2);s.walls[edge]='hare';
 assert.deepEqual(powerDirections(s),[]);assert.deepEqual(act(s,{type:'power',dir:'W'}),s);
 s.known.push(edge);assert.deepEqual(powerDirections(s),['W']);const n=act(s,{type:'power',dir:'W'});assert.equal(n.players[1].pos,2);assert.deepEqual(n.powerUsed,['red']);assert.equal(n.turn,0);assert.equal(n.turns,1);assert.ok(n.audio.includes('extension-mouse-power'));assert.ok(n.audio.includes(locationKey(2)));assert.ok(!n.audio.includes('insert'));assert.deepEqual(n.known,s.known);
 n.turn=1;assert.deepEqual(powerDirections(n),['E']);const twice=act(n,{type:'power',dir:'E'});assert.deepEqual(twice.powerUsed,['red','red']);twice.turn=1;assert.deepEqual(powerDirections(twice),[]);assert.deepEqual(act(twice,{type:'power',dir:'W'}),twice);
 s.walls[edge]='door';assert.deepEqual(powerDirections(s),[]);s.opened.push(edge);assert.deepEqual(powerDirections(s),[]);
 s.walls[edge]='open';assert.deepEqual(powerDirections(s),[]);
});
test('hare jumps in a straight line across exactly two known hare-passable edges',()=>{
 const s=game({enchantedFigures:true});const a=key(0,1),b=key(1,2);s.walls[a]='hare';s.walls[b]='open';s.known.push(a);
 assert.deepEqual(powerDirections(s),[]);s.known.push(b);assert.deepEqual(powerDirections(s),['E']);s.walls[b]='door';assert.deepEqual(powerDirections(s),[]);s.opened.push(b);assert.deepEqual(powerDirections(s),['E']);
 const n=act(s,{type:'power',dir:'E'});assert.equal(n.players[0].pos,2);assert.deepEqual(n.powerUsed,['green']);assert.equal(n.turn,0);assert.equal(n.extraMoveUsed,true);assert.deepEqual(n.known,s.known);assert.ok(n.audio.includes('extension-hare-power'));assert.ok(n.audio.includes('continue'));assert.ok(!n.audio.includes('insert'));
});
test('power can catch ghost or start twin; all extensions serialize and compose deterministically',()=>{
 const s=hunt(game({enchantedFigures:true,twinGhost:true,wanderingWalls:'chaos'}));s.players[0].pos=0;s.players[1].pos=2;s.ghost=2;s.walls[key(0,1)]='hare';s.walls[key(1,2)]='open';s.known=EDGES.slice();s.turns=2;
 const n=act(s,{type:'power',dir:'E'});assert.equal(n.ghostStage,2);assert.equal(n.phase,'chase');assert.equal(n.wallSwap,null);assert.deepEqual(n.powerUsed,['green']);assert.equal(n.turns,3);assert.deepEqual(n,copy(n));assert.deepEqual(n,act(copy(s),{type:'power',dir:'E'}));
});
