# Markdown Tasks — v2.3

Chrome extension for managing Markdown-based to-do lists with automatic bidirectional GitHub synchronization, task editing, checkboxes, subtasks and drag-and-drop reordering across multiple devices.

## Repositories

- [Markdown-to-do](https://github.com/mffg1993/Markdown-to-do): this extension's source code.
- [My-Todo-Lists](https://github.com/mffg1993/My-Todo-Lists): private data repository; each root-level Markdown file is a list.

No external server, database, Node.js runtime or subscription is required.

## Install

1. Make sure My-Todo-Lists has an initial commit (e.g. a README).
2. Create a [fine-grained GitHub personal access token](https://github.com/settings/personal-access-tokens/new) with an expiration, resource owner mffg1993, access to **only My-Todo-Lists**, and repository permission **Contents: Read and write**.
3. In this repository select Code → Download ZIP. Extract it into a permanent folder.
4. Open chrome://extensions, enable Developer mode, select Load unpacked and choose the folder containing manifest.json.
5. Open the extension, enter **mffg1993/My-Todo-Lists** and the token in Settings, then Save connection.
6. Select a file or click New list. Pin the extension from the Chrome toolbar if desired.
7. Repeat on each computer; separate expiring tokens are recommended.

Do not paste tokens into chat, source code, or Markdown. They are stored locally, not encrypted by the extension. Revoke lost or compromised device tokens.

## Usage

| Control | Action |
|---|---|
| File selector | Open any root-level .md file |
| New list | Create a Markdown file |
| Checkbox | Mark complete/incomplete |
| Priority circle | Cycle unassigned → high → medium → low → unassigned |
| Priority filter | Show all, high, medium, low or unassigned tasks |
| Status filter | Show all, pending or completed tasks |
| Clear | Reset both filters and restore the full view |
| Import TXT / paste plain text | Convert text, preview Markdown, then create, append or replace |
| Add | Append a task |
| Pencil or double-click | Edit task text |
| Up/down | Reorder sibling tasks |
| Grip | Drag compatible tasks to reorder |
| Drop top-level task onto heading | Move task to category |
| Plus beside task | Add subtask |
| Triangle | Collapse categories or subtasks |
| Cross | Delete a task and its nested content |
| Markdown source / Apply | Edit full Markdown and apply changes |
| Export .md | Download local text or unapplied source draft |
| Sync now | Immediately retrieve and upload changes |
| Reload remote | Discard dirty local draft and reload |
| Open tab | Use a larger editor |

## Task priorities

Click the circle beside a task to cycle ⚪ unassigned, 🔴 high, 🟠 medium, 🟢 low, then back to unassigned. The priority is independent of completion and does not reorder tasks. It is stored as an emoji prefix immediately after the Markdown checkbox (no prefix for unassigned), e.g. `- [ ] 🔴 Important task`. Existing plain tasks require no migration. A leading red, orange or green circle followed by whitespace is interpreted as a priority marker. Raw Markdown and direct GitHub edits can set the same marker. Older extension versions show the marker as part of the task title.

## Filtering tasks

Use the Priority and Status selectors above the task list. They can be combined (e.g. high priority + pending). Filters apply to the selected Markdown file, not the whole repository. The number of matching tasks is displayed, with nonmatching parent tasks shown for context and relevant heading ancestors retained. Empty categories are hidden. Filtering automatically expands relevant branches without changing saved collapse choices. Matching tasks can be checked, renamed or reprioritized. Clear filters to add tasks, reorder, collapse, add subtasks or delete; this avoids accidental structural changes while some tasks are hidden. Filters are temporary view settings and never modify Markdown or change task order. Raw source and export always contain the full list. Reopening the editor resets filters to All.

## Importing TXT and plain-text lists

1. Open **Import TXT / paste plain text** in the editor.
2. Choose a local UTF-8 .txt file or paste text into the input box.
3. Click **Convert to Markdown** (selecting a file also triggers conversion).
4. Review and edit the Markdown preview. Use **Download .md** to export without importing, or select a destination: create a new list, append to the selected list, or replace the selected list (requires confirmation).
5. Click **Apply import**. Applied text is saved locally, then synchronized by the existing GitHub worker. The original text file is untouched.

Conversion is heuristic: existing Markdown headings, underlined headings, uppercase section titles, numbered uppercase section headings and short colon-ended headings become categories; bullets, numbered items, checkbox markers and plain lines become Markdown tasks. Checkbox completion and leading priority emojis are preserved. Explicitly marked indented items become subtasks; indented unmarked lines immediately following a task are treated as wrapped descriptions. Fenced code blocks are kept. Review ambiguous headings, wrapped text, indentation and prose before applying. Input and applied preview are limited to about 1 MB / 1 million characters. Local text is read as UTF-8. Conversion is designed for checklists, not arbitrary document formatting.

## Example

```markdown
# Research

## Experiments
- [ ] 🔴 Analyze data
- [x] 🟢 Calibrate setup
- [ ] 🟠 Prepare figures
    - [ ] Export plots
    - [ ] Check labels

## Administration
- [ ] Send update
```

## How synchronization works

Applied edits are stored locally immediately. The service worker schedules upload roughly 30 seconds after editing and polls roughly every minute while Chrome runs; actual timing depends on Chrome alarms. Opening the extension also synchronizes. Offline drafts retry on future polls.

GitHub content SHAs detect concurrent changes. If a conflict occurs, export your local draft, reload the remote file, manually merge the two versions in Markdown source, apply and synchronize. There is no automatic merge. GitHub keeps commit history.

## Source and developer documentation

- manifest.json: Chrome Manifest V3, permissions, entry points.
- index.html and style.css: popup and full-tab editor.
- model.js: line-oriented task parser, completion, edits, deletion and block movement.
- app.js: interface, local draft handling, worker messages.
- worker.js: GitHub Contents API, UTF-8 encoding, local cache, serialized operations, alarms, conflict detection.
- [Architecture and troubleshooting](docs/ARCHITECTURE.md)
- [Manual acceptance tests](docs/TESTING.md)
- [Changelog](CHANGELOG.md)

## Updating

Export pending drafts before updating. Replace the files in the original unpacked extension directory and click Reload in chrome://extensions. Keeping the same directory helps retain the extension ID and its local settings. Install or update on each computer individually.

## Known limitations

Only root-level Markdown files on the default branch are supported (including README.md). Markdown parsing is line-oriented, not full CommonMark. Drag moves compatible indentation levels; parent task blocks move with nested content. Source drafts are not persisted until Apply. Use one editor window per profile where possible. Chrome must be running for synchronization. GitHub API limits apply. Live Chrome and authenticated end-to-end sync still require testing.
