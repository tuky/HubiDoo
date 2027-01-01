import test from 'node:test';import assert from 'node:assert/strict';import {FIGURES,EDGES,TYPES,generate,reachable,newGame,act,correction,key,neighbors} from './dist/engine.mjs';
test('every one of 3000 sample maps fits inventory and is reachable for both species with doors closed',()=>{
 const limits={open:14,wall:2,mouse:4,hare:4,door:3};
 for(let level=1;level<=3;level++)for(let seed=0;seed<1000;seed++){
  const m=generate(seed,level);assert.equal(Object.keys(m).length,24);assert.equal(Object.values(m).filter(t=>t==='door').length,level);
  for(const [type,max] of Object.entries(limits))assert.ok(Object.values(m).filter(t=>t===type).length<=max);
  for(const kind of ['mouse','hare'])assert.equal(reachable(m,kind).size,16);
 }
});
test('reproducible, varied maps',()=>{assert.deepEqual(generate(11),generate(11));assert.ok(new Set(Array.from({length:100},(_,s)=>JSON.stringify(generate(s)))).size>95)});
const base=()=>newGame({seed:8,level:1,ids:['green','red'],first:'red'});
test('start player and selection',()=>{const s=base();assert.equal(s.players[s.turn].id,'red');assert.equal(s.players[0].pos,0);assert.equal(s.players[1].pos,3);assert.throws(()=>newGame({seed:1,level:1,ids:['yellow','red'],first:'red'}))});
test('outside edge is not a turn',()=>{const s=base(),n=act(s,{type:'move',dir:'N'});assert.equal(n.turn,s.turn);assert.equal(n.turns,0);assert.equal(n.known.length,0)});
test('wall stays same from either side, mouse and hare movement differs',()=>{
 const s=base();s.walls[key(3,2)]='mouse';let n=act(s,{type:'move',dir:'W'});assert.equal(n.players[1].pos,2);assert.equal(n.turn,0);assert.equal(n.known.length,1);n=correction(n,'green',3);n=act(n,{type:'move',dir:'W'});assert.equal(n.players[0].pos,3);assert.equal(n.known.length,1)
});
test('door requires both sides then starts ghost phase',()=>{
 let s=base();const k=Object.keys(s.walls).find(k=>s.walls[k]==='door');const [a,b]=k.split('-').map(Number);const dirs={1:'E','-1':'W',4:'S','-4':'N'};s=correction(s,'red',a);
 let n=act(s,{type:'move',dir:dirs[b-a]});assert.equal(n.phase,'search');assert.deepEqual(n.opened,[]);n=correction(n,'green',b);n=act(n,{type:'move',dir:dirs[a-b]});assert.equal(n.phase,'chase');assert.equal(n.opened.length,1);assert.ok(!n.players.some(p=>p.pos===n.ghost));
});
test('opening a magic door grants a continuation whether newly discovered or already known',()=>{
 const dirs={1:'E','-1':'W',4:'S','-4':'N'};
 for(const level of [1,2,3])for(const known of [false,true])for(const used of [false,true]){
 const s=newGame({seed:8,level,ids:['green','red'],first:'red'});
 const k=Object.keys(s.walls).find(k=>s.walls[k]==='door'),[a,b]=k.split('-').map(Number);
 s.players[1].pos=a;s.players[0].pos=b;if(known)s.known.push(k);s.extraMoveUsed=used;
 const n=act(s,{type:'move',dir:dirs[b-a]});
 assert.equal(n.players[1].pos,b);assert.ok(n.opened.includes(k));assert.ok(n.known.includes(k));
 assert.equal(n.turn,s.turn);assert.equal(n.turns,s.turns);assert.equal(n.chaseTurns,0);
 assert.equal(n.extraMoveUsed,true);assert.ok(n.audio.includes('door-open'));assert.equal(n.audio.at(-1),'continue');
 assert.equal(n.phase,level===1?'chase':'search');
 if(level===1){assert.ok(n.audio.includes('ghost-awake'));assert.ok(n.audio.includes('hint-ghost-animal'))}
 // Returning through the newly opened door is an ordinary known passage, not a second opening bonus.
 const after=act(JSON.parse(JSON.stringify(n)),{type:'move',dir:dirs[a-b]});
 assert.equal(after.turn,0);assert.equal(after.turns,s.turns+1);assert.equal(after.extraMoveUsed,false);
 assert.ok(!after.audio.includes('continue'));assert.ok(!after.audio.includes('door-open'));
 }
});
test('chase catch requires two figures, game ends',()=>{
 const s=base();s.phase='chase';s.ghost=2;s.players[0].pos=2;s.walls[key(2,3)]='open';const n=act(s,{type:'move',dir:'W'});assert.equal(n.phase,'win');assert.equal(n.players.filter(p=>p.pos===2).length,2);assert.deepEqual(act(n,{type:'hint'}),n)
});
test('hard chase expires, easy not timed',()=>{let s=base();s.phase='chase';s.ghost=5;s.chaseTurns=47;s.level=3;assert.equal(act(s,{type:'hint'}).phase,'lost');s.level=1;assert.equal(act(s,{type:'hint'}).phase,'chase')});
test('state serialized and restored',()=>{const s=act(base(),{type:'hint'});assert.deepEqual(JSON.parse(JSON.stringify(s)),s);assert.equal(s.turns,1);assert.equal(s.asked[0],3)});
test('known passable wall grants another move without ending the turn',()=>{
 let s=base();const k=key(3,2);s.walls[k]='open';s.known.push(k);let n=act(s,{type:'move',dir:'W'});assert.equal(n.players[1].pos,2);assert.equal(n.turn,s.turn);assert.equal(n.turns,s.turns);assert.ok(n.audio.includes('continue'));
 n.walls[key(2,1)]='open';n=act(n,{type:'move',dir:'W'});assert.equal(n.turn,0);assert.equal(n.turns,1);
});
test('known blocked wall still ends turn',()=>{let s=base();s.walls[key(3,2)]='hare';s.known.push(key(3,2));const n=act(s,{type:'move',dir:'W'});assert.equal(n.turn,0);assert.equal(n.players[1].pos,3)});
test('opened door gives extra movement, closed door without partner does not',()=>{let s=base();const k=key(3,2);s.walls[k]='door';s.known.push(k);const blocked=act(s,{type:'move',dir:'W'});assert.equal(blocked.turn,0);s.opened.push(k);const n=act(s,{type:'move',dir:'W'});assert.equal(n.turn,s.turn);assert.equal(n.players[1].pos,2)});
test('known movement ends when Hubi is discovered, and a second figure wins immediately',()=>{let s=base();s.phase='chase';s.ghost=2;s.chaseTurns=4;s.walls[key(3,2)]='open';s.known.push(key(3,2));let n=act(s,{type:'move',dir:'W'});assert.equal(n.chaseTurns,5);assert.equal(n.turn,0);assert.equal(n.seenGhost,true);assert.ok(n.audio.includes('ghost-found'));assert.ok(!n.audio.includes('continue'));assert.ok(!n.audio.includes('ghost-moved'));s.players[0].pos=2;n=act(s,{type:'move',dir:'W'});assert.equal(n.phase,'win');assert.ok(n.audio.includes('win'))});
test('audio does not tell player to move through a blocked wall',()=>{let s=base();s.walls[key(3,2)]='wall';const n=act(s,{type:'move',dir:'W'});assert.ok(n.audio.includes('wall-wall'));assert.ok(n.audio.includes('stay-put'));assert.ok(!n.audio.includes('move-ok'));assert.equal(n.audio[1],'land-W')});
test('all audio event IDs reference generated MP3 files',async()=>{
 const fs=await import('node:fs');const m=JSON.parse(fs.readFileSync(new URL('./dist/audio/manifest.json',import.meta.url)));assert.ok(Object.keys(m).filter(k=>!k.startsWith('role-')&&!k.startsWith('fx-')&&!k.startsWith('extension-')).length===97);
 const used=new Set();for(let i=0;i<30;i++){let s=newGame({seed:i,level:1+i%3,ids:['green','red','yellow','blue'],first:'green'});s.audio.forEach(x=>used.add(x));for(let j=0;j<100;j++){s=act(s,j%7===0?{type:'hint'}:{type:'move',dir:['N','S','E','W'][(i+j)%4]});s.audio?.forEach(x=>used.add(x))}}
 for(const k of used){assert.ok(m[k],k);assert.ok(fs.statSync(new URL('./dist/audio/'+m[k].file,import.meta.url)).size>500,k)}
 for(const k of Object.keys(m))assert.ok(fs.statSync(new URL('./dist/audio/'+m[k].file,import.meta.url)).size>500,k)
});
import {BOARD,LAND,location,locationKey,hintAnimal,hintKey,positionLabel,useColor} from './dist/board.mjs';
test('official new edition mapping includes all eight animals twice, each position unique and adjacent corners correct',()=>{
 assert.equal(BOARD.length,16);assert.equal(new Set(BOARD.map(x=>x.label)).size,8);
 for(const l of new Set(BOARD.map(x=>x.label)))assert.equal(BOARD.filter(x=>x.label===l).length,2);
 assert.equal(BOARD[3].label,'black-owl');assert.equal(BOARD[0].label,'white-owl');
 assert.equal(new Set(BOARD.map((_,p)=>location(p))).size,16);
 assert.equal(location(5),'bei der weißen Fledermaus nahe dem grünen Startfeld');
 assert.equal(LAND.N.name,'Meer');assert.equal(LAND.W.name,'Dorf');
});
test('clues use animals and never coordinates; all actual door clues are ambiguous on the board',()=>{
 const pairs=EDGES.map(e=>e.split('-').map(Number).map(p=>BOARD[p].label).sort().join('/'));
 for(const pair of pairs)assert.ok(pairs.filter(x=>x===pair).length>=2,pair);
 for(let level=1;level<=3;level++){
 const s=newGame({seed:11,level,ids:['green','red'],first:'green'}),n=act(s,{type:'hint'});
 assert.ok(!/\b[A-D][1-4]\b/.test(n.notice));assert.ok(n.audio.some(k=>k.startsWith('animal-')));
 if(level===3)assert.ok(!n.audio.some(k=>/^animal-(white|black)-/.test(k)));
 s.phase='chase';s.ghost=5;const g=act(s,{type:'hint'});assert.match(g.notice,/Fledermaus/);assert.ok(!/\b[A-D][1-4]\b/.test(g.notice))
 }
});
test('all position descriptions and hint variants have matching offline audio',async()=>{
 const fs=await import('node:fs');const m=JSON.parse(fs.readFileSync(new URL('./dist/audio/manifest.json',import.meta.url)));
 for(let p=0;p<16;p++){assert.ok(m[locationKey(p)]);assert.ok(m[hintKey(p,true)]);assert.ok(m[hintKey(p,false)]);assert.ok(!/\b[A-D][1-4]\b/.test(location(p)))}
 for(const k of ['move-ok','stay-put','hint-ghost-animal','ghost-found','land-N','land-S','land-W','land-E'])assert.ok(m[k],k)
});
test('the first ghost clue is delivered immediately at the last magic door',()=>{
 for(let level=1;level<=3;level++){
 const s=newGame({seed:8,level,ids:['green','red'],first:'red'});
 const doors=Object.keys(s.walls).filter(k=>s.walls[k]==='door');s.opened=doors.slice(0,-1);
 const [a,b]=doors.at(-1).split('-').map(Number);s.players[1].pos=a;s.players[0].pos=b;
 const n=act(s,{type:'move',dir:({1:'E','-1':'W',4:'S','-4':'N'})[b-a]});
 assert.equal(n.phase,'chase');assert.ok(n.audio.includes('ghost-awake'));assert.ok(n.audio.includes('hint-ghost-animal'));assert.ok(n.audio.includes(hintKey(n.ghost,useColor(level,s.turns))));
 }
});
test('ghost movement is adjacent including diagonal on all levels; no occupied destinations',()=>{
 for(let level=1;level<=3;level++){
 let diagonal=false;
 for(let seed=0;seed<64;seed++){
 const s=newGame({seed,level,ids:['green','red'],first:'red'});s.phase='chase';s.ghost=5;s.chaseTurns=[4,3,2][level-1];s.walls[key(2,3)]='wall';
 const n=act(s,{type:'move',dir:'W'});assert.equal(n.ghostMoves,1);assert.ok(neighbors(5,true).includes(n.ghost));assert.ok(!n.players.some(p=>p.pos===n.ghost));
 diagonal||=!neighbors(5).includes(n.ghost);
 assert.equal(n.audio.includes('hint-ghost-animal'),level!==3);assert.ok(n.audio.includes('ghost-moved'));
 if(level!==3)assert.ok(n.audio.includes(hintKey(n.ghost,useColor(level,s.turns))));
 }
 assert.ok(diagonal);
 }
});
test('medium automatic clues alternate; hard/manual clues reflect the current room even after a move',()=>{
 const s=base();s.level=2;s.phase='chase';s.ghost=5;s.chaseTurns=3;s.ghostMoves=1;s.walls[key(3,2)]='wall';
 let n=act(s,{type:'move',dir:'W'});assert.equal(n.ghostMoves,2);assert.ok(!n.audio.includes('hint-ghost-animal'));
 s.level=3;s.chaseTurns=2;n=act(s,{type:'hint'});assert.equal(n.ghostMoves,2);assert.ok(n.audio.includes(hintKey(n.ghost,false)));assert.equal(n.audio.filter(k=>k==='hint-ghost-animal').length,1)
});
test('a newly encountered ghost cannot flee on the same action',()=>{
 const s=base();s.phase='chase';s.ghost=2;s.chaseTurns=3;s.walls[key(2,3)]='open';
 const n=act(s,{type:'move',dir:'W'});assert.equal(n.ghost,2);assert.equal(n.seenGhost,true);assert.ok(n.audio.includes('ghost-found'));assert.ok(!n.audio.includes('ghost-moved'))
});

