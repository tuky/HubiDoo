# Changelog / Änderungen

[English README](README.md) · [Deutsche README](README.de.md)

## 0.5.4

- EN: A hare chooses once per game between a single hop over one known ordinary blocking wall or a double jump through two known hare-passable passages. Mice have two uses each. Closed magic doors remain blocked. The compass labels the legal power per direction and displays remaining charges. Three new original voice clips (DE/EN/ES). 95 tests.
- DE: Jeder Hase wählt einmal pro Partie zwischen einem einzelnen Wandsprung über eine bekannte blockierende Wand oder einem Doppelsprung durch zwei bekannte passierbare Durchgänge. Jede Maus hat zwei Einsätze. Geschlossene Zaubertüren bleiben gesperrt. Der Kompass zeigt die zulässige Kraft je Richtung und verbleibende Einsätze. Drei neue eigene Sprachclips (DE/EN/ES). 95 Tests.

## 0.5.3

- EN: A hare's magical jump at the start of its turn grants one further normal step. If used as the ordinary bonus step it ends the turn; discovering or catching the ghost still stops movement. 91 tests.
- DE: Beginnt ein Hase seinen Zug mit dem Zaubersprung, darf er anschließend einen normalen Schritt machen. Als regulärer Extraschritt beendet der Sprung den Zug; ein Geisterfund oder Fang beendet den Zug weiterhin sofort. 91 Tests.

## 0.5.2

- EN: Prevent wall swaps involving any edge attempted or crossed during the current turn (including bonus steps and powers). No swap on first ghost encounter or twin-hunt transition. An explicit board checkpoint marks both wall slots, shows before/after types and exact figure positions, hides directional controls until confirmed, and suppresses completed swap commands on replay. Magical powers require destination confirmation. 87 tests, including 648 independent physical-board simulation trajectories on the reported seed.
- DE: Kein Tausch von Wänden, die im laufenden Zug geprüft oder passiert wurden (auch Extraschritte und Zauberkräfte); kein Tausch beim ersten Geisterfund oder Zwillingsübergang. Brettabgleich mit markierten Wandplätzen, Wandtypen vorher/nachher und Figurenpositionen; Kompass bis zur Bestätigung gesperrt. Bestätigte Tauschansagen werden nicht erneut abgespielt. Zauberkräfte bestätigen ihr Zielfeld. 87 Tests, darunter 648 unabhängig geprüfte Spielverläufe mit der gemeldeten Karten-ID.

## 0.5.1

- EN: Version-bound JavaScript imports and audio fetches prevent older service workers from serving incompatible expansion modules. Release-scoped SHA-256 integrity verification of scripts, styles and audio manifests. 84 tests.
- DE: Versionsgebundene JavaScript-Importe und Audio-Abrufe verhindern inkompatible Erweiterungsmodule aus älteren Offline-Caches. SHA-256-Prüfung der Skripte, Stile und Audio-Manifeste vor Aktivierung. 84 Tests.

## 0.5.0

- EN: Three optional, combinable expansions: wandering wall swaps preserving solvability, a second hunt for Hubi’s twin with a fresh timer, and once-per-figure magical powers. Physical swap confirmation and reverse instructions after undo. Four new scenes and 81 original expansion speech clips in DE/EN/ES. Classic mode remains unchanged. 82 tests.
- DE: Drei optionale, kombinierbare Erweiterungen: lösbarkeitserhaltender Wandtausch, zweite Jagd auf Hubis Zwilling mit frischem Zeitbudget und einmalige Zauberkräfte pro Figur. Physischer Wandtausch mit Bestätigung und Rücktausch-Anweisung beim Rückgängigmachen. Vier neue Szenen und 81 eigene Sprachclips auf DE/EN/ES. Klassischer Modus unverändert. 82 Tests.

## 0.4.6

- EN: Add the GitHub mark to the source repository link (Octicons, MIT; notice included in HTML).
- DE: GitHub-Logo neben dem Quellcode-Link (Octicons, MIT; Lizenzhinweis im HTML).

