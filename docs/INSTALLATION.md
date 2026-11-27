# Installation and setup

## Requirements

Desktop Google Chrome, a GitHub account, access to the source repository or its unpacked ZIP, and a separate initialized private GitHub repository for lists. No developer tools are required for normal use.

## Install from GitHub

1. Download the release ZIP (if published) or Code → Download ZIP from the source repository.
2. Extract it to a permanent directory. The selected directory must contain manifest.json directly. Do not delete it after installation.
3. In Chrome enter chrome://extensions in the address bar; enable Developer mode; choose Load unpacked.
4. Select the extracted directory. Pin the extension using the puzzle-piece menu. Open the popup or click Open tab.

## Create a data repository and token

1. Create a private repository, e.g. My-Todo-Lists, on your own account. Add a README to initialize the default branch.
2. Go to https://github.com/settings/personal-access-tokens/new.
3. Choose a descriptive name, expiration, and the account owning the data repository. Choose Only select repositories and select only the data repository.
4. Under Repository permissions, set Contents to Read and write; Metadata read access is normally included.
5. Generate the token and copy it directly into extension Settings. Do not send it to the developer, paste it into chat, or store it in a list.
6. Enter owner/repository (without a URL or .git), e.g. your-username/My-Todo-Lists, then Save connection.

Each participant should use their own private data repository. Sharing a repository deliberately means that users with access can read and modify its tasks. GitHub organization policies may require token approval.

## First test

Create a disposable Test.md list. Add and check a task; choose Sync now. Verify the literal Markdown in GitHub. Edit the same file directly on GitHub, sync again, and verify the new text appears. Repeat with a second computer before relying on cross-device synchronization. See TESTING.md.

## Update and rollback

Export dirty drafts and verify a successful sync first. Download the desired release, replace files in the same original extension directory, and click Reload in chrome://extensions. Reopen the editor. Keeping the path generally preserves the extension ID and local storage. Installing from another directory or removing the extension can lose local settings; reconnect if needed. Use a separate token for each computer and repeat the update individually. No automatic extension update is configured.

To roll back, replace the files with a previously verified release and reload. Export local drafts first; older versions may display priority markers as text. GitHub file history is unaffected by switching extension versions.

## Uninstall

Sync or export any pending drafts first. Remove Markdown Tasks in chrome://extensions; revoke that installation's token in GitHub settings. Removing the extension does not delete the remote repository, but local unsynchronized data may be lost.
