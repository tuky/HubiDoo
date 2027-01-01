import {FIGURES,TYPES,key,newGame,act,correction,normalizeOptions,chaseLimit,powerDirections,powerMove,powerRemaining} from './engine.mjs?hubidoo-release=v0.5.4';
import {play,stop} from './audio.mjs?hubidoo-release=v0.5.4';
import {BOARD,BOARD_EDITION,LAND,location,locationKey} from './board.mjs?hubidoo-release=v0.5.4';
import {LANGUAGES,translate,speechText,playerName,posLabel,landLabel,phaseLabel} from './i18n.mjs?hubidoo-release=v0.5.4';
import {APP_RELEASE,attachUpdateControl} from './updates.mjs?hubidoo-release=v0.5.4';
import {SCENES,sceneFor,createCinematics} from './cinematics.mjs?hubidoo-release=v0.5.4';
import {freshHistory,restoreHistory,recordAction,undoAction,replayFrames,errorReport} from './history.mjs?hubidoo-release=v0.5.4';

const store='spukkompass-v1',historyStore='hubidoo-history-v1',swapStore='hubidoo-wall-swap-v1';
const screen=document.querySelector('#screen');
const version=APP_RELEASE;
let updateControl=null,state=null,history=null,selected=new Set(['green','red']),level=1,first='green',options=normalizeOptions({}),
 seedInput='',sound=true,effects=true,motion='full',previewScene='awake',lang='de',audioMode='ready',egg=0,mapOpen=false,fixOpen=false,familyOpen=false,historyOpen=false,busy=false,playing=false,gate=0,powerMode=false,powerChoice=null,swapAck=null,reverseSwap=null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tr=(s,vars={})=>translate(s,lang).replace(/\{(\w+)\}/g,(m,k)=>vars[k]??m);
const T=(s,vars)=>esc(tr(s,vars));
const cinema=createCinematics(document.querySelector('#cinematics'),{translate:tr});
function showEvent(keys){const id=sceneFor(keys);if(id)cinema.show(id,motion);else cinema.clear()}
window.addEventListener('keydown',e=>{if(e.key==='Escape')cinema.clear()});
const name=p=>playerName(p,lang);
const position=p=>posLabel(p,lang);
const land=d=>landLabel(d,lang);
const ended=()=>state&&['win','lost'].includes(state.phase);
const guarding=()=>state?.phase==='chase'&&state.players[state.turn].pos===state.ghost;
const frame=(text,keys=[],role='host')=>({text,keys,role});
const localized=f=>lang==='de'?f.text:(speechText(f.keys,lang)||tr(f.text));
// Replay is not a new physical action. After the swap has been confirmed,
 // never replay its imperative instructions (or display them as still due).
