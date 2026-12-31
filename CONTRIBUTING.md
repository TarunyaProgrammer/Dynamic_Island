# Contributing to Beacon

Thanks for helping with Beacon. You can contribute code, design, accessibility, tests, documentation, or issue triage, and you do not need experience with this repository. SWOC contributors are welcome.

## The short version

1. Find an open issue that nobody is assigned to.
2. Comment on it: **"Please assign this to me."**
3. **Wait until you are assigned** before you start.
4. Work in your fork, on a new branch, on that one issue.
5. Open a pull request that says `Closes #<issue number>`.
6. Make sure the checks pass, then reply to review comments.

## Getting an issue

**Comment on the issue you want.** GitHub only lets a maintainer assign an outside contributor who has commented on that same issue. A message in Discussions, on social media, or on another issue does not work.

A good request is short and shows you have read the issue:

> Please assign this to me. I plan to fix the date conversion in `streak-engine.ts` and add timezone tests.

- **One person per issue.** The first clear request usually gets it. If someone is already assigned, please choose another issue.
- **Two issues at a time, at most.** An issue counts until its pull request is merged or closed. This leaves work for others.
- **Wait for the assignment.** If you start early, someone else may be assigned and your work may not be used.
- **No reply after 3 days?** Leave one polite reminder on the issue.
- **Check "Depends on".** If an issue depends on another one, wait until that one is finished.
- **Advanced issues need a plan.** Post your approach on the issue and get a reply before you write code.
- **Have your own idea?** Open an issue first, so that you do not build something that does not fit the [roadmap](docs/ROADMAP.md).

### Staying assigned

Post an update or open a draft pull request within **7 days**. If there is no activity, the issue may go to someone else.

Need more time, or cannot continue? Just say so on the issue. That is completely fine, and you can ask for another issue later.

## Making the change

1. **Fork** the repository and clone your fork. [SETUP.md](SETUP.md) explains how to run the app. The desktop app needs a Mac; work in `apps/web` does not.
2. **Update `main`, then create a branch** such as `fix/42-deadline-health`. Do not work on `main` in your fork.
3. **Solve only the assigned issue.** Leave unrelated formatting, renaming, and refactoring out. If you find another problem, open an issue for it.
4. **Follow the code around you.** Keep Electron and UI code out of `packages/core` and `packages/database`, and keep the preload boundary isolated.
5. **Add tests** when behavior changes.
6. **Do not add or upgrade dependencies** unless the issue needs it. If `package-lock.json` changed by accident, leave it out.
7. **Never commit** secrets, `.env` files, databases, personal data, or build output.

Run the checks before you open a pull request:

| You changed | Run |
|---|---|
| The desktop app or packages | `npm test` and `npm run build` in the repository root |
| The website | `npm test` and `npm run build` in `apps/web` |
| Documentation only | Check your links and commands |

The pull request checks do not test the website yet, so please run those commands yourself.

## Opening a pull request

- **One issue per pull request.** Small pull requests are reviewed faster.
- **Use a clear title** such as `fix(core): keep status when renaming a goal`. Start with `feat`, `fix`, `docs`, `test`, `refactor`, `perf`, `ci`, or `chore`.
- **Fill in the template.** Say what changed, why, and how you tested it. Write `Closes #42` so the issue closes when the pull request is merged.
- **Show visual changes** with before and after screenshots or a short recording.
- **Open a draft** if you want early feedback.
- **Be honest about testing.** If you could not run something, say so.

## During review

- Fix failing checks. On your first pull request, they may wait for a maintainer to approve the run.
- Reply to every review comment, and push fixes to the same branch. Do not open a new pull request for them.
- Fix merge conflicts by updating your branch from `main`.
- Reviews can take a few days. After 3 days, one polite reminder is fine.
- A maintainer merges the pull request. Not every one is accepted, but you will be told why.

## Using AI tools

AI tools are allowed, and [`prompts/`](prompts/README.md) has some to help you start. You are responsible for what you submit: read it, understand it, test it, and be ready to explain it. Pull requests that are clearly untested or that the author cannot explain will be closed.

## What gets closed

- Pull requests for an issue assigned to someone else
- Copied work, or changes made only to raise a contribution count
- Large changes that were never discussed
- Pull requests with no reply to review for 14 days (you can ask to reopen them)

## Asking for help

Ask about an issue **on that issue**, and about anything else in [Discussions](https://github.com/TarunyaProgrammer/Dynamic_Island/discussions). Say what you tried, and include the full error, your macOS version, and your Node version. Please ask in public instead of by private message, so that everyone can learn from the answer.

## Community and safety

Be kind and patient, and follow the [Code of Conduct](CODE_OF_CONDUCT.md). Report security problems privately using [SECURITY.md](SECURITY.md), never in a public issue or pull request.

## License

Contributions are distributed under the repository's [MIT License](LICENSE). You keep the copyright to your work.
