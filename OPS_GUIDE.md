# HubiDoo: Betrieb und Mitmachen / Operations and contributions

## Deutsch

HubiDoo ist unabhängig und inoffiziell. Es benötigt keine Installation von npm-Paketen; ein modernes Node.js (22 oder 24) genügt für Tests. Lokal:

```sh
bash tools/check.sh
python3 -m http.server 8080 --directory dist
```

Der erste Befehl überprüft die JavaScript-Syntax aller Quellen und führt `test.mjs` sowie alle zusätzlichen `*-roadmap.test.mjs`-Dateien aus. Anschließend im Browser `http://localhost:8080/` öffnen. Die bereitgestellten Sprachclips sind bereits im Repository vorhanden; ein KI-Dienst ist zur Nutzung nicht erforderlich.

### Fehler melden

Unter [Issues](https://github.com/tuky/HubiDoo/issues/new/choose) gibt es Vorlagen für Fehler und Wünsche. Nenne möglichst die HubiDoo-Version, Brettspiel-Ausgabe, Gerät/Browser, Sprache, Schwierigkeit, Spielerfolge, Karten-ID/Seed und die exakten Schritte. Bei Wandtauschproblemen möglichst den JSON-Fehlerbericht aus der betroffenen Partie vor einem Neustart speichern. Die Karten-ID allein reproduziert nicht die Zugfolge. Ein Seed und insbesondere ein Eltern-/Diagnoseexport können versteckte Wände, Hubis Position oder weitere Spielgeheimnisse verraten. Issues sind öffentlich: nur nach Spielende und nach Prüfung/Entfernung persönlicher Informationen teilen; kein Export ist zwingend. Für technische Probleme zuerst ein neues Spiel in einem privaten Browserfenster versuchen, ohne den laufenden Spielstand zu überschreiben.

## English

HubiDoo is an independent, unofficial project. There is no npm installation; a modern Node.js (22 or 24) is sufficient to run the checks:

```sh
bash tools/check.sh
python3 -m http.server 8080 --directory dist
```

The check script validates JavaScript syntax and runs `test.mjs` plus every additional `*-roadmap.test.mjs` file. Open `http://localhost:8080/` in a browser. The pre-generated speech assets are committed; no AI service is needed to play.

### Reporting issues

Use the [issue templates](https://github.com/tuky/HubiDoo/issues/new/choose). Include the version, physical board edition, device/browser, language, difficulty, players and order, card ID/seed and precise reproduction steps where possible. For wall-swap problems save the JSON report from the affected game before starting a new one. The card ID alone does not reproduce the move sequence. A seed and particularly a parent/diagnostic export can reveal hidden walls, the ghost position and other game secrets. Issues are public; only share after the game and after inspecting/removing personal information. Exporting a report is optional. For technical problems try a new game in a private browser window first, leaving the current game untouched.

## Maintainer: GitHub Pages setup

CI runs on pushes to main and pull requests using Node 22 and 24. Pages uses a separate workflow; its Node 24 check must pass before `dist/` is uploaded and deployed. It runs only for main, also from manual dispatch. The workflows use first-party GitHub Actions pinned to verified release commit SHAs.

One-time setup: [Repository Settings → Pages](https://github.com/tuky/HubiDoo/settings/pages); choose **GitHub Actions** as the Source under Build and deployment. The owner needs to be authorized to manage Pages settings. In Settings → Environments → github-pages, restrict deployments to the default branch. The workflow already guards main. If Actions is disabled, enable the repository's Actions and allow the five official Actions used in these workflows. Run the Deploy GitHub Pages workflow on main or push a commit. If a previous run failed at Configure GitHub Pages because the site did not yet exist, rerun it after enabling the source, or push a documentation update to trigger a fresh deployment. After a successful deployment, check the URL shown in the github-pages environment and open the actual page; add that verified public URL to the README only then.

Official instructions: [Configure a publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and [REST API](https://docs.github.com/en/rest/pages/pages). When the operator has an authenticated GitHub CLI and administrative access, these are equivalent setup commands (run only after confirming the state):

```sh
# Inspect current Pages setup. A 404 may mean disabled or missing access.
gh api repos/tuky/HubiDoo/pages
# If no Pages site exists and permissions are sufficient:
gh api --method POST repos/tuky/HubiDoo/pages \
  -f build_type=workflow
# If a Pages site already exists but uses branch-based builds:
gh api --method PUT repos/tuky/HubiDoo/pages \
  -f build_type=workflow
# Start the existing workflow once the settings and source are in place:
gh workflow run pages.yml --repo tuky/HubiDoo --ref main
# Verify deployment and URL rather than assuming success:
gh run list --repo tuky/HubiDoo --workflow pages.yml --branch main --limit 5
gh api repos/tuky/HubiDoo/pages --jq '{html_url,build_type,status,https_enforced}'
```

Creating or changing that Pages site over the API requires repository admin/maintainer/Pages-setting authority, and fine-grained credentials need Pages:write and Administration:write (a classic token needs `repo`). If credentials do not allow settings changes, use the authorized owner UI. Publishing is public; do not put saves, diagnostic exports, credentials or private assets in `dist/`.

## Offline release updates / Offline-Aktualisierung

When bumping a release, update the version marker and query in `dist/index.html`, `dist/app.mjs`, `dist/sw.js`, `dist/updates.mjs` and `dist/update.html`. The install fetches fresh versioned assets and rejects a mismatching shell instead of poisoning the new cache. The recovery page reloads app files only; never advise users to clear all site data because that removes local saves. Test `update.html` from an existing cached installation before announcing a new release.

After modifying audio files or manifests, run `python3 tools/media-integrity.py` and commit `dist/media-integrity.json`. CI verifies every media hash. Unchanged verified audio is copied from the preceding scoped offline cache; only missing or changed clips require a network request.


### Release integrity / Release-Prüfsummen

After changing any static JS/CSS or voice manifest, update the release markers and run `python3 tools/media-integrity.py` (when audio changes), then `python3 tools/release-integrity.py` before `bash tools/check.sh`. Update all version-bound relative imports as part of the version bump.

Nach Änderungen an JS/CSS oder Audio-Manifesten: Versionsmarkierungen aktualisieren, bei Audio-Änderungen `python3 tools/media-integrity.py` ausführen und dann `python3 tools/release-integrity.py` vor `bash tools/check.sh`. Alle versionsgebundenen relativen Importe mit aktualisieren.
