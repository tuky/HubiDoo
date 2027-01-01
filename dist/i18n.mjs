// Independent, hand-translated app and narration vocabularies. No original-game text or recordings.
import {BOARD,LAND,positionLabel,location,coordinates} from './board.mjs?hubidoo-release=v0.5.4';
export const LANGUAGES=Object.freeze([{id:'de',label:'Deutsch',locale:'de-DE'},{id:'en',label:'English',locale:'en-US'},{id:'es',label:'Español',locale:'es-ES'}].map(Object.freeze));
export const languageLocale=lang=>LANGUAGES.find(l=>l.id===lang)?.locale||'de-DE';
const rows=[
 ['Kurz warten …','Just a moment …','Un momento …'],
 ['Kurzer Druck: Bewachen · lang halten: Ansage wiederholen','Tap: guard · hold: repeat announcement','Tocar: vigilar · mantener: repetir anuncio'],
 ['Kurzer Druck: Tipp · lang halten: Ansage wiederholen','Tap: hint · hold: repeat announcement','Tocar: pista · mantener: repetir anuncio'],
 ['Gemeinsam gewonnen!','You won together!','¡Habéis ganado juntos!'],
 ['Mitternacht!','Midnight!','¡Medianoche!'],
 ['Weiter geht’s.','Let’s keep going.','¡Sigamos!'],
 ['ist dran.','it’s your turn.','es tu turno.'],
 ['ist dran','is up','tiene el turno'],
 ['🔊 Gerät','🔊 Device voice','🔊 Voz del dispositivo'],
 ['🔊 Clips','🔊 Recorded voice','🔊 Voz grabada'],
 ['🔊 Ton','🔊 Sound','🔊 Sonido'],
 ['🔇 Stumm','🔇 Muted','🔇 Silencio'],
 ['Gerätestimme als Ausweichlösung','Device voice as a fallback','Voz del dispositivo como alternativa'],
 ['Vorproduzierte Sprachclips','Pre-recorded voice clips','Clips de voz pregrabados'],
 ['Ton aktiv','Sound on','Sonido activado'],
 ['Ton aus','Sound off','Sonido desactivado'],
 ['Ganz leise! jemand hat heimlich Käse im Schrank versteckt.','Very quietly! Someone has hidden cheese in the cupboard.','¡Muy bajito! Alguien ha escondido queso en el armario.'],
 ['Schnarch! Selbst ein Gespenst braucht eine Pause.','Zzz! Even a ghost needs a break.','¡Zzz! Hasta un fantasma necesita descansar.'],
 ['Ich wollte einen Witz über Mauern erzählen, aber der kommt nicht durch.','I tried telling a joke about walls, but it just couldn’t get through.','Quise contar un chiste sobre muros, pero no pudo pasar.'],
 ['Ein neues Abenteuer','A new adventure','Una nueva aventura'],
 ['Wer traut sich hinein?','Who dares to go inside?','¿Quién se atreve a entrar?'],
 ['Legt das leere Brett vor euch: Grün oben links, Rot oben rechts. Sortiert die Wandteile. Die App hält die Karte geheim und sagt euch, welches Teil ihr steckt.','Set the empty board in front of you: green at the top left, red at the top right. Sort the wall pieces. The app keeps the map secret and tells you which piece to place.','Colocad el tablero vacío: verde arriba a la izquierda, rojo arriba a la derecha. Ordenad las piezas de pared. La aplicación guarda el mapa en secreto y os dice qué pieza colocar.'],
 ['1. Figuren auswählen','1. Choose figures','1. Elegid las figuras'],
 ['Start: ','Start: ','Inicio: '],
 ['2. Wer beginnt?','2. Who goes first?','2. ¿Quién empieza?'],
 ['3. Schwierigkeit','3. Difficulty','3. Dificultad'],
 ['Gemütlich','Easy','Tranquilo'],['Mutig','Brave','Valiente'],['Gruselig','Spooky','Escalofriante'],
 ['Eine Tür · kein Zeitlimit','One door · no time limit','Una puerta · sin límite de tiempo'],
 ['Zwei Türen · 64 Jagdzüge','Two doors · 64 chase turns','Dos puertas · 64 turnos de persecución'],
 ['Drei Türen · 48 Jagdzüge','Three doors · 48 chase turns','Tres puertas · 48 turnos de persecución'],
 ['Spukhaus öffnen','Open the haunted house','Abrid la casa encantada'],
 ['So passt es zum Brett','How it fits your board','Cómo usar vuestro tablero'],
 ['Brettprofil: Neuauflage 24999, geprüft anhand der Aufbauabbildung der offiziellen Anleitung. Grün oben links, Rot oben rechts. Meer oben, Wald rechts, Berge unten und Dorf links. Der Kompass nutzt Tierbilder und Startfelder. Die Spielregeln und Ansagen sind eine eigenständige Variante, keine exakte Firmware-Kopie. Die App verwendet keine Originalaufnahmen.','Board profile: edition 24999, checked against the setup picture in the official instructions. Green top left, red top right. Sea at the top, forest to the right, mountains at the bottom, village to the left. The compass uses animal pictures and start squares. Rules and announcements form an independent variant, not an exact firmware copy. The app contains no original recordings.','Perfil del tablero: edición 24999, comprobada con la ilustración de montaje de las instrucciones oficiales. Verde arriba a la izquierda, rojo arriba a la derecha. Mar arriba, bosque a la derecha, montañas abajo y pueblo a la izquierda. La brújula utiliza imágenes de animales y casillas iniciales. Las reglas y anuncios son una variante independiente, no una copia exacta del firmware. La aplicación no contiene grabaciones originales.'],
 ['Unbekannt','Unknown','Desconocido'],['Freier Durchgang','Open passage','Paso libre'],['Mauer','Wall','Muro'],['Mauseloch','Mouse hole','Agujero de ratón'],['Hasenfenster','Hare window','Ventana de liebre'],['Zaubertür','Magic door','Puerta mágica'],
 ['Schlüssel suchen','Find the keys','Buscar las llaves'],['Geisterjagd','Ghost chase','Perseguir al fantasma'],['Geschafft!','You did it!','¡Lo lograsteis!'],['Mitternacht','Midnight','Medianoche'],
 ['Noch %s Züge','%s turns left','Quedan %s turnos'],['Noch ','Turns left: ','Quedan '],[' Züge',' turns',' turnos'],
 ['🎉 Gemeinsam gewonnen!','🎉 You won together!','🎉 ¡Habéis ganado juntos!'],['👻 Bis zum nächsten Mal!','👻 See you next time!','👻 ¡Hasta la próxima!'],
 ['Position der Figuren abfragen','Ask where the figures are','Consultar la posición de las figuras'],[', Position ansagen',', announce position',', anunciar posición'],[' spielt nicht mit',' is not playing',' no juega'],['Richtung wählen','Choose a direction','Elegir dirección'],['Richtung ','Towards ','Hacia '],['Hubi bewachen und stehen bleiben','Guard Hubi and stay put','Vigilar a Hubi y quedarse aquí'],['Tier um Tipp bitten','Ask the animal for a hint','Pedir una pista al animal'],['; länger halten zum Wiederholen','; hold to repeat','; mantener pulsado para repetir'],
 ['Wachen','Guard','Vigilar'],['Tipp','Hint','Pista'],['🔊 Wiederholen','🔊 Repeat','🔊 Repetir'],['⏭ Ansage überspringen','⏭ Skip announcement','⏭ Saltar anuncio'],['Plan ausblenden','Hide map','Ocultar plano'],['Spielplan','Map','Plano'],['Neues Spiel','New game','Nueva partida'],['Entdeckte Räume','Discovered rooms','Habitaciones descubiertas'],['Grün oben links · Neuauflage 24999. Unbekannte Wände bleiben verborgen.','Green at the top left · edition 24999. Unknown walls stay hidden.','Verde arriba a la izquierda · edición 24999. Las paredes desconocidas quedan ocultas.'],['Brettübersicht','Board overview','Vista del tablero'],['? Unbekannt · · Durchgang · ▰ Mauer · ◉ Mauseloch · ⌒ Hasenfenster · 🔒/🔓 Zaubertür','? Unknown · · passage · ▰ wall · ◉ mouse hole · ⌒ hare window · 🔒/🔓 magic door','? Desconocido · · paso · ▰ muro · ◉ agujero de ratón · ⌒ ventana de liebre · 🔒/🔓 puerta mágica'],
 ['Spielstand korrigieren','Correct game state','Corregir partida'],['Wenn die physische Figur versehentlich falsch steht, kannst du hier die gespeicherte Position ändern.','If the physical figure is in the wrong place, change its saved position here.','Si la figura física está en el lugar equivocado, cambia aquí su posición guardada.'],['Übernehmen','Apply','Aplicar'],['Karten-ID: ','Map ID: ','ID del mapa: '],['Dieses Spiel wirklich beenden und neu beginnen?','End this game and start a new one?','¿Terminar esta partida y empezar otra?'],
 ['Grüner Hase','Green hare','Liebre verde'],['Rote Maus','Red mouse','Ratón rojo'],['Gelbe Maus','Yellow mouse','Ratón amarillo'],['Blauer Hase','Blue hare','Liebre azul'],['Meer','Sea','Mar'],['Wald','Forest','Bosque'],['Berge','Mountains','Montañas'],['Dorf','Village','Pueblo'],['weiß','white','blanco'],['schwarz','black','negro'],['Sprache','Language','Idioma'],['DEIN GEHEIMER SPIELLEITER','YOUR SECRET GAME MASTER','TU GUÍA SECRETO DE JUEGO'],['Privater, unabhängiger Spielbegleiter · eigene Mechanik & Ansagen · ','Private, independent game companion · original rules & announcements · ','Acompañante de juego privado e independiente · mecánica y anuncios propios · '],['Unabhängiger Spielbegleiter · eigene Mechanik & Ansagen · ','Independent game companion · own rules & narration · ','Acompañante de juego independiente · mecánica y anuncios propios · '],
 ['Wählt mindestens eine Maus und einen Hasen.','Choose at least one mouse and one hare.','Elegid al menos un ratón y una liebre.'],['Keine Karte gefunden','Could not generate a map','No se pudo generar un plano'],['Inventar','Inventory','Inventario'],
 ['Familien-Einstellungen','Family settings','Ajustes familiares'],['Die drei Standardstufen bleiben unverändert, wenn ihr nichts anpasst.','The three default levels stay unchanged unless you customise them.','Los tres niveles estándar no cambian si no ajustáis nada.'],['Tipps','Hints','Pistas'],['Standard','Default','Estándar'],['Mehr Hilfe','More help','Más ayuda'],['Weniger Hilfe','Less help','Menos ayuda'],['Hubis Tempo','Hubi’s speed','Velocidad de Hubi'],['Langsamer','Slower','Más lento'],['Schneller','Faster','Más rápido'],['Zeitdruck','Time pressure','Presión de tiempo'],['Entspannt','Relaxed','Relajado'],['Ohne Zeitlimit','No time limit','Sin límite de tiempo'],['Geräusche und Tierstimmen','Sound effects and animal voices','Efectos y voces de animales'],['An','On','Activado'],['Aus','Off','Desactivado'],['Noch {n} Züge','{n} turns left','Quedan {n} turnos'],['Zwei Türen · {n} Jagdzüge','Two doors · {n} chase turns','Dos puertas · {n} turnos de persecución'],['Drei Türen · {n} Jagdzüge','Three doors · {n} chase turns','Tres puertas · {n} turnos de persecución'],['Zwei Türen · kein Zeitlimit','Two doors · no time limit','Dos puertas · sin límite de tiempo'],['Drei Türen · kein Zeitlimit','Three doors · no time limit','Tres puertas · sin límite de tiempo'],['Rückgängig','Undo','Deshacer'],['Letzte Aktion wirklich rückgängig machen? Stellt auch die Figuren und Wandteile auf dem Brett zurück.','Undo the last action? Move the figures and wall pieces back on the physical board too.','¿Deshacer la última acción? Volved a colocar también las figuras y las piezas de pared en el tablero físico.'],['Letzte Aktion rückgängig gemacht.','Last action undone.','Última acción deshecha.'],['Für Eltern: Spielverlauf','For parents: game history','Para madres y padres: historial'],['Keine Aktionen aufgezeichnet.','No actions recorded.','No hay acciones registradas.'],['Letzte {n} Aktionen','Last {n} actions','Últimas {n} acciones'],['Aktion','Action','Acción'],['Bewegung Richtung {land}','Move towards {land}','Mover hacia {land}'],['Tipp / Wachen','Hint / Guard','Pista / Vigilar'],['Position korrigiert','Position corrected','Posición corregida'],['{player}, Position ansagen','{player}, announce position','{player}, anunciar posición'],['{player} spielt nicht mit','{player} is not playing','{player} no juega'],['Richtung {land}','Towards {land}','Hacia {land}'],['Hubi bewachen und stehen bleiben; länger halten zum Wiederholen','Guard Hubi and stay put; hold to repeat','Vigilar a Hubi y quedarse aquí; mantener pulsado para repetir'],['Tier um Tipp bitten; länger halten zum Wiederholen','Ask the animal for a hint; hold to repeat','Pedir una pista al animal; mantener pulsado para repetir'],['Karten-ID: {seed}','Map ID: {seed}','ID del mapa: {seed}'],['Fehlerbericht speichern','Save bug report','Guardar informe de error'],['Enthält geheime Wände und Hubis Position – nur für Erwachsene.','Contains hidden walls and Hubi’s position — adults only.','Contiene paredes secretas y la posición de Hubi; solo para personas adultas.'],['Fehlerbericht herunterladen? Enthält die geheime Karte und den Spielstand.','Download the bug report? It includes the secret map and game state.','¿Descargar el informe de error? Incluye el mapa secreto y el estado de la partida.'],['Fehlerbericht gespeichert.','Bug report saved.','Informe de error guardado.'],['Spielstand wiederhergestellt.','Game state restored.','Partida restaurada.'],['Unabhängiger Spielbegleiter · eigene Mechanik & Ansagen','Independent game companion · own rules & narration','Acompañante de juego independiente · mecánica y anuncios propios'],['Noch keine Zug-Historie.','No turn history yet.','Aún no hay historial de turnos.'],['Start:','Start:','Inicio:'],
 ['Geräusche und Tierbegrüßungen','Sound effects and animal greetings','Efectos y saludos de los animales'],['Karten-ID (optional)','Map ID (optional)','ID del mapa (opcional)'],['Leer lassen für eine zufällige Karte. Acht Hex-Zeichen aus einem Fehlerbericht starten dieselbe Karte.','Leave blank for a random map. Enter the eight hexadecimal characters from a bug report to start the same map.','Dejadlo vacío para un mapa aleatorio. Introducid los ocho caracteres hexadecimales de un informe de error para iniciar el mismo mapa.'],['Karten-ID muss aus genau acht Hex-Zeichen bestehen.','The map ID must contain exactly eight hexadecimal characters.','El ID del mapa debe tener exactamente ocho caracteres hexadecimales.'],
 // Cinematic overlays and independent visual preferences.
 ["Nach Updates suchen", "Check for updates", "Buscar actualizaciones"],
 ["Update-Hilfe", "Update help", "Ayuda de actualización"],
 ["Neue Version ist bereit.", "A new version is ready.", "Hay una nueva versión disponible."],
 ["Neue Version laden", "Load new version", "Cargar nueva versión"],
 ["Suche nach Updates …", "Checking for updates …", "Buscando actualizaciones …"],
 ["Update wird geladen …", "Downloading update …", "Descargando actualización …"],
 ["Diese Version ist aktuell.", "This version is up to date.", "Esta versión está actualizada."],
 ["Update wird geprüft. Öffne bei Bedarf die Update-Hilfe.", "Checking update. Open update help if needed.", "Comprobando actualización. Abre la ayuda si es necesario."],
 ["Update-Prüfung nicht möglich. Bitte online erneut versuchen.", "Unable to check for updates. Try again online.", "No se pudo buscar actualizaciones. Inténtalo en línea."],
 ["Bitte warte, bis die Ansage endet.", "Please wait for the announcement to finish.", "Espera a que termine el anuncio."],
 ["Spuk-Animationen", "Spooky animations", "Animaciones fantasmales"],
 ["Kino", "Cinema", "Cine"],
 ["Ruhig", "Gentle", "Suave"],
 ["Vorschau", "Preview", "Vista previa"],
 ["Animation ausprobieren", "Try an animation", "Probar animación"],
 ["Animation schließen", "Dismiss animation", "Cerrar animación"],
 ["Weiter", "Continue", "Continuar"],
 ["Spielende", "Game over", "Fin de partida"],
 ["Auf ins Spukhaus!", "Into the haunted house!", "¡A la casa encantada!"],
 ["Ein neues Abenteuer beginnt.", "A new adventure begins.", "Comienza una nueva aventura."],
 ["Zaubertür entdeckt!", "Magic door discovered!", "¡Puerta mágica descubierta!"],
 ["Das ist etwas Besonderes.", "This is something special.", "Esto es algo especial."],
 ["Die Tür ist offen!", "The door is open!", "¡La puerta está abierta!"],
 ["Zusammen habt ihr es geschafft.", "You did it together.", "Lo habéis logrado juntos."],
 ["Hubi ist erwacht!", "Hubi has awakened!", "¡Hubi se ha despertado!"],
 ["Jetzt beginnt die Geisterjagd.", "Now the ghost hunt begins.", "Ahora comienza la caza del fantasma."],
 ["Da ist Hubi!", "There is Hubi!", "¡Ahí está Hubi!"],
 ["Holt Verstärkung!", "Call for backup!", "¡Pedid refuerzos!"],
 ["Huuui!", "Whoosh!", "¡Zuum!"],
 ["Hubi ist weitergezogen.", "Hubi has moved on.", "Hubi se ha movido."],
 ["Die Sonne geht unter", "The sun is setting", "Se pone el sol"],
 ["Im Spukhaus wird es dunkel.", "The haunted house grows dark.", "La casa encantada se oscurece."],
 ["Die ersten Sterne!", "The first stars!", "¡Las primeras estrellas!"],
 ["Die Nacht ist da.", "Night has arrived.", "Ha llegado la noche."],
 ["Bald Mitternacht!", "Almost midnight!", "¡Casi medianoche!"],
 ["Haltet zusammen!", "Stick together!", "¡Seguid juntos!"],
 ["Mitternacht!", "Midnight!", "¡Medianoche!"],
 ["Ihr habt noch Zeit. Nur Mut!", "You still have time. Keep going!", "Todavía tenéis tiempo. ¡Ánimo!"],
 ["Hubi geschnappt!", "Hubi caught!", "¡Hubi atrapado!"],
 ["Ihr seid ein großartiges Team!", "You make a great team!", "¡Sois un gran equipo!"],
 ["Beim nächsten Abenteuer klappt’s!", "You’ll get him next adventure!", "¡Lo conseguiréis en la próxima aventura!"],
 // Optional expansion modes.
 ['Zwilling bewachen','Guard twin','Vigilar gemelo'],
 ['Für die zweite Jagd beginnt die Zeit von vorne.','The second hunt starts with a fresh timer.','La segunda persecución empieza con el tiempo completo.'],
 ['Alle 9, 6 oder 3 abgeschlossenen Züge können zwei bekannte Wände ihre Plätze tauschen, wenn das Haus lösbar bleibt.','Every 9, 6 or 3 completed turns, two discovered walls may swap places, as long as every room remains accessible.','Cada 9, 6 o 3 turnos completos, dos paredes descubiertas pueden intercambiarse, siempre que todas las habitaciones sigan siendo accesibles.'],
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
 ['Nur die zwei markierten Wandteile tauschen. Alle Figuren bleiben auf ihren Feldern.','Swap only the two marked wall pieces. All figures stay on their squares.','Intercambiad solo las dos piezas marcadas. Todas las figuras se quedan en sus casillas.'],
 ['Grünes Startfeld oben links','Green start square at top left','Casilla inicial verde arriba a la izquierda'],
 ['Prüft die beiden Wandteile und die Positionen aller Figuren auf eurem Brett.','Check both wall pieces and every figure’s position on your board.','Comprobad las dos paredes y las posiciones de todas las figuras en vuestro tablero.'],
 ['Erst das Brett abgleichen, dann geht es weiter.','Check the board first, then continue.','Comprobad el tablero antes de continuar.'],
 ['Bleibt auf {position}','Stays at {position}','Se queda en {position}'],
 ['{from} → {to}','{from} → {to}','{from} → {to}'],
 ['Zauberkraft','Magic power','Poder mágico'],
 ['Diese Zauberkraft darfst du nur einmal einsetzen.','You can only use this magic power once.','Solo puedes usar este poder mágico una vez.'],
 ['Wandsprung','Wall hop','Salto de muro'],
 ['Doppelsprung','Double jump','Salto doble'],
 ['Durchschlüpfen','Slip through','Escabullirse'],
 ['{n} von {max} Zauberkräften übrig','{n} of {max} magic powers left','Quedan {n} de {max} poderes mágicos'],
 ['Verbleibend nach dem Einsatz: {n}','Remaining after use: {n}','Restantes después de usar: {n}'],
 ['Jetzt zaubern','Use magic now','Usar magia ahora'],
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
 ['Mit einem Satz weiter!','Onward in one big leap!','¡Adelante de un gran salto!'],
 ['Mäuse dürfen zweimal durch eine bekannte Mauer oder ein Hasenfenster schlüpfen.','Mice can slip through a known wall or hare window twice.','Los ratones pueden atravesar dos veces un muro conocido o una ventana de liebre.'],
 ['Hasen wählen einmal pro Spiel: Wandsprung über eine bekannte blockierende Wand oder Doppelsprung durch zwei bekannte, passierbare Durchgänge. Nach dem Doppelsprung zu Zugbeginn ist noch ein normaler Schritt erlaubt. Geschlossene Zaubertüren bleiben gesperrt.','Hares choose once per game: jump over one known blocking wall or double jump through two known traversable passages. A double jump at the start of the turn permits one normal step afterwards. Closed magic doors remain blocked.','Las liebres eligen una vez por partida: saltar un muro conocido que las bloquea o saltar dos pasos conocidos transitables. Tras un salto doble al comienzo del turno pueden dar un paso normal. Las puertas mágicas cerradas siguen bloqueadas.'],
 ['Tauscht diese beiden Wandteile wieder zurück. Falls ihr sie bereits zurückgetauscht habt, prüft die Angaben.','Swap these two wall pieces back. If you have already restored them, check the instructions.','Volved a intercambiar estas dos piezas de pared. Si ya las habéis restaurado, comprobad las indicaciones.'],
];
const UI=new Map(rows.map(([de,en,es])=>[de,{en,es}]));
function isLang(lang){return lang==='en'||lang==='es'}
export function translate(text,lang='de'){if(!isLang(lang))return String(text);const value=String(text);return UI.get(value)?.[lang]??value}
const names={green:'Grüner Hase',red:'Rote Maus',yellow:'Gelbe Maus',blue:'Blauer Hase'};
export function playerName(playerOrId,lang='de'){const p=playerOrId;return translate(names[typeof p==='string'?p:p?.id]??p?.name??String(p??''),lang)}
export function landLabel(dir,lang='de'){return translate(LAND[dir]?.name??dir,lang)}
export function phaseLabel(phase,lang='de'){return translate(({search:'Schlüssel suchen',chase:'Geisterjagd',win:'Geschafft!',lost:'Mitternacht'})[phase]??phase,lang)}
const words={en:{owl:'owl',toad:'toad',bat:'bat',millipede:'millipede',white:'white',black:'black',green:'green',red:'red',blue:'blue',yellow:'yellow'},es:{owl:'lechuza',toad:'sapo',bat:'murciélago',millipede:'milpiés',white:'blanco',black:'negro',green:'verde',red:'rojo',blue:'azul',yellow:'amarillo'}};
const cap=s=>s[0].toUpperCase()+s.slice(1);
function noun(lang,type,shade=null){const d=words[lang];if(lang==='en')return (shade?d[shade]+' ':'')+d[type];const fem=type==='owl';return d[type]+(shade?' '+(fem?d[shade].replace(/o$/,'a'):d[shade]):'')}
function startSquare(lang,corner){const color=words[lang][corner];return lang==='en'?color+' start square':'casilla inicial '+color.replace(/o$/,'a')}
export function posLabel(pos,lang='de'){const a=BOARD[pos];if(!a)return '';if(!isLang(lang))return positionLabel(pos);return a.isStart?cap(startSquare(lang,a.corner.id)):cap(noun(lang,a.type,a.shade))+' · '+(lang==='en'?words.en[a.corner.id]+' corner':'esquina '+words.es[a.corner.id].replace(/o$/,'a'))}
export function locationText(pos,lang='de'){const a=BOARD[pos];if(!a)return '';if(!isLang(lang))return location(pos);const start=startSquare(lang,a.corner.id);if(lang==='en')return a.isStart?'at the '+start:'at the '+noun(lang,a.type,a.shade)+' near the '+start;return a.isStart?'en la '+start:'junto '+(a.type==='owl'?'a la ':'al ')+noun(lang,a.type,a.shade)+' cerca de la '+start}
const phraseRows=[
 ['figure-green','Grüner Hase.','Green hare.','Liebre verde.'],['figure-red','Rote Maus.','Red mouse.','Ratón rojo.'],['figure-yellow','Gelbe Maus.','Yellow mouse.','Ratón amarillo.'],['figure-blue','Blauer Hase.','Blue hare.','Liebre azul.'],
 ['dir-N','nach oben','up','arriba'],['dir-S','nach unten','down','abajo'],['dir-W','nach links','left','a la izquierda'],['dir-E','nach rechts','right','a la derecha'],
 ['begin','Schleicht herein, ihr mutigen Spukdetektive!','Sneak inside, brave ghost detectives!','¡Entrad sigilosamente, valientes detectives de fantasmas!'],['door-search','Findet die geheime Zaubertür!','Find the secret magic door!','¡Encontrad la puerta mágica secreta!'],['door-search-plural','Findet alle geheimen Zaubertüren!','Find all the secret magic doors!','¡Encontrad todas las puertas mágicas secretas!'],['starts','Du darfst anfangen!','You go first!','¡Empiezas tú!'],['next','Du bist jetzt dran!','It’s your turn now!','¡Ahora te toca!'],['continue','Du darfst gleich weiterziehen!','You may move one more time!','¡Puedes volver a moverte una vez más!'],
 ['outer-wall','Huch! Das ist die Außenwand. Versuch es in einer anderen Richtung!','Oops! That’s the outside wall. Try another direction!','¡Uy! Es la pared exterior. ¡Prueba en otra dirección!'],['insert','Steckt dieses Wandteil ein:','Place this wall piece:','Colocad esta pieza de pared:'],['already','Dort kennt ihr die Wand schon:','You know this wall already:','Ya conocéis esta pared:'],['wall-open','Ein freier Durchgang.','An open passage.','Un paso libre.'],['wall-wall','Eine dicke Mauer.','A thick wall.','Un muro grueso.'],['wall-mouse','Ein Mauseloch.','A mouse hole.','Un agujero de ratón.'],['wall-hare','Ein Hasenfenster.','A hare window.','Una ventana de liebre.'],['wall-door','Eine Zaubertür!','A magic door!','¡Una puerta mágica!'],['move-to','Ziehe in','Move to','Muévete a'],['stay','Du bleibst stehen in','You stay in','Te quedas en'],['need-partner','Eine zweite Figur muss auf die andere Seite der Tür. Zusammen schafft ihr das!','A second figure must stand on the other side of the door. You can do it together!','Otra figura debe colocarse al otro lado de la puerta. ¡Juntos podéis lograrlo!'],['door-open','Knarr, knarr! Die Tür ist offen. Prima!','Creak, creak! The door is open. Great job!','¡Criiic, criiic! La puerta está abierta. ¡Genial!'],['ghost-awake','Oha! Jetzt ist das Gespenst erwacht.','Oh my! The ghost has woken up.','¡Vaya! El fantasma se ha despertado.'],['ghost-here','Huch, ihr habt das Gespenst entdeckt! Ruft Verstärkung!','Oh! You found the ghost! Call for help!','¡Oh! ¡Habéis encontrado al fantasma! ¡Pedid ayuda!'],['ghost-moved','Huiii! Mich kriegt ihr nicht so leicht!','Whoosh! You won’t catch me that easily!','¡Zuum! ¡No será tan fácil atraparme!'],['hint-door','Ganz leise! Die nächste Zaubertür liegt zwischen','Quietly now! The next magic door is between','¡Muy bajito! La siguiente puerta mágica está entre'],['hint-ghost','Ganz leise! Das Gespenst wurde gesehen in','Quietly now! The ghost was seen in','¡Muy bajito! Han visto al fantasma en'],['hint-used','Hier habt ihr schon gefragt. Versucht es mal in einem anderen Raum!','You already asked here. Try another room!','Ya habéis preguntado aquí. ¡Probad en otra habitación!'],['and','und','and','y'],['win','Hurra! Ihr habt das Gespenst geschnappt. Gut gemacht, ihr Spukdetektive!','Hooray! You caught the ghost. Well done, ghost detectives!','¡Hurra! Habéis atrapado al fantasma. ¡Bien hecho, detectives!'],['lost','Mitternacht! Das Gespenst ist entwischt. Beim nächsten Mal!','Midnight! The ghost got away. Better luck next time!','¡Medianoche! El fantasma se ha escapado. ¡Hasta la próxima!'],['location','Du stehst in','You are in','Estás en'],['correction','Gut! Die Figur steht jetzt in','Great! The figure is now in','¡Bien! La figura está ahora en'],['egg-1','Ganz leise! Jemand hat heimlich Käse im Schrank versteckt.','Very quietly! Someone has hidden cheese in the cupboard.','¡Muy bajito! Alguien ha escondido queso en el armario.'],['egg-2','Schnarch! Selbst ein Gespenst braucht eine Pause.','Zzz! Even a ghost needs a break.','¡Zzz! Hasta un fantasma necesita descansar.'],['egg-3','Ich wollte einen Witz über Mauern erzählen, aber der kommt nicht durch!','I tried telling a joke about walls, but it just couldn’t get through!','¡Quise contar un chiste sobre muros, pero no pudo pasar!'],
 ['move-ok','Du kannst durchgehen!','You can go through!','¡Puedes pasar!'],['stay-put','Du bleibst stehen.','Stay where you are.','Quédate donde estás.'],['hint-ghost-animal','Ich habe Hubi ganz in der Nähe gesehen, bei','I saw Hubi very close by, beside','He visto a Hubi muy cerca, junto a'],['land-N','Richtung Meer','Towards the sea','Hacia el mar'],['land-E','Richtung Wald','Towards the forest','Hacia el bosque'],['land-S','Richtung Berge','Towards the mountains','Hacia las montañas'],['land-W','Richtung Dorf','Towards the village','Hacia el pueblo'],['ghost-found','Hubi ist hier! Holt eine zweite Figur herbei.','Hubi is here! Bring a second figure over.','¡Hubi está aquí! Traed otra figura.'],['guard-hubi','Gut gemacht! Du bewachst Hubi. Bleib hier, bis Hilfe kommt.','Well done! You’re guarding Hubi. Stay here until help arrives.','¡Bien hecho! Estás vigilando a Hubi. Quédate aquí hasta que llegue ayuda.'],['night-sunset','Draußen versinkt die Sonne. Im Spukhaus wird es langsam dunkel.','Outside, the sun is setting. The haunted house is getting dark.','Fuera se pone el sol. La casa encantada empieza a oscurecer.'],['night-stars','Schaut, die ersten Sterne funkeln am Himmel!','Look, the first stars are twinkling in the sky!','¡Mirad! Las primeras estrellas brillan en el cielo.'],['night-soon','Bald schlägt es Mitternacht. Jetzt müsst ihr euch beeilen!','It will soon be midnight. You must hurry!','Pronto será medianoche. ¡Ahora debéis daros prisa!'],['night-midnight-easy','Schon Mitternacht! Aber keine Sorge, ihr habt noch Zeit. Haltet zusammen!','Midnight already! But don’t worry, there is still time. Stick together!','¡Ya es medianoche! Pero no os preocupéis, aún queda tiempo. ¡Seguid juntos!'],
 ['extension-walls','Oh! Die Zauberwände wandern. Tauscht zwei Wandteile auf dem Brett!','Oh! The magic walls are wandering. Swap two wall pieces on the board!','¡Oh! Las paredes mágicas se mueven. ¡Intercambiad dos piezas de pared del tablero!'],
 ['extension-swap-first','Tauscht die Wand zwischen','Swap the wall between','Intercambiad la pared entre'],
 ['extension-swap-second','mit der Wand zwischen','with the wall between','con la pared entre'],
 ['extension-twin-start','Hurra, ihr habt den ersten Geist geschnappt! Aber da kommt sein frecher Zwilling!','Hooray, you caught the first ghost! But here comes his mischievous twin!','¡Hurra, habéis atrapado al primer fantasma! ¡Pero aquí viene su travieso gemelo!'],
 ['extension-twin-hint','Ganz leise! Ich habe den Zwilling gesehen, bei','Quietly now! I saw the twin beside','¡Muy bajito! He visto al gemelo junto a'],
 ['extension-twin-found','Da ist der Zwillingsgeist! Holt eine zweite Figur herbei.','There is the twin ghost! Bring a second figure over.','¡Ahí está el fantasma gemelo! Traed otra figura.'],
 ['extension-twin-guard','Gut gemacht! Du bewachst den Zwilling. Bleib hier, bis Hilfe kommt.','Well done! You’re guarding the twin. Stay here until help arrives.','¡Bien hecho! Estás vigilando al gemelo. Quédate aquí hasta que llegue ayuda.'],
 ['extension-twin-moved','Huiii! Der Zwillingsgeist ist weitergezogen.','Whoosh! The twin ghost has moved on.','¡Zuum! El fantasma gemelo se ha movido.'],
 ['extension-twin-win','Hurra! Ihr habt beide Geister geschnappt. Was für ein tolles Team!','Hooray! You caught both ghosts. What a great team!','¡Hurra! Habéis atrapado a los dos fantasmas. ¡Qué gran equipo!'],
 ['extension-mouse-power','Hui! Die Zaubermaus schlüpft durch die Wand.','Whoosh! The magic mouse slips through the wall.','¡Zuum! El ratón mágico atraviesa la pared.'],
 ['extension-hare-wall','Hopp! Der Zauberhase hüpft über die Wand.','Hop! The magic hare jumps over the wall.','¡Hop! La liebre mágica salta por encima del muro.'],
 ['extension-hare-power','Hopp, hopp! Der Zauberhase hüpft zwei Felder weit.','Hop, hop! The magic hare jumps two spaces.','¡Hop, hop! La liebre mágica salta dos casillas.'],
];
const PHRASES=Object.fromEntries(phraseRows.map(([key,de,en,es])=>[key,{de,en,es}]));
const DE_NOUN={owl:'Eule',toad:'Kröte',bat:'Fledermaus',millipede:'Tausendfüßler'};
for(const type of Object.keys(DE_NOUN))for(const shade of [null,'white','black']){
 const key='animal-'+(shade?shade+'-':'')+type;
 const de=(type==='millipede'?'einem ':'einer ')+(shade?(shade==='white'?'weißen ':'schwarzen '):'')+DE_NOUN[type];
 const en=(!shade&&type==='owl'?'an ':'a ')+noun('en',type,shade);const es=(type==='owl'?'una ':'un ')+noun('es',type,shade);PHRASES[key]={de,en,es};
}
for(let pos=0;pos<BOARD.length;pos++){
 const p={de:'Du stehst '+locationText(pos,'de')+'.',en:'You are '+locationText(pos,'en')+'.',es:'Estás '+locationText(pos,'es')+'.'};PHRASES['pos-'+coordinates(pos)]=p;PHRASES['room-'+coordinates(pos)]=p;
 const a=BOARD[pos],corner=a.corner.id;
 const deStart='dem '+a.corner.color+'en Startfeld';
 PHRASES['extension-location-'+coordinates(pos)]={
   de:a.isStart?deStart:(a.masc?'dem ':'der ')+a.colorName+'en '+a.noun+' nahe '+deStart,
   en:a.isStart?'the '+startSquare('en',corner):'the '+noun('en',a.type,a.shade)+' near the '+startSquare('en',corner),
   es:a.isStart?'la '+startSquare('es',corner):(a.type==='owl'?'la ':'el ')+noun('es',a.type,a.shade)+' cerca de la '+startSquare('es',corner)
 };

}
// Generated role effects have no semantic text; role variants repeat the underlying phrase.
function canonicalKey(key){return String(key).replace(/^role-(?:owl|toad|bat|millipede)-/,'')}
export function speechPhrase(key,lang='de'){const p=PHRASES[key]??PHRASES[canonicalKey(key)];return p?.[isLang(lang)?lang:'de']??''}
export const speechKeys=Object.freeze(Object.keys(PHRASES));
export function speechText(keys,lang='de'){const list=(keys??[]).map(key=>({key:canonicalKey(key),phrase:speechPhrase(key,lang)})).filter(x=>x.phrase);return list.map(({key,phrase},i)=>{if(key.startsWith('animal-')&&list[i+1]?.key!=='and')return phrase.replace(/[.!?]$/,'')+'.';if(key.startsWith('extension-location-')&&list[i-1]?.key==='and'&&list[i+1]?.key!=='extension-swap-second')return phrase+'.';if(key.startsWith('land-'))return phrase+':';return phrase}).join(' ').replace(/\s+([,.!?;:])/g,'$1').replace(/\s+/g,' ').trim()}
