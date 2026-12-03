# Installation and setup

## Requirements

Desktop Chrome (121+), Firefox (140+) or macOS Safari with Manifest V3 support; a GitHub account; extension files; and an initialized private GitHub repository for lists (dedicated repository or an existing repository folder).

## Install from GitHub

1. Download the release ZIP (if published) or Code → Download ZIP from the source repository.
2. Extract it to a permanent directory. The selected directory must contain manifest.json directly. Do not delete it after installation.
3. In Chrome enter chrome://extensions in the address bar; enable Developer mode; choose Load unpacked.
4. Select the extracted directory. Pin the extension using the puzzle-piece menu. Open the popup or click Open tab.

## Firefox and Safari

Run `python3 scripts/package.py` from the source checkout to make two runtime archives in `dist/`. The plain `Markdown-Tasks-v2.7.0.zip` is for Chrome and macOS Safari. `Markdown-Tasks-Firefox-v2.7.0.zip` includes Firefox's add-on ID and data-transmission declaration. Extract the appropriate archive before loading it. The source checkout itself can be loaded temporarily in Firefox while developing, but use the Firefox archive when submitting for signing.

### Firefox (desktop)

1. Open `about:debugging#/runtime/this-firefox` and click **Load Temporary Add-on**. Select the extracted Firefox archive's `manifest.json`.
2. Pin the extension, open it, and set up GitHub as described below. Verify `api.github.com` is allowed in the add-on's permissions if GitHub requests fail.
3. Temporary add-ons are removed when Firefox closes. A lasting Firefox installation needs a signed XPI from [Mozilla Add-ons](https://addons.mozilla.org/developers/); a raw ZIP from this repository is not a permanent Firefox install. The Firefox package declares transmission of authentication information because the user-supplied GitHub token is sent to GitHub. Review the AMO privacy form before submission.

### Safari (macOS)

1. In Safari Settings → Advanced, enable web developer features. In Settings → Developer, enable unsigned extensions, then choose **Add Temporary Extension…** and select the extracted plain archive's folder or ZIP. Allow access to `api.github.com` in Safari's extension settings when prompted.
2. Open the popup, connect a disposable GitHub repository, and run **Sync now** to confirm GitHub access. Temporary Safari extensions expire after 24 hours or when Safari quits.
3. For lasting installation or iOS testing, on a Mac with Xcode run `xcrun safari-web-extension-packager /path/to/extracted/extension --copy-resources` and build the generated app in Xcode. Apple signing and distribution are separate steps. This repository does not include a signed Safari app. Apple also offers an App Store Connect web packager.

Each browser has separate extension storage: connect it with its own scoped token. Sync or export any dirty drafts before changing browsers. Safari local extension storage is limited, so export large lists regularly.

## Create a data repository and token

1. Create or select a private repository, e.g. My-Todo-Lists, on your own account. Initialize the default branch with a README. Create `Checklists/.gitkeep` or a first Markdown file inside `Checklists/` to establish the folder.
2. Go to https://github.com/settings/personal-access-tokens/new.
3. Choose a descriptive name, expiration, and the account owning the data repository. Choose Only select repositories and select only the data repository.
4. Under Repository permissions, set Contents to Read and write; Metadata read access is normally included.
5. Generate the token and copy it directly into extension Settings. Do not send it to the developer, paste it into chat, or store it in a list.
6. Enter owner/repository (without a URL or .git), e.g. your-username/My-Todo-Lists, enter an existing folder such as Checklists (recommended) or Research/Checklists, then Save connection.

Each participant should use their own private data repository. Sharing a repository deliberately means that users with access can read and modify its tasks. GitHub organization policies may require token approval.

## First test

Create a disposable Test.md list. Add and check a task; choose Sync now. Verify the literal Markdown in GitHub. Edit the same file directly on GitHub, sync again, and verify the new text appears. Repeat with a second computer before relying on cross-device synchronization. See TESTING.md.

## Update and rollback

Export dirty drafts and verify a successful sync first. Download the desired release, replace files in the same original extension directory, and click Reload in chrome://extensions. Reopen the editor. Keeping the path generally preserves the extension ID and local storage. Installing from another directory or removing the extension can lose local settings; reconnect if needed. Use a separate token for each computer and repeat the update individually. No automatic extension update is configured.

To roll back, replace the files with a previously verified release and reload. Export local drafts first; older versions may display priority markers as text. GitHub file history is unaffected by switching extension versions.

## Uninstall

Sync or export any pending drafts first. Remove Markdown Tasks in chrome://extensions; revoke that installation's token in GitHub settings. Removing the extension does not delete the remote repository, but local unsynchronized data may be lost.

## Configure or switch a checklist folder

1. On GitHub, create an existing folder by committing a file such as `Checklists/.gitkeep`. Git does not track empty directories.
2. Open Settings. Enter the repository and the relative folder path, e.g. `Checklists` or `Research/Checklists`. Do not paste a GitHub URL. Leave the folder blank to use the root.
3. For the same repository, leave the token blank to reuse the stored token; for another repository, supply its scoped token.
4. Sync existing dirty drafts first and apply or export any raw Markdown draft. Save connection. The selected folder is shown under the list selector.
5. To migrate existing root lists, first sync/export them and move the desired files using GitHub or Git. Then switch the extension to the folder. This update does not move, copy or delete remote files automatically.

Only direct .md files are shown; there is no recursive scan or folder browser. The folder must exist and be accessible. Reopen other editor tabs after changing location. A token with Contents permission can access the entire repository; use a separate private repository if strict data separation is required.

## Migrate an existing installation

For the original private data repository, the lists were moved from the root into `Checklists/` in GitHub commit `e60d5eb562eb38f6308136252114cba9e43564a5`. The root README and Research-Manager directory were left intact. This migration applies to that repository only; other users can choose their own folder names or keep root storage.

1. On every computer, export any unsynchronized local or unapplied raw drafts before updating. Avoid editing with an old root-configured extension after the move.
2. Download v2.6.0, replace files in the same unpacked extension directory and reload it in Chrome.
3. Open Settings and enter:

   | Field | Value for original installation |
   | --- | --- |
   | Repository | `mffg1993/My-Todo-Lists` |
   | Repository folder | `Checklists` |
   | Token | Leave blank to reuse the saved token for this repository |

4. Save connection, then Sync now. Reopen any other editor tabs. Confirm the location and lists before editing.
5. If the switch is blocked by dirty drafts from the old root location, do not recreate the old files. Export each affected draft and preserve it outside the extension. Verify the corresponding remote file inside the new folder. The old path no longer exists, so Reload remote may fail. After confirming all drafts are safely exported, a fresh installation in a different unpacked directory can be connected to the new folder with a scoped token; manually merge the exported changes into the corresponding lists. Keep the old installation until recovery is verified.

For other repositories, coordinate the move: sync/export on every device, close old editors, move the desired Markdown files through Git, and configure the new folder. Moving files changes their paths; it does not change their contents. Root-only clients do not automatically follow moved files.
