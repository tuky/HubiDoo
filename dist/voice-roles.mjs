// Original atmosphere decoration; never changes the game state or hints.
// False disables optional effects and greetings, but retains differentiated role voices.
const animals=new Set(['owl','toad','bat','millipede']);
const common=new Set(['insert','already','wall-open','wall-wall','wall-mouse','wall-hare','wall-door','move-ok','stay-put','need-partner','door-open','outer-wall','continue','hint-door','hint-ghost-animal','hint-used','guard-hubi','and']);
const animalLabels=/^animal-(?:(?:black|white)-)?(?:owl|toad|bat|millipede)$/;
const fx={insert:'fx-discovery','door-open':'fx-creak','ghost-moved':'fx-ghost',continue:'fx-repeat',win:'fx-win'};
const hint=new Set(['hint-door','hint-ghost-animal']);
export function decorateAudio(keys,role='host',enabled=true){
 if(!Array.isArray(keys))return [];
 const r=animals.has(role)?role:'host';
 const out=[];let greeted=false;
 for(const key of keys){
  if(typeof key!=='string')continue;
  if(enabled&&fx[key])out.push(fx[key]);
  if(key==='ghost-awake'){
   out.push(key);if(enabled)out.push('fx-ghost','role-hubi-enter');continue;
  }
  if(key==='ghost-moved'){out.push('role-hubi-ghost-moved');continue;}
  if(enabled&&r!=='host'&&hint.has(key)&&!greeted){out.push('role-'+r+'-greet');greeted=true;}
  out.push(r!=='host'&&(common.has(key)||animalLabels.test(key))?'role-'+r+'-'+key:key);
 }
 return out;
}