function withoutSwap(f){
 const start=f.keys.indexOf('extension-walls');if(start<0)return f;
 const end=f.keys.findIndex((k,i)=>i>start&&k.startsWith('figure-'));
 return {...f,keys:[...f.keys.slice(0,start),...f.keys.slice(end<0?f.keys.length:end)],text:f.text.replace(/Spuk! Tauscht das Wandteil zwischen [^.]+\. /,'')};
}
function beforeSwapHandoff(f){
 if(f.keys.at(-1)!=='next'||!f.keys.at(-2)?.startsWith('figure-'))return f;
 const keys=f.keys.slice(0,-2);return {...f,keys,text:speechText(keys,'de')};
}
function currentFrame(){
 const f=frame(state.notice,state.audio);
 return pendingSwap()?beforeSwapHandoff(f):withoutSwap(f);
}
const notice=()=>localized(currentFrame());
const speakerFor=s=>BOARD[s.players[s.turn].pos]?.type??'host';
const turnControls='[data-dir],#hint,[data-loc],#repeat,#fix,#undo,#power,#cancel-power,#confirm-power,#swap-ack,#swap-repeat';
const extensionActive=()=>state?.options?.wanderingWalls&&state.options.wanderingWalls!=='off'||state?.options?.enchantedFigures||state?.options?.twinGhost;
const swapKey=swap=>JSON.stringify([state?.seed,swap]);
function currentSwap(){
 const sw=state?.wallSwap;
 return sw&&sw.turn===state.turns&&Array.isArray(sw.edges)&&sw.edges.length===2&&sw.edges.every(k=>k in state.walls)&&sw.before?.length===2?sw:null
}
function pendingSwap(){
 if(reverseSwap&&reverseSwap.seed===state?.seed)return reverseSwap;
 const sw=currentSwap();
 return sw&&swapAck!==swapKey(sw)?{edges:sw.edges,before:sw.before,after:sw.edges.map(k=>state.walls[k]),reverse:false}:null
}
function saveSwap(){try{localStorage.setItem(swapStore,JSON.stringify({ack:swapAck,reverse:reverseSwap}))}catch{}}
function powerEnabled(){return !!state?.options?.enchantedFigures}
function validPowers(){return powerEnabled()&&!ended()?powerDirections(state):[]}
function powerSpent(){return !powerRemaining(state)}
const powerName=mode=>mode==='double'?'Doppelsprung':mode==='single'?'Wandsprung':'Durchschlüpfen';
function swapPosition(p){return position(p)}
// The visible result always identifies the actor (not the next player) and
// the exact physical destination. The history contains the pre-action state.
function lastMovement(){
 const e=history?.entries?.at(-1);if(!e||!['move','power'].includes(e.action.type))return null;
 const from=e.before.players.find(p=>p.id===e.player),to=state.players.find(p=>p.id===e.player);
 if(!from||!to)return null;return {from,to,power:e.action.type==='power'};
}
function movementPanel(){
 const m=lastMovement();if(!m)return '';
 const {from,to,power}=m;
 return `<div class="move-result" style="--actor:${esc(to.color)}"><strong>${esc(name(to))}${power?' · ✨':''}</strong><span>${from.pos===to.pos?T('Bleibt auf {position}',{position:position(to.pos)}):T('{from} → {to}',{from:position(from.pos),to:position(to.pos)})}</span></div>`;
}
function swapPanel(){
 const sw=pendingSwap();if(!sw)return '';
 return `<aside class="wall-swap" role="status"><h2>🧱 ${T(sw.reverse?'Wandtausch rückgängig machen!':'Wände tauschen!')}</h2>
 <p>${T('Nur die zwei markierten Wandteile tauschen. Alle Figuren bleiben auf ihren Feldern.')}</p>
 ${!sw.reverse?movementPanel():''}
 <p class="swap-orientation">🌊 ${T('Meer')} ↑ · ${T('Grünes Startfeld oben links')}</p>
 <div class="map swap-map" aria-label="${T('Brettübersicht')}">${grid(sw)}</div>
 <ol>${sw.edges.map((k,i)=>{const [a,b]=k.split('-').map(Number);return `<li><strong>${T('Zwischen {a} und {b}',{a:swapPosition(a),b:swapPosition(b)})}</strong><span>${T('{before} → {after}',{before:tr(TYPES[sw.before[i]]),after:tr(TYPES[sw.after[i]])})}</span></li>`}).join('')}</ol>
 <p>${T('Prüft die beiden Wandteile und die Positionen aller Figuren auf eurem Brett.')}</p>
 <div class="swap-positions">${state.players.map(q=>`<span style="--actor:${esc(q.color)}">${esc(name(q))} · ${esc(position(q.pos))}</span>`).join('')}</div>
 <div class="row swap-controls"><button class="quiet" id="swap-repeat">${T('🔊 Wiederholen')}</button><button class="quiet" id="swap-skip" ${playing?'':'disabled'}>${T('⏭ Ansage überspringen')}</button></div>
 <button id="swap-ack" class="primary" ${busy?'disabled':''}>${T(sw.reverse?'Wände zurückgetauscht – weiter':'Wände getauscht – weiter')}</button></aside>`
}
function powerPanel(){
 if(!powerEnabled()||ended())return '';
 const dirs=validPowers(),spent=powerSpent(),kind=state.players[state.turn].kind;
 if(powerMode&&powerChoice&&dirs.includes(powerChoice)){
  const p=state.players[state.turn],move=powerMove(state,powerChoice),dest=move.dest;
  return `<div class="power-panel power-confirm"><strong>${esc(name(p))} · ${T(powerName(move.mode))}</strong><p>${T('{from} → {to}',{from:position(p.pos),to:position(dest)})}</p><p>${T('Verbleibend nach dem Einsatz: {n}',{n:powerRemaining(state)-1})}</p><button class="primary" id="confirm-power">${T('Jetzt zaubern')}</button><button class="quiet" id="cancel-power">${T('Zauberkraft abbrechen')}</button></div>`
 }
 return `<div class="power-panel"><small class="power-remaining">${T('{n} von {max} Zauberkräften übrig',{n:powerRemaining(state),max:kind==='mouse'?2:1})}</small>${powerMode?`<strong>${T('Wählt eine Richtung für die Zauberkraft.')}</strong><small>${T(kind==='mouse'?'Mäuse dürfen zweimal durch eine bekannte Mauer oder ein Hasenfenster schlüpfen.':'Hasen wählen einmal pro Spiel: Wandsprung über eine bekannte blockierende Wand oder Doppelsprung durch zwei bekannte, passierbare Durchgänge. Nach dem Doppelsprung zu Zugbeginn ist noch ein normaler Schritt erlaubt. Geschlossene Zaubertüren bleiben gesperrt.')}</small><button class="quiet" id="cancel-power">${T('Zauberkraft abbrechen')}</button>`:`<button id="power" class="quiet" ${spent||!dirs.length?'disabled':''} aria-pressed="false">${T(spent?'Zauberkraft verbraucht':'✨ Zauberkraft')}</button>${!spent&&!dirs.length?`<small>${T('Keine Zauberkraft in dieser Position möglich.')}</small>`:''}`}</div>`
}


