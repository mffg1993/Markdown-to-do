# Deployment through GitHub

## Distribution model

Distribute the desktop extension from this source repository, independently of personal Markdown repositories. This is a public preview, not a Chrome Web Store listing or hosted web app. GitHub Pages does not install Chrome extensions. Keep personal checklist repositories private unless their owners deliberately choose to share them. The software is available under [PolyForm Noncommercial 1.0.0](../LICENSE.md).

## Installable source archive

GitHub's Code → Download ZIP loads in Chrome and as a temporary macOS Safari extension after extraction because manifest.json is at the source root. Use the generated Firefox archive for its stable ID and required data declaration. A commit-specific source archive provides a reproducible snapshot. A public source repository can be downloaded without a GitHub account.

## Package a release locally

From a checked-out source directory, run the automated checks in TESTING.md, then:

```sh
python3 scripts/package.py
```

On Windows, use `py scripts/package.py` if needed. The script uses only Python's standard library, reads the manifest version, creates `dist/Markdown-Tasks-vVERSION.zip` for Chrome/Safari and `dist/Markdown-Tasks-Firefox-vVERSION.zip` for Firefox, containing runtime files plus `LICENSE.md` at the ZIP root, and writes SHA-256 checksums. It does not read the data repository, tokens or Chrome profile. Node and Python are needed for development packaging, not installation.

## Publish a public preview prerelease

1. Ensure the intended commit is on main and tests pass.
2. Open https://github.com/mffg1993/Markdown-to-do/releases/new while signed in as an authorized maintainer.
3. Create tag v2.7.1 targeting the verified commit (or use the manifest version for future releases).
4. Use title Markdown Tasks v2.7.1 — Public preview. Copy the corresponding CHANGELOG entry and state the live acceptance limitations.
5. Attach both runtime ZIPs and checksums; select **Set as a pre-release**; publish. Firefox requires signing for a lasting install; Safari requires an Apple app package.
6. Link to the public source repository and release from the announcement. Each user should use their own private data repository and scoped token unless intentionally collaborating.
7. Ask testers to complete TESTING.md using disposable data before using important lists.

A source ZIP is automatically available for GitHub tags. The runtime ZIP is the preferred download if attached. Publishing a release does not change repository visibility; verify public access separately before sharing a link.

## Versioning and rollback

Use versioned releases. Update manifest.json, the displayed UI version, changelog and documentation for each release. Avoid reusing tags for changed code. Keep previous ZIPs for rollback. Existing unpacked installs must be updated manually by replacing files in the same directory and reloading the extension. Export unsynchronized drafts first.

## Automation

The packaging workflow, if present, runs JavaScript checks and unit tests before generating a ZIP and checksum as a GitHub Actions artifact. An artifact is not itself a published Release. Maintainers must verify the workflow and publish the prerelease as described above. GitHub plan and repository Actions settings govern availability and retention.