## 0.4.5

- EN: Direct link to the public source repository below the compass; descriptive page title and metadata for discoverability. 64 tests.
- DE: GitHub-Link unter dem Kompass, aussagekräftiger Seitentitel und Beschreibung für die Auffindbarkeit. 64 Tests.

## 0.4.4

- EN: Opening a magic door grants the opening figure an additional move, including a door discovered and opened in the same action. Already open doors still follow the ordinary known-passage rule. 64 tests.
- DE: Beim Öffnen einer Zaubertür darf die öffnende Figur noch einmal ziehen, auch bei erstmaliger Entdeckung. Bereits geöffnete Türen folgen weiterhin der regulären Regel für bekannte Durchgänge. 64 Tests.

## 0.4.3
- EN: Versioned worker URL; reuse existing offline audio only when SHA-256 matches the new release, avoiding a full download on most upgrades. Recovery waits up to two minutes.
- DE: Versionierte Worker-URL; vorhandene Offline-Audio-Dateien nur bei passender SHA-256-Prüfsumme übernehmen, damit Updates deutlich weniger herunterladen. Update-Hilfe wartet bis zu zwei Minuten.

## 0.4.2
- EN: Coherent, release-versioned offline cache; HTTP cache bypass and explicit release validation before activation. Added an in-app update check and recovery page that preserves saves and does not reload during play.
- DE: Konsistenter, versionierter Offline-Cache, ohne alte HTTP-Cache-Kopien; Release-Prüfung vor Aktivierung. Update-Prüfung und Update-Hilfeseite erhalten Spielstände und laden nicht mitten im Spiel automatisch neu.

## 0.4.1
- EN: Twelve illustrated, dismissible cinematic overlays for major events, with a scene preview, Full/Gentle/Off settings and automatic reduced-motion support. Three languages and offline caching; no new dependencies or change to game state.
- DE: Zwölf illustrierte, überspringbare Spukszenen für zentrale Ereignisse, mit Vorschau, Kino/Ruhig/Aus und automatischer Berücksichtigung reduzierter Bewegung. Drei Sprachen und Offline-Cache; keine neuen Abhängigkeiten oder Spielstandsänderungen.

## 0.4.0
- EN: Correct next-door clues and separate objective-specific clue history; variable seeded ghost roaming; adjustable family options for clue help, ghost speed and time pressure. Save compatibility preserved.
- DE: Korrigierte Hinweise auf die nächste unentdeckte Zaubertür, getrennte Tipp-Historien je Ziel, variable reproduzierbare Hubi-Bewegung und Familien-Einstellungen für Tipps, Tempo und Zeitdruck. Alte Spielstände bleiben kompatibel.
- EN: Undo a full action with all game state, complete previous-turn narration replay, optional local history and spoiler-aware diagnostic export.
- DE: Vollständiges Rückgängigmachen der letzten Aktion, Wiederholung des ganzen letzten Zugs, optionaler lokaler Spielverlauf und Diagnoseexport mit Spoiler-Warnung.
- EN: Distinct German animal role voice variants, original optional effects, English and Spanish localized interface and pre-generated offline voice packs.
- DE: Unterscheidbare deutsche Tierstimmen, eigene optionale Geräusche sowie englische und spanische Oberfläche mit vorproduzierter Offline-Sprachausgabe.
- EN: CI tests, issue templates and GitHub Pages deployment workflow; cache scope isolation.
- DE: CI-Tests, Issue-Vorlagen und GitHub-Pages-Deployment-Workflow; auf die App beschränkter Offline-Cache.

## 0.3.4
- EN: Four pre-generated German night announcements: sunset, stars, approaching midnight and a nonfatal midnight on easy. The night clock tracks completed chase turns rather than elapsed seconds; medium and hard still end at their 64/48-turn limits. Exact timing is an independent approximation. 31 logic tests.
- DE: Vier vorproduzierte Nacht-Ansagen: Sonnenuntergang, Sterne, nahende Mitternacht und Mitternacht ohne Spielverlust auf Leicht. Die Nachtuhr zählt abgeschlossene Jagdzüge statt Echtzeit; Mittel und Schwer enden weiterhin nach 64/48 Zügen. Zeitabstände sind eigene Annäherungen. 31 Logiktests.

