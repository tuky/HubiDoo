// Bounded snapshots preserve the full game state, not just player coordinates.
// State remains under the original localStorage key; a checksum guards against
// recovering a history from a different game or a partially written save.
export const HISTORY_LIMIT=48;
const MAX_TURN_FRAMES=24;
const clone=x=>structuredClone(x);
export function checkpoint(state){
 const s=JSON.stringify(state);let hash=2166136261;
 for(let i=0;i<s.length;i++)hash=Math.imul(hash^s.charCodeAt(i),16777619)>>>0;
 return s.length.toString(36)+'-'+hash.toString(36);
}
export function freshHistory(state){
 return {v:1,checkpoint:checkpoint(state),entries:[],current:[],last:[]};
}
const isFrame=x=>x&&Array.isArray(x.keys)&&typeof x.text==='string'&&typeof x.role==='string';
const isEntry=x=>x&&x.before?.v===1&&x.before.walls&&Array.isArray(x.before.players)&&x.action&&isFrame(x.frame)&&Array.isArray(x.replayBefore?.current)&&Array.isArray(x.replayBefore?.last);
export function restoreHistory(value,state){
 try{
 const h=typeof value==='string'?JSON.parse(value):value;
 if(!h||h.v!==1||h.checkpoint!==checkpoint(state)||!Array.isArray(h.entries)||!Array.isArray(h.current)||!Array.isArray(h.last)||!h.entries.every(isEntry)||!h.current.every(isFrame)||!h.last.every(isFrame))return freshHistory(state);
 return {...h,entries:h.entries.slice(-HISTORY_LIMIT),current:h.current.slice(-MAX_TURN_FRAMES),last:h.last.slice(-MAX_TURN_FRAMES)};
 }catch{return freshHistory(state)}
}
export function recordAction(history,before,after,action,frame,{includeReplay=true}={}){
 const h=restoreHistory(history,before),entry={before:clone(before),action:clone(action),frame:clone(frame),player:before.players[before.turn]?.id,turn:before.turns??0,replayBefore:{current:h.current,last:h.last}};
 let current=h.current,last=h.last;
 if(includeReplay){
  const frames=[...current,clone(frame)].slice(-MAX_TURN_FRAMES);
  if(after.turn!==before.turn||['win','lost'].includes(after.phase)){last=frames;current=[]}
  else current=frames;
 }
 return {v:1,checkpoint:checkpoint(after),entries:[...h.entries,entry].slice(-HISTORY_LIMIT),current,last};
}
export function undoAction(history,state){
 const h=restoreHistory(history,state);
 if(!h.entries.length)return null;
 const entry=h.entries.at(-1),previous=clone(entry.before);
 return {state:previous,history:{v:1,checkpoint:checkpoint(previous),entries:h.entries.slice(0,-1),current:clone(entry.replayBefore.current),last:clone(entry.replayBefore.last)}};
}
export function replayFrames(history,state){
 const h=restoreHistory(history,state),frames=h.current.length?h.current:h.last;
 if(frames.length)return clone(frames);
 return [{keys:state.audio??[],text:state.notice??'',role:'host'}];
}
export function errorReport(history,state,version){
 const h=restoreHistory(history,state);
 return {format:'hubidoo-local-report',schema:1,appVersion:version,seed:state.seed,level:state.level,options:state.options??{},boardEdition:state.boardEdition,players:state.players.map(p=>p.id),baseState:clone(h.entries[0]?.before??state),actions:h.entries.map(e=>({player:e.player,turn:e.turn,action:clone(e.action)})),currentState:clone(state)};
}
