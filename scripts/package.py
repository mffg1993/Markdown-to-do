"""Build runtime-only Chrome/Safari and Firefox ZIPs and SHA-256 files."""
from pathlib import Path
import hashlib
import json
import zipfile

ROOT = Path(__file__).resolve().parents[1]
RUNTIME = ("manifest.json", "index.html", "style.css", "model.js", "app.js", "worker.js", "LICENSE.md")

def write_archive(dist, name, files, manifest):
    archive = dist / name
    with zipfile.ZipFile(archive, "w", compression=zipfile.ZIP_DEFLATED) as z:
        for filename in files:
            if filename == "manifest.json":
                z.writestr(filename, json.dumps(manifest, indent=2) + "\n")
            else:
                z.write(ROOT / filename, arcname=filename)
    digest = hashlib.sha256(archive.read_bytes()).hexdigest()
    checksum = archive.with_suffix(".zip.sha256")
    checksum.write_text(f"{digest}  {archive.name}\n", encoding="utf-8")
    print(archive)
    print(checksum)

def main():
    manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
    version = manifest["version"]
    dist = ROOT / "dist"
    dist.mkdir(exist_ok=True)
    write_archive(dist, f"Markdown-Tasks-v{version}.zip", RUNTIME, manifest)
    firefox_manifest = dict(manifest)
    firefox_manifest["browser_specific_settings"] = {
        "gecko": {
            "id": "markdown-tasks@mffg1993",
            "strict_min_version": "140.0",
            "data_collection_permissions": {"required": ["authenticationInfo"]},
        }
    }
    write_archive(dist, f"Markdown-Tasks-Firefox-v{version}.zip", RUNTIME, firefox_manifest)

if __name__ == "__main__":
    main()
