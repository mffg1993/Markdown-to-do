# Security and privacy

## Supported version

2.6.0 is the current public preview. It is not a security-audited production service. Use a disposable data repository for initial testing.

## Credentials and data

The extension communicates directly with GitHub's REST API using a user-provided fine-grained token. The token must be restricted to the intended private data repository, with Contents read/write and an expiration. Prefer one token per device. The extension stores the token and cached lists in Chrome local storage; it does not add encryption. Anyone with access to the local browser profile or a compromised device may be able to access this information. Do not use it for passwords, credentials, sensitive regulated data or secrets.

No credentials are needed for building or packaging the extension. Do not commit tokens, local storage exports, personal lists or authorization headers to the source repository. No analytics or third-party backend is implemented. GitHub stores commits and processes API requests according to its own policies.

## Sharing

Public source repository access does not grant access to personal list repositories. Users should create their own private data repository. Sharing a list repository intentionally grants the assigned collaborators access under GitHub's permissions. The software is available under [PolyForm Noncommercial 1.0.0](LICENSE.md); it is source available, not OSI open source. Commercial use requires separate permission.

## Incident response

If a token is exposed, revoke it immediately in GitHub settings, inspect repository history and access, then create a replacement scoped token. Export any pending drafts before removing or resetting the extension. Removing a file does not necessarily remove its contents from Git history.

## Reporting vulnerabilities

Report privately to the repository owner through an agreed private channel. Do not post credentials, private task contents or exploit details in a public issue. Provide a sanitized minimal reproduction, affected version and impact. No formal response-time guarantee is offered.

A selected folder limits the extension's normal synchronization paths, not the permissions of the GitHub token. Contents read/write applies to the selected repository as a whole. Do not assume folders isolate collaborators or sensitive files.
