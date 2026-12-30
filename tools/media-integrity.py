#!/usr/bin/env python3
"""Regenerate the offline media SHA-256 manifest after changing speech assets."""
import hashlib
import json
from pathlib import Path

dist=Path(__file__).resolve().parents[1]/'dist'
files={}
for directory in ['audio','audio-locales']:
    manifest=json.loads((dist/directory/'manifest.json').read_text())
    entries=manifest.values() if directory=='audio' else (entry for locale in manifest.values() for entry in locale.values())
    for entry in entries:
        name=f"{directory}/{entry['file']}"
        if name not in files:
            files[name]=hashlib.sha256((dist/name).read_bytes()).hexdigest()
(dist/'media-integrity.json').write_text(json.dumps(files,sort_keys=True,indent=2)+'\n')
