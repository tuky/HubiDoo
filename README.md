<p align="center">
  <img src="dist/icon-192.png" width="104" alt="HubiDoo ghost icon">
</p>

# HubiDoo — an open-source magic compass for Schnappt Hubi! / Catch Hubi!

**[English](README.md) · [Deutsch](README.de.md)**

**[▶ Play HubiDoo now](https://tuky.github.io/HubiDoo/)** — free, no account or installation required.

[![MIT license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-0.5.4-informational.svg)](CHANGELOG.md)
[![PWA](https://img.shields.io/badge/PWA-offline--capable-6750a4.svg)](#quick-start)

HubiDoo is an unofficial, free and open-source **talking magic compass replacement** for Ravensburger's physical cooperative board game **Schnappt Hubi! (Catch Hubi!)**. It turns a phone, tablet or computer into a digital game master that generates new haunted-house layouts, tracks players and guides the game with spoken clues.

**Deutsch:** HubiDoo ist eine inoffizielle Zauberkompass-App und ein alternativer digitaler Spielleiter für das Brettspiel **Schnappt Hubi!**. Als Ersatz für den elektronischen sprechenden Kompass erzeugt die Web-App neue Karten und funktioniert nach dem ersten Laden auch offline. [Zur deutschen Dokumentation →](README.de.md)

The project is an independent fan-made alternative, not an official Ravensburger app or an exact firmware emulator. You need your own physical board game and pieces. The app interface and pre-generated voice packs are available in **German, English and Spanish**. The project documentation is available in English and German.

## Features

- Sixteen original animated SVG cutscenes for the major game moments, including magic doors, Hubi’s awakening and escape, nightfall and the finale. Choose Cinema, Gentle (still images), or Off. Preview each scene in Family settings; overlays can be dismissed with a tap and work offline.

- Fresh, solvable 4×4 haunted-house layouts generated for each game, respecting the available wall pieces.
- 2–4 players (at least one mouse and one hare), selectable characters and starting player.
- Large compass-style touch controls, spoken directions, hints, repeat and skip; action buttons lock during announcements; the optional map stays out of the way.
- Animal-based position descriptions and coloured starting corners instead of artificial A1-style coordinates.
- Three difficulty levels, magic doors, a ghost chase and at most one ordinary bonus step per turn through previously discovered passable walls. Opening a magic door always grants the opener another move, even on first discovery.
- Pre-generated German, English and Spanish voice packs; differentiated German animal roles and original optional sound effects. Device speech is only a fallback.
- Progressive Web App (PWA): Android, iOS and desktop browsers; offline after initial caching, saves progress locally.
- Self-hostable static files, no account, backend or runtime dependencies.
- Full previous-turn announcement replay, undo the last action with all game state, and an optional spoiler-aware diagnostic history.
- Family settings: adjustable clue detail/frequency, ghost speed and time pressure; default three difficulty levels remain available.

## Optional game expansions (v0.5.0)

Choose any combination in **Game expansions** before starting. All are off by default; the classic rules and existing saves remain compatible.

- **Wandering walls:** Every 9, 6 or 3 completed turns (Occasional, Regular, Chaos), two previously discovered, different non-magic-door wall pieces may trade places. The app preserves the original inventory and both species' reachability. Walls attempted or crossed during the current turn cannot be swapped. A board diagram marks the two slots, lists before/after types and current figure locations, and requires confirmation before the next player can act. Undo provides reverse instructions.
- **Twin ghosts:** Catch Hubi, then hunt his mischievous twin, who moves a little faster. The second chase starts with a fresh timer and clue; only catching both wins.
- **Enchanted figures:** Each mouse may slip twice per game through a known blocking ordinary wall or hare window. Each hare may choose once per game between a single hop over one known blocking ordinary wall or mouse hole, and a double jump through two known passages it can normally traverse. Closed magic doors are never bypassed. Tap Magic power, choose an enabled direction, confirm the displayed destination, and move the physical figure to the announced room. A hare jumping as its first action may take one more normal step (up to three rooms in the turn). A single wall hop, a double jump used as the regular bonus step, a mouse power, or an encounter with the ghost ends the turn as usual. Each available direction displays its legal power, and the remaining uses are shown.

Four new cutscenes and 28 original prerecorded expansion speech keys per language support the expansions offline.

## Quick start

Requirements: a modern browser and Python 3 (or another static web server).

```sh
git clone https://github.com/tuky/HubiDoo.git
cd HubiDoo
python3 -m http.server 8080 --directory dist
```

Open [http://localhost:8080](http://localhost:8080) on the same device. Host the contents of `dist/` on any static HTTPS web server to use the app on other devices or install it as a PWA from the browser menu. Service workers need HTTPS or localhost; a plain HTTP LAN address does not provide offline installation.

If you see an outdated version, open [Update HubiDoo](https://tuky.github.io/HubiDoo/update.html) in the same browser and choose **Install update**. It downloads the current release without deleting saved games. The in-app update check also notifies you when a newer release is ready.

## How to play

1. Set up the empty physical board and sort its original wall pieces. Orient it with green in the top-left and red in the top-right.
2. Select your characters, starting player and difficulty.
3. Use the compass's direction buttons to investigate walls. Follow the spoken instructions and place the corresponding physical pieces.
4. Tap a character to hear its location. Tap the help button for a clue (or to stay put while guarding Hubi); hold it to repeat the latest announcement. Skip an announcement with the separate skip button. The optional board view helps you reconcile physical and digital positions.

Supported board profile: **Schnappt Hubi! edition 24999**, based on the setup diagram on pages 2–3 of the [official instructions](https://product-files.ravensburger.cloud/manuals/792201.pdf). Other editions have not been verified. This is a prototype with independently implemented rule variants, especially chase mechanics, hints and turn limits. Family playtests have informed these refinements, but mobile audio and full rules fidelity are not yet exhaustively validated.

### Night clock

The clock advances with completed chase turns, not real elapsed time. Easy has no losing deadline: occasional atmosphere cues after 48, 80 and 120 turns. Medium warns at 16, 32 and 52 turns and ends at 64; hard warns at 12, 24 and 39 and ends at 48. A successful catch on the last turn wins. The exact default timings are independently tuned, not copied from the original compass. Advanced family settings can extend the deadline or disable it; ghost roaming uses seeded variable intervals. Clues target the next undiscovered door and refresh when the objective changes.

## Development

The app is written in plain JavaScript ES modules, HTML and CSS.

| File | Purpose |
| --- | --- |
| [dist/engine.mjs](dist/engine.mjs) | Seeded layout generator and game-state transitions |
| [dist/board.mjs](dist/board.mjs) | Physical board profile, animal labels and location descriptions |
| [dist/app.mjs](dist/app.mjs) | Touch UI and local save state |
| [dist/audio.mjs](dist/audio.mjs) | Pre-generated voice clips and device speech fallback |
| [dist/sw.js](dist/sw.js) | Offline cache |
| [test.mjs](test.mjs) | Automated game-logic tests |

Node.js 22 or 24 is used only for tests (the app has no Node runtime):

```sh
bash tools/check.sh
```

The generated layout keeps every room accessible to both animal types without traversing locked magic doors. The inventory permits at most 14 passages, 2 solid walls, 4 openings of each animal type and 3 magic doors.

## Contributing

Board-game enthusiasts, testers and developers are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md), report reproducible bugs in [GitHub Issues](https://github.com/tuky/HubiDoo/issues) using the version, card ID and exact steps; the optional parent export contains spoilers and must be reviewed before sharing or propose a change. Feedback in German or English is welcome. See the [changelog](CHANGELOG.md) for recent changes and [audio provenance](AUDIO_PROVENANCE.md) for details on the voice assets. See [Operations and contributions](OPS_GUIDE.md) for CI, GitHub Pages and report guidance.

## License and affiliation

Original project code is licensed under the [MIT License](LICENSE). See [audio provenance](AUDIO_PROVENANCE.md) for the generation tools, model and licensing notes.

HubiDoo is not affiliated with or endorsed by Ravensburger. The game titles **Schnappt Hubi!** and **Catch Hubi!** identify the physical game for compatibility purposes only. No original game graphics, recorded voices, music or firmware are included. See the [official game page](https://www.ravensburger.de/de-CH/produkte/spiele/kinderspiele/schnappt-hubi-24999) for the original game.
