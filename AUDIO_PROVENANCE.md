# Voice audio provenance / Sprachausgabe und Herkunft

[English](#english) · [Deutsch](#deutsch)

## English

HubiDoo includes 97 baseline German voice clips plus 131 original role-voice and sound-effect segments packaged in 29 MP3 sprites. English and Spanish speech packs are documented in [AUDIO_LOCALES.md](AUDIO_LOCALES.md). The phrases were written for this project. They are **not original Ravensburger recordings** or recordings from other fan projects. The local model is not included in this repository.

- Model: Piper `de_DE-thorsten_emotional-medium` (8 emotional styles).
- Tools: Piper and FFmpeg. [tools/generate-voices.py](tools/generate-voices.py) describes generation and speaking styles. Decoding and playback integration were technically checked; a complete listening test on target devices remains outstanding.
- Downloaded on 29 December 2026 from the `main` branch of `rhasspy/piper-voices`. The downloaded ONNX model was 76,766,131 bytes, matching the retrained model from 12 December 2026 in revision `787e2bd`. Its model card identifies the CC0 datasets in the Thorsten/rdh chain. A local SHA-256 hash was **not recorded** at the time; size, date and model card are the available provenance.
- For reproduction use the specific revision (ONNX and matching JSON): [Piper-Voices 787e2bd](https://huggingface.co/rhasspy/piper-voices/tree/787e2bd/de/de_DE/thorsten_emotional/medium). Published ONNX SHA-256: `ac8452dff937ed5f796618f1752f808c725af386962248ad1f15413a4ffb09fc`.
- On 30 December 2026, the two revised whisper clips and new guarding clip were generated locally with Piper 1.9.3 from the pinned revision; the downloaded ONNX SHA-256 matched the published checksum. Four additional night announcements were generated with the same verified model and Piper version. Use `--only hint-door egg-1 guard-hubi night-sunset night-stars night-soon night-midnight-easy` to regenerate just these clips.
- See [Piper's notes on commercial use and the training chain](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/COMMERCIAL_USE.md) and [Thorsten-Voice](https://github.com/thorstenMueller/Thorsten-Voice). Piper notes that training-chain licensing information does not constitute a blanket legal clearance of all model or voice rights.

In v0.4.0 the four animal role voices and Hubi were created from the verified German Piper model using moderate pitch, formant, tempo and EQ differences, not recordings of separate actors. Optional effects are original deterministic procedural non-musical sounds. See [tools/generate-roles.py](tools/generate-roles.py), [tools/pack-roles.py](tools/pack-roles.py) and [tools/roles-roadmap.test.mjs](tools/roles-roadmap.test.mjs). No personal voice or original game recording was used. The scripts and generated files do not require a cloud account. The web app plays MP3s locally; only fallback speech uses the configured device voice.

## Deutsch

HubiDoo enthält 97 deutsche Basis-Sprachbausteine und 131 eigene Rollen- und Geräuschvarianten in 29 MP3-Sprites. Englische und spanische Sprachpakete sind in [AUDIO_LOCALES.md](AUDIO_LOCALES.md) dokumentiert. Die Sätze wurden für das Projekt geschrieben. Es sind **keine Originalaufnahmen** von Ravensburger und keine Aufnahmen aus anderen Fanprojekten enthalten. Das lokale Modell ist nicht Teil dieses Repositories.

- Modellname: Piper `de_DE-thorsten_emotional-medium` (8 Emotionsvarianten).
- Werkzeug: Piper und FFmpeg; das Rezept `tools/generate-voices.py` beschreibt die Erzeugung und Sprecherstile. Die Decodierung und Wiedergabekette der gelieferten MP3s wurden technisch überprüft; ein vollständiger Hörtest auf Zielgeräten steht aus.
- Download: am 29.12.2026 aus `rhasspy/piper-voices`, Zweig `main`. Das heruntergeladene ONNX-Modell hatte 76.766.131 Bytes; dies entspricht exakt dem am 12.12.2026 neu trainierten Modell in Revision `787e2bd`. Dessen Model Card nennt die CC0-Datensätze der Thorsten-/rdh-Kette. Ein lokaler SHA256 wurde damals **nicht** aufgezeichnet; die Größe, Datum und Model Card sind die verfügbare Provenienz.
- Zur Reproduktion bitte die konkrete Modellrevision verwenden (ONNX und passendes JSON): [Piper-Voices 787e2bd](https://huggingface.co/rhasspy/piper-voices/tree/787e2bd/de/de_DE/thorsten_emotional/medium). Veröffentlichter ONNX SHA-256: `ac8452dff937ed5f796618f1752f808c725af386962248ad1f15413a4ffb09fc`.
- Am 30.12.2026 wurden die zwei überarbeiteten Flüsterclips und der neue Bewachen-Clip mit Piper 1.9.3 lokal aus der festgelegten Revision erzeugt; der SHA-256 des heruntergeladenen ONNX-Modells stimmte mit der veröffentlichten Prüfsumme überein. Vier Nacht-Ansagen wurden mit demselben geprüften Modell und derselben Piper-Version erzeugt. Mit `--only hint-door egg-1 guard-hubi night-sunset night-stars night-soon night-midnight-easy` nur diese Clips neu erzeugen.
- [Piper's Hinweise zur kommerziellen Nutzung und Trainingskette](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/COMMERCIAL_USE.md), [Thorsten-Voice](https://github.com/thorstenMueller/Thorsten-Voice). Piper weist darauf hin, dass die Lizenzinformationen zur Trainingskette keine allgemeine rechtliche Freigabe sämtlicher Modell- oder Stimmrechte ersetzen.

In v0.4.0 wurden die vier Tierstimmen und Hubi aus dem geprüften deutschen Piper-Modell durch moderate Tonhöhen-, Formant-, Tempo- und EQ-Änderungen gestaltet, nicht von getrennten Sprechern aufgenommen. Optionale Effekte sind eigene deterministisch synthetisierte, nichtmusikalische Geräusche. Siehe [tools/generate-roles.py](tools/generate-roles.py), [tools/pack-roles.py](tools/pack-roles.py) und [tools/roles-roadmap.test.mjs](tools/roles-roadmap.test.mjs). Keine persönliche Stimme oder Originalspiel-Aufnahme. Die Skripte und generierten Dateien benötigen kein Cloud-Konto. Die Web-App spielt MP3s lokal ab; nur im Fallback kommt die konfigurierte Gerätestimme zum Einsatz.


## Expansion speech / Erweiterungs-Ansagen (v0.5.0)

EN: 27 original event and location phrases per language (81 total), generated using the checksum-verified local DE/EN/ES Piper models described above and in AUDIO_LOCALES.md. They are packed into 23 additional compact MP3 sprites; previous voices and offsets are unchanged. All new segments were decoded and technically checked for bounds and clipping. See [reproduction instructions](tools/EXTENSION_AUDIO.txt) and [phrase vocabulary](tools/extension-phrases.json).

DE: 27 eigens geschriebene Ereignis- und Ortsbausteine pro Sprache (81 insgesamt), mit denselben SHA-256-geprüften lokalen Piper-Modellen erzeugt. 23 zusätzliche kompakte MP3-Sprites, bisherige Stimmen und Offsets unverändert. Alle neuen Segmente auf Decodierbarkeit, Grenzen und Clipping geprüft. Siehe [Reproduktion](tools/EXTENSION_AUDIO.txt) und [Sprachbausteine](tools/extension-phrases.json).

**v0.5.4:** One new original wall-hop phrase in each language (three clips), generated with the same checksum-verified models. Existing sprite files and offsets are unchanged; technical decoding and peak checks passed.

**v0.5.4:** Je ein neuer eigener Wandsprung-Clip pro Sprache (drei Clips), mit denselben SHA-256-geprüften Modellen erzeugt. Vorhandene Sprites und Offsets unverändert; Decodierung und Pegel technisch geprüft.