test('guarded ghost escape is more likely after blocked moves in harder modes',()=>{
 const escapes=[0,0,0];
 for(let level=1;level<=3;level++)for(let seed=0;seed<256;seed++){
 const s=newGame({seed,level,ids:['green','red'],first:'red'});s.phase='chase';s.ghost=5;s.seenGhost=true;s.players[0].pos=5;s.walls[key(3,2)]='wall';
 const n=act(s,{type:'move',dir:'W'});if(n.ghostMoves){escapes[level-1]++;assert.ok(!n.players.some(p=>p.pos===n.ghost));assert.ok(neighbors(5,true).includes(n.ghost))}
 }
 assert.ok(escapes[0]>0);assert.ok(escapes[0]<escapes[1]);assert.ok(escapes[1]<escapes[2]);assert.equal(escapes[2],256);
});

test('known passable walls permit exactly two steps and reset for next figure',()=>{
 const s=base();for(const k of [key(3,2),key(2,1)]){s.walls[k]='open';s.known.push(k)}
 let n=act(s,{type:'move',dir:'W'});assert.equal(n.extraMoveUsed,true);assert.equal(n.turn,s.turn);assert.equal(n.turns,0);
 // A saved game resumes with its used extra step; an outside-wall tap cannot reset it.
 n=JSON.parse(JSON.stringify(n));n=act(n,{type:'move',dir:'N'});assert.equal(n.extraMoveUsed,true);
 n=act(n,{type:'move',dir:'W'});assert.equal(n.players[1].pos,1);assert.equal(n.turn,0);assert.equal(n.turns,1);assert.equal(n.extraMoveUsed,false);assert.ok(!n.audio.includes('continue'));
 n.walls[key(0,1)]='open';n.known.push(key(0,1));n=act(n,{type:'move',dir:'E'});assert.equal(n.turn,0);assert.equal(n.extraMoveUsed,true);
});
test('legacy saved extra step honors the limit',()=>{
 let s=base();s.walls[key(3,2)]='open';s.walls[key(2,1)]='open';s.known.push(key(3,2),key(2,1));s=act(s,{type:'move',dir:'W'});delete s.extraMoveUsed;
 const n=act(s,{type:'move',dir:'W'});assert.equal(n.turn,0);assert.equal(n.extraMoveUsed,false);
});
test('guarding via help stays put, praises the player and ends their turn without requesting a clue',()=>{
 for(let level=1;level<=3;level++){
 const s=base();s.level=level;s.phase='chase';s.ghost=3;s.seenGhost=true;s.pinned=0;
 // Choose a deterministic seed with no escape, so automatic movement clues are irrelevant.
 for(let seed=0;seed<128;seed++){s.seed=seed;if(act(s,{type:'hint'}).ghostMoves===0)break}
 s.asked.push(3);const n=act(s,{type:'hint'});assert.equal(n.players[1].pos,3);assert.equal(n.turn,0);assert.deepEqual(n.asked,s.asked);assert.ok(n.audio.includes('guard-hubi'));assert.ok(!n.audio.includes('hint-used'));assert.ok(!n.audio.includes('hint-ghost-animal'));assert.match(n.notice,/bewachst Hubi/);assert.equal(n.chaseTurns,s.chaseTurns+1);assert.equal(n.extraMoveUsed,false);
 }
});
test('guarding keeps the escape mechanic, a real escape may produce an automatic clue',()=>{
 const s=base();s.phase='chase';s.ghost=3;s.seenGhost=true;s.pinned=9;
 const n=act(s,{type:'hint'});assert.equal(n.ghostMoves,1);assert.ok(n.audio.includes('guard-hubi'));assert.ok(n.audio.includes('ghost-moved'));assert.ok(n.audio.includes('hint-ghost-animal'));assert.deepEqual(n.asked,s.asked);assert.equal(n.players[1].pos,3);assert.notEqual(n.ghost,3)
});

