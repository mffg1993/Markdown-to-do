# Markdown Tasks

**Version 2.6.0 · Private beta · Chrome desktop**

Manage your to-do lists as ordinary Markdown files in your own private GitHub repository. The extension provides a visual editor; GitHub stores and versions your data. No dedicated backend, database, subscription or Node.js installation is required for users.

## Download and install

Open [Releases](https://github.com/mffg1993/Markdown-to-do/releases) for tagged builds when available, or use [Code → Download ZIP](https://github.com/mffg1993/Markdown-to-do/archive/refs/heads/main.zip) for the current source. The source archive is directly installable.

1. Extract the ZIP into a permanent directory.
2. Open `chrome://extensions` in Chrome.
3. Enable Developer mode and click **Load unpacked**.
4. Choose the extracted folder containing `manifest.json`.
5. Pin Markdown Tasks using Chrome's extensions menu. Click **Open tab** for the full editor.
6. Create a private GitHub repository for your lists, initialize it with a README, and create `Checklists/` by committing `Checklists/.gitkeep` (or your first Markdown checklist). You may instead use an existing private repository. The repository owner should be your own GitHub account.
7. Generate a [fine-grained personal access token](https://github.com/settings/personal-access-tokens/new) restricted to the data repository, with **Contents: Read and write**, an expiration and Metadata read access.
8. In extension Settings enter `your-username/your-list-repository` and the token; enter `Checklists` as the Repository folder (recommended); click **Save connection**.

For the original installation, the data repository is `mffg1993/My-Todo-Lists` and the folder is `Checklists`. The root-level checklists have already been migrated on GitHub. Existing users of that repository must update to v2.6.0 and select the folder on every device; do not create duplicate root lists. See [migration instructions](docs/INSTALLATION.md#migrate-an-existing-installation). Other testers should use their own private repositories and tokens unless intentionally sharing a list repository. A folder may also be used inside an existing repository. Folder selection limits extension operations, not token permissions.

See [Installation and setup](docs/INSTALLATION.md) for detailed steps, updating and uninstalling.

## Features

- Multiple Markdown lists in one configured repository folder (or root); popup and full browser-tab editor.
- Interactive checkboxes, direct editing, task deletion, nested tasks, collapsible headings and drag-and-drop / arrow reordering.
- Four priority states: ⚪ unassigned, 🔴 high, 🟠 medium, 🟢 low.
- Combined priority and pending/completed filters with matching-task counts and parent context.
- Import UTF-8 TXT files or pasted text into an editable Markdown preview; create, append, replace or download.
- Pastel category headings and per-section completion counts.
- Multiline task notes stored in Markdown.
- Animated whole-list completion ring, including subtasks.
- Optional checklist-wide deadline with playful countdown and urgency states.
- Collapsible quick links for project resources.
- Archive completed tasks in the same file, preserving notes and lifetime progress; restore all if needed.
- Raw Markdown editor and full-file export.
- Local drafts, automatic synchronization while Chrome runs, manual sync and conflict detection.

## Example list

```markdown
# Research

## Experiments
- [ ] 🔴 Analyze measurements
    > Note: Use the corrected calibration from the meeting.
- [x] 🟢 Calibrate setup
- [ ] 🟠 Prepare figures
    - [ ] Export plots
    - [ ] Check labels

## Manuscripts
- [ ] Revise introduction
```

## Everyday use

Select a file or create a new list. Click its checkbox to change completion, click the priority circle to cycle priorities, or use the pencil to rename a task. Use the arrows or drag handle to reorder. Filter by priority and status to focus on the current work; clear filters before structural edits. To paste an existing Markdown list, open **Markdown source** and click **Apply source changes**. For plain text, use **Import TXT / paste plain text** and review the converted preview.

See the [complete user guide](docs/USER_GUIDE.md) for controls and examples.

## Synchronization and privacy

Applied edits are saved locally; the worker schedules upload around 30 seconds after editing and polls about every minute while Chrome is running. Opening the editor or clicking Sync now also synchronizes. Actual timing depends on network access and Chrome alarms. If a remote version changes while you have a local draft, the extension reports a conflict instead of silently overwriting it. Export the draft, then merge manually.

Tokens are stored in Chrome local storage and are not encrypted by the extension. Scope tokens to the list repository only, use separate expiring tokens on each computer, and never share or commit them. No token is needed to build the extension.

Read the [security policy](SECURITY.md) and [architecture](docs/ARCHITECTURE.md).

## Project documentation

| Document | Purpose |
| --- | --- |
| [Installation](docs/INSTALLATION.md) | Setup, permissions, updating, removal |
| [User guide](docs/USER_GUIDE.md) | Tasks, Markdown, priority, filtering, import |
| [Architecture](docs/ARCHITECTURE.md) | Components, data model, sync and conflicts |
| [Troubleshooting](docs/TROUBLESHOOTING.md) | Common issues and draft recovery |
| [Testing](docs/TESTING.md) | Automated checks and manual beta acceptance |
| [Deployment](docs/DEPLOYMENT.md) | Packaging, private GitHub releases, rollback |
| [Contributing](CONTRIBUTING.md) | Development and reporting issues |
| [Security](SECURITY.md) | Data access and responsible reporting |
| [Changelog](CHANGELOG.md) | Version history |

## Beta status and limitations

The automated task, priority, filter, text-conversion, note, progress, deadline, links, archive and mocked folder synchronization tests pass. Live Chrome, authenticated GitHub and multiple-computer tests are still required. Use a disposable private list repository for initial testing. Only .md files directly in the selected folder on the default branch are supported (including any README.md in that folder). Markdown parsing is line-oriented, not full CommonMark. Plain-text conversion is heuristic and should be reviewed before applying. Automatic conflict merging, automatic extension updates, Chrome Web Store distribution, Safari and mobile support are not included.

The source repository is private; only authorized GitHub collaborators can download it. Personal data repositories remain separate.

## Folder-based storage

Create a folder on GitHub first by committing a file such as `Checklists/.gitkeep` or `Checklists/First-list.md`. In Settings, enter `Checklists` (or a nested path) and save. Leave the token blank to reuse it for the same repository. Leave the folder blank for existing root-based installations. The extension never moves existing files automatically; the maintainer's original lists were moved separately through GitHub. Sync or resolve dirty drafts before changing folders. Only one folder is active at a time; subfolders are not scanned. A GitHub Contents token grants repository-wide access, not folder-only access.
