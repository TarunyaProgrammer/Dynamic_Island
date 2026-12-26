# Contributing to Beacon

Beacon is open source and welcomes contributions from people with different levels of experience. You can help with code, design, accessibility, testing, documentation, and issue triage. SWOC contributors are welcome; you do not need prior experience with this repository to ask a question or get started.

## Start here

1. Read [SETUP.md](SETUP.md) and get the app running locally.
2. Browse [open issues](https://github.com/TarunyaProgrammer/Dynamic_Island/issues), or open an issue to discuss an idea. Issues labeled `swoc`, `good first issue`, or `help wanted` can be useful starting points, but you can propose other work too.
3. If anything is unclear, ask in [GitHub Discussions](https://github.com/TarunyaProgrammer/Dynamic_Island/discussions) or leave a question on the issue. It is fine to ask before you have a complete solution.

## Make a change

- Fork the repository and create a branch for your work.
- Keep a pull request focused enough to review. For a large change, discuss the approach in an issue first.
- Look at nearby code and follow the existing style and boundaries. In particular, keep Electron and UI dependencies out of domain and persistence code, and preserve the context-isolated preload boundary.
- Add or update tests when behavior changes, especially for domain and data behavior.
- Run checks relevant to your change. The common checks are `npm test` and `npm run build`; see [SETUP.md](SETUP.md) for the available commands.
- For visible UI changes, include a screenshot or short recording when practical.

You do not need to satisfy every checklist item for a documentation-only or otherwise narrow change. Explain what you checked and anything you could not run in the pull request.

## Pull requests

Describe what changed and why, link a related issue when there is one, and mention verification or follow-up work. Pull requests are reviewed by maintainers; opening one is welcome even if you want feedback on the direction.

## Community and safety

Please follow the [Code of Conduct](CODE_OF_CONDUCT.md). Do not include secrets, private user data, or database files in issues or pull requests. Report security vulnerabilities privately using [SECURITY.md](SECURITY.md).

## License

Contributions are distributed under the repository's [MIT License](LICENSE). You retain copyright in your contribution.
