# Localized audio / Lokalisierte Sprachausgabe

HubiDoo's English and Spanish language packs use independent, translated game phrases, synthesized locally with Piper. No original board-game recordings, external samples, or music are included.

## Source models and licenses

Pinned Piper voice repository revision: [`b35e8d70c72a6e090b48d2886a80bce91d8a9593`](https://huggingface.co/rhasspy/piper-voices/tree/b35e8d70c72a6e090b48d2886a80bce91d8a9593), downloaded 2026-12-30. The repository advertises MIT licensing in its pinned [README metadata](https://huggingface.co/rhasspy/piper-voices/blob/b35e8d70c72a6e090b48d2886a80bce91d8a9593/README.md); the model cards identify the underlying datasets below. The models are not redistributed here.

- **English:** `en_US-ljspeech-medium`, single US English voice trained from scratch. [Model card](https://huggingface.co/rhasspy/piper-voices/blob/b35e8d70c72a6e090b48d2886a80bce91d8a9593/en/en_US/ljspeech/medium/MODEL_CARD). [LJ Speech dataset](https://keithito.com/LJ-Speech-Dataset/), public domain. ONNX SHA-256 `6f52a751e2349abe7a76735eb09dc1875298c77ea2342ffd2fef79ff81b87f22`; JSON SHA-256 `141d612cc0a95ed7efc1ca936b845c2364967f2e9217c5dbfcf69fc4d6c65860`.
- **Spanish:** `es_ES-davefx-medium`, single Castilian Spanish voice. [Model card](https://huggingface.co/rhasspy/piper-voices/blob/b35e8d70c72a6e090b48d2886a80bce91d8a9593/es/es_ES/davefx/medium/MODEL_CARD). [Voice datasets](https://github.com/OHF-Voice/voice-datasets), CC0; training initialized with the CC0 RDH model. ONNX SHA-256 `d2c9224e122321aac3c33343957fff4d0f465226cb74c66b0f520ca3f8c0dd07`; JSON SHA-256 `7d82d069eccca0f87963bd23c33166fe1ef6d24a6b231543931bfe692397f256`.

The voices are used as independent, licensed synthesis models. Text and generated announcements are new to HubiDoo. Models and training data are not included.

## Reproduction

`dist/i18n.mjs` contains English and Spanish UI translations, vocabulary, and all localized announcement phrases. The script `tools/generate-locales.py` requires Python with Piper 1.9.3 (`piper-tts`), ONNX Runtime, NumPy, Node, and FFmpeg with libmp3lame. Download the pinned ONNX and `.onnx.json` files to a local directory, then run:

```sh
python tools/generate-locales.py /path/to/models
```

Each language uses bounded MP3 sprite packs (`dist/audio-locales/en-*.mp3`, `es-*.mp3`, 16 kHz mono, 32 kbps), plus `manifest.json` to select segments. Each segment carries 150 ms silence on either side to avoid interference from neighboring segments and decoder priming. Legacy room IDs map to coordinate-free position descriptions without duplicated speech. `node --test i18n-roadmap.test.mjs` tests coverage and segment ranges. The rendering script decodes the MP3 sprites and validates lengths.

## Deutsch

Die englischen und spanischen Pakete bestehen aus eigens übersetzten Spielansagen, lokal mit Piper erzeugt. Die Modellkarten und Prüfsummen sind oben verlinkt; die Modelle selbst werden nicht mitgeliefert. Keine Originalspiel-Aufnahmen, Fremdsamples oder Musik. `dist/i18n.mjs` enthält UI- und Sprachtexte. Das Skript `tools/generate-locales.py` erzeugt die Sprachpakete erneut aus den festgelegten Modellen. Die erstellten MP3-Pakete enthalten je 150 ms Stille vor und nach jedem Ausschnitt, um Grenzen sauber getrennt zu halten. `node --test i18n-roadmap.test.mjs` prüft Übersetzungen sowie die Clip-Zuordnung.
