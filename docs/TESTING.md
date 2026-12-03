# Testing and beta acceptance

## Automated tests

From the source directory with Node.js installed:

```sh
node --check model.js
node --check app.js
node --check worker.js
node tests/model.test.js
node tests/worker.test.js
node tests/browser.test.js
python3 tests/package.test.py
```

The model tests cover task parsing, completion, editing, nested block movement/deletion, fenced code, priority changes and preservation, combined filters and parent/heading context, and TXT conversion. Model tests exercise pure Markdown transformations, including notes, progress, deadline metadata, links and archive operations. Worker tests mock extension storage and GitHub to exercise folder synchronization and scope switching. Browser tests check both callback and Promise message responses, and package tests inspect browser-specific archives. None exercises a live browser or authenticated GitHub requests.

## Manual acceptance checklist

Use an initialized disposable private repository and a separate scoped token. Do not test destructive operations against real personal lists.

### Install and core editing

- [ ] Load unpacked on Chrome; no manifest or service worker errors.
- [ ] Connect with scoped token; select existing Markdown and create Test.md.
- [ ] Add, complete, uncheck and rename tasks, including Unicode.
- [ ] Reorder with arrows and drag; move a top-level task to a heading.
- [ ] Create, collapse and move nested tasks; delete a disposable task block.
- [ ] Edit raw Markdown, Apply, export, and check non-task prose.
- [ ] Open full tab and popup separately.

### Firefox and Safari preview

- [ ] Load the Firefox archive temporarily in Firefox 140+; open popup and full tab without background or manifest errors.
- [ ] Load the plain archive as a macOS Safari temporary extension; grant GitHub website access, then open popup and full tab.
- [ ] In each browser, create and edit a disposable list, press Sync now, and check the exact Markdown and GitHub commit.
- [ ] Close the popup, edit a disposable list, and verify the upload alarm while the browser remains running.
- [ ] Close and reopen each browser, reinstall temporary extensions if needed, and confirm remote list retrieval.
- [ ] Test simultaneous remote changes, offline edits and conflict recovery in both browsers.
- [ ] On a Mac, run the Safari packager, inspect its warnings, and build the generated Xcode app before claiming a lasting install or iOS support.

### Priorities and filters

- [ ] Cycle all four priorities and verify emoji storage.
- [ ] Check, rename and move a priority task; verify priority survives.
- [ ] Filter all four priorities separately, combine with pending/completed, and clear.
- [ ] Verify match counts, parent context, heading visibility and empty state.
- [ ] Verify filtering alone does not alter source, order or GitHub commits.
- [ ] Verify completion/priority changes update matches; structural edits return after Clear.
- [ ] Export filtered view and confirm full file contents.

### Import

- [ ] Paste plain text and open local UTF-8 TXT; review headings, tasks and nesting.
- [ ] Verify existing checkboxes, priority emojis, wrapped descriptions and numbered headings.
- [ ] Edit preview; download without modifying storage or GitHub.
- [ ] Create, append, cancel replacement and confirm replacement on a disposable file.
- [ ] Confirm duplicate filename checks and preservation of preview on errors.
- [ ] Verify original local TXT remains unchanged.

### Synchronization and safety

- [ ] Sync now and verify GitHub commits and exact Markdown.
- [ ] Close popup while Chrome runs; verify alarm-triggered upload.
- [ ] Connect a second computer using the same test data repo; check retrieval.
- [ ] Edit directly on GitHub; verify Chrome refresh.
- [ ] Disconnect network; apply changes; reconnect and verify retry.
- [ ] Create competing local and remote changes; verify conflict and retained draft.
- [ ] Export conflict, reload, manually merge and verify both changes.
- [ ] Revoke test token; verify error handling and preserved drafts.
- [ ] Export drafts, update using same directory, reload and verify settings.

### Notes, colored headings and progress

- [ ] Verify six-color heading cycle, section totals and stability during filtering.
- [ ] Add, edit, clear and sync multiline notes on parent and child tasks.
- [ ] Verify notes move with tasks, survive rename/completion/priority changes and do not alter unrelated content.
- [ ] Verify stale note saves preserve the open draft and reject overwriting changed source.
- [ ] Check ring at 0%, partial completion and 100%, then reopen a completed task.
- [ ] Verify filters and collapsing do not change progress, notes are not counted, and reduced motion disables animation.

### Checklist deadlines, links and archive

- [ ] Set, edit and clear a due date; verify all countdown states and 100% completion.
- [ ] Add named links with parentheses and query strings; open/remove; reject unsafe schemes.
- [ ] Verify deadline and links sync to another device and do not count as tasks.
- [ ] Archive a completed parent, a completed nested task under an open parent, and a completed task with notes; confirm unchecked descendants remain active.
- [ ] Verify progress is unchanged, active filters exclude archived tasks and new tasks/imports appear before archive.
- [ ] View archived Markdown, restore all, export and verify full content; verify raw Markdown editing preserves markers.
- [ ] Test simultaneous remote edits and offline archiving with disposable data.

## Release gate

Record browser version, OS, tested commit, date and pass/fail results. Automated model tests and JavaScript parsing passed during development of 2.6.0, including mocked folder synchronization. Live browser and GitHub acceptance remain unverified. Label this release a public preview until the checklist is completed; fix data-loss or authentication defects before recommending it for important lists or broad adoption.

### Folder storage

- [ ] Connect to an existing nested folder; verify root README and subfolder contents are excluded.
- [ ] Create, import, edit and reload lists; confirm commits only target the selected folder.
- [ ] Test invalid/missing folder, token reuse, dirty-draft switch refusal, same-named lists across folders, and stale open tabs.
- [ ] Verify legacy blank folder installations continue to sync root files.
- [ ] Simulate a root-to-folder move with clean and dirty cached lists; confirm old-path conflicts retain dirty drafts, new-folder lists are visible, and no root duplicates are created.
- [ ] Verify the root README and other tool folders are excluded from folder-scoped synchronization.
