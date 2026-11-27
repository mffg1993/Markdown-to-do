# Architecture and troubleshooting

## Data flow

Chrome popup or full tab → app.js → model.js for text edits → worker.js through runtime messages → chrome.storage.local cache → GitHub Contents API.

Each cache entry stores text, base, sha, dirty and optionally error. The base and SHA refer to the last fetched or committed version. Worker operations are serialized within the service worker. A poll checks root directory entries, retrieves changed files, and attempts to upload dirty files using the stored SHA. A changed SHA produces a conflict rather than an overwrite. The remote repository remains the authoritative shared store. Local edits remain local until a successful commit.

## TXT conversion

The textToMarkdown helper in model.js is a local, deterministic checklist converter. app.js reads local files through File.text(), displays editable preview, and submits a normal edit or a new-file message with initialText only after explicit Apply. Downloading the preview does not change storage. No new extension permissions or external conversion service are needed.

## Permissions and security

Storage is needed for the local cache and credentials; alarms for periodic background synchronization. Host access is restricted to api.github.com. No third-party backend is used. The fine-grained token is stored in Chrome local storage, unencrypted by the extension. Scope it to My-Todo-Lists with Contents read/write. Use separate expiring tokens and never commit them. Do not use a broad classic token.

## Troubleshooting

- 401: verify token expiration or replace the token.
- 403: check repository Contents permissions and API rate limits.
- 404: confirm repository name, initialization, selected token repository and private access.
- Conflict: export the draft first. Reload remote if it exists, merge the exported changes into the current source and apply. If remote was deleted, preserve the exported draft and recreate via GitHub or a different filename.
- Pending: check network, token, Chrome running and Sync now; inspect the extension service worker console in chrome://extensions if necessary.
- Tasks missing: use ordinary Markdown checkboxes outside fenced code blocks; only root-level .md files are listed.
- Extension won't load: select the directory containing manifest.json, not its parent.
- Changes not visible on another computer: check both installations use the same repository and successful sync; try Sync now.

To change repositories, resolve dirty drafts first. Do not assume multiple open editor windows or devices will automatically merge changes.
