# Manual acceptance tests

Use a disposable test list in My-Todo-Lists before storing important data.

- [ ] Load unpacked extension; no manifest errors.
- [ ] Connect using a scoped token; root-level files appear.
- [ ] Create Test.md; sync and verify GitHub commit.
- [ ] Add three tasks; toggle completion and verify literal Markdown changes.
- [ ] Rename a task containing Unicode; sync and verify text.
- [ ] Cycle each priority circle through all four states; verify Markdown emoji prefixes and removal.
- [ ] Check, rename and move a prioritized task and verify its priority remains intact.
- [ ] Paste a prioritized Markdown task and confirm its circle appears; sync and verify another device shows the same priority.
- [ ] Filter high, medium, low and unassigned tasks separately; combine with Pending and Completed.
- [ ] Check counts and ensure a matching nested task retains its parent and heading ancestors; empty headings are hidden.
- [ ] Confirm filtering alone does not change the source, GitHub commit history or task order; export still contains all tasks.
- [ ] Check or reprioritize a matching task; verify it disappears when no longer matching. Clear filters to restore all tasks.
- [ ] Verify structural editing is disabled during filtering and restored on Clear; previous collapse choices are retained.
- [ ] Import a local UTF-8 TXT file and paste plain text; verify heading, checklist, priority and nested task conversion.
- [ ] Edit preview and download .md without creating any GitHub changes.
- [ ] Create a new list, append to an existing list, cancel replacement, then confirm replacement; verify original text file remains untouched.
- [ ] Verify import retains preview on errors, refuses duplicate filenames and blocks imports while an unapplied raw source draft exists.
- [ ] Reorder using arrows and drag handles.
- [ ] Add nested tasks, move parent, collapse and expand.
- [ ] Move a top-level task between headings.
- [ ] Edit raw Markdown, Apply, export and verify non-task prose survives.
- [ ] Close popup, leave Chrome running and verify background upload.
- [ ] On another computer connect the same repository; verify changes arrive.
- [ ] Edit directly on GitHub; verify Chrome retrieves changes.
- [ ] Disconnect network, apply a change, reconnect and verify upload.
- [ ] Make competing local and GitHub edits; verify conflict is reported and draft retained.
- [ ] Export conflicting draft, manually merge and verify both changes.
- [ ] Revoke test token; verify authentication error rather than data loss.

Development checks with Node.js (optional): node --check model.js, node --check app.js, node --check worker.js; node tests/model.test.js.

Live browser integration tests have not yet been performed.
