# Deployment through GitHub

## Distribution model

Distribute the unpacked Chrome extension from the private source repository, independently of personal Markdown repositories. This is a small beta, not a Chrome Web Store listing or hosted web app. GitHub Pages does not install Chrome extensions. Do not make the source or any list repository public as part of this process.

## Installable source archive

GitHub's Code → Download ZIP is already installable after extraction because manifest.json is at the source root. A commit-specific source archive provides a reproducible snapshot. Users must be signed in with access to the private source repository.

## Package a release locally

From a checked-out source directory, run the automated checks in TESTING.md, then:

```sh
python3 scripts/package.py
```

On Windows, use `py scripts/package.py` if needed. The script uses only Python's standard library, reads the manifest version, creates dist/Markdown-Tasks-vVERSION.zip containing only runtime files at the ZIP root, and writes a SHA-256 checksum. It does not read the data repository, tokens or Chrome profile. Node and Python are needed for development packaging, not installation.

## Publish a private prerelease

1. Ensure the intended commit is on main and tests pass.
2. Open https://github.com/mffg1993/Markdown-to-do/releases/new while signed in as an authorized maintainer.
3. Create tag v2.4.0 targeting the verified commit (or use the manifest version for future releases).
4. Use title Markdown Tasks v2.4.0 — Private beta. Copy the corresponding CHANGELOG entry and state the live acceptance limitations.
5. Attach the generated runtime ZIP and checksum; select **Set as a pre-release**; publish.
6. Invite only intended testers to the private source repository, or privately distribute the ZIP. Each tester uses their own private lists and scoped token.
7. Ask testers to complete TESTING.md using disposable data before using important lists.

A source ZIP is automatically available for GitHub tags. The runtime ZIP is the preferred download if attached. Release publication and invitations require repository access; this project does not configure public distribution.

## Versioning and rollback

Use versioned releases. Update manifest.json, the displayed UI version, changelog and documentation for each release. Avoid reusing tags for changed code. Keep previous ZIPs for rollback. Existing unpacked installs must be updated manually by replacing files in the same directory and reloading Chrome. Export unsynchronized drafts first.

## Automation

The packaging workflow, if present, runs JavaScript checks and unit tests before generating a ZIP and checksum as a GitHub Actions artifact. An artifact is not itself a published Release. Maintainers must verify the workflow and publish the prerelease as described above. GitHub plan and repository Actions settings govern availability and retention.
