import {BOARD_EDITION,BOARD,LAND,location,locationKey,hintAnimal,hintKey,useColor} from './board.mjs';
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
 return {hintHelp:allowed('hintHelp',['default','more','less']),ghostSpeed:allowed('ghostSpeed',['default','slow','fast']),timeMode:allowed('timeMode',['default','relaxed','none'])};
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
 const offset=s.options.ghostSpeed==='slow'?1:s.options.ghostSpeed==='fast'?-1:0;
 const min=Math.max(1,lo+offset),max=Math.max(min,hi+offset);
 const random=rng((s.seed^Math.imul(s.ghostMoves+1,0x243F6A88)^Math.imul(s.lastGhostMoveTurn+1,0x9E3779B9))>>>0);
 return min+Math.floor(random()*(max-min+1));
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
 return {v:1,boardEdition:BOARD_EDITION,seed,level,players,turn:players.findIndex(p=>p.id===first),walls,known:[],opened:[],asked:[],askedDoor:[],doorHintTarget:null,askedGhost:[],lastGhostMoveTurn:0,options:normalizeOptions(options),phase:'search',ghost:null,seenGhost:false,ghostMoves:0,pinned:0,turns:0,chaseTurns:0,extraMoveUsed:false,notice:'Auf ins Spukhaus! Findet die Zaubertür'+(level>1?'en':'')+'. '+p.name+' beginnt.',audio:['begin',level===1?'door-search':'door-search-plural',f(p),'starts']};
}
export function act(prev,action){
 const s=structuredClone(prev);
 // Older saves did not track the extra step; their last ordinary bonus announcement does.
 if(['win','lost'].includes(s.phase))return s;
 s.extraMoveUsed??=s.audio?.includes('move-ok')&&s.audio.at(-1)==='continue';
 s.options=normalizeOptions(s.options);
 s.asked??=[];
 // Legacy saved games tracked every clue in one list. Preserve the active
 // objective's consumption conservatively; the next objective resets it.
 s.askedDoor??=s.phase==='search'?[...s.asked]:[];
 s.askedGhost??=s.phase==='chase'?[...s.asked]:[];
 if(s.doorHintTarget===undefined)s.doorHintTarget=doorTarget(s);
 s.lastGhostMoveTurn??=s.phase==='chase'&&s.ghostMoves>0?s.chaseTurns:0;
 const p=s.players[s.turn];let msg='';const clips=[];const startPhase=s.phase;let repeat=false,manualGhostHint=false,blocked=false,newlyFound=false;
 // A clue describes the current room, never its unique coordinate.
 const ghostHint=()=>{const colored=clueColored(s);msg+='Ganz leise! Hubi wurde gerade bei '+hintAnimal(s.ghost,colored)+' gesehen. ';clips.push('hint-ghost-animal',hintKey(s.ghost,colored))};
 const choose=a=>a[Math.floor(rng((s.seed^Math.imul(s.turns+1,0x9E3779B9)^s.ghostMoves)>>>0)()*a.length)];
 if(action.type==='move'){
 const d=action.dir, x=p.pos%4,y=Math.floor(p.pos/4),dx={N:0,S:0,W:-1,E:1}[d],dy={N:-1,S:1,W:0,E:0}[d];
 if(dx===undefined||x+dx<0||x+dx>3||y+dy<0||y+dy>3){s.notice='Hier ist die Außenwand. '+p.name+' darf noch einmal.';s.audio=['outer-wall',f(p),'continue'];return s}
 const dest=(x+dx)+4*(y+dy), k=key(p.pos,dest),type=s.walls[k],fresh=!s.known.includes(k);
 if(fresh)s.known.push(k);msg=p.name+', Richtung '+LAND[d].name+': '+(fresh?'Steckt ein Teil ein: ':'Hier ist bereits: ')+TYPES[type]+'. ';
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
 if(s.phase==='chase'&&p.pos===s.ghost){msg='Gut gemacht! Du bewachst Hubi. Bleib hier, bis Hilfe kommt. ';clips.push('guard-hubi')}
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
 if(count>=2){s.phase='win';s.seenGhost=true;s.notice=msg+'Hurra! Zwei Figuren haben das Gespenst erwischt. Ihr habt gewonnen!';s.audio=[...clips,'win'];return s}
 if(count===1){
 if(!s.seenGhost){s.seenGhost=true;s.pinned=0;newlyFound=true;repeat=false;msg+='Huch! Hubi ist hier! Holt eine zweite Figur herbei. ';clips.push('ghost-found')}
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
 const free=neighbors(s.ghost,true).filter(i=>!s.players.some(q=>q.pos===i));if(free.length){s.ghost=choose(free);s.ghostMoves++;s.lastGhostMoveTurn=s.chaseTurns;s.askedGhost=manualGhostHint?[p.pos]:[];s.seenGhost=false;s.pinned=0;msg+='Ein leises Huuh! Das Gespenst ist weitergezogen. ';clips.push('ghost-moved');
 // Easy: every move is followed by a clue. Medium: every other move. Hard: manual requests.
 if(autoClue(s)){ghostHint();manualGhostHint=false}}
 }
 }
 }
 if(manualGhostHint)ghostHint();
 if(repeat){s.extraMoveUsed=true;s.notice=msg+p.name+' darf noch einmal weiterziehen.';s.audio=[...clips,'continue'];return s}
 s.extraMoveUsed=false;s.turns++;s.turn=(s.turn+1)%s.players.length;s.notice=msg+s.players[s.turn].name+' ist dran.';s.audio=[...clips,f(s.players[s.turn]),'next'];return s;
}
export function correction(prev,id,pos){const s=structuredClone(prev);const p=s.players.find(p=>p.id===id);if(!p||!Number.isInteger(pos)||pos<0||pos>15)return prev;p.pos=pos;if(s.phase==='chase'){s.seenGhost=s.players.some(q=>q.pos===s.ghost)&&s.seenGhost;if(!s.seenGhost)s.pinned=0;}s.notice=p.name+' steht jetzt '+location(pos)+'. '+s.players[s.turn].name+' ist dran.';s.audio=[f(p),locationKey(pos),f(s.players[s.turn]),'next'];return s}
