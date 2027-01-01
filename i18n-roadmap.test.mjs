import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { readFileSync, statSync } from 'node:fs';
import { LANGUAGES,translate,playerName,posLabel,locationText,landLabel,phaseLabel,speechKeys,speechText,speechPhrase,languageLocale } from './dist/i18n.mjs';
import {BOARD,positionLabel} from './dist/board.mjs';
import {newGame,act} from './dist/engine.mjs';
const dir=new URL('./dist/audio-locales/',import.meta.url);
const base=JSON.parse(readFileSync(new URL('./dist/audio/manifest.json',import.meta.url)));
// Role-specific German narration builds on the same baseline IDs; locale sprites need only baseline keys.
const baselineKeys=Object.keys(base).filter(k=>!k.startsWith('role-')&&!k.startsWith('fx-'));
test('all three UI languages and English/Spanish dynamic board labels',()=>{
 assert.deepEqual(LANGUAGES.map(l=>l.id),['de','en','es']);assert.equal(languageLocale('es'),'es-ES');assert.equal(translate('Rückgängig','de'),'Rückgängig');assert.equal(translate('Rückgängig','en'),'Undo');assert.equal(translate('Rückgängig','es'),'Deshacer');assert.equal(translate('Noch {n} Züge','en'),'{n} turns left');
 assert.equal(playerName({id:'red'},'en'),'Red mouse');assert.equal(playerName({id:'red'},'es'),'Ratón rojo');assert.equal(posLabel(0,'en'),'Green start square');assert.equal(posLabel(1,'es'),'Milpiés negro · esquina verde');assert.equal(posLabel(1,'de'),positionLabel(1));assert.equal(landLabel('N','en'),'Sea');assert.equal(phaseLabel('chase','es'),'Perseguir al fantasma');
 for(let i=0;i<16;i++)for(const lang of ['en','es'])assert.ok(posLabel(i,lang)&&locationText(i,lang));
});
test('English and Spanish have localized captions for every baseline phrase, including coordinate-free legacy position IDs',()=>{
 for(const k of baselineKeys)for(const lang of ['en','es']){assert.ok(speechKeys.includes(k),`Missing key ${k}`);assert.ok(speechPhrase(k,lang),`Missing ${lang}: ${k}`);assert.doesNotMatch(speechPhrase(k,lang),/\b[A-D][1-4]\b|\b(?:Grüner Hase|Zaubertür|Mauseloch|Tausendfüßler|Gespenst)\b/u);}
 assert.equal(speechPhrase('room-B2','en'),speechPhrase('pos-B2','en'));assert.equal(speechPhrase('room-B2','es'),speechPhrase('pos-B2','es'));
 assert.equal(speechText(['hint-door','animal-black-toad','and','animal-white-owl','figure-red','next'],'en'),'Quietly now! The next magic door is between a black toad and a white owl. Red mouse. It’s your turn now!');
 assert.equal(speechText(['hint-door','animal-black-toad','and','animal-white-owl','figure-red','next'],'es'),'¡Muy bajito! La siguiente puerta mágica está entre un sapo negro y una lechuza blanca. Ratón rojo. ¡Ahora te toca!');
});
test('localized sprite manifest covers every baseline key with bounded, valid segment metadata and aliased legacy positions',()=>{
 const m=JSON.parse(readFileSync(new URL('manifest.json',dir)));for(const lang of ['en','es']){
 const groups=new Map();for(const key of baselineKeys){const v=m[lang][key];assert.ok(v,`${lang} missing ${key}`);assert.match(v.file,new RegExp(`^${lang}-(?:extension-(?:hare-wall-)?)?\\d{2}\\.mp3$`));assert.ok(v.start>=0&&v.duration>.2&&v.start+v.duration<=16.001);assert.ok(statSync(new URL(v.file,dir)).size<=75*1024);if(key.startsWith('room-'))assert.deepEqual(v,m[lang]['pos-'+key.slice(5)]);else{if(!groups.has(v.file))groups.set(v.file,[]);groups.get(v.file).push(v)}}
 for(const vs of groups.values()){vs.sort((a,b)=>a.start-b.start);let end=0;for(const x of vs){assert.ok(x.start>=end-.00001);end=x.start+x.duration;}}
 }
});
test('new game and real move captions remain localized across action events',()=>{
 let s=newGame({seed:345,level:2,ids:['green','red'],first:'green'});
 for(let i=0;i<100&&!['win','lost'].includes(s.phase);i++){
 for(const lang of ['en','es']){const phrase=speechText(s.audio,lang);assert.ok(phrase,`${lang} missing caption`);assert.doesNotMatch(phrase,/\b[A-D][1-4]\b|\b(?:Zaubertür|Gespenst|Mauseloch|Tausendfüßler|Grüner Hase)\b/u);}
 s=act(s,i%3===0?{type:'hint'}:{type:'move',dir:['N','S','E','W'][i%4]});
 }
});
