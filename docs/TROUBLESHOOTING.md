# Troubleshooting and recovery

| Problem | What to try |
| --- | --- |
| Extension cannot load | Extract ZIP first; select the folder that directly contains manifest.json; inspect errors at chrome://extensions. |
| 401 Unauthorized | Check token expiration, regenerate a scoped token and reconnect. |
| 403 Forbidden | Check Contents read/write, selected repository, organization approval and API rate limits. |
| 404 Not Found | Confirm owner/repo, private access and that the default branch has an initial commit. |
| 409 SHA mismatch | A remote edit reached GitHub before this upload. Export the local draft first, update to 2.7.2 and click Sync now. If a conflict remains, compare and merge both copies as described below. |
| Lists disappeared after migration | Update to v2.6.0, set Repository folder to Checklists (or your chosen folder), save connection, and sync. Do not recreate root files. |
| No tasks | Select a .md file directly inside the configured folder; use Markdown checkbox syntax outside fenced code. |
| Missing tasks | Clear both filters and expand headings; inspect full Markdown source. |
| Pending changes | Verify network, token and Chrome running; click Sync now and inspect status. |
| Different computers disagree | Verify the same data repository and folder, successful upload and retrieval; sync on both. |
| Import looks wrong | Edit the Markdown preview before Apply; ambiguous text is heuristic. |
| Duplicate filename | Pick a different name or select the existing file and append. |
| Archived task missing from active list | Expand View archived tasks or Restore all; archive is included in raw source/export. |
| Deadline/link metadata missing | Inspect the reserved metadata markers in Markdown source; verify the same file and sync. |
| Note save blocked | Copy the draft, reopen the task after refreshing, then save against the current list. |
| Progress differs from filtered count | The ring counts the whole selected file including subtasks. |
| Raw draft blocks editing | Apply or export the raw draft first. |
| Extension update loses settings | Reload the original unpacked directory or reconnect; remote data remains in GitHub. |

## Recover a conflict safely

1. Export the complete local draft to a separate local file.
2. Check the remote file and its GitHub history.
3. If the remote file exists, choose Reload remote only after the export is safe.
4. Merge the desired local and remote content manually in Markdown source.
5. Apply source changes, click Sync now, and verify GitHub.
6. If the remote file was deleted, keep the exported draft and import it as a new file or recreate the file directly on GitHub.

Do not remove the extension, change repositories or folders, discard drafts or clear browser extension data before exporting unsynchronized work. GitHub cannot recover text that was never uploaded.

## Reporting a bug

Include extension version, Chrome version, operating system, steps to reproduce, expected/actual behavior and a sanitized example Markdown document. Include a redacted error from chrome://extensions → service worker inspection if useful. Never attach tokens, full private lists, authorization headers or unsanitized browser storage.

- Folder not found: create a file such as `Checklists/.gitkeep` on the default branch, verify the relative path and token permissions, then reconnect.
- Location switch blocked: sync or export and resolve every dirty list; apply/export unapplied raw drafts. A stale editor must be reopened before saving.

## Recover a draft after a folder migration

If an older root-based cache contains dirty drafts after the remote files have moved, the worker may report a remote deletion conflict and refuse the folder switch. Export every affected draft before attempting recovery. A deleted old path cannot be reloaded. Verify the exported copies and the new folder on GitHub, then use a fresh installation in a different unpacked directory if necessary, with the correct folder and token. Manually merge drafts into the files in the new folder. Do not remove the original installation until all recovered changes are verified on GitHub. See [installation migration steps](INSTALLATION.md#migrate-an-existing-installation).
