# User guide

## Working with lists

Select a Markdown file directly inside the configured repository folder in the dropdown. New list creates a new .md file; use letters, numbers, underscores, hyphens and spaces in new filenames. A README in the selected folder may also appear; the root README is not shown when a subfolder is selected. Open tab provides a larger editor.

| Control | Function |
| --- | --- |
| Checkbox | Toggle completed/pending |
| Add | Append a top-level task at the end of the file |
| Pencil or double-click | Rename a task; Enter or blur applies the edit |
| Up/down | Move among siblings in the same section |
| Grip | Drag before or after compatible tasks |
| Drop onto heading | Move a top-level task to that category |
| Plus beside task | Add a subtask |
| Triangle | Collapse a heading or nested task |
| Cross | Delete a task and its nested content after confirmation |
| Due date / Save | Set the optional deadline for the entire checklist |
| Quick links | Add named HTTP/HTTPS project links; remove using × |
| Archive completed | Move fully completed task blocks to the archive |
| Restore all archived tasks | Return archived blocks to the active list under Restored tasks |
| Note icon | Add, view, edit or clear task notes |
| Priority circle | Cycle unassigned, high, medium, low, unassigned |
| Priority / Status | Filter the selected file |
| Clear | Restore the unfiltered view |
| Markdown source | View/edit the entire file; Apply source changes saves |
| Export .md | Download the entire file (or current unapplied raw draft) |
| Sync now | Request upload and retrieval |
| Reload remote | Discard local dirty copy after confirmation and retrieve GitHub version |

## Markdown format

```markdown
# Project
## Category
- [ ] 🔴 Urgent task
- [ ] 🟠 Medium priority
    - [ ] Nested task
- [x] 🟢 Completed low priority
- [ ] Unassigned task
```

ATX headings (# through ######) define categories. Use standard checkbox markers. Four spaces per nested level is recommended. Priorities are emoji prefixes after the checkbox; no prefix means unassigned. The extension recognizes leading red, orange or green circles followed by whitespace. Completion and priority are independent. Other non-task lines remain in the source; complex formatting and continuation text may not be fully visible in the task UI. Task blocks, including nested content, move together. Deletion removes the entire block.

To paste existing Markdown, select or create a list, expand Markdown source, paste, and click Apply source changes. Unapplied raw edits are not saved; export them before closing.

## Section colors, task notes and progress

Headers cycle through six pastel colors in heading order. They are visual only, not stored as metadata. Each header shows completed/total tasks in its section and subsections. The animated ring counts every checkbox in the selected file equally, including subtasks and filtered-out tasks. Headings and notes are excluded. Reduced-motion preferences disable animation.

Click the note icon beside a task; a highlighted icon indicates existing notes. Enter multiline meeting answers or references, then Save notes; clear and save to remove notes. Unsaved dialog text is transient; prefer the full tab for long notes. If the list changes while the dialog is open, copy your draft and reopen the task. Notes move with tasks and are removed when a task is deleted. Matched rows can edit notes when filtered.

```markdown
- [ ] 🔴 Correct focal width
    > Note: Use 1/e² intensity width.
    > Note:
    > Note: Compare against measured data.
    - [ ] Export the plot
        > Note: Use the previous axes.
```

Notes are consecutive lines immediately below the task, each indented four spaces more than the task and beginning with `> Note:`. Ordinary indented content is not treated as a note. Notes are synchronized like other Markdown. Save before closing the popup.

## Checklist deadline, quick links and archive

The optional date applies to the entire selected file. Choose a date and Save; Clear removes it. The countdown uses local calendar days and becomes more urgent at seven days, two days, on the deadline, and when overdue. If a dated checklist has no remaining tasks, it displays Mission accomplished. No notifications or individual task deadlines are configured.

Quick links accepts a short label and an HTTP/HTTPS URL. Click a saved link to open it in a new tab, or × to remove it. Links and due dates are stored in a visible Markdown metadata block delimited by reserved HTML comments. Do not put credentials or secret links in it.

Archive completed moves fully checked task blocks to a reserved archive section at the end of the same file. A checked parent with unfinished descendants remains active; completed child blocks may be archived separately with their parent and heading context. Notes and priorities travel with each block. The archive is read-only in the regular UI, but View archived tasks exposes its Markdown. Restore all returns the blocks as active tasks under Restored tasks; original positions are not reconstructed. Clear filters before archiving or restoring. Archived checkboxes count toward the whole-list progress ring, but not active category totals or filters. Newly added tasks and appended text go before the archive. The raw editor and export always include the archive and metadata.

Reserved markers are `<!-- markdown-tasks:meta -->`, `<!-- /markdown-tasks:meta -->` and `<!-- markdown-tasks:archive -->`; leave them intact. Full-file replacement can remove these sections, so export first. Older extension versions may show archived tasks as active.

## Priority and status filters

Select all/high/medium/low/unassigned and all/pending/completed. These conditions combine with AND. Counts refer to matching tasks in the current file. Nonmatching parents are shown as read-only context; relevant headings stay visible. Empty categories are hidden and relevant collapsed branches expand temporarily. Clear restores the full view and previous collapse choices. You can complete, rename and reprioritize matching tasks; they disappear if they no longer match. Clear before adding, deleting, reordering, collapsing or creating subtasks. Filters do not change Markdown, task order or export contents. They reset when the editor reopens.

## TXT import

Open Import TXT / paste plain text. Pick a local UTF-8 .txt file (up to 1 MB) or paste text. Click Convert to Markdown; file selection also converts automatically. Review the editable preview. Choose Create new list, Append to selected list or Replace selected list (confirmation required). Apply import stores the converted Markdown locally and schedules synchronization. Download .md exports the preview before applying without changing GitHub. The original file is never edited.

Example input:

```text
RESEARCH

Experiments:
- 🔴 Analyze data
[x] Calibrate setup
    - Check power

2. MANUSCRIPTS
[ ] Correct equations
    Verify notation in all sections.
```

The converter recognizes Markdown headings, underlined titles, uppercase titles, numbered uppercase sections, short colon-ended category names, explicit checklist symbols, bullets and numbered lists. Indented explicit items become subtasks; immediate indented unmarked continuation lines join the preceding task description. Plain unmarked lines usually become tasks. Fenced code is retained. Ambiguous headings or ordinary prose may be misclassified; review the preview. This is a checklist converter, not a general document converter.

## Sync and conflicts

Saved / up to date means the current cached file has no pending local change; it is not proof another device has already refreshed. Pending means a local draft is waiting for upload. Click Sync now for immediate synchronization. Chrome must be running; sleep, offline operation or API errors can delay sync.

When a conflict is reported, export the full draft, reload the remote copy if it exists, merge your changes through Markdown source, apply and sync. Never discard the only copy of a draft. GitHub commit history lets you inspect earlier uploaded versions. See TROUBLESHOOTING.md.

## Checklist location

Settings → Repository folder chooses an existing folder on GitHub, or blank for root. The active location is displayed below the list selector. Only direct Markdown files are listed. New lists and imports are created there; notes, deadlines, links and archives stay within their original list files. Resolve pending drafts before switching and reopen other editor windows. Folder switching does not move files.

For the original installation, select `Checklists` under `mffg1993/My-Todo-Lists`. `Research-Manager/` is a separate tool's directory and is not scanned. For your own repository, choose any existing relative folder or retain root mode. See [migration instructions](INSTALLATION.md#migrate-an-existing-installation).