import {CHASE_LIMIT,NIGHT_WARNINGS} from './dist/engine.mjs';
test('each difficulty fires each night warning exactly once on the corresponding completed chase turn',()=>{
 for(let level=1;level<=3;level++){
 const s=base();s.level=level;s.phase='chase';s.ghost=5;
 for(const [turn,clip] of Object.entries(NIGHT_WARNINGS[level])){
 s.chaseTurns=Number(turn)-1;
 let n=act(s,{type:'hint'});assert.equal(n.chaseTurns,Number(turn));assert.equal(n.audio.filter(k=>k===clip).length,1);assert.ok(n.audio.indexOf(clip)<n.audio.indexOf('next'));assert.equal(n.phase,'chase');
 n=act(JSON.parse(JSON.stringify(n)),{type:'hint'});assert.ok(!n.audio.includes(clip));
 }
 }
});
test('bonus steps, invalid moves and position corrections do not advance the night clock',()=>{
 const s=base();s.phase='chase';s.ghost=5;s.level=2;s.chaseTurns=15;s.walls[key(3,2)]='open';s.known.push(key(3,2));
 let n=act(s,{type:'move',dir:'W'});assert.equal(n.chaseTurns,15);assert.ok(!n.audio.includes('night-sunset'));
 n=act(n,{type:'move',dir:'N'});assert.equal(n.chaseTurns,15);n=correction(n,'red',2);assert.equal(n.chaseTurns,15);
 n=act(n,{type:'hint'});assert.equal(n.chaseTurns,16);assert.ok(n.audio.includes('night-sunset'));
});
test('midnight is nonfatal on easy; timed modes lose at the limit unless they catch Hubi on the last turn',()=>{
 let s=base();s.phase='chase';s.ghost=5;s.chaseTurns=119;let n=act(s,{type:'hint'});assert.equal(n.phase,'chase');assert.ok(n.audio.includes('night-midnight-easy'));n=act(n,{type:'hint'});assert.equal(n.phase,'chase');
 for(let level=2;level<=3;level++){
 s=base();s.phase='chase';s.level=level;s.ghost=5;s.chaseTurns=CHASE_LIMIT[level]-1;n=act(s,{type:'hint'});assert.equal(n.phase,'lost');assert.ok(n.audio.includes('lost'));
 s.ghost=2;s.players[0].pos=2;s.walls[key(3,2)]='open';n=act(s,{type:'move',dir:'W'});assert.equal(n.phase,'win');assert.ok(n.audio.includes('win'));assert.ok(!n.audio.includes('lost'))
 }
});
test('night warning clips are present in offline manifest',async()=>{
 const fs=await import('node:fs');const m=JSON.parse(fs.readFileSync(new URL('./dist/audio/manifest.json',import.meta.url)));for(const k of Object.values(NIGHT_WARNINGS).flatMap(Object.values)){assert.ok(m[k]);assert.ok(fs.statSync(new URL('./dist/audio/'+m[k].file,import.meta.url)).size>500)}
});
