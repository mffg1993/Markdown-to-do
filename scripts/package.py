"""Build the runtime-only Markdown Tasks ZIP and SHA-256 file."""
from pathlib import Path
import hashlib
import json
import zipfile

ROOT = Path(__file__).resolve().parents[1]
RUNTIME = ("manifest.json", "index.html", "style.css", "model.js", "app.js", "worker.js", "LICENSE.md")

def main():
    manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
    version = manifest["version"]
    dist = ROOT / "dist"
    dist.mkdir(exist_ok=True)
    archive = dist / f"Markdown-Tasks-v{version}.zip"
    with zipfile.ZipFile(archive, "w", compression=zipfile.ZIP_DEFLATED) as z:
        for name in RUNTIME:
            z.write(ROOT / name, arcname=name)
    digest = hashlib.sha256(archive.read_bytes()).hexdigest()
    checksum = archive.with_suffix(".zip.sha256")
    checksum.write_text(f"{digest}  {archive.name}\n", encoding="utf-8")
    print(archive)
    print(checksum)

if __name__ == "__main__":
    main()
