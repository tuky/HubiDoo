import {BOARD_EDITION,BOARD,LAND,location,locationKey,hintAnimal,hintKey,useColor} from './board.mjs?hubidoo-release=v0.5.4';
export const FIGURES = [
 {id:'green',name:'Grüner Hase',kind:'hare',pos:0,icon:'🐰',color:'#67c995'},
 {id:'red',name:'Rote Maus',kind:'mouse',pos:3,icon:'🐭',color:'#ff827f'},
 {id:'yellow',name:'Gelbe Maus',kind:'mouse',pos:15,icon:'🐭',color:'#f8d36e'},
 {id:'blue',name:'Blauer Hase',kind:'hare',pos:12,icon:'🐰',color:'#82baf9'}
];
export const TYPES={open:'Freier Durchgang',wall:'Mauer',mouse:'Mauseloch',hare:'Hasenfenster',door:'Zaubertür'};
export const key=(a,b)=>a<b?a+'-'+b:b+'-'+a;
export const room=p=>'ABCD'[Math.floor(p/4)]+(p%4+1);
const f=p=>'figure-'+p.id;
// Clock advances by completed chase turns, not wall-clock seconds.
// Timings are adjustable original approximations of the three difficulty levels.
export const CHASE_LIMIT={1:Infinity,2:64,3:48};
export const NIGHT_WARNINGS={
 1:{48:'night-sunset',80:'night-stars',120:'night-midnight-easy'},
 2:{16:'night-sunset',32:'night-stars',52:'night-soon'},
 3:{12:'night-sunset',24:'night-stars',39:'night-soon'}
};
export function normalizeOptions(options){
 const allowed=(key,values)=>values.includes(options?.[key])?options[key]:'default';
 return {hintHelp:allowed('hintHelp',['default','more','less']),ghostSpeed:allowed('ghostSpeed',['default','slow','fast']),timeMode:allowed('timeMode',['default','relaxed','none']),wanderingWalls:['occasional','regular','chaos'].includes(options?.wanderingWalls)?options.wanderingWalls:'off',twinGhost:options?.twinGhost===true,enchantedFigures:options?.enchantedFigures===true};
}
export function chaseLimit(state){
 const mode=normalizeOptions(state.options).timeMode;
 return mode==='none'?Infinity:CHASE_LIMIT[state.level]*(mode==='relaxed'?1.5:1);
}
function nightWarning(state){
 const mode=normalizeOptions(state.options).timeMode;
 if(mode==='none')return;
 return Object.entries(NIGHT_WARNINGS[state.level]).find(([turn])=>Math.round(Number(turn)*(mode==='relaxed'?1.5:1))===state.chaseTurns)?.[1];
}
function clueColored(s){
 return s.options.hintHelp==='more'||(s.options.hintHelp==='default'&&useColor(s.level,s.turns));
}
function autoClue(s){
 const help=s.options.hintHelp;
 const cadence=(help==='more'?[1,1,2]:help==='less'?[2,Infinity,Infinity]:[1,2,Infinity])[s.level-1];
 return Number.isFinite(cadence)&&(s.ghostMoves-1)%cadence===0;
}
// Unseen Hubi waits a seed-derived number of completed chase turns before moving.
// Bounded gaps avoid both long droughts and a predictable every-N-turn pattern.
function roamGap(s){
 const [lo,hi]=[[3,5],[2,4],[1,3]][s.level-1];
 const offset=(s.options.ghostSpeed==='slow'?1:s.options.ghostSpeed==='fast'?-1:0)-(s.ghostStage===2?1:0);
 const min=Math.max(1,lo+offset),max=Math.max(min,hi+offset);
 const random=rng((s.seed^Math.imul(s.ghostMoves+1,0x243F6A88)^Math.imul(s.lastGhostMoveTurn+1,0x9E3779B9))>>>0);
 return min+Math.floor(random()*(max-min+1));
}
const DIRECTIONS=['N','E','S','W'];
function step(pos,d){
 if(!DIRECTIONS.includes(d))return null;
 const x=pos%4+({E:1,W:-1}[d]||0),y=Math.floor(pos/4)+({N:-1,S:1}[d]||0);
 return x>=0&&x<4&&y>=0&&y<4?x+4*y:null;
}
// Power usages are per figure. Keep the existing array of figure IDs so
// old saved games remain readable; a mouse may now occur twice.
export function powerRemaining(s,id=s?.players?.[s.turn]?.id){
 const p=s?.players?.find(q=>q.id===id);
 return p?Math.max(0,(p.kind==='mouse'?2:1)-(s.powerUsed??[]).filter(v=>v===id).length):0;
}
export function powerMove(s,d){
 const p=s?.players?.[s.turn];if(!p)return null;
 const a=step(p.pos,d);if(a===null)return null;
 const edge=key(p.pos,a),type=s.walls[edge];
 if(!s.known.includes(edge))return null;
 const passable=k=>s.walls[k]==='open'||s.walls[k]===p.kind||(s.walls[k]==='door'&&s.opened.includes(k));
 const blocked=type==='wall'||(p.kind==='hare'?type==='mouse':type==='hare');
 if(p.kind==='mouse')return blocked?{mode:'slip',dest:a,distance:1}:null;
 // A hare can jump ONE otherwise blocked ordinary known wall. It never
 // jumps two blocked edges. Magic doors retain their cooperative rule.
 if(blocked)return {mode:'single',dest:a,distance:1};
 if(!passable(edge))return null;
 const b=step(a,d);if(b===null)return null;
 const other=key(a,b);
 if(!s.known.includes(other)||!passable(other))return null;
 return {mode:'double',dest:b,distance:2};
}
export function powerDestination(s,d){return powerMove(s,d)?.dest??null}
export function powerDirections(s){
 if(!s||!normalizeOptions(s.options).enchantedFigures||!['search','chase'].includes(s.phase)||!s.players?.[s.turn]||!powerRemaining(s))return [];
 return DIRECTIONS.filter(d=>powerMove(s,d)!==null);
}
// Only known ordinary wall pieces may trade places; the physical board
// remains the same inventory and both species retain a closed-door route.
function wanderWalls(s){
 const cadence={occasional:9,regular:6,chaos:3}[s.options.wanderingWalls];
 if(!cadence||s.turns%cadence!==0)return null;
 // Do not change any edge attempted or crossed during the still-unconfirmed
 // physical turn (including bonus steps and powers). A newly inserted piece
 // must never be immediately replaced by the swap announcement.
 const edges=EDGES.filter(k=>s.known.includes(k)&&s.walls[k]!=='door'&&!s.turnTouched.includes(k));
 const pairs=[];
 for(let i=0;i<edges.length;i++)for(let j=i+1;j<edges.length;j++){
  const a=edges[i],b=edges[j];
  if(s.walls[a]!==s.walls[b])pairs.push([a,b]);
 }
 const random=rng((s.seed^Math.imul(s.turns,0xC2B2AE35))>>>0);
 for(let i=pairs.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[pairs[i],pairs[j]]=[pairs[j],pairs[i]]}
 for(const [a,b] of pairs){
  const before=[s.walls[a],s.walls[b]],map={...s.walls,[a]:before[1],[b]:before[0]};
  if(reachable(map,'mouse').size!==16||reachable(map,'hare').size!==16)continue;
  s.walls=map;return s.wallSwap={edges:[a,b],before,turn:s.turns};
 }
 return null;
}
function doorTarget(s){return Object.keys(s.walls).find(k=>s.walls[k]==='door'&&!s.known.includes(k)&&!s.opened.includes(k))??null}
const NIGHT_TEXT={
 'night-sunset':'Draußen versinkt die Sonne. Im Spukhaus wird es langsam dunkel.',
 'night-stars':'Schaut, die ersten Sterne funkeln am Himmel!',
 'night-soon':'Bald schlägt es Mitternacht. Jetzt müsst ihr euch beeilen!',
 'night-midnight-easy':'Schon Mitternacht! Aber keine Sorge, ihr habt noch Zeit. Haltet zusammen!'
};
export function neighbors(p,diag=false){
 let a=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
 if(!dx&&!dy||!diag&&dx&&dy)continue;
 let x=p%4+dx,y=Math.floor(p/4)+dy;if(x>=0&&x<4&&y>=0&&y<4)a.push(x+4*y)
 }return a;
}
export const EDGES=Array.from({length:16},(_,i)=>neighbors(i).filter(j=>j>i).map(j=>key(i,j))).flat();
export function rng(seed){let x=seed>>>0;return ()=>{x=(x+0x6D2B79F5)|0;let t=Math.imul(x^x>>>15,1|x);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296}}
export function reachable(map,kind,start=0,opened=[]){
 const seen=new Set([start]),q=[start];for(let i=0;i<q.length;i++)for(const p of neighbors(q[i])){
 const k=key(q[i],p),type=map[k];if((type==='open'||type===kind||type==='door'&&opened.includes(k))&&!seen.has(p)){seen.add(p);q.push(p)}
 }return seen;
}
export function generate(seed,level=1){
 const random=rng(seed),bag=[...Array(14).fill('open'),...Array(2).fill('wall'),...Array(level).fill('door'),...Array(level===1?3:level===2?3:2).fill('mouse'),...Array(level===1?4:3).fill('hare')];
 if(bag.length!==24)throw Error('Inventar');
 for(let i=0;i<100000;i++){
 const a=[...bag];for(let j=a.length-1;j>0;j--){const k=Math.floor(random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}
 const map=Object.fromEntries(EDGES.map((k,j)=>[k,a[j]]));
 if(reachable(map,'hare').size===16&&reachable(map,'mouse').size===16)return map;
 }throw Error('Keine Karte gefunden');
}
export function newGame({seed,level,ids,first,options}){
 const players=FIGURES.filter(p=>ids.includes(p.id)).map(p=>({...p}));
 if(players.length<2||new Set(players.map(p=>p.kind)).size<2||!players.some(p=>p.id===first))throw Error('Wählt mindestens eine Maus und einen Hasen.');
 const walls=generate(seed,level),p=players.find(p=>p.id===first);
 return {v:1,boardEdition:BOARD_EDITION,seed,level,players,turn:players.findIndex(p=>p.id===first),walls,known:[],opened:[],asked:[],askedDoor:[],doorHintTarget:null,askedGhost:[],lastGhostMoveTurn:0,options:normalizeOptions(options),phase:'search',ghost:null,seenGhost:false,ghostMoves:0,pinned:0,turns:0,chaseTurns:0,extraMoveUsed:false,wallSwap:null,ghostStage:1,firstHuntTurns:0,powerUsed:[],turnTouched:[],notice:'Auf ins Spukhaus! Findet die Zaubertür'+(level>1?'en':'')+'. '+p.name+' beginnt.',audio:['begin',level===1?'door-search':'door-search-plural',f(p),'starts']};
}
export function act(prev,action){
 if(action.type==='power'&&(!powerDirections(prev).includes(action.dir)||(action.mode!==undefined&&powerMove(prev,action.dir)?.mode!==action.mode)))return structuredClone(prev);
 const s=structuredClone(prev);
 // Older saves did not track the extra step; their last ordinary bonus announcement does.
 if(['win','lost'].includes(s.phase))return s;
 s.extraMoveUsed??=s.audio?.includes('move-ok')&&s.audio.at(-1)==='continue';
 s.options=normalizeOptions(s.options);
 s.ghostStage??=1;s.firstHuntTurns??=0;s.powerUsed??=[];s.wallSwap??=null;s.turnTouched??=[];
 s.asked??=[];
 // Legacy saved games tracked every clue in one list. Preserve the active
 // objective's consumption conservatively; the next objective resets it.
 s.askedDoor??=s.phase==='search'?[...s.asked]:[];
 s.askedGhost??=s.phase==='chase'?[...s.asked]:[];
 if(s.doorHintTarget===undefined)s.doorHintTarget=doorTarget(s);
 s.lastGhostMoveTurn??=s.phase==='chase'&&s.ghostMoves>0?s.chaseTurns:0;
 const p=s.players[s.turn],from=p.pos;let msg='';const clips=[];const startPhase=s.phase;let repeat=false,manualGhostHint=false,blocked=false,newlyFound=false,twinStarted=false;
 // A clue describes the current room, never its unique coordinate.
 const ghostHint=()=>{const colored=clueColored(s),twin=s.ghostStage===2;msg+='Ganz leise! '+(twin?'Hubis Zwilling':'Hubi')+' wurde gerade bei '+hintAnimal(s.ghost,colored)+' gesehen. ';clips.push(twin?'extension-twin-hint':'hint-ghost-animal',hintKey(s.ghost,colored))};
 const choose=a=>a[Math.floor(rng((s.seed^Math.imul(s.turns+1,0x9E3779B9)^s.ghostMoves)>>>0)()*a.length)];
 if(action.type==='power'){
 const ability=powerMove(s,action.dir),dest=ability.dest,via=step(p.pos,action.dir);s.turnTouched.push(key(p.pos,via));if(via!==dest)s.turnTouched.push(key(via,dest));s.powerUsed.push(p.id);p.pos=dest;
 msg=p.name+(ability.mode==='single'?' hüpft über die Wand':ability.mode==='double'?' hüpft zwei Felder weit':' schlüpft durch die Wand')+' und landet '+location(dest)+'. ';clips.push(f(p),'land-'+action.dir,ability.mode==='slip'?'extension-mouse-power':ability.mode==='single'?'extension-hare-wall':'extension-hare-power',locationKey(dest));
 // A hare's two-room jump replaces one normal movement, not the whole turn.
 // If used as the first action, grant the usual one continuation; if used
 // as the bonus action, the hare has already covered three rooms. The
 // first ghost encounter / catch logic below still overrides continuation.
 repeat=ability.mode==='double'&&!s.extraMoveUsed;
 }else if(action.type==='move'){
 const d=action.dir, x=p.pos%4,y=Math.floor(p.pos/4),dx={N:0,S:0,W:-1,E:1}[d],dy={N:-1,S:1,W:0,E:0}[d];
 if(dx===undefined||x+dx<0||x+dx>3||y+dy<0||y+dy>3){s.notice='Hier ist die Außenwand. '+p.name+' darf noch einmal.';s.audio=['outer-wall',f(p),'continue'];return s}
 const dest=(x+dx)+4*(y+dy), k=key(p.pos,dest),type=s.walls[k],fresh=!s.known.includes(k);
 s.turnTouched.push(k);if(fresh)s.known.push(k);msg=p.name+', Richtung '+LAND[d].name+': '+(fresh?'Steckt ein Teil ein: ':'Hier ist bereits: ')+TYPES[type]+'. ';
 clips.push(f(p),'land-'+d,fresh?'insert':'already','wall-'+type);
 if(type==='door'&&!s.opened.includes(k)){
   if(s.players.some(q=>q.id!==p.id&&q.pos===dest)){s.opened.push(k);p.pos=dest;msg+='Ihr öffnet die Tür gemeinsam! Du kannst durchgehen. ';clips.push('door-open','move-ok');
     // Opening a magic door always grants a continuation, even on first discovery.
     // Unlike an ordinary known passage, this is a special event bonus.
     repeat=true;
     if(s.opened.length===s.level){s.phase='chase';s.askedGhost=[];s.lastGhostMoveTurn=0;s.ghost=choose(Array.from({length:16},(_,i)=>i).filter(i=>!s.players.some(q=>q.pos===i)));msg+='Das Gespenst ist erwacht! ';clips.push('ghost-awake');ghostHint()}
   }else{blocked=true;msg+='Eine zweite Figur muss auf die andere Seite. Du bleibst stehen. ';clips.push('need-partner','stay-put')}
 }else if(type==='open'||type===p.kind||type==='door'){
 p.pos=dest;msg+='Du kannst durchgehen. ';clips.push('move-ok');
 // A known traversable wall grants at most ONE extra step per turn.
 repeat=!fresh&&!s.extraMoveUsed;
 }else {blocked=true;msg+='Diese Figur passt hier nicht durch. Du bleibst stehen. ';clips.push('stay-put')}
 }else if(action.type==='hint'){
 if(s.phase==='chase'&&p.pos===s.ghost){msg='Gut gemacht! Du bewachst '+(s.ghostStage===2?'Hubis Zwilling':'Hubi')+'. Bleib hier, bis Hilfe kommt. ';clips.push(s.ghostStage===2?'extension-twin-guard':'guard-hubi')}
 else if(s.phase==='search'){
 const k=doorTarget(s);
 if(k!==s.doorHintTarget){s.doorHintTarget=k;s.askedDoor=[]}
 if(!k){msg='Alle Zaubertüren sind entdeckt. Öffnet die geschlossenen Türen gemeinsam! ';clips.push('need-partner')}
 else if(s.askedDoor.includes(p.pos)){msg='Hier wurde schon nachgefragt. Versucht es in einem anderen Raum. ';clips.push('hint-used')}
 else{
 s.askedDoor.push(p.pos);if(!s.asked.includes(p.pos))s.asked.push(p.pos);
 const [a,b]=k.split('-').map(Number),colored=clueColored(s);msg='Ein Flüstern: Die nächste Zaubertür liegt zwischen '+hintAnimal(a,colored)+' und '+hintAnimal(b,colored)+'. ';clips.push('hint-door',hintKey(a,colored),'and',hintKey(b,colored));
 }
 }else if(s.askedGhost.includes(p.pos)){msg='Hier wurde schon nachgefragt. Versucht es in einem anderen Raum. ';clips.push('hint-used')}
 else {s.askedGhost.push(p.pos);if(!s.asked.includes(p.pos))s.asked.push(p.pos);manualGhostHint=true}

 }else return s;
 // Check for a catch on every movement, but only advance timers and the ghost when the turn ends.
 if(s.phase==='chase'&&startPhase==='chase'){
 const count=s.players.filter(q=>q.pos===s.ghost).length;
 if(count>=2){
 if(s.options.twinGhost&&s.ghostStage===1){
  s.ghostStage=2;s.firstHuntTurns=s.chaseTurns+1;s.chaseTurns=0;s.lastGhostMoveTurn=0;s.ghostMoves=0;
  s.seenGhost=false;s.pinned=0;s.askedGhost=[];repeat=false;manualGhostHint=false;twinStarted=true;
  s.ghost=choose(Array.from({length:16},(_,i)=>i).filter(i=>!s.players.some(q=>q.pos===i)));
  msg+='Hubi ist gefangen! Aber sein frecher Zwilling spukt noch herum. Jetzt beginnt die zweite Jagd! ';clips.push('extension-twin-start');ghostHint();
 }else{
  s.phase='win';s.seenGhost=true;s.notice=msg+(s.ghostStage===2?'Hurra! Ihr habt beide Gespenster erwischt!':'Hurra! Zwei Figuren haben das Gespenst erwischt. Ihr habt gewonnen!');s.audio=[...clips,...(s.ghostStage===2?['extension-twin-win']:[]),'win'];return s
 }
}
if(!twinStarted){
 if(count===1){
 if(!s.seenGhost){s.seenGhost=true;s.pinned=0;newlyFound=true;repeat=false;msg+='Huch! '+(s.ghostStage===2?'Hubis Zwilling':'Hubi')+' ist hier! Holt eine zweite Figur herbei. ';clips.push(s.ghostStage===2?'extension-twin-found':'ghost-found')}
 else if(!repeat)s.pinned++;
 }else {s.seenGhost=false;s.pinned=0}
 if(!repeat){
 s.chaseTurns++;
 const limit=chaseLimit(s);
 if(s.chaseTurns>=limit){s.phase='lost';s.notice=msg+'Mitternacht! Das Gespenst ist entwischt. Beim nächsten Mal!';s.audio=[...clips,'lost'];return s}
 const night=nightWarning(s);if(night){msg+=NIGHT_TEXT[night]+' ';clips.push(night)}
 // The first encounter always ends the figure's turn without an immediate escape.
 // These probabilities are our own adjustable pacing, not reverse-engineered firmware.
 const roll=rng((s.seed^Math.imul(s.turns+1,0x85EBCA6B)^s.ghostMoves)>>>0)();
 const escape=s.seenGhost&&!newlyFound&&(s.pinned>=[10,6,4][s.level-1]||
   (blocked?roll<[.35,.70,1][s.level-1]:s.pinned>=[2,1,1][s.level-1]&&roll<[.08,.22,.38][s.level-1]));
 const roam=!s.seenGhost&&s.chaseTurns-s.lastGhostMoveTurn>=roamGap(s);
 if(escape||roam){
 const free=neighbors(s.ghost,true).filter(i=>!s.players.some(q=>q.pos===i));if(free.length){s.ghost=choose(free);s.ghostMoves++;s.lastGhostMoveTurn=s.chaseTurns;s.askedGhost=manualGhostHint?[p.pos]:[];s.seenGhost=false;s.pinned=0;msg+='Ein leises Huuh! Das Gespenst ist weitergezogen. ';clips.push(s.ghostStage===2?'extension-twin-moved':'ghost-moved');
 // Easy: every move is followed by a clue. Medium: every other move. Hard: manual requests.
 if(autoClue(s)){ghostHint();manualGhostHint=false}}
 }
 }
 }
 }
 if(manualGhostHint)ghostHint();
 // In extension games confirm actual physical destination after every normal
 // step; the turn announcement alone is insufficient to track the board.
 if(action.type==='move'&&p.pos!==from&&(s.options.wanderingWalls!=='off'||s.options.enchantedFigures||s.options.twinGhost)){
  msg+=p.name+' steht jetzt '+location(p.pos)+'. ';clips.push(locationKey(p.pos));
 }
 if(repeat){s.extraMoveUsed=true;s.notice=msg+p.name+' darf noch einmal weiterziehen.';s.audio=[...clips,'continue'];return s}
 s.extraMoveUsed=false;s.turns++;
 const swap=(!twinStarted&&!newlyFound&&startPhase===s.phase)?wanderWalls(s):null;s.turnTouched=[];
 if(swap){
  const [a,b]=swap.edges[0].split('-').map(Number),[c,d]=swap.edges[1].split('-').map(Number);
  const part=p=>location(p).replace(/^am /,'dem ').replace(/^bei /,'');
  msg+='Spuk! Tauscht das Wandteil zwischen '+part(a)+' und '+part(b)+' mit dem Wandteil zwischen '+part(c)+' und '+part(d)+'. ';
  clips.push('extension-walls','extension-swap-first','extension-location-'+room(a),'and','extension-location-'+room(b),'extension-swap-second','extension-location-'+room(c),'and','extension-location-'+room(d));
 }
 s.turn=(s.turn+1)%s.players.length;s.notice=msg+s.players[s.turn].name+' ist dran.';s.audio=[...clips,f(s.players[s.turn]),'next'];return s;
}
export function correction(prev,id,pos){const s=structuredClone(prev);const p=s.players.find(p=>p.id===id);if(!p||!Number.isInteger(pos)||pos<0||pos>15)return prev;p.pos=pos;if(s.phase==='chase'){s.seenGhost=s.players.some(q=>q.pos===s.ghost)&&s.seenGhost;if(!s.seenGhost)s.pinned=0;}s.notice=p.name+' steht jetzt '+location(pos)+'. '+s.players[s.turn].name+' ist dran.';s.audio=[f(p),locationKey(pos),f(s.players[s.turn]),'next'];return s}
