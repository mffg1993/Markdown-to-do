# Changelog

## 2.7.2 — Checkbox sync recovery

- Recognize remote checkbox changes already present in a local draft even when tasks have been added or reordered. Keep conflicts for ambiguous duplicate titles and remote prose edits.
- Add a regression check for the Firefox test list case.

## 2.7.1 — Synchronization conflict recovery

- On a stale upload response, reread GitHub and keep the local draft if the remote copy differs.
- When the local draft already contains every remote line change, retry safely with the latest file SHA.
- Cover the stale SHA and conflicting edit cases with mocked worker tests.

## 2.7.0 — Cross-browser preview

- Run one Manifest V3 background script as a Chrome service worker or as a Firefox/Safari event page.
- Use Promise-based Firefox/Safari extension APIs while retaining Chrome message callbacks.
- Produce a separate Firefox package with an add-on ID and authentication-data transmission declaration; the plain archive supports Chrome and temporary macOS Safari installation.
- Document browser-specific installation, signing and live acceptance checks. Firefox and Safari have not yet been verified on their native browsers.

## 2.6.0 — Private beta

- Select an existing GitHub repository folder, including nested paths; legacy root connections remain supported.
- Scope all list reads, writes and imports to the selected folder; prevent stale editor writes and location changes with dirty drafts.
- Reuse the existing token when switching folders in the same repository. No automatic file migration.
- Updated documentation and mocked worker tests.
- The original data repository was separately migrated to `Checklists/`; documented the new connection settings and recovery steps for old root-based caches. No additional extension version bump for documentation-only changes.

## 2.5.0 — Private beta

Added checklist-level deadline countdown, named quick links, and reversible same-file archiving of completed task blocks. Archived tasks remain part of overall progress. Updated documentation and regression tests. Live browser acceptance remains pending.

## 2.4.0 — Private beta

Added pastel section headings and completion counts, editable multiline Markdown-backed task notes, and an animated whole-list completion ring with reduced-motion support. Updated tests and documentation. Live browser validation remains pending.

## 2.3.0 — Private beta

Release preparation: consolidated user, installation, architecture, testing, troubleshooting, contribution, security and deployment documentation; added a runtime-only packaging script. Automated model tests pass; live Chrome and cross-device acceptance are pending.

Added local TXT file and pasted-text conversion with editable Markdown preview, local .md download, and create/append/replace import modes. Conversion preserves recognized completion and priority markers and infers headings, subtasks and wrapped descriptions.

## 2.2.0

Added combined priority and completion filters, match counts, contextual parent tasks and heading hierarchy. Filtered views preserve original task order and full Markdown source. Structural task editing is available after clearing filters.

## 2.1.0

Added clickable per-task priority circles (high, medium, low, unassigned) stored as portable Markdown emoji prefixes. Priority survives completion, renaming, reordering and GitHub synchronization; existing unmarked tasks are unchanged.

## 2.0.0

Added inline editing, nested tasks, collapse controls, drag-and-drop and arrow reordering, background synchronization, local drafts and SHA-based conflict detection. Added installation, architecture, troubleshooting and test documentation.

## 1.0.0

Initial Markdown editor with file selection, interactive checkboxes and manual GitHub synchronization.
