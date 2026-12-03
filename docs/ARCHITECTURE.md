# Architecture

## Components and data flow

```text
Popup / full browser tab (index.html, style.css)
     |
     app.js — user interaction, draft preview, filtering, runtime messages
     |
     model.js — parsing and pure Markdown transformations
     |
     worker.js — serialized messages and alarm-triggered synchronization
     |
     browser extension storage.local <-> GitHub REST Contents API
```

manifest.json defines Manifest V3 entry points, storage/alarms permissions and GitHub API host access. Chrome runs worker.js as a service worker; Firefox and Safari run it as a nonpersistent background script. The Firefox archive adds an add-on ID and data-transmission declaration. There is no external application server. The extension repository contains code only; each user's data repository holds their Markdown.

## Markdown model

parse returns lines, original newline convention, tasks and heading records. Tasks carry line index, indentation, completion, title, priority, block end, parent and section. modify performs check/edit/priority/delete. move relocates task blocks without discarding nested content. The parser is line-oriented, recognizes ordinary list checkboxes and ATX headings, and skips fenced code. It does not implement full CommonMark.

Priority values 0–3 represent unassigned/high/medium/low; the persisted form is an optional emoji prefix after the checkbox. filterTasks returns match, visible-task and visible-heading sets without changing source. The UI displays nonmatching ancestors as context and disables structural operations while filtered.

## Notes and progress

readTaskNotes identifies the consecutive explicit Note block immediately below a task. modify with kind notes replaces only that block. Task block operations move/delete its notes with it. Note editing uses the original file snapshot and the existing worker edit message. Stale edits are rejected. completionStats counts all parsed checkboxes; sectionStats counts a heading subtree. The ring is SVG/CSS, with reduced-motion support. Colors derive from heading order. Filtering does not alter totals or Markdown.

## Checklist metadata and archive

documentBounds detects reserved standalone metadata and archive comments outside fenced code. readListMeta/writeListMeta read and update the bounded due-date and link block, using visible Markdown. The UI renders only HTTP(S) links, opens them in a new tab with noopener/noreferrer, and computes local-calendar deadline states without scheduled notifications.

The active parser stops at the archive marker; archived Markdown remains in the same file. archiveCompleted selects checked subtrees without pending descendants, promotes independently archived nested blocks to top level and records their heading/parent context and date. Whole-list progress includes archived checkboxes. appendActive inserts before the archive. restoreArchive removes the marker and reactivates the blocks under Restored tasks, not their original positions. All operations are single-file edits through the existing worker; no multi-file transaction is needed.

## TXT conversion

textToMarkdown uses deterministic heuristics to convert UTF-8 plain text to a checklist. The browser reads local files with File.text(). Conversion and preview stay local until Apply; the worker receives a normal edit message or a new-list message with initialText. Downloading the preview does not mutate storage. Limits are approximately 1 MB input file and 1 million characters per applied preview.

## Local state and messages

Extension storage.local stores cfg (repository, optional relative folder and token) and cache. Each cache record contains text, base, sha, dirty, optionally error. The base and SHA represent the last known remote file, not a guaranteed latest version. Worker messages: connect, edit, new, discard and sync. Edit requires matching previous local text, protecting against stale editor writes. Worker operations are serialized within the worker. Chrome storage changes refresh the editor. An unapplied source or import preview is transient.

## Synchronization

A new edit schedules an upload alarm (~30 seconds); polling runs roughly every minute. The worker lists selected-folder entries, fetches new or changed Markdown and retries dirty copies. It encodes UTF-8 content for the Contents API. Existing-file updates include the cached blob SHA. If remote SHA differs and the remote content does not already equal the local draft, the worker retains the draft and reports a conflict. Remote deletion of a dirty existing file is also a conflict. Successful updates become GitHub commits. There is no automatic three-way merge, distributed lock or guarantee of immediate background scheduling. File listing and fetch use the repository's default branch.

## Security boundaries

Only api.github.com is requested as a host permission. Tokens and cached task data remain in browser extension local storage, unencrypted by the extension. Token permissions should be restricted to the data repository (Contents read/write). GitHub processes requests and retains committed history under its own policies. No credentials are required by unit tests or packaging. See SECURITY.md.

## Supported scope

Desktop Chrome, Firefox and macOS Safari, direct .md files in one selected repository folder (or root) per installation. Use small text files and one editor window per Chrome profile where possible. API rate limits, browser storage quotas, sleeping devices and concurrent changes can affect synchronization. Multi-device behavior requires live acceptance testing. Browser-specific package signing, mobile testing and PWA support are future work.

## Folder scope and cache safety

normalizeFolder validates path segments; listPath prefixes the selected folder to a basename, and endpoint URL-encodes each segment. Every read, write, discard and list operation uses the configured location. New configuration is validated by reading the target directory before replacing the old cache. Dirty caches block location switches. Cache keys remain file basenames within a single active repository/folder. UI messages carry the repository/folder scope key; stale windows cannot edit the new location. Existing configurations without a folder use the root. Missing folders or non-directory paths are errors; files are not moved automatically. Folder filtering is not an authorization boundary.

The original private data repository now uses `Checklists/` for the extension and `Research-Manager/` for separate project-manager data. These are organizational boundaries, not token access boundaries. Root and folder caches are not merged or migrated automatically; an externally moved dirty file is treated as a remote deletion conflict.
