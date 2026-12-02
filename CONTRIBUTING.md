# Contributing

This is a public preview. Open an issue with a sanitized reproduction for a bug or feature request. Coordinate code contributions with the repository owner before submitting a pull request; contributions do not automatically grant the owner rights to license your work commercially. See [LICENSE.md](LICENSE.md) for the source license.

1. Create a feature branch from main.
2. Keep the browser UI, pure model functions and GitHub worker separated.
3. Add regression tests for changes to parsing, transformations, filtering or conversion.
4. Run the automated checks below and exercise the relevant manual checklist with a disposable private data repository.
5. Update the affected documentation and CHANGELOG. For a release, keep manifest version and visible UI version aligned.
6. Open a pull request explaining changes, tests, known limitations and any permission or storage changes.

```sh
node --check model.js
node --check app.js
node --check worker.js
node tests/model.test.js
node tests/worker.test.js
```

Node.js is a development dependency only. No npm packages are needed. Use a dedicated test token restricted to a test data repository; never commit credentials. Avoid destructive tests with actual personal lists.

Bug reports should include version, OS, Chrome version, reproduction, expected/actual behavior and sanitized Markdown. See SECURITY.md for private vulnerability reporting.
