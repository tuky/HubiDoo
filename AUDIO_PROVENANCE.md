# Sprachausgabe und Herkunft

HubiDoo enthält 92 separat generierte MP3-Sprachbausteine. Die Sätze wurden für das Projekt geschrieben. Es sind **keine Originalaufnahmen** von Ravensburger und keine Aufnahmen aus anderen Fanprojekten enthalten. Das lokale Modell ist nicht Teil dieses Repositories.

- Modellname: Piper `de_DE-thorsten_emotional-medium` (8 Emotionsvarianten).
- Werkzeug: Piper und FFmpeg; das Rezept `tools/generate-voices.py` beschreibt die Erzeugung und Sprecherstile. Die Decodierung und Wiedergabekette der gelieferten MP3s wurden technisch überprüft; ein vollständiger Hörtest auf Zielgeräten steht aus.
- Download: am 29.12.2026 aus `rhasspy/piper-voices`, Zweig `main`. Das heruntergeladene ONNX-Modell hatte 76.766.131 Bytes; dies entspricht exakt dem am 12.12.2026 neu trainierten Modell in Revision `787e2bd`. Dessen Model Card nennt die CC0-Datensätze der Thorsten-/rdh-Kette. Ein lokaler SHA256 wurde damals **nicht** aufgezeichnet; die Größe, Datum und Model Card sind die verfügbare Provenienz.
- Zur Reproduktion bitte die konkrete Modellrevision verwenden (ONNX und passendes JSON): [Piper-Voices 787e2bd](https://huggingface.co/rhasspy/piper-voices/tree/787e2bd/de/de_DE/thorsten_emotional/medium). Veröffentlichter ONNX SHA-256: `ac8452dff937ed5f796618f1752f808c725af386962248ad1f15413a4ffb09fc`.
- [Piper's Hinweise zur kommerziellen Nutzung und Trainingskette](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/COMMERCIAL_USE.md), [Thorsten-Voice](https://github.com/thorstenMueller/Thorsten-Voice). Piper weist darauf hin, dass die Lizenzinformationen zur Trainingskette keine allgemeine rechtliche Freigabe sämtlicher Modell- oder Stimmrechte ersetzen.

Die Skripte und generierten Dateien benötigen kein Cloud-Konto. Die Web-App spielt MP3s lokal ab; nur im Fallback kommt die konfigurierte Gerätestimme zum Einsatz.