## 0.3.3
- EN: Guarding Hubi: the help button becomes “Wachen” (guard). Stay in the room, end the turn, and receive a dedicated voice confirmation rather than a location clue.
- DE: Beim Bewachen von Hubi wird die Hilfetaste zu „Wachen“. Die Figur bleibt stehen, der Zug endet mit eigener Bestätigungsansage statt Ortstipp.
- EN: Only one extra step per turn via a known passable wall; persist the flag across reloads. 27 logic tests.
- DE: Maximal ein Zusatzschritt pro Zug durch bekannte passierbare Wände; beim Neuladen bleibt der Status erhalten. 27 Logiktests.

## 0.3.2
- EN: Prevent accidental double taps by locking game controls during announcements, followed by a brief cooldown; separate skip button.
- DE: Eingabesperre während der Sprachausgabe mit kurzer Nachlaufzeit gegen Doppeltipps; separate Überspringen-Taste.
- EN: First clue when Hubi is released; automatic movement clues on easy, alternating on medium, on request on hard. Hubi can move diagonally in all difficulties and escape a guardian; harder modes increase the chance of escape, especially after blocked moves. First encounter ends the turn without immediate escape. Timing/probabilities are independent approximations.
- DE: Erster Hinweis beim Befreien; Bewegungshinweise automatisch auf leicht, abwechselnd auf mittel, auf Nachfrage auf schwer. Hubi darf in allen Stufen diagonal fliehen; Fluchtchance steigt auf höheren Stufen und bei blockierten Zügen. Beim ersten Entdecken endet der Zug ohne sofortige Flucht. Rhythmus und Wahrscheinlichkeiten sind eigene Annäherungen.
- EN: Two whisper clips re-recorded to avoid spelling out a hiss.
- DE: Zwei Flüsterclips neu erzeugt, damit der Zischlaut nicht buchstabiert wird.

## 0.3.1
- EN: Project renamed from Spukkompass to HubiDoo; existing local saves remain compatible.
- DE: Projekt von Spukkompass in HubiDoo umbenannt; lokale Spielstände bleiben kompatibel.

## 0.3
- EN: Board profile for edition 24999; spoken location descriptions combine animal, colour and nearest start corner. Clues use animals rather than coordinates, with less detail at higher difficulty. Compass directions follow the physical board's landscapes. Older saves migrate without losing the game.
- DE: Brettprofil Neuauflage 24999; Standortansagen kombinieren Tier, Farbe und nächste Startecke. Hinweise verwenden Tiere statt Koordinaten, in höheren Schwierigkeitsstufen weniger Details. Die Richtungen entsprechen den Landschaften des Bretts. Ältere Spielstände bleiben erhalten.
- EN: Expanded pre-generated German position, clue and movement voice clips.
- DE: Vorgefertigte deutsche Ansagen für Standorte, Hinweise und Bewegungen erweitert.

## 0.2
- EN: Previously discovered passable walls grant another move for the same figure; a new or impassable wall ends the turn. Closed magic doors still require one figure on each side.
- DE: Bereits bekannte, passierbare Wand erlaubt derselben Figur einen weiteren Zug; eine neue oder unpassierbare Wand beendet den Zug. Geschlossene Zaubertüren benötigen je eine Figur auf beiden Seiten.
- EN: Large compass as primary view, optional discovered map, hints and repeat control. Pre-generated voice clips.
- DE: Großer Kompass als Hauptansicht, optionaler Spielplan, Tipp- und Wiederholungsfunktion. Vorproduzierte Sprachbausteine.

## 0.1
- EN: Initial playable prototype with generated maps, player selection, position tracking and local saves.
- DE: Erster spielbarer Prototyp mit generierten Karten, Figurenauswahl, Positionsverwaltung und lokalen Spielständen.
