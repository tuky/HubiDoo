import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,act,key,normalizeOptions,chaseLimit,neighbors} from './dist/engine.mjs';
import {hintKey,useColor} from './dist/board.mjs';
const game=(level=1,options,seed=12)=>newGame({seed,level,ids:['green','red'],first:'green',options});
const chase=(level=1,options,seed=12)=>{const s=game(level,options,seed);s.phase='chase';s.ghost=5;s.walls[key(0,1)]='wall';s.walls[key(2,3)]='wall';return s};
const turn=s=>act(s,{type:'move',dir:s.players[s.turn].id==='green'?'E':'W'});
test('door clue targets the next still undiscovered door, stable until actually found',()=>{
 let s=game(3);const doors=Object.keys(s.walls).filter(k=>s.walls[k]==='door');
 s.known.push(doors[0]);
 s=act(s,{type:'hint'});assert.equal(s.doorHintTarget,doors[1]);
 const [a,b]=doors[1].split('-').map(Number);
 assert.ok(s.audio.includes(hintKey(a,false)));assert.ok(s.audio.includes(hintKey(b,false)));
 s=act(s,{type:'hint'});assert.equal(s.doorHintTarget,doors[1]);
 assert.equal(s.askedDoor.length,2);
 s=act(s,{type:'hint'});assert.ok(s.audio.includes('hint-used'));
 s.known.push(doors[1]);s=act(s,{type:'hint'});
 assert.equal(s.doorHintTarget,doors[2]);assert.equal(s.askedDoor.length,1);assert.ok(s.audio.includes('hint-door'));
 s.known.push(doors[2]);s=act(s,{type:'hint'});
 assert.ok(s.audio.includes('need-partner'));assert.ok(!s.audio.includes('hint-door'));assert.match(s.notice,/gemeinsam/);
});
test('search room hint history does not block chase and a real move refreshes chase clues',()=>{
 let s=game(1);const originalRoom=s.players[s.turn].pos;
 s=act(s,{type:'hint'});assert.deepEqual(s.askedDoor,[originalRoom]);
 s.turn=0;s.phase='chase';s.ghost=5;s.askedGhost=[];
 s=act(s,{type:'hint'});assert.ok(s.audio.includes('hint-ghost-animal'));assert.deepEqual(s.askedGhost,[originalRoom]);
 s.turn=0;s=act(s,{type:'hint'});assert.ok(s.audio.includes('hint-used'));
 s.walls[key(0,1)]='wall';s.walls[key(2,3)]='wall';while(!s.ghostMoves)s=turn(s);
 assert.deepEqual(s.askedGhost,[]);s.turn=0;s=act(s,{type:'hint'});assert.ok(s.audio.includes('hint-ghost-animal'));
});
test('legacy asked migration, old options and extra step remain compatible',()=>{
 let s=game(2);s.asked=[0];for(const k of ['askedDoor','doorHintTarget','askedGhost','lastGhostMoveTurn','options'])delete s[k];
 let n=act(s,{type:'hint'});assert.ok(n.audio.includes('hint-used'));assert.deepEqual(n.options,normalizeOptions());
 s.phase='chase';s.ghost=5;n=act(s,{type:'hint'});assert.ok(n.audio.includes('hint-used'));
});
test('manual clue on the same turn as a ghost move is counted for the new objective',()=>{
 let s=chase(3);s.chaseTurns=3;let n=act(s,{type:'hint'});
 assert.equal(n.ghostMoves,1);assert.deepEqual(n.askedGhost,[0]);assert.ok(n.audio.includes(hintKey(n.ghost,false)));
 assert.equal(n.audio.filter(x=>x==='hint-ghost-animal').length,1);
});
test('seeded roaming varies while remaining bounded; fast and slow change pacing',()=>{
 const first=(level,mode,seed)=>{let s=chase(level,{ghostSpeed:mode,timeMode:'none'},seed);
 while(!s.ghostMoves){s=turn(s);assert.ok(s.chaseTurns<8)}
 assert.ok(neighbors(5,true).includes(s.ghost));return s.chaseTurns};
 for(let level=1;level<=3;level++){
 const ordinary=Array.from({length:64},(_,i)=>first(level,'default',i));
 assert.ok(new Set(ordinary).size>1);
 assert.deepEqual(ordinary,Array.from({length:64},(_,i)=>first(level,'default',i)));
 const sum=mode=>Array.from({length:64},(_,i)=>first(level,mode,i)).reduce((a,b)=>a+b,0);
 assert.ok(sum('slow')>sum('default'));assert.ok(sum('fast')<sum('default'));
 }
});
test('options normalized, warning clock scaled or disabled and easy always unlimited',()=>{
 assert.deepEqual(normalizeOptions({hintHelp:'x',ghostSpeed:'slow',timeMode:null}),{hintHelp:'default',ghostSpeed:'slow',timeMode:'default',wanderingWalls:'off',twinGhost:false,enchantedFigures:false});
 assert.equal(chaseLimit(chase(1,{timeMode:'relaxed'})),Infinity);
 assert.equal(chaseLimit(chase(3,{timeMode:'relaxed'})),72);
 let s=chase(3,{timeMode:'relaxed'});s.chaseTurns=17;let n=turn(s);assert.ok(n.audio.includes('night-sunset'));
 s.chaseTurns=71;n=turn(s);assert.equal(n.phase,'lost');
 s=chase(3,{timeMode:'none'});s.chaseTurns=47;n=turn(s);assert.equal(n.phase,'chase');assert.equal(chaseLimit(n),Infinity);
 s.chaseTurns=11;n=turn(s);assert.ok(!n.audio.includes('night-sunset'));
});
test('more and less clue help affect colors and automatic pacing',()=>{
 let s=game(3,{hintHelp:'more'});assert.ok(act(s,{type:'hint'}).audio.some(k=>/^animal-(white|black)-/.test(k)));
 s=game(1,{hintHelp:'less'});assert.ok(!act(s,{type:'hint'}).audio.some(k=>/^animal-(white|black)-/.test(k)));
 s=chase(3,{hintHelp:'more'});s.chaseTurns=3;assert.ok(turn(s).audio.includes('hint-ghost-animal'));
 s=chase(2,{hintHelp:'less'});s.chaseTurns=4;assert.ok(!turn(s).audio.includes('hint-ghost-animal'));
});
test('known bonus step keeps meaningful full replay audio',()=>{
 const s=game();s.known.push(key(0,1));s.walls[key(0,1)]='open';
 const n=act(s,{type:'move',dir:'E'});
 assert.deepEqual(n.audio,['figure-green','land-E','already','wall-open','move-ok','continue']);
});
