import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import {translate,speechKeys,speechText,speechPhrase} from './dist/i18n.mjs';
import {BOARD,coordinates} from './dist/board.mjs';

test('extension settings, action labels, and cinematic labels are localized',()=>{
 const rows=[
 ['Spiel-Erweiterungen','Game expansions','Expansiones del juego'],
 ['Optional: beliebig kombinierbar. Ohne Erweiterungen spielt ihr wie bisher.','Optional: combine them however you like. Without expansions, the game plays as before.','Opcionales: combinadlas como queráis. Sin expansiones, se juega como antes.'],
 ['Wandernde Wände','Wandering walls','Paredes errantes'],
 ['Gelegentlich','Occasional','Ocasional'],
 ['Regelmäßig','Regular','Frecuente'],
 ['Chaos','Chaos','Caos'],
 ['Zwillingsgeister','Twin ghosts','Fantasmas gemelos'],
 ['Verzauberte Figuren','Enchanted figures','Figuras encantadas'],
 ['Entdeckt zwei Geister nacheinander.','Find two ghosts, one after the other.','Encontrad dos fantasmas, uno tras otro.'],
 ['Jede Figur bekommt eine besondere Fähigkeit.','Each figure gets a special ability.','Cada figura recibe una habilidad especial.'],
 ['Geist {n} von 2','Ghost {n} of 2','Fantasma {n} de 2'],
 ['Geist bewachen und stehen bleiben; länger halten zum Wiederholen','Guard the ghost and stay put; hold to repeat','Vigilar al fantasma y quedarse aquí; mantener pulsado para repetir'],
 ['✨ Zauberkraft','✨ Magic power','✨ Poder mágico'],
 ['Zauberkraft verbraucht','Magic power used','Poder mágico agotado'],
 ['Keine Zauberkraft in dieser Position möglich.','No magic power can be used from here.','No se puede utilizar el poder mágico desde aquí.'],
 ['Wählt eine Richtung für die Zauberkraft.','Choose a direction for the magic power.','Elegid una dirección para el poder mágico.'],
 ['Zauberkraft abbrechen','Cancel magic power','Cancelar poder mágico'],
 ['Zauberkraft Richtung {land}','Magic power towards {land}','Poder mágico hacia {land}'],
 ['Wände tauschen!','Swap the walls!','¡Intercambiad las paredes!'],
 ['Tauscht die beiden Wandteile auf dem Brett. Falls ihr sie bereits getauscht habt, prüft die Angaben.','Swap the two wall pieces on the board. If you have already swapped them, check the instructions.','Intercambiad las dos piezas de pared del tablero. Si ya lo habéis hecho, comprobad las indicaciones.'],
 ['{before} → {after}','{before} → {after}','{before} → {after}'],
 ['Wände getauscht – weiter','Walls swapped – continue','Paredes intercambiadas: continuar'],
 ['Wandtausch rückgängig machen!','Undo the wall swap!','¡Deshaced el intercambio de paredes!'],
 ['Tauscht diese beiden Wandteile wieder zurück.','Swap these two wall pieces back.','Volved a intercambiar estas dos piezas de pared.'],
 ['Wände zurückgetauscht – weiter','Walls restored – continue','Paredes restauradas: continuar'],
 ['Zwischen {a} und {b}','Between {a} and {b}','Entre {a} y {b}'],
 ['Die Wände wandern!','The walls are wandering!','¡Las paredes se mueven!'],
 ['Tauscht die Wände wie angesagt.','Swap the walls as announced.','Intercambiad las paredes según el anuncio.'],
 ['Ein zweiter Geist!','A second ghost!','¡Un segundo fantasma!'],
 ['Hubis Zwilling ist aufgetaucht.','Hubi’s twin has appeared.','Ha aparecido el gemelo de Hubi.'],
 ['Mäusezauber!','Mouse magic!','¡Magia de ratón!'],
 ['Eine kleine Maus mit großer Kraft.','A little mouse with great power.','Un ratoncito con un gran poder.'],
 ['Hasensprung!','Hare hop!','¡Salto de liebre!'],
 ['Mäuse dürfen zweimal durch eine bekannte Mauer oder ein Hasenfenster schlüpfen.','Mice can slip through a known wall or hare window twice.','Los ratones pueden atravesar dos veces un muro conocido o una ventana de liebre.'],
 ['Hasen wählen einmal pro Spiel: Wandsprung über eine bekannte blockierende Wand oder Doppelsprung durch zwei bekannte, passierbare Durchgänge. Nach dem Doppelsprung zu Zugbeginn ist noch ein normaler Schritt erlaubt. Geschlossene Zaubertüren bleiben gesperrt.','Hares choose once per game: jump over one known blocking wall or double jump through two known traversable passages. A double jump at the start of the turn permits one normal step afterwards. Closed magic doors remain blocked.','Las liebres eligen una vez por partida: saltar un muro conocido que las bloquea o saltar dos pasos conocidos transitables. Tras un salto doble al comienzo del turno pueden dar un paso normal. Las puertas mágicas cerradas siguen bloqueadas.'],
 ['Tauscht diese beiden Wandteile wieder zurück. Falls ihr sie bereits zurückgetauscht habt, prüft die Angaben.','Swap these two wall pieces back. If you have already restored them, check the instructions.','Volved a intercambiar estas dos piezas de pared. Si ya las habéis restaurado, comprobad las indicaciones.'],
 ['Mit einem Satz weiter!','Onward in one big leap!','¡Adelante de un gran salto!']
 ];
 for(const [de,en,es] of rows){
   assert.equal(translate(de,'de'),de);assert.equal(translate(de,'en'),en);assert.equal(translate(de,'es'),es);
   for(const localized of [en,es])assert.deepEqual(localized.match(/\{\w+\}/g),de.match(/\{\w+\}/g));
 }
});

