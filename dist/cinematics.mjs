// Pure selection: only announced public events can create a scene. No map data.
export const SCENES = Object.freeze({
  begin:       {title:'Auf ins Spukhaus!', sub:'Ein neues Abenteuer beginnt.', art:'house', ms:2100, tone:'violet'},
  door:        {title:'Zaubertür entdeckt!', sub:'Das ist etwas Besonderes.', art:'door', ms:2200, tone:'gold'},
  open:        {title:'Die Tür ist offen!', sub:'Zusammen habt ihr es geschafft.', art:'open', ms:2200, tone:'gold'},
  awake:       {title:'Hubi ist erwacht!', sub:'Jetzt beginnt die Geisterjagd.', art:'awake', ms:2800, tone:'violet'},
  found:       {title:'Da ist Hubi!', sub:'Holt Verstärkung!', art:'found', ms:2300, tone:'mint'},
  escape:      {title:'Huuui!', sub:'Hubi ist weitergezogen.', art:'escape', ms:1900, tone:'violet'},
  sunset:      {title:'Die Sonne geht unter', sub:'Im Spukhaus wird es dunkel.', art:'sunset', ms:2300, tone:'amber'},
  stars:       {title:'Die ersten Sterne!', sub:'Die Nacht ist da.', art:'stars', ms:2200, tone:'blue'},
  soon:        {title:'Bald Mitternacht!', sub:'Haltet zusammen!', art:'clock', ms:2300, tone:'amber'},
  midnight:    {title:'Mitternacht!', sub:'Ihr habt noch Zeit. Nur Mut!', art:'clock', ms:2500, tone:'blue'},
  win:         {title:'Hubi geschnappt!', sub:'Ihr seid ein großartiges Team!', art:'win', ms:3300, tone:'gold'},
  walls:       {title:'Die Wände wandern!', sub:'Tauscht die Wände wie angesagt.', art:'walls', ms:2500, tone:'gold'},
  twin:        {title:'Ein zweiter Geist!', sub:'Hubis Zwilling ist aufgetaucht.', art:'twin', ms:2800, tone:'mint'},
  mouse:       {title:'Mäusezauber!', sub:'Eine kleine Maus mit großer Kraft.', art:'mouse', ms:2100, tone:'violet'},
  hare:        {title:'Hasensprung!', sub:'Mit einem Satz weiter!', art:'hare', ms:2100, tone:'mint'},
  lost:        {title:'Mitternacht!', sub:'Beim nächsten Abenteuer klappt’s!', art:'lost', ms:3000, tone:'blue'},
});
// Choose the most important event when a single action announces several.
// Opening the final door is a unique combined scene. A discovered door is
// shown only once, not every time somebody tries a known doorway.
export function sceneFor(keys=[]){
  const has=k=>keys.includes(k);
  if(has('win')||has('extension-twin-win'))return 'win';
  if(has('lost'))return 'lost';
  if(has('ghost-awake'))return 'awake';
  if(has('extension-twin-start'))return 'twin';
  if(has('ghost-found')||has('extension-twin-found'))return 'found';
  if(has('door-open'))return 'open';
  if(has('insert')&&has('wall-door'))return 'door';
  // The actual ghost movement is already announced; no hidden location leaks.
  if(has('night-soon'))return 'soon';
  if(has('night-midnight-easy'))return 'midnight';
  if(has('night-stars'))return 'stars';
  if(has('night-sunset'))return 'sunset';
  if(has('ghost-moved')||has('extension-twin-moved'))return 'escape';
  if(has('extension-walls'))return 'walls';
  if(has('extension-mouse-power'))return 'mouse';
  if(has('extension-hare-power')||has('extension-hare-wall'))return 'hare';
  if(has('begin'))return 'begin';
  return null;
}
const ghost=(cls='')=>`<g class="cine-ghost ${cls}"><path d="M-48 38V-9C-48-45-24-64 0-64S48-45 48-9V38Q35 59 20 40 6 62-8 42-22 60-36 40-48 50-48 38Z" fill="#effdff" stroke="#b4eafc" stroke-width="3"/><ellipse cx="-16" cy="-15" rx="8" ry="10" fill="#273554"/><ellipse cx="16" cy="-15" rx="8" ry="10" fill="#273554"/><path d="M-7 7Q0 15 7 7" fill="none" stroke="#273554" stroke-width="4" stroke-linecap="round"/><circle cx="-28" cy="2" r="5" fill="#ffd2e6"/><circle cx="28" cy="2" r="5" fill="#ffd2e6"/></g>`;
const door=(opened=false)=>`<g class="cine-door-frame"><path d="M107 202V88a73 73 0 0 1 146 0v114Z" fill="#211e37" stroke="#f9ce87" stroke-width="7"/><path d="M119 202V88a61 61 0 0 1 122 0v114" fill="#784c91" stroke="#c6abd7" stroke-width="3"/><path class="cine-portal" d="M123 201V88a57 57 0 0 1 114 0v113Z" fill="#fff1b1"/>${opened?'<path class="cine-door-left" d="M110 202V90Q114 44 179 28V202Z" fill="#8b537b" stroke="#d7acb4" stroke-width="3"/><path class="cine-door-right" d="M180 28Q247 44 250 90V202H180Z" fill="#8b537b" stroke="#d7acb4" stroke-width="3"/>':'<path d="M126 202V90a54 54 0 0 1 108 0v112Z" fill="#74527c" stroke="#d7acb4" stroke-width="3"/><path d="M152 65V201M180 41V201M208 65V201" stroke="#b1859c" opacity=".8" stroke-width="3"/><path d="M180 97a10 10 0 0 0-5 19l-4 17h18l-4-17a10 10 0 0 0-5-19" fill="#fff0a1"/>'}</g>`;
const house=()=>`<g class="cine-house"><path d="M57 202V119L101 71l48 48v83M126 202V78L180 26l55 52v124M219 202v-83l46-48 44 48v83Z" fill="#232b4b" stroke="#7582b5" stroke-width="3" stroke-linejoin="round"/><path d="M48 124 101 62l53 62M115 82 180 19l65 63M213 124l52-62 54 62" fill="none" stroke="#aaa9d9" stroke-width="5" stroke-linecap="round"/><g class="cine-windows" fill="#ffe6a5"><rect x="84" y="132" width="33" height="42" rx="14"/><rect x="164" y="80" width="32" height="34" rx="15"/><rect x="248" y="132" width="33" height="42" rx="14"/></g><path d="M162 201v-42a18 18 0 0 1 36 0v42" fill="#101831" stroke="#c7b9d1" stroke-width="3"/><path d="M60 202h248" stroke="#9c9ad0" stroke-width="4" stroke-linecap="round"/></g>`;
const landscape=()=>`<path d="M0 192Q60 139 124 189 200 148 259 192 306 160 360 177V245H0Z" fill="#292946"/><path d="M0 211Q75 185 147 214 223 181 360 207V245H0Z" fill="#161f36"/>`;
const stars=()=>Array.from({length:15},(_,i)=>`<circle class="cine-star" style="--i:${i}" cx="${25+(i*83)%315}" cy="${16+(i*47)%120}" r="${i%3+1.6}" fill="${i%2?'#fffbd9':'#b8e4ff'}"/>`).join('');
const key=()=>`<g class="cine-key"><circle cx="-18" cy="0" r="19" fill="none" stroke="#fff2a1" stroke-width="11"/><path d="M1 0h62v19H47V7H31V0" stroke="#fff2a1" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>`;
const clock=()=>`<g class="cine-clock"><circle cx="180" cy="118" r="83" fill="#252b48" stroke="#eed8a8" stroke-width="7"/><circle cx="180" cy="118" r="68" fill="#fcf0ce" stroke="#a58bb8" stroke-width="3"/>${Array.from({length:12},(_,i)=>`<path d="M180 57V65" transform="rotate(${i*30} 180 118)" stroke="#535572" stroke-width="4" stroke-linecap="round"/>`).join('')}<path d="M180 118V77" stroke="#434c67" stroke-width="9" stroke-linecap="round"/><path class="cine-minute" d="M180 118V64" stroke="#895371" stroke-width="5" stroke-linecap="round"/><circle cx="180" cy="118" r="6" fill="#535572"/></g>`;
function confetti(){return Array.from({length:24},(_,i)=>{const a=i*Math.PI*2/24,r=94+(i%4)*22;return `<rect class="cine-confetti" style="--x:${Math.round(Math.cos(a)*r)}px;--y:${Math.round(Math.sin(a)*r)}px;--r:${i*41}deg;--i:${i%5}" x="176" y="113" width="${5+i%4}" height="${10+i%6}" rx="2" fill="${['#f5d485','#a8f4d0','#cfbaff','#ffabba'][i%4]}"/>`}).join('')}
const animal=(x,kind,color)=>`<g class="cine-friend" transform="translate(${x} 165)"><ellipse cx="0" cy="19" rx="30" ry="19" fill="${color}"/><circle cy="-9" r="25" fill="${color}"/>${kind==='hare'?'<ellipse cx="-13" cy="-42" rx="9" ry="25" fill="'+color+'"/><ellipse cx="13" cy="-42" rx="9" ry="25" fill="'+color+'"/>':'<circle cx="-20" cy="-28" r="15" fill="'+color+'"/><circle cx="20" cy="-28" r="15" fill="'+color+'"/>'}<circle cx="-8" cy="-11" r="3" fill="#182a43"/><circle cx="8" cy="-11" r="3" fill="#182a43"/><path d="M-5 0Q0 6 5 0" stroke="#182a43" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
// All extension illustrations are symbolic, never a depiction of actual wall types or positions.
const stone=(color)=>`<g stroke="#e1c4d2" stroke-width="3" stroke-linejoin="round"><path d="M-48 54V-53H48V54Z" fill="${color}"/><path d="M-48-17H48M-48 19H48M-6-53v36M18-17v36M-16 19v35" fill="none" opacity=".8"/><path d="M-52 54H52M-52-53H52" stroke="#fae3c2" stroke-width="6" stroke-linecap="round"/></g>`;
const spark=(x,y,n)=>`<g transform="translate(${x} ${y})"><path class="cine-power-spark" style="--i:${n}" d="M0-12Q2-2 12 0 2 2 0 12-2 2-12 0-2-2 0-12Z" fill="#fff2b1"/></g>`;
export function sceneArt(id){
 const sky=`<circle class="cine-halo" cx="180" cy="115" r="83" fill="currentColor" opacity=".12"/>`;
 let art='';switch(id){
  case 'begin':art=stars()+`<circle cx="270" cy="54" r="30" fill="#fbe0ad"/>`+landscape()+house();break;
  case 'door':art=stars()+door()+`<g transform="translate(180 102)">${key()}</g>`;break;
  case 'open':art=stars()+door(true)+`<g transform="translate(180 110)">${key()}</g>`;break;
  case 'awake':art=stars()+door(true)+`<g transform="translate(180 112)">${ghost('cine-rise')}</g>`;break;
  case 'found':art=stars()+`<circle class="cine-ring" cx="180" cy="113" r="77" fill="none" stroke="#b5fbe1" stroke-width="4"/><g transform="translate(180 112)">${ghost('cine-pop')}</g>`+animal(85,'hare','#9bdbb7');break;
  case 'escape':art=stars()+`<g class="cine-trails" stroke="#c7caff" fill="none" stroke-width="7" stroke-linecap="round"><path d="M28 148Q74 134 114 148"/><path d="M18 105Q58 91 103 105"/><path d="M49 183Q93 170 128 181"/></g><g transform="translate(180 113)">${ghost('cine-fly')}</g>`;break;
  case 'sunset':art=`<circle class="cine-sun" cx="180" cy="100" r="43" fill="#ffbf80"/>`+landscape()+`<path d="M146 173v-56l34-34 34 34v56" fill="#242741"/><path d="M140 118 180 77l40 41" fill="none" stroke="#9896ba" stroke-width="4"/><rect x="173" y="121" width="14" height="23" rx="4" fill="#ffe2a1"/>`;break;
  case 'stars':art=stars()+`<path class="cine-moon" d="M210 27a65 65 0 1 0 54 99A60 60 0 0 1 210 27Z" fill="#fff0ba"/>`+landscape();break;
  case 'soon':case 'midnight':art=stars()+clock();break;
  case 'win':art=stars()+confetti()+`<g transform="translate(180 104)">${ghost('cine-pop')}</g>`+animal(80,'hare','#a5dabb')+animal(280,'mouse','#f5b5bc')+`<path class="cine-heart" d="M180 205C164 188 130 175 130 151c0-25 34-32 50-9 16-23 50-16 50 9 0 24-34 37-50 54Z" fill="#ffd997" stroke="#fff2c3" stroke-width="3"/>`;break;
  case 'walls':art=stars()+`<g class="cine-swap-arc" fill="none" stroke="#f9d984" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M92 44Q180-10 268 44l-22-2m22 2-5-21"/><path d="M268 196Q180 250 92 196l22 2m-22-2 5 21"/></g><g transform="translate(180 120)"><g class="cine-swap-left">${stone("#8f729d")}</g><g class="cine-swap-right">${stone("#578aa0")}</g></g>`+spark(180,42,1)+spark(180,194,3);break;
  case 'twin':art=stars()+`<g transform="translate(124 122) scale(.85)">${ghost('cine-pop')}</g><g transform="translate(240 118) scale(.83)">${ghost('cine-twin')}</g>`+spark(178,45,1)+spark(310,86,3)+spark(43,84,2);break;
  case 'mouse':art=stars()+`<g transform="translate(180 117)"><circle class="cine-power-aura" r="77" fill="#d5b6ff" opacity=".18" stroke="#e9cdff" stroke-width="4"/><g class="cine-mouse-rise"><g transform="translate(0 -15) scale(1.45) translate(0 -165)">${animal(0,'mouse','#f5b5bc')}</g></g></g>`+spark(73,119,1)+spark(282,110,2)+spark(237,35,3)+spark(115,43,4);break;
  case 'hare':art=stars()+`<path class="cine-hop-trail" d="M76 183Q180-17 284 183" stroke="#b2f3dc" stroke-width="5" stroke-dasharray="6 13" stroke-linecap="round" fill="none"/><g transform="translate(180 146)"><g class="cine-hare-leap"><g transform="translate(0 -165)">${animal(0,'hare','#a5dabb')}</g></g></g><ellipse cx="284" cy="204" rx="41" ry="8" fill="#b2f3dc" opacity=".2"/>`+spark(105,60,2)+spark(257,61,3);break;
  case 'lost':art=stars()+clock()+`<g transform="translate(255 148) scale(.57)">${ghost('cine-goodbye')}</g>`;break;
  default:return '';
 }
 return `<svg class="cine-art" viewBox="0 0 360 245" aria-hidden="true" focusable="false">${sky}${art}</svg>`;
}
// A single short-lived, dismissible overlay. Never changes the game state.
export function createCinematics(root,{translate=x=>x,durationFactor=1}={}){
 let timer=0,token=0;const clear=()=>{token++;clearTimeout(timer);root.hidden=true;root.replaceChildren();delete root.dataset.scene};
 function show(id,mode='full'){
  clear();const scene=SCENES[id];if(!scene||mode==='off')return false;
  const mine=token, reduced=mode==='reduced'||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  root.dataset.scene=id;root.dataset.tone=scene.tone;root.dataset.motion=reduced?'reduced':'full';
  const card=document.createElement('div');card.className='cine-card';card.innerHTML=sceneArt(id);
  const title=document.createElement('strong');title.className='cine-title';title.textContent=translate(scene.title);
  const subtitle=document.createElement('span');subtitle.className='cine-subtitle';subtitle.textContent=translate(scene.sub);
  const dismiss=document.createElement('button');dismiss.type='button';dismiss.className='cine-dismiss';dismiss.textContent=translate('Weiter');dismiss.setAttribute('aria-label',translate('Animation schließen'));
  card.append(title,subtitle,dismiss);root.append(card);root.hidden=false;
  timer=setTimeout(()=>{if(mine===token)clear()},Math.round((reduced?Math.min(scene.ms,1500):scene.ms)*durationFactor));
  return true;
 }
 // Tap consumes just this tap; never forwards it to the compass beneath.
 root.addEventListener('click',clear);return {show,clear};
}
