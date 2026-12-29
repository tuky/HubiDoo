# 👻 HubiDoo

**Version 0.3.1** · Deutsch · Browser/PWA · Offline-fähig nach erstem Laden
Eigenständiger Spielbegleiter für ein vorhandenes 4×4-Spukhaus-Brett. Kein offizieller Ravensburger-Client, keine Originaltexte, Bilder, Musik, Stimmen oder Firmware. Originale Spielregeln als Kompatibilitätsreferenz: https://www.ravensburger.de/spieleanleitungen/ecm/Spielanleitungen/229042_22093.pdf
Die Jagd, Tippgenauigkeit, Zuglimits und Texte sind eigene Varianten, keine exakte Emulation. 2–4 Figuren (mindestens Hase und Maus). Die App verwendet Tierbezeichnungen und farbige Startecken; Koordinaten bleiben eine interne Repräsentation. Physische Orientierung: Grün oben links, Rot oben rechts.
## Schnellstart
`python3 -m http.server 8080 --directory dist` und http://localhost:8080 öffnen. Die PWA benötigt HTTPS oder localhost für Offline-Cache. 92 lokal vorproduzierte MP3-Sprachbausteine werden pro Spielereignis mit Web Audio abgespielt. Nur bei nicht abrufbarem Audio oder älteren gespeicherten Ansagen greift die Geräte-Sprachausgabe. Spielstand bleibt im Browser. Die App hat keinen eigenen Datenserver; nur der Fallback hängt von der Systemstimme ab.
## Architektur
`dist/engine.mjs`: deterministischer Generator und pure Spielzustandsübergänge; jedes Tier erreicht jeden Raum ohne geschlossene Zaubertüren. Bestand: max. 14 Durchgänge, 2 Mauern, je 4 Tieröffnungen, 3 Türen. `dist/app.mjs`: Darstellung, Sprachansagen, Speicherung. Kein Framework und keine Runtime-Abhängigkeiten. Node.js (Version 18 oder neuer) dient nur den Tests: `node --test test.mjs`. Details zur Audioherkunft: [AUDIO_PROVENANCE.md](AUDIO_PROVENANCE.md).
HubiDoo ist ein unabhängiges, inoffizielles Fanprojekt ohne Verbindung zu Ravensburger. Der Name des Brettspiels dient ausschließlich der Kompatibilitätsangabe. Das physische Spielmaterial wird vorausgesetzt, es ist nicht Bestandteil dieses Projekts. Das Spiel ist noch ein Prototyp; insbesondere mobile Audio-Wiedergabe und vollständige Regelgleichheit sind nicht abschließend auf allen Geräten verifiziert.

## Änderungen v0.2
- Bereits bekannte, passierbare Wand: dieselbe Figur darf weiterziehen; kein zusätzlicher verbrauchter Zug, auch im Jagdmodus. Neue oder unpassierbare Wand beendet den Zug; geschlossene Zaubertüren brauchen weiterhin je eine Figur auf beiden Seiten.
- Kompass als Hauptansicht, vier große Figurentasten, Richtungs- und Tipp-Taste; Karte nur auf Wunsch.
- Kurztipp oder lang halten zum Wiederholen, alternative Wiederholungstaste.
- Vorproduzierte Sprachbausteine (Piper Thorsten Emotional), siehe dist/audio/ABOUT.txt. Originale Stimmen wurden nicht kopiert.

## Änderungen v0.3
- Brettprofil Neuauflage 24999 nach offizieller Aufbauillustration (S. 2–3): https://product-files.ravensburger.cloud/manuals/792201.pdf. Die Zuordnung wurde am Diagramm abgelesen; andere Ausgaben bitte abgleichen. Keine Originalgrafik übernommen.
- Standortansage: Tier, Farbe und eindeutig nächste Startecke, an der Ecke nur Startfeld. Tippansage: Tier/Farbe, ohne Startecke; mittlere Stufe teils, schwere stets ohne Farbe.
- Richtungen nach Landschaften des Bretts: Meer (oben), Wald (rechts), Berge (unten), Dorf (links).
- Bestehende Spiele werden erhalten; die zuletzt gesprochene Koordinatenansage wird bei der Migration durch den aktuellen Spieler ersetzt.

## Änderungen v0.3.1
Projektname HubiDoo (vormals Spukkompass). Der lokale Spielstand bleibt kompatibel.

## Lizenz
Der eigene Projektcode steht unter der [MIT-Lizenz](LICENSE). Hinweise zur Herkunft der generierten Sprachausgabe und den zugrunde liegenden Modellen stehen in [AUDIO_PROVENANCE.md](AUDIO_PROVENANCE.md).
