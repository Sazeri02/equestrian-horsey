"""Restore the static horse comparison and live Guided round from this checkout."""
from pathlib import Path
from hashlib import sha256
from io import BytesIO
from zipfile import ZipFile
import json

source = Path(__file__).resolve().parent / 'study958'
manifest = json.loads((source / 'manifest.json').read_text())
data = b''.join((source / name).read_bytes() for name in manifest['parts'])
if len(data) != manifest['size'] or sha256(data).hexdigest() != manifest['sha256']:
    raise SystemExit('Missing or damaged comparison data. Check the study958 folder.')
dest = Path.cwd() / 'local-review-958'
with ZipFile(BytesIO(data)) as archive:
    if archive.testzip():
        raise SystemExit('Comparison ZIP failed its integrity check.')
    if dest.exists():
        raise SystemExit(f'{dest} already exists. Run from a different folder to keep both copies.')
    dest.mkdir()
    archive.extractall(dest)
print('Open', dest / 'elbow-study-958' / 'index.html')