window.addEventListener('spuk-audio',e=>{audioMode=e.detail;voiceButton()});
function lockControls(){
 const language=document.querySelector('#language');if(language)language.disabled=busy;
 if(!state)return;
 const pending=pendingSwap(),dirs=validPowers();
 screen.querySelectorAll(turnControls).forEach(b=>{b.disabled=busy||(!!pending&&b.matches('[data-dir],#hint,#power,#cancel-power,#fix,#undo'))||(ended()&&b.matches('[data-dir],#hint,#fix,#power,#cancel-power'))||(b.dataset.loc&&!state.players.some(p=>p.id===b.dataset.loc))||(b.id==='undo'&&!history?.entries.length)||(b.id==='power'&&(powerSpent()||!dirs.length))||(powerMode&&b.matches('#hint'))||(powerMode&&b.dataset.dir&&(!dirs.includes(b.dataset.dir)||!!powerChoice))});
 for(const skip of screen.querySelectorAll('#skip,#swap-skip'))skip.disabled=!playing;
 const hint=screen.querySelector('.action-hint');if(hint)hint.textContent=tr(busy?'Kurz warten …':guarding()?'Kurzer Druck: Bewachen · lang halten: Ansage wiederholen':'Kurzer Druck: Tipp · lang halten: Ansage wiederholen');
}
function cancelSpeech(){cinema.clear();playing=false;stop();lockControls()}
function clearGate(){cinema.clear();gate++;busy=false;playing=false;stop();lockControls()}
try{
 const saved=JSON.parse(localStorage.getItem(store)||'null');
 if(saved?.v===1&&saved.players?.length>=2&&saved.walls)state=saved;
 sound=localStorage.getItem('spuk-sound')!=='off';
 effects=localStorage.getItem('hubidoo-effects')!=='off';
 const mp=localStorage.getItem('hubidoo-motion');if(['full','reduced','off'].includes(mp))motion=mp;
 const pref=localStorage.getItem('hubidoo-lang');if(LANGUAGES.some(x=>x.id===pref))lang=pref;
 if(state){history=restoreHistory(localStorage.getItem(historyStore),state);const sw=JSON.parse(localStorage.getItem(swapStore)||'null');swapAck=sw?.ack??null;reverseSwap=sw?.reverse?.seed===state.seed?sw.reverse:null;}
}catch{if(state)history=freshHistory(state)}
function save(){
 try{
  if(state){history=restoreHistory(history,state);localStorage.setItem(store,JSON.stringify(state));localStorage.setItem(historyStore,JSON.stringify(history))}
  else{localStorage.removeItem(store);localStorage.removeItem(historyStore)}
 }catch{}
}
function preference(key,value){try{localStorage.setItem(key,value)}catch{}}
if(state&&state.boardEdition!==BOARD_EDITION){
 state.boardEdition=BOARD_EDITION;const p=state.players[state.turn];
 state.notice=ended()?(state.phase==='win'?'Gemeinsam gewonnen!':'Mitternacht!'):'Weiter geht’s. '+p.name+' ist dran.';
 state.audio=ended()?[state.phase]:['figure-'+p.id,'next'];history=freshHistory(state);save()
}
function replay(){
 if(!state||busy)return;
 const sw=pendingSwap();
 if(sw){
  const [a,b]=sw.edges[0].split('-').map(Number),[c,d]=sw.edges[1].split('-').map(Number),loc=p=>'extension-location-'+'ABCD'[Math.floor(p/4)]+(p%4+1);
  // Only repeat the physical swap, not the preceding move or next turn.
  const keys=['extension-walls','extension-swap-first',loc(a),'and',loc(b),'extension-swap-second',loc(c),'and',loc(d)];
  speakFrames([frame(speechText(keys,'de'),keys)],true);return;
 }
 speakFrames(replayFrames(history,state).map(withoutSwap),true)
}
function speakFrames(frames,force=false,pause=350){
 if(!state){
  if(sound||force){const f=frames[0];if(f)Promise.resolve(play(f.keys,localized(f),{lang,role:f.role,effects})).catch(()=>{})}
  return
 }
 const token=++gate;busy=true;playing=sound||force;lockControls();
 (async()=>{
  try{
   for(const f of frames){if(token!==gate||!playing)break;await play(f.keys,localized(f),{lang,role:f.role,effects})}
  }catch(e){console.warn('HubiDoo audio',e)}
  finally{
   if(token===gate){playing=false;lockControls();setTimeout(()=>{if(token===gate){busy=false;lockControls()}},pause)}
  }
 })()
}
function speak(t,keys=[],force=false,pause=350,role='host'){speakFrames([frame(t,keys,role)],force,pause)}
function voiceButton(){
 const b=document.querySelector('#voice');if(!b)return;
 b.textContent=tr(sound?(audioMode==='fallback'?'🔊 Gerät':audioMode==='clips'?'🔊 Clips':'🔊 Ton'):'🔇 Stumm');
 b.setAttribute('aria-pressed',String(sound));b.title=tr(sound?(audioMode==='fallback'?'Gerätestimme als Ausweichlösung':audioMode==='clips'?'Vorproduzierte Sprachclips':'Ton aktiv'):'Ton aus')
}
function header(){
 document.documentElement.lang=lang;
 document.querySelector('#egg small').textContent=tr('DEIN GEHEIMER SPIELLEITER');
 const sel=document.querySelector('#language');sel.innerHTML=LANGUAGES.map(x=>`<option value="${esc(x.id)}" ${lang===x.id?'selected':''}>${esc(x.label)}</option>`).join('');
 sel.setAttribute('aria-label',tr('Sprache'));sel.title=tr('Sprache');sel.disabled=busy;
 document.querySelector('footer').textContent=tr('Unabhängiger Spielbegleiter · eigene Mechanik & Ansagen')+' · '+version;
 const help=document.querySelector('#update-help');if(help)help.textContent=tr('Update-Hilfe');updateControl?.refreshLabels();
 voiceButton()
}
document.querySelector('#language').onchange=e=>{if(busy)return;cinema.clear();lang=LANGUAGES.some(x=>x.id===e.target.value)?e.target.value:'de';audioMode='ready';preference('hubidoo-lang',lang);render()};
document.querySelector('#voice').onclick=()=>{
 sound=!sound;preference('spuk-sound',sound?'on':'off');voiceButton();
 if(sound&&state&&!busy){if(pendingSwap())replay();else{const f=currentFrame();speak(f.text,f.keys)}}else if(!sound)cancelSpeech()
};
document.querySelector('#egg').onclick=()=>{
 if(!busy&&++egg%5===0){
  const jokes=['Ganz leise! jemand hat heimlich Käse im Schrank versteckt.','Schnarch! Selbst ein Gespenst braucht eine Pause.','Ich wollte einen Witz über Mauern erzählen, aber der kommt nicht durch.'];
  const n=(egg/5-1)%jokes.length,f=frame(jokes[n],['egg-'+(n+1)]);
  toast(localized(f));speakFrames([f])
 }
};
function toast(text){const b=document.querySelector('#toast');if(b)b.textContent=text}
function configSelect(field,label,values){
 return `<label class="setting-row"><span>${T(label)}</span><select data-option="${field}">${values.map(([k,v])=>`<option value="${k}" ${options[field]===k?'selected':''}>${T(v)}</option>`).join('')}</select></label>`
}
function effectSetting(){
 return `<label class="effect-check"><input id="effects" type="checkbox" ${effects?'checked':''}> ${T('Geräusche und Tierbegrüßungen')}</label>`
}
function motionSetting(){
 const choices=[['full','Kino'],['reduced','Ruhig'],['off','Aus']];
 return `<label class="setting-row"><span>${T('Spuk-Animationen')}</span><select id="motion">${choices.map(([v,l])=>`<option value="${v}" ${motion===v?'selected':''}>${T(l)}</option>`).join('')}</select></label>
 <div class="setting-row"><label for="scene-preview">${T('Vorschau')}</label><select id="scene-preview">${Object.entries(SCENES).map(([v,d])=>`<option value="${v}" ${previewScene===v?'selected':''}>${T(d.title)}${v==='lost'?' · '+T('Spielende'):''}</option>`).join('')}</select></div>
 <button id="preview-cinema" class="quiet" ${motion==='off'?'disabled':''}>${T('Animation ausprobieren')}</button>`
}
function bindEffects(){
 const e=document.querySelector('#effects');if(e)e.onchange=()=>{effects=e.checked;preference('hubidoo-effects',effects?'on':'off')};
 const m=document.querySelector('#motion'),p=document.querySelector('#scene-preview'),b=document.querySelector('#preview-cinema');
 if(m)m.onchange=()=>{motion=m.value;preference('hubidoo-motion',motion);if(b)b.disabled=motion==='off';if(motion==='off')cinema.clear()};
 if(p)p.onchange=()=>previewScene=p.value;
 if(b)b.onclick=()=>{if(!busy)cinema.show(previewScene,motion)};
}
function levelNote(){
 const limit=chaseLimit({level,options});const n=Number.isFinite(limit)?limit:null;
 if(level===1)return tr('Eine Tür · kein Zeitlimit');
 if(level===2)return n===null?tr('Zwei Türen · kein Zeitlimit'):tr('Zwei Türen · {n} Jagdzüge',{n});
 return n===null?tr('Drei Türen · kein Zeitlimit'):tr('Drei Türen · {n} Jagdzüge',{n});
}
function startSetup(){
 clearGate();state=null;history=null;powerMode=false;powerChoice=null;swapAck=null;reverseSwap=null;saveSwap();mapOpen=false;fixOpen=false;historyOpen=false;seedInput='';save();render()
}
function setup(){
 screen.innerHTML=`<section class="card"><span class="eyebrow">${T('Ein neues Abenteuer')}</span><h1>${T('Wer traut sich hinein?')}</h1>
 <p>${T('Legt das leere Brett vor euch: Grün oben links, Rot oben rechts. Sortiert die Wandteile. Die App hält die Karte geheim und sagt euch, welches Teil ihr steckt.')}</p>
 <h2>${T('1. Figuren auswählen')}</h2><div class="figs">${FIGURES.map(p=>`<button class="figure" data-id="${p.id}" style="--color:${p.color}" aria-pressed="${selected.has(p.id)}"><span>${p.icon}</span><span>${esc(name(p))}<small>${T('Start:')} ${esc(position(p.pos))}</small></span></button>`).join('')}</div>
 <h2>${T('2. Wer beginnt?')}</h2><select id="first" style="width:100%">${FIGURES.filter(p=>selected.has(p.id)).map(p=>`<option value="${p.id}" ${first===p.id?'selected':''}>${esc(name(p))}</option>`).join('')}</select>
 <h2>${T('3. Schwierigkeit')}</h2><div class="row">${[1,2,3].map(n=>`<button data-level="${n}" aria-pressed="${level===n}" ${level===n?'style="border-color:var(--gold)"':''}>${T(['Gemütlich','Mutig','Gruselig'][n-1])}</button>`).join('')}</div><p class="note" id="level-note">${esc(levelNote())}</p>
 <details id="family-settings" class="details parent-details" ${familyOpen?'open':''}><summary>${T('Familien-Einstellungen')}</summary><p class="note">${T('Die drei Standardstufen bleiben unverändert, wenn ihr nichts anpasst.')}</p>
 ${configSelect('hintHelp','Tipps',[['default','Standard'],['more','Mehr Hilfe'],['less','Weniger Hilfe']])}
 ${configSelect('ghostSpeed','Hubis Tempo',[['default','Standard'],['slow','Langsamer'],['fast','Schneller']])}
 ${configSelect('timeMode','Zeitdruck',[['default','Standard'],['relaxed','Entspannt'],['none','Ohne Zeitlimit']])}
 ${effectSetting()}${motionSetting()}<label for="seed-input" class="seed-label">${T('Karten-ID (optional)')}</label><input id="seed-input" class="seed-input" type="text" maxlength="8" autocomplete="off" spellcheck="false" placeholder="a1b2c3d4" aria-describedby="seed-note" value="${esc(seedInput)}"><p id="seed-note" class="note">${T('Leer lassen für eine zufällige Karte. Acht Hex-Zeichen aus einem Fehlerbericht starten dieselbe Karte.')}</p></details>
 <section class="extensions"><h2>✨ ${T('Spiel-Erweiterungen')}</h2><p class="note">${T('Optional: beliebig kombinierbar. Ohne Erweiterungen spielt ihr wie bisher.')}</p>
 ${configSelect('wanderingWalls','Wandernde Wände',[['off','Aus'],['occasional','Gelegentlich'],['regular','Regelmäßig'],['chaos','Chaos']])}<p class="note">${T('Alle 9, 6 oder 3 abgeschlossenen Züge können zwei bekannte Wände ihre Plätze tauschen, wenn das Haus lösbar bleibt.')}</p>
 <label class="effect-check"><input type="checkbox" data-extension="twinGhost" ${options.twinGhost?'checked':''}><span><strong>${T('Zwillingsgeister')}</strong><small>${T('Entdeckt zwei Geister nacheinander.')} ${T('Für die zweite Jagd beginnt die Zeit von vorne.')}</small></span></label>
 <label class="effect-check"><input type="checkbox" data-extension="enchantedFigures" ${options.enchantedFigures?'checked':''}><span><strong>${T('Verzauberte Figuren')}</strong><small>${T('Jede Figur bekommt eine besondere Fähigkeit.')} ${T('Mäuse dürfen zweimal durch eine bekannte Mauer oder ein Hasenfenster schlüpfen.')} ${T('Hasen wählen einmal pro Spiel: Wandsprung über eine bekannte blockierende Wand oder Doppelsprung durch zwei bekannte, passierbare Durchgänge. Nach dem Doppelsprung zu Zugbeginn ist noch ein normaler Schritt erlaubt. Geschlossene Zaubertüren bleiben gesperrt.')}</small></span></label></section>
 <button id="start" class="primary">${T('Spukhaus öffnen')}</button><div id="toast" role="status"></div>
 <details class="details"><summary>${T('So passt es zum Brett')}</summary>${T('Brettprofil: Neuauflage 24999, geprüft anhand der Aufbauabbildung der offiziellen Anleitung. Grün oben links, Rot oben rechts. Meer oben, Wald rechts, Berge unten und Dorf links. Der Kompass nutzt Tierbilder und Startfelder. Die Spielregeln und Ansagen sind eine eigenständige Variante, keine exakte Firmware-Kopie. Die App verwendet keine Originalaufnahmen.')}</details></section>`;
 screen.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{selected.has(b.dataset.id)?selected.delete(b.dataset.id):selected.add(b.dataset.id);if(!selected.has(first))first=[...selected][0]??'';setup()});
 document.querySelector('#first').onchange=e=>first=e.target.value;
 screen.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{level=Number(b.dataset.level);setup()});
 document.querySelector('#family-settings').ontoggle=e=>familyOpen=e.target.open;
 screen.querySelectorAll('[data-option]').forEach(b=>b.onchange=()=>{options=normalizeOptions({...options,[b.dataset.option]:b.value});document.querySelector('#level-note').textContent=levelNote()});
 screen.querySelectorAll('[data-extension]').forEach(b=>b.onchange=()=>{options=normalizeOptions({...options,[b.dataset.extension]:b.checked})});
 bindEffects();
 document.querySelector('#seed-input').oninput=e=>seedInput=e.target.value.trim();
 document.querySelector('#start').onclick=()=>{
  try{
   if(seedInput&&!/^[0-9a-f]{8}$/i.test(seedInput)){familyOpen=true;document.querySelector('#family-settings').open=true;document.querySelector('#seed-input').focus();toast(tr('Karten-ID muss aus genau acht Hex-Zeichen bestehen.'));return}
   const seed=seedInput?parseInt(seedInput,16):crypto.getRandomValues(new Uint32Array(1))[0];state=newGame({seed,level,ids:[...selected],first,options});history=freshHistory(state);save();render();showEvent(state.audio);speak(state.notice,state.audio)
  }catch(e){toast(tr(e.message));speak(e.message)}
 }
}
function grid(swap=null){
 let out='';for(let y=0;y<7;y++)for(let x=0;x<7;x++){
 if(x%2&&y%2){out+='<span></span>';continue}
 if(x%2===0&&y%2===0){
  const p=y/2*4+x/2,corner=FIGURES.find(q=>q.pos===p),animal=BOARD[p];
  out+=`<div class="room animal-room" ${corner?'style="border:1px solid '+corner.color+'"':''} aria-label="${esc(position(p))}" title="${esc(position(p))}"><span class="animal ${animal.shade}">${animal.icon}</span><span class="animal-label">${corner?T(animal.corner.color):T(animal.colorName)}</span><div class="tokens">${state.players.filter(q=>q.pos===p).map(q=>`<span class="token" style="background:${esc(q.color)}" title="${esc(name(q))}"></span>`).join('')}${state.seenGhost&&state.ghost===p?'👻':''}</div></div>`
 }else{
  let a,b;if(x%2){a=y/2*4+(x-1)/2;b=a+1}else{a=(y-1)/2*4+x/2;b=a+4}
  const k=key(a,b),marked=swap?.edges.indexOf(k)??-1,t=marked>=0?swap.before[marked]:state.known.includes(k)?state.walls[k]:'unknown';
  const sym={open:'·',wall:'▰',mouse:'◉',hare:'⌒',door:state.opened.includes(k)?'🔓':'🔒',unknown:'?'}[t];
  out+=`<div class="edge ${t} ${marked>=0?'swap-mark mark-'+(marked+1):''}" title="${esc(position(a))} / ${esc(position(b))}: ${T(TYPES[t]||'Unbekannt')}">${marked>=0?marked+1:sym}</div>`
 }
 }return out
}
function actionLabel(entry){
 const a=entry.action;
 if(a.type==='power')return a.mode?tr(powerName(a.mode))+' · '+land(a.dir):tr('Zauberkraft Richtung {land}',{land:land(a.dir)});
 if(a.type==='move')return tr('Bewegung Richtung {land}',{land:land(a.dir)});
 if(a.type==='hint')return tr('Tipp / Wachen');
 if(a.type==='correction')return tr('Position korrigiert');
 return tr('Aktion')
}
function timeline(){
 const entries=history?.entries??[];
 return entries.length?`<p class="note">${T('Letzte {n} Aktionen',{n:entries.length})}</p><ol reversed class="history-list">${entries.slice().reverse().map(e=>`<li><strong>${esc(name(e.player))} · ${esc(actionLabel(e))}</strong><div>${esc(localized(e.frame))}</div></li>`).join('')}</ol>`:`<p class="note">${T('Noch keine Zug-Historie.')}</p>`
}
function exportHistory(){
 if(!state||!confirm(tr('Fehlerbericht herunterladen? Enthält die geheime Karte und den Spielstand.')))return;
 const data=errorReport(history,state,version),url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=document.createElement('a');
 a.href=url;a.download='hubidoo-'+state.seed.toString(16).padStart(8,'0')+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast(tr('Fehlerbericht gespeichert.'))
}
function render(){
 header();if(!state){setup();return}
 history=restoreHistory(history,state);const p=state.players[state.turn],done=ended(),guard=guarding(),limit=chaseLimit(state),pending=pendingSwap();if(done||!validPowers().length||pendingSwap()){powerMode=false;powerChoice=null}
 screen.innerHTML=`<section class="play-card" style="--color:${esc(p.color)}">
 <div class="play-top"><span class="eyebrow">${esc(phaseLabel(state.phase,lang))}</span><span class="badge">🔑 ${state.opened.length} / ${state.level}</span>${state.options?.twinGhost&&state.phase==='chase'?'<span class="badge">👻 '+T('Geist {n} von 2',{n:state.ghostStage??1})+'</span>':''}${Number.isFinite(limit)&&state.phase==='chase'?'<span class="badge">'+T('Noch {n} Züge',{n:Math.max(0,limit-state.chaseTurns)})+'</span>':''}</div>
 <div class="active-player">${done?(state.phase==='win'?T('🎉 Gemeinsam gewonnen!'):T('👻 Bis zum nächsten Mal!')):pending?T('Erst das Brett abgleichen, dann geht es weiter.'):`<span class="active-icon">${p.icon}</span><strong>${esc(name(p))}</strong><span>${T('ist dran')}</span>`}</div>
 <div class="team compass-team" role="group" aria-label="${T('Position der Figuren abfragen')}">${FIGURES.map(q=>{const on=state.players.find(v=>v.id===q.id);return `<button data-loc="${q.id}" style="--color:${q.color}" ${on?'':'disabled'} class="team-key ${q.id===p.id&&!done&&!pending?'selected':''}" aria-label="${T(on?'{player}, Position ansagen':'{player} spielt nicht mit',{player:name(q)})}"><span>${q.icon}</span><small>${esc(name(q))}</small></button>`}).join('')}</div>
 ${swapPanel()}
 ${!pending&&extensionActive()?movementPanel():''}
 <div ${pending?'hidden':''} class="compass-shell ${powerMode?'power-mode':''}"><div class="compass" aria-label="${T('Richtung wählen')}">${[['N','north','↑'],['W','west','←'],['E','east','→'],['S','south','↓']].map(([d,c,a])=>`<button class="dir ${c}" data-dir="${d}" aria-label="${T(powerMode?'Zauberkraft Richtung {land}':'Richtung {land}',{land:land(d)})}" ${done?'disabled':''}><span class="land-icon">${LAND[d].icon}</span><small>${a} ${esc(land(d))}</small>${powerMode&&validPowers().includes(d)?`<small class="power-direction">${T(powerName(powerMove(state,d).mode))}</small>`:''}</button>`).join('')}
 <button class="center" id="hint" aria-label="${T(guard?(state.options?.twinGhost?'Geist bewachen und stehen bleiben; länger halten zum Wiederholen':'Hubi bewachen und stehen bleiben; länger halten zum Wiederholen'):'Tier um Tipp bitten; länger halten zum Wiederholen')}" ${done?'disabled':''}>?<small>${T(guard?(state.options?.twinGhost&&state.ghostStage===2?'Zwilling bewachen':'Wachen'):'Tipp')}</small></button></div></div>
 ${pending?'':powerPanel()}<div class="action-hint"></div><p class="notice play-notice" role="status" aria-live="polite">${esc(notice())}</p><div id="toast" role="status"></div>
 <div class="utility"><button id="repeat" class="quiet">${T('🔊 Wiederholen')}</button><button id="skip" class="quiet" disabled>${T('⏭ Ansage überspringen')}</button><button id="undo" class="quiet" ${history.entries.length?'':'disabled'}>↶ ${T('Rückgängig')}</button><button id="map-toggle" class="quiet" aria-expanded="${mapOpen}">🗺️ ${T(mapOpen?'Plan ausblenden':'Spielplan')}</button><button id="new" class="quiet">${T('Neues Spiel')}</button></div></section>
 <section id="map-panel" class="card" ${mapOpen?'':'hidden'}><h2>${T('Entdeckte Räume')}</h2><p class="note">${T('Grün oben links · Neuauflage 24999. Unbekannte Wände bleiben verborgen.')}</p><div class="map" aria-label="${T('Brettübersicht')}">${grid()}</div>
 <div class="map-legend">${T('? Unbekannt · · Durchgang · ▰ Mauer · ◉ Mauseloch · ⌒ Hasenfenster · 🔒/🔓 Zaubertür')}</div>
 <div class="team">${state.players.map(q=>`<div class="badge" style="border-left:4px solid ${esc(q.color)}">${q.icon} ${esc(name(q))} · ${esc(position(q.pos))}</div>`).join('')}</div>
 <details id="fix-panel" class="details" ${fixOpen?'open':''}><summary>${T('Spielstand korrigieren')}</summary><p>${T('Wenn die physische Figur versehentlich falsch steht, kannst du hier die gespeicherte Position ändern.')}</p>
 <select id="fix-id">${state.players.map(q=>`<option value="${q.id}">${esc(name(q))}</option>`).join('')}</select> <select id="fix-pos">${Array.from({length:16},(_,i)=>`<option value="${i}">${esc(position(i))}</option>`).join('')}</select><button id="fix">${T('Übernehmen')}</button></details>
 <p class="note">${T('Karten-ID: {seed}',{seed:state.seed.toString(16).padStart(8,'0')})}</p></section>
 <details id="history-panel" class="card parent-panel" ${historyOpen?'open':''}><summary>${T('Für Eltern: Spielverlauf')}</summary><div>${timeline()}
 ${effectSetting()}${motionSetting()}<p class="note">${T('Karten-ID: {seed}',{seed:state.seed.toString(16).padStart(8,'0')})}</p><p class="note">${T('Enthält geheime Wände und Hubis Position – nur für Erwachsene.')}</p><button id="export" class="quiet">${T('Fehlerbericht speichern')}</button></div></details>`;

 const apply=a=>{
  if(busy||done||pendingSwap())return;
  if(a.type==='power'&&!validPowers().includes(a.dir))return;
  powerMode=false;powerChoice=null;
  const before=state,role=speakerFor(before),turn=before.turn;
  const after=act(before,a),f=frame(after.notice,after.audio,role);
  history=recordAction(history,before,after,a,f);state=after;busy=true;save();render();showEvent(f.keys);
  speakFrames([pendingSwap()?beforeSwapHandoff(f):f],false,state.turn===turn?350:650)
 };
 screen.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>{if(busy||pendingSwap())return;if(powerMode){if(validPowers().includes(b.dataset.dir)){powerChoice=b.dataset.dir;render()}}else apply({type:'move',dir:b.dataset.dir})});
 const power=document.querySelector('#power');if(power)power.onclick=()=>{if(!busy&&!pendingSwap()&&validPowers().length){powerMode=true;powerChoice=null;render()}};
 const cancel=document.querySelector('#cancel-power');if(cancel)cancel.onclick=()=>{powerMode=false;powerChoice=null;render()};
 const confirmPower=document.querySelector('#confirm-power');if(confirmPower)confirmPower.onclick=()=>{if(!busy&&powerChoice){const move=powerMove(state,powerChoice);if(move)apply({type:'power',dir:powerChoice,mode:move.mode})}};
 const ack=document.querySelector('#swap-ack');if(ack)ack.onclick=()=>{if(busy||!pendingSwap())return;if(reverseSwap){reverseSwap=null}else{const sw=currentSwap();if(sw)swapAck=swapKey(sw)}saveSwap();busy=true;render();const p=state.players[state.turn];speak(p.name+' ist dran.',['figure-'+p.id,'next'],false,650)};
 const swapReplay=document.querySelector('#swap-repeat');if(swapReplay)swapReplay.onclick=replay;
 const swapSkip=document.querySelector('#swap-skip');if(swapSkip)swapSkip.onclick=()=>{if(playing)cancelSpeech()};
 const hint=document.querySelector('#hint');let timer,held=false;
 hint.onpointerdown=()=>{if(busy)return;held=false;timer=setTimeout(()=>{held=true;replay()},650)};
 hint.onpointerup=hint.onpointercancel=hint.onpointerleave=()=>clearTimeout(timer);
 hint.onclick=()=>{if(!busy&&!held&&!powerMode)apply({type:'hint'});held=false};
 document.querySelector('#skip').onclick=()=>{if(playing)cancelSpeech()};
 document.querySelector('#repeat').onclick=replay;
 document.querySelector('#undo').onclick=()=>{
  if(busy||pendingSwap()||!history.entries.length||!confirm(tr('Letzte Aktion wirklich rückgängig machen? Stellt auch die Figuren und Wandteile auf dem Brett zurück.')))return;
  const result=undoAction(history,state);if(!result)return;
  const sw=currentSwap();
  if(sw&&sw.edges.every(k=>state.walls[k]!==result.state.walls[k])){
   reverseSwap={seed:state.seed,edges:sw.edges,before:sw.edges.map(k=>state.walls[k]),after:sw.edges.map(k=>result.state.walls[k]),reverse:true};swapAck=null;
  }
  clearGate();powerMode=false;powerChoice=null;state=result.state;history=result.history;
  const restored=currentSwap();if(restored)swapAck=swapKey(restored);saveSwap();save();render();toast(tr('Letzte Aktion rückgängig gemacht.'))
 };
 document.querySelector('#map-toggle').onclick=()=>{
  mapOpen=!mapOpen;document.querySelector('#map-panel').hidden=!mapOpen;
  const b=document.querySelector('#map-toggle');b.setAttribute('aria-expanded',String(mapOpen));b.textContent='🗺️ '+tr(mapOpen?'Plan ausblenden':'Spielplan')
 };
 document.querySelector('#new').onclick=()=>{
  if(done||confirm(tr('Dieses Spiel wirklich beenden und neu beginnen?'))){
   selected=new Set(state.players.map(q=>q.id));first=state.players[0].id;level=state.level;options=normalizeOptions(state.options??{});startSetup()
  }
 };
 screen.querySelectorAll('[data-loc]').forEach(b=>b.onclick=()=>{
  const q=state.players.find(q=>q.id===b.dataset.loc);if(!q||busy)return;
  const f=frame(q.name+' steht '+location(q.pos)+'.',['figure-'+q.id,locationKey(q.pos)]);toast(localized(f));speakFrames([f])
 });
 document.querySelector('#fix-panel').ontoggle=e=>fixOpen=e.target.open;
 document.querySelector('#fix-id').onchange=e=>document.querySelector('#fix-pos').value=state.players.find(q=>q.id===e.target.value).pos;
 document.querySelector('#fix-pos').value=state.players[0].pos;
 document.querySelector('#fix').onclick=()=>{
  if(done||busy||pendingSwap())return;
  const id=document.querySelector('#fix-id').value,pos=Number(document.querySelector('#fix-pos').value),before=state;
  const after=correction(before,id,pos),f=frame(after.notice,after.audio);
  history=recordAction(history,before,after,{type:'correction',id,pos},f,{includeReplay:false});state=after;busy=true;save();render();speakFrames([f])
 };
 document.querySelector('#history-panel').ontoggle=e=>historyOpen=e.target.open;
 document.querySelector('#export').onclick=exportHistory;
 bindEffects();
 lockControls()
}
render();
updateControl=attachUpdateControl({button:document.querySelector('#check-update'),status:document.querySelector('#update-status'),translate:tr,canReload:()=>!busy&&!pendingSwap()});
