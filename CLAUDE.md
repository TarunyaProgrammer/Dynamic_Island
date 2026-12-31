# AGENTS.md

Instructions for coding agents working in Beacon. Keep this file aligned with the package scripts and CI workflow; use the linked contributor docs for user-facing setup and contribution details.

## Project map

Beacon is a local-first macOS goal and progress app built with Electron, TypeScript, React, Vite, and SQLite. The repository contains a desktop app and a separately installed marketing website; it is not an npm workspace.

- `apps/main/`: Electron main process, app lifecycle, windows, tray, IPC handlers, integrations, and services.
- `apps/preload/`: context-isolated bridge and renderer-facing types. Keep the exposed API small and typed.
- `apps/renderer/`: desktop React UI and its surfaces, components, hooks, and styles.
- `packages/core/`: domain models and services. Keep Electron and DOM dependencies out.
- `packages/database/`: SQLite schema, connection, and repositories. Keep Electron and UI dependencies out.
- `shared/`: types and IPC channel definitions shared across processes.
- `apps/web/`: standalone marketing site with its own `package.json`, lockfile, and dependencies. Root TypeScript/build commands exclude it.
- `scripts/`, `build/`: helper build and packaging support. `docs/`, `prompts/`: project documentation and contributor resources.

Follow the closest `AGENTS.md` if one exists under the directory you are changing. Read nearby code before introducing a new abstraction or convention.

## Environment and commands

For desktop development, use macOS 13+, Node.js 22.12+, npm 10+, and full Xcode selected in `xcode-select`. The dev command compiles the Swift EventKit helper, which needs full Xcode. See [SETUP.md](SETUP.md) for setup and troubleshooting.

From the repository root:

```bash
npm install
npm run dev             # Build EventKit helper and preload, then run desktop app with Vite
npm test                # Run Vitest once
npm run test:watch      # Run Vitest in watch mode
npm run build           # Typecheck, build preload, and build desktop renderer
npm run package         # Build and package macOS DMG/ZIP artifacts
npm run package:dir     # Build an unpacked app directory
```

The marketing site has independent dependencies and commands:

```bash
cd apps/web
npm install
npm run dev
npm run build
npm run preview
```

Do not assume a root command validates `apps/web`; run the web build when changing that app. Do not run packaging just to verify a documentation or ordinary code change; it invokes macOS packaging and signing hooks.

## Architecture and implementation rules

- Preserve the process boundaries: renderer UI calls the typed preload API; privileged work and IPC handling belong in the main process. Keep `contextIsolation: true` and `nodeIntegration: false` for renderer windows.
- Keep `packages/core/` platform-neutral and `packages/database/` independent of Electron and React. Shared cross-process contracts belong in `shared/`; update all affected callers when changing them.
- Route goal and progress behavior through existing domain services/repositories instead of duplicating mutation logic in UI or IPC handlers. Preserve existing transaction and persistence patterns.
- Treat local data and external integrations as user-controlled. Keep credentials in the existing credential handling path, do not log secrets or private user data, and do not commit databases, credentials, generated installers, or local configuration.
- Use strict TypeScript and existing aliases (`@shared`, `@core`, `@database`, `@main`, `@renderer`). Match nearby file naming, formatting, and error-handling conventions. There is no root lint or format script; do not invent one.
- For UI changes, use the existing tokens in `apps/renderer/src/styles/tokens.css` and `apps/web/src/styles/tokens.css` for their respective apps. Maintain Beacon's calm, restrained visual language, accessible controls, and reduced-motion behavior where applicable.
- Audio feedback is silent for routine actions by default. Keep meaningful feedback restrained and consistent with the existing audio settings.

## Tests and verification

CI runs on Linux for pull requests and on macOS for pushes to `main`. It executes `npm test` followed by `npm run build` (`.github/workflows/ci.yml`). A separate job runs the `apps/web` tests and build on Linux. For behavior changes, add or update focused Vitest tests next to the relevant code, especially for domain, persistence, and IPC behavior. Run relevant checks; for desktop behavior changes, use both `npm test` and `npm run build` when the environment permits. For `apps/web` changes, run `npm run build` from `apps/web` as well. For documentation-only changes, check links and command names against the referenced files; the full app suite is usually unnecessary.

When a check cannot run, state which command was skipped and why. Do not claim a check passed unless it completed successfully.

## Security and change boundaries

- Never weaken Electron isolation, broaden preload access without a clear need, or bypass existing permission/consent flows for calendar, reminders, notifications, credentials, or AI providers.
- Do not put secrets, tokens, personal data, or real user database contents in source, logs, fixtures, screenshots, or commits. Report suspected vulnerabilities privately using [SECURITY.md](SECURITY.md), not in a public issue or PR.
- Avoid unrelated edits. Inspect `git status` before editing and before committing; preserve pre-existing user changes and stage only files belonging to the task.
- Do not modify release versions, signing/notarization configuration, dependency lockfiles, or generated output unless the task requires it.

## Pull requests

Follow [CONTRIBUTING.md](CONTRIBUTING.md) and `.github/PULL_REQUEST_TEMPLATE.md`. Keep the change focused, summarize what changed and why, list verification and any skipped checks, and add screenshots for visible UI changes when practical. Add or update tests when behavior changes. Do not claim an issue is closed unless the PR actually resolves one.

## Product direction

Beacon is a quiet layer of motivation that keeps goals visible. Favor calm, precise feedback and consistency/trajectory over punitive streak mechanics or noisy gamification. Adapt progress UI to the goal's tracking model, and follow the existing light-based visual language. Treat these as product direction, not a reason to rewrite unrelated UI while working on another task.
