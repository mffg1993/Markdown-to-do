"""Check both browser archives and their extension entry points."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import zipfile

root = Path(__file__).resolve().parents[1]
subprocess.run([sys.executable, str(root / "scripts/package.py")], check=True)
version = json.loads((root / "manifest.json").read_text())["version"]
for browser, name in (("Chrome/Safari", f"Markdown-Tasks-v{version}.zip"),
                      ("Firefox", f"Markdown-Tasks-Firefox-v{version}.zip")):
    archive = root / "dist" / name
    with zipfile.ZipFile(archive) as z:
        manifest = json.loads(z.read("manifest.json"))
        assert {"worker.js", "app.js", "index.html", "model.js", "style.css"} <= set(z.namelist())
        assert manifest["background"]["scripts"] == [manifest["background"]["service_worker"]]
        assert manifest["host_permissions"] == ["https://api.github.com/*"]
        assert ("browser_specific_settings" in manifest) == (browser == "Firefox")
        if browser == "Firefox":
            assert manifest["browser_specific_settings"]["gecko"]["id"]
    expected = hashlib.sha256(archive.read_bytes()).hexdigest()
    assert (archive.with_suffix(".zip.sha256")).read_text().startswith(expected)
print("Chrome/Safari and Firefox archives passed")
