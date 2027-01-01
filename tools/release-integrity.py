#!/usr/bin/env python3
"""Regenerate release-bound integrity metadata after changing the static app."""
import hashlib
import json
import re
from pathlib import Path
dist=Path(__file__).resolve().parents[1]/'dist'
release=re.search(r'name="hubidoo-version" content="([^"]+)"',(dist/'index.html').read_text()).group(1)
assets=sorted([*dist.glob('*.mjs'),*dist.glob('*.css'),dist/'media-integrity.json',dist/'audio/manifest.json',dist/'audio-locales/manifest.json'])
manifest={'release':release,'files':{p.relative_to(dist).as_posix():hashlib.sha256(p.read_bytes()).hexdigest() for p in assets}}
(dist/'release-integrity.json').write_text(json.dumps(manifest,indent=2)+'\n')
