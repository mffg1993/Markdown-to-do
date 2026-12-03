# Markdown Tasks

**v2.7.0 · Chrome, Firefox and Safari desktop · Public preview**

A source-available, project-oriented checklist manager that keeps your tasks in ordinary Markdown files on GitHub. Use it for manuscript revisions, meeting follow-ups, experiments, or any project that has a clear set of things to complete.

**Your checklists, your files, your repository.** No dedicated server, database, subscription, or proprietary file format.

[Download the source](https://github.com/mffg1993/Markdown-to-do/archive/refs/heads/main.zip) · [Installation guide](docs/INSTALLATION.md) · [User guide](docs/USER_GUIDE.md) · [License](LICENSE.md) · [Sharing notes](docs/ANNOUNCEMENT.md) · [Changelog](CHANGELOG.md)

This is a desktop WebExtension distributed as source, not a browser store listing. Chrome loads it unpacked; Firefox loads it temporarily for development until an add-on is signed; Safari on macOS loads it temporarily, or uses an Apple app package for lasting installation. See the [browser-specific installation steps](docs/INSTALLATION.md#firefox-and-safari). Start with a disposable private data repository.

## What it does

| Feature | Description |
| --- | --- |
| Checklists | One Markdown file per project, with headings, nested tasks, inline editing and reordering. |
| Priorities | Click to cycle ⚪ unassigned, 🔴 high, 🟠 medium and 🟢 low; filter by priority or completion. |
| Categories | Pastel section headers, collapsible groups and per-section completion counts. |
| Task notes | Save multiline meeting answers, explanations and references with individual tasks. |
| Progress | Animated completion ring counts all tasks and subtasks, including archived tasks. |
| Deadline | Optional checklist-wide due date with a playful countdown and completion celebration. |
| Quick links | A small collapsible area for manuscripts, reviews, data and other project resources. |
| Archive | Archive completed task blocks without losing their notes or progress; restore all when needed. |
| Import and export | Convert TXT or pasted text, edit Markdown directly, and export the entire list. |
| GitHub sync | Local drafts, scheduled synchronization while the browser runs, manual sync and conflict detection. |
| Folder storage | Select an existing folder in your repository, including nested paths; root mode remains supported. |

## Quick start

### 1. Install the extension

1. Download the [source ZIP](https://github.com/mffg1993/Markdown-to-do/archive/refs/heads/main.zip) and extract it to a permanent folder, or build the runtime archives with `python3 scripts/package.py`.
2. For Chrome, open `chrome://extensions`, enable Developer mode, then **Load unpacked** and select the folder with `manifest.json`.
3. For Firefox and Safari, follow [installation and development testing](docs/INSTALLATION.md#firefox-and-safari).
4. Pin Markdown Tasks to your toolbar. Use **Open tab** for a larger editor.

### 2. Prepare your data repository

Create or choose a private GitHub repository under your own account. Initialize it with a README, then create a folder by committing `Checklists/.gitkeep` or a first Markdown file under `Checklists/`. Git does not track empty directories.

Recommended layout:

```text
My-Todo-Lists/
├── README.md
├── Checklists/
│   ├── Manuscript-revisions.md
│   └── Experiments.md
└── Other-project-data/       # optional, not synchronized by Markdown Tasks
```

The extension source repository is separate from your data repository. Each user should use their own private repository unless intentionally sharing tasks.

### 3. Connect GitHub

Create a [fine-grained personal access token](https://github.com/settings/personal-access-tokens/new), limited to your data repository, with an expiration, **Contents: Read and write**, and Metadata read access.

Open extension Settings:

| Setting | Example |
| --- | --- |
| Repository | `your-username/My-Todo-Lists` |
| Repository folder | `Checklists` |
| GitHub token | Your own scoped token |

Click **Save connection**, then **Sync now**. The active location is shown below the list selector. Create a disposable test checklist and verify the GitHub file before relying on synchronization.

Leave the folder blank for root mode. A nested path such as `Research/Checklists` is also supported. Only Markdown files directly in the selected folder on the default branch are scanned; subfolders are not scanned.

## Example checklist

```markdown
# Manuscript revisions

<!-- markdown-tasks:meta -->
**Due:** 2026-12-15
**Quick links:**
- [Manuscript](<https://example.org/manuscript>)
<!-- /markdown-tasks:meta -->

## Theory
- [ ] 🔴 Verify the equations
    > Note: Confirm the convention used in the meeting.
- [x] 🟢 Check notation

## Figures
- [ ] 🟠 Update Figure 1
    - [ ] Export plots
    - [ ] Check labels
```

The extension reads and writes the Markdown itself, so your lists remain accessible on GitHub or in any text editor. The deadline, links, notes and archive use readable Markdown with reserved comment markers. Keep those markers intact.

## Everyday use

Select or create a checklist, check tasks off, edit titles, and use the priority circles to organize work. Add a deadline or quick links when useful. Click the note icon to record meeting answers. Clear filters before structural changes or archiving. Completed task blocks can be archived and restored without changing whole-list progress; restored blocks appear in a Restored tasks section rather than their original positions.

For existing Markdown, use **Markdown source → Apply source changes**. For plain text, use **Import TXT / paste plain text** and review the preview before applying.

## Updating and migrating

For an existing unpacked installation, export pending drafts, replace the files in the same extension directory, and reload it in the browser's extension settings. No automatic extension update is configured.

Version 2.6 introduced folder selection. To move existing lists, first sync or export drafts on every device, move the Markdown files through GitHub or Git, and configure the new folder. The extension does not move files automatically. The same repository's stored token can be reused by leaving the token field blank. Other open editors must be reopened after a location switch.

If your old root files have already moved and a dirty cache blocks the switch, preserve every draft before recovery; do not recreate duplicate root files. See [migration and recovery instructions](docs/INSTALLATION.md#migrate-an-existing-installation).

## Synchronization and privacy

Applied edits are saved locally. The background script schedules uploads around 30 seconds after edits and polls roughly every minute while the browser runs; Sync now requests synchronization directly. Timing depends on network access and browser alarms, particularly in Safari. Remote changes that conflict with a local draft are reported rather than silently overwritten. Export drafts and merge manually when necessary.

Tokens and cached data are stored in browser extension local storage, without additional encryption. Use expiring, repository-scoped tokens and never commit or share them. Folder selection limits normal extension operations, **not** GitHub token permissions: Contents access applies to the entire selected repository. No token is needed to build or test the code. No analytics or additional backend is implemented.

See [SECURITY.md](SECURITY.md).

## Documentation

| Guide | Contents |
| --- | --- |
| [Installation](docs/INSTALLATION.md) | Setup, folder selection, updates and migration |
| [User guide](docs/USER_GUIDE.md) | All checklist features and Markdown format |
| [Troubleshooting](docs/TROUBLESHOOTING.md) | Sync, conflicts and draft recovery |
| [Architecture](docs/ARCHITECTURE.md) | Parser, storage, worker and folder scope |
| [Testing](docs/TESTING.md) | Automated and manual acceptance checks |
| [Deployment](docs/DEPLOYMENT.md) | Packaging, releases and rollback |
| [Contributing](CONTRIBUTING.md) | Development and reporting bugs |
| [Security](SECURITY.md) | Credentials, privacy and reporting |
| [Changelog](CHANGELOG.md) | Version history |

## Public preview status

Model, browser message and mocked worker synchronization tests run in CI. Live Firefox, Safari, authenticated GitHub and multi-device acceptance testing remain to be completed. Use a disposable private repository for initial testing.

Current scope: desktop browsers, one repository/folder at a time, line-oriented Markdown parsing, no recursive folder scanning or automatic conflict merging. TXT conversion is heuristic. Store distribution, automatic extension updates and mobile testing are not yet included.

The source code and your checklist data live in separate repositories. Making this source repository public does not make any user's checklist repository public.

## License

[PolyForm Noncommercial 1.0.0](LICENSE.md) permits noncommercial use, modification and redistribution under its terms. Educational institutions and public research organizations are included among its permitted users. Commercial use requires separate permission from the copyright holder. This is **source available**, not an OSI open-source license. Do not publish tokens or private checklist contents in an issue.
