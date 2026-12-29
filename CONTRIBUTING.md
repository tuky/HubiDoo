# Contributing / Mitmachen

[English](#english) · [Deutsch](#deutsch)

## English

Feedback, bug reports and pull requests in either English or German are welcome.

- For a rule or board mismatch, include the edition/product number, expected behaviour and what actually happened. Please describe the rule in your own words rather than uploading original artwork, instructions or recordings.
- For a bug, include the app version, browser/device, selected difficulty, characters and reproduction steps. The map ID (under the optional board view) identifies the generated layout.
- Before a change, run `node --test test.mjs`. For game logic changes, add a regression test. For UI/audio changes, also test the flow in a browser.
- Keep the static app lightweight and self-hostable. Avoid collecting personal data or adding external runtime dependencies without a clear need.
- Keep English and German documentation in sync. The current UI and narration are German; a multilingual UI would be a separate feature.
- Use only your own contributions or appropriately licensed assets with provenance. Do not copy Ravensburger's original game artwork, recorded voices, music or firmware.

## Deutsch

Feedback, Fehlermeldungen und Pull Requests auf Deutsch oder Englisch sind willkommen.

- Bei Regel- oder Brettabweichungen bitte Ausgabe/Artikelnummer, erwartetes und tatsächliches Verhalten angeben. Regeln bitte in eigenen Worten beschreiben, keine Originalgrafiken, Anleitungen oder Aufnahmen hochladen.
- Bei Fehlern App-Version, Browser/Gerät, Schwierigkeit, Figuren und Schritte zum Nachstellen angeben. Die Karten-ID unter der optionalen Brettübersicht identifiziert die generierte Karte.
- Vor Änderungen `node --test test.mjs` ausführen. Für Spielmechanikänderungen einen Regressionstest hinzufügen; Änderungen an Oberfläche oder Audio auch im Browser ausprobieren.
- Die statische App schlank und selbst hostbar halten. Keine personenbezogenen Daten erheben oder ohne konkreten Bedarf externe Laufzeitabhängigkeiten hinzufügen.
- Englische und deutsche Dokumentation synchron halten. Oberfläche und Ansagen sind derzeit deutsch; Mehrsprachigkeit der App wäre ein eigenes Feature.
- Nur eigene Beiträge oder nachvollziehbar lizenzierte Assets verwenden. Originalgrafiken, Stimmen, Musik und Firmware von Ravensburger nicht kopieren.