test('extension vocabulary covers all events and unique animal/start-square names with no spoken coordinates',()=>{
 const keys=['extension-walls','extension-swap-first','extension-swap-second','extension-twin-start','extension-twin-hint','extension-twin-found','extension-twin-guard','extension-twin-moved','extension-twin-win','extension-mouse-power','extension-hare-power','extension-hare-wall',...BOARD.map((_,p)=>'extension-location-'+coordinates(p))];
 assert.deepEqual(speechKeys.filter(k=>k.startsWith('extension-')).sort(),keys.sort());
 for(const lang of ['de','en','es']){
   for(const key of keys){const phrase=speechPhrase(key,lang);assert.ok(phrase,lang+' '+key);assert.doesNotMatch(phrase,/\b[A-D][1-4]\b/);}
   const loc=keys.filter(k=>k.startsWith('extension-location-')).map(k=>speechPhrase(k,lang));
   assert.equal(new Set(loc).size,16);
   for(const phrase of loc)assert.doesNotMatch(phrase,/Du stehst|You are|Estás/);
 }
});

test('both wall locations form a single grammatical instruction in all languages',()=>{
 const keys=['extension-walls','extension-swap-first','extension-location-A1','and','extension-location-B1','extension-swap-second','extension-location-D3','and','extension-location-D4'];
 assert.equal(speechText(keys,'de'),'Oh! Die Zauberwände wandern. Tauscht zwei Wandteile auf dem Brett! Tauscht die Wand zwischen dem grünen Startfeld und der schwarzen Kröte nahe dem grünen Startfeld mit der Wand zwischen dem schwarzen Tausendfüßler nahe dem gelben Startfeld und dem gelben Startfeld.');
 assert.equal(speechText(keys,'en'),'Oh! The magic walls are wandering. Swap two wall pieces on the board! Swap the wall between the green start square and the black toad near the green start square with the wall between the black millipede near the yellow start square and the yellow start square.');
 assert.equal(speechText(keys,'es'),'¡Oh! Las paredes mágicas se mueven. ¡Intercambiad dos piezas de pared del tablero! Intercambiad la pared entre la casilla inicial verde y el sapo negro cerca de la casilla inicial verde con la pared entre el milpiés negro cerca de la casilla inicial amarilla y la casilla inicial amarilla.');
});

test('twin hints and enchanted moves combine with coordinate-free board clips',()=>{
 assert.equal(speechText(['extension-twin-hint','animal-white-owl'],'de'),'Ganz leise! Ich habe den Zwilling gesehen, bei einer weißen Eule.');
 assert.equal(speechText(['extension-twin-hint','animal-white-owl'],'en'),'Quietly now! I saw the twin beside a white owl.');
 assert.equal(speechText(['extension-twin-hint','animal-white-owl'],'es'),'¡Muy bajito! He visto al gemelo junto a una lechuza blanca.');
 assert.equal(speechText(['extension-mouse-power','pos-A1'],'en'),'Whoosh! The magic mouse slips through the wall. You are at the green start square.');
 assert.equal(speechText(['extension-hare-power','pos-A1'],'es'),'¡Hop, hop! La liebre mágica salta dos casillas. Estás en la casilla inicial verde.');
});
