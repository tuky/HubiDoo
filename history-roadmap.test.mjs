import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,act,key,correction} from './dist/engine.mjs';
import {freshHistory,restoreHistory,recordAction,undoAction,replayFrames,errorReport,HISTORY_LIMIT} from './dist/history.mjs';

const game=(seed=42)=>newGame({seed,level:2,ids:['green','red'],first:'green',options:{hintHelp:'more',ghostSpeed:'slow',timeMode:'none'}});
const frame=(s,role='owl')=>({text:s.notice,keys:s.audio,role});
const step=(h,s,a,opts)=>{const n=a.type==='correction'?correction(s,a.id,a.pos):act(s,a);return {h:recordAction(h,s,n,a,frame(n),opts),s:n}};

test('undo restores the exact state: walls, positions, flags, hints and clock',()=>{
 let s=game(),h=freshHistory(s);s.walls[key(0,1)]='wall';h=freshHistory(s);
 const before=structuredClone(s);
 ({s,h}=step(h,s,{type:'move',dir:'E'}));
 assert.ok(s.known.includes(key(0,1)));
 const undone=undoAction(h,s);assert.deepEqual(undone.state,before);assert.equal(undone.history.entries.length,0);
});
test('undo from chase restores ghost, timers, flags and help state',()=>{
 let s=game();s.phase='chase';s.ghost=5;s.chaseTurns=10;s.ghostMoves=3;s.pinned=0;s.known.push(key(0,1));
 const before=structuredClone(s);
 let h=freshHistory(s);({s,h}=step(h,s,{type:'hint'}));
 assert.notDeepEqual(s,before);
 assert.deepEqual(undoAction(h,s).state,before);
});
test('replay aggregates remaining/current action and complete turns in order; position fixes do not alter it',()=>{
 let s=game();s.walls[key(0,1)]='open';s.walls[key(1,2)]='open';s.known.push(key(0,1));
 let h=freshHistory(s);
 ({s,h}=step(h,s,{type:'move',dir:'E'}));assert.equal(s.turn,0);const first=s.audio;
 assert.deepEqual(replayFrames(h,s).map(x=>x.keys),[first]);
 ({s,h}=step(h,s,{type:'move',dir:'E'}));assert.equal(s.turn,1);const second=s.audio;
 assert.deepEqual(replayFrames(h,s).map(x=>x.keys),[first,second]);
 ({s,h}=step(h,s,{type:'correction',id:'red',pos:7},{includeReplay:false}));
 assert.deepEqual(replayFrames(h,s).map(x=>x.keys),[first,second]);
 let undo=undoAction(h,s);assert.equal(undo.state.turn,1);assert.deepEqual(replayFrames(undo.history,undo.state).map(x=>x.keys),[first,second]);
 undo=undoAction(undo.history,undo.state);assert.equal(undo.state.turn,0);assert.deepEqual(replayFrames(undo.history,undo.state).map(x=>x.keys),[first])
});
test('serialization retains undo and replay, incorrect checkpoint protects other games',()=>{
 let s=game(),h=freshHistory(s);const before=s;({s,h}=step(h,s,{type:'hint'}));
 const restored=restoreHistory(JSON.stringify(h),JSON.parse(JSON.stringify(s)));
 assert.deepEqual(undoAction(restored,s).state,before);
 assert.equal(restoreHistory(JSON.stringify(h),game(43)).entries.length,0);
 assert.equal(restoreHistory('invalid',s).entries.length,0)
});
test('history and replay are bounded; tail report reproduces current state from its base state',()=>{
 let s=game(),h=freshHistory(s);
 for(let i=0;i<HISTORY_LIMIT+9;i++)({s,h}=step(h,s,{type:'move',dir:'N'}));
 assert.equal(h.entries.length,HISTORY_LIMIT);
 assert.ok(replayFrames(h,s).length<=24);
 const report=errorReport(h,s,'v0.4.0');
 assert.equal(report.actions.length,HISTORY_LIMIT);assert.equal(report.seed,s.seed);
 let reproduced=report.baseState;
 for(const {action} of report.actions)reproduced=action.type==='correction'?correction(reproduced,action.id,action.pos):act(reproduced,action);
 assert.deepEqual(reproduced,report.currentState);
});
