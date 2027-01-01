<p align="center">
  <img src="dist/icon-192.png" width="104" alt="HubiDoo-Geist">
</p>

# HubiDoo — quelloffener Zauberkompass für Schnappt Hubi! / Catch Hubi!

**[English](README.md) · [Deutsch](README.de.md)**

**[▶ HubiDoo jetzt spielen](https://tuky.github.io/HubiDoo/)** – kostenlos, ohne Konto oder Installation.

HubiDoo ist ein kostenloser, quelloffener und inoffizieller **Ersatz für den sprechenden Zauberkompass** des kooperativen Ravensburger-Brettspiels **Schnappt Hubi! (Catch Hubi!)**. Handy, Tablet oder Computer werden zum digitalen Spielleiter, der neue Spukhäuser erzeugt, die Positionen aller Figuren verwaltet und euch mit gesprochenen Hinweisen durchs Spiel führt.

Das eigenständige Fanprojekt ist keine offizielle Ravensburger-App und keine exakte Firmware-Emulation. Ihr benötigt das physische Brettspiel mit seinen Figuren und Wandteilen. Oberfläche und vorproduzierte Sprachpakete gibt es auf **Deutsch, Englisch und Spanisch**. Die Dokumentation ist deutsch und englisch verfügbar.

## Funktionen

- Sechzehn eigene animierte SVG-Spukszenen für wichtige Spielmomente: Zaubertüren, Hubis Erwachen und Flucht, Nacht und Finale. Kino, Ruhemodus (Standbilder) oder Aus; alle Szenen in den Familien-Einstellungen ausprobieren. Per Tipp überspringbar und auch offline verfügbar.

- Zufällig erzeugte, lösbare 4×4-Spukhäuser, angepasst an den vorhandenen Wandteilebestand.
- 2–4 Figuren (mindestens ein Hase und eine Maus), freie Figuren- und Startspielerauswahl.
- Große Kompass-, Richtungs- und Hilfetasten, Ansagen, Wiederholung und Überspringen; Eingabesperre während der Ansagen; Spielplan optional im Hintergrund.
- Tierbilder und farbige Startecken statt künstlicher A1-Koordinaten.
- Drei Schwierigkeitsstufen, Zaubertüren, Geisterjagd und höchstens ein regulärer Zusatzschritt pro Zug durch bereits bekannte passierbare Wände. Beim Öffnen einer Zaubertür darf die öffnende Figur immer noch einmal ziehen, auch wenn sie die Tür gerade erst entdeckt.
- Vorproduzierte Sprachpakete auf Deutsch, Englisch und Spanisch, unterscheidbare deutsche Tierstimmen und eigene optionale Geräusche; Gerätestimme nur als Fallback.
- Progressive Web-App (PWA) für Android-, iOS- und Desktop-Browser, offline nach erstmaligem Caching, lokale Spielstandsicherung.
- Selbst hostbar, ohne Konto, Backend oder Laufzeitabhängigkeiten.
- Vollständige Wiederholung des letzten Zugs, letzte Aktion mitsamt gesamtem Spielstand rückgängig machen, optionaler Diagnoseverlauf mit Hinweis auf versteckte Informationen.
- Familien-Einstellungen für Tippgenauigkeit/-häufigkeit, Hubis Tempo und Zeitdruck. Die drei Standardstufen bleiben erhalten.

## Optionale Spiel-Erweiterungen (v0.5.0)

Vor Spielbeginn unter **Spiel-Erweiterungen** beliebig kombinierbar. Alle sind standardmäßig aus; das klassische Spiel und vorhandene Spielstände bleiben kompatibel.

- **Wandernde Wände:** Alle 9, 6 oder 3 abgeschlossenen Züge (Gelegentlich, Regelmäßig, Chaos) dürfen zwei bereits bekannte, unterschiedliche Wandteile ohne Zaubertür ihre Plätze tauschen. Der Bestand bleibt erhalten, beide Tierarten erreichen weiterhin alle Räume. Wände, die in diesem Zug geprüft oder passiert wurden, sind vom Tausch ausgeschlossen. Eine Brettübersicht markiert beide Wandplätze, zeigt die alten und neuen Wandtypen und alle Figurenpositionen. Erst nach der Bestätigung ist die nächste Figur dran. Beim Rückgängigmachen erscheint die Rücktausch-Anweisung.
- **Zwillingsgeister:** Erst Hubi schnappen, dann seinen etwas schnelleren, frechen Zwilling jagen. Die zweite Jagd startet mit frischem Zeitbudget und Hinweis; gewonnen ist erst, wenn beide gefangen sind.
- **Verzauberte Figuren:** Jede Maus darf zweimal pro Partie durch eine bekannte blockierende normale Mauer oder ein Hasenfenster schlüpfen. Jeder Hase darf einmal pro Partie wählen: Wandsprung über eine einzelne bekannte normale Mauer oder ein Mauseloch, oder Doppelsprung durch zwei bekannte, für Hasen passierbare Durchgänge. Geschlossene Zaubertüren bleiben gesperrt. Zauberkraft aktivieren, eine freigegebene Richtung wählen, das angezeigte Zielfeld bestätigen und die physische Figur in den angesagten Raum setzen. Beginnt ein Hase mit dem Doppelsprung, darf er einen weiteren normalen Schritt machen (insgesamt bis zu drei Felder im Zug). Beim einzelnen Wandsprung, beim Doppelsprung als regulärem Extraschritt, bei der Mauskraft oder einem Geisterfund endet der Zug wie gewohnt. Der Kompass beschriftet die erlaubten Richtungen und zeigt die verbleibenden Einsätze.

Vier neue Animationsszenen und 28 vorproduzierte Original-Sprachbausteine pro Sprache stehen auch offline zur Verfügung.

## Schnellstart

Voraussetzungen: moderner Browser und Python 3 (oder ein anderer statischer Webserver).

```sh
git clone https://github.com/tuky/HubiDoo.git
cd HubiDoo
python3 -m http.server 8080 --directory dist
```

Auf demselben Gerät [http://localhost:8080](http://localhost:8080) öffnen. Für andere Geräte und die PWA-Installation den Inhalt von `dist/` über einen statischen HTTPS-Webserver bereitstellen und die App über das Browsermenü installieren. Service Worker brauchen HTTPS oder localhost; eine normale HTTP-Adresse im Heimnetz bietet keinen Offline-Installationsmodus.

Wenn eine alte Version angezeigt wird, öffne [HubiDoo aktualisieren](https://tuky.github.io/HubiDoo/update.html) im selben Browser und wähle **Update installieren**. Spielstand und Einstellungen bleiben erhalten.

## So spielt ihr

1. Leeres physisches Brett aufbauen und die Originalwandteile sortieren. Grün oben links, Rot oben rechts.
2. Figuren, Startspieler und Schwierigkeit auswählen.
3. Über die Kompasstasten Wände entdecken, auf die Ansagen hören und passende Wandteile auf dem Brett einsetzen.
4. Figurentaste antippen, um den Standort zu hören. Hilfetaste kurz antippen für einen Tipp (beim Bewachen von Hubi: stehen bleiben), länger halten für die Wiederholung der letzten Ansage. Mit der separaten Taste lässt sich die Ansage überspringen. Den Spielplan optional zum Abgleich öffnen.

Unterstütztes Brettprofil: **Schnappt Hubi! Neuauflage 24999**, anhand der Aufbauabbildung auf S. 2–3 der [offiziellen Anleitung](https://product-files.ravensburger.cloud/manuals/792201.pdf). Andere Ausgaben wurden noch nicht geprüft. Die Jagd, Tippgenauigkeit und Zuglimits sind eigenständige Varianten. Insbesondere mobile Audiowiedergabe und vollständige Regelgleichheit sind noch nicht auf allen Geräten abschließend verifiziert.

### Nachtuhr

Die Uhr zählt abgeschlossene Jagdzüge, keine Echtzeit. Leicht hat kein Zeitlimit: stimmungsvolle Ansagen nach 48, 80 und 120 Zügen. Mittel warnt nach 16, 32 und 52 Zügen und endet bei 64; Schwer warnt nach 12, 24 und 39 Zügen und endet bei 48. Ein erfolgreicher Fang am letzten Zug gewinnt. Die genauen Standardabstände sind eigene Annäherungen, nicht aus der Original-Firmware übernommen. In den Familien-Einstellungen ist die Frist verlängerbar oder abschaltbar. Hubis unbewachte Bewegungen erfolgen in reproduzierbar variablen Abständen; Türhinweise wechseln zur nächsten unentdeckten Tür.

## Entwicklung

JavaScript ES-Module, HTML und CSS, ohne Framework.

| Datei | Zweck |
| --- | --- |
| [dist/engine.mjs](dist/engine.mjs) | Deterministischer Generator und Spielzustandsübergänge |
| [dist/board.mjs](dist/board.mjs) | Brettprofil, Tiere und Standortbeschreibungen |
| [dist/app.mjs](dist/app.mjs) | Touch-Oberfläche und lokale Speicherung |
| [dist/audio.mjs](dist/audio.mjs) | Vorgefertigte Sprachclips und Gerätestimme als Fallback |
| [dist/sw.js](dist/sw.js) | Offline-Cache |
| [test.mjs](test.mjs) | Automatisierte Spielmechaniktests |

Node.js 22 oder 24 wird nur für die Tests benötigt (keine Node-Laufzeit für das Spiel):

```sh
bash tools/check.sh
```

Jede Tierart kann in der generierten Karte jeden Raum erreichen, ohne geschlossene Zaubertüren zu durchqueren. Der Bestand umfasst maximal 14 Durchgänge, 2 Mauern, je 4 Tieröffnungen und 3 Zaubertüren.

## Mitmachen

Feedback und Beiträge sind auf Deutsch und Englisch willkommen. Hinweise zur Mitarbeit: [CONTRIBUTING.md](CONTRIBUTING.md). Fehler oder Ideen können als [GitHub Issue](https://github.com/tuky/HubiDoo/issues) gemeldet werden. Version, Karten-ID und genaue Schritte helfen bei der Reproduktion. Der optionale Elternexport verrät Spielgeheimnisse und sollte vor dem Teilen geprüft werden. Hinweise zu CI, GitHub Pages und Fehlerberichten: [Betrieb und Mitmachen](OPS_GUIDE.md). Änderungen stehen im [Changelog](CHANGELOG.md), Details zur Audioherkunft in [AUDIO_PROVENANCE.md](AUDIO_PROVENANCE.md).

## Lizenz und Unabhängigkeit

Der eigene Projektcode steht unter der [MIT-Lizenz](LICENSE). Details zur Erzeugung, Herkunft und zu Lizenzfragen der Sprachdateien stehen in [AUDIO_PROVENANCE.md](AUDIO_PROVENANCE.md).

HubiDoo steht in keiner Verbindung zu Ravensburger. Die Originalspieltitel **Schnappt Hubi!** und **Catch Hubi!** dienen ausschließlich der Kompatibilitätsangabe. Originalgrafiken, Musik, Stimmen und Firmware sind nicht enthalten. Das physische Spielmaterial gehört nicht zu diesem Projekt. Zum Originalspiel: [Ravensburger](https://www.ravensburger.de/de-CH/produkte/spiele/kinderspiele/schnappt-hubi-24999).
