# Beacon Production Repository Cleanup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the repository systematic, professional, and easy for new open-source contributors to navigate without changing Beacon's runtime architecture.

**Architecture:** Preserve the Electron process boundaries under `apps/main`, `apps/preload`, and `apps/renderer`; use documentation rather than disruptive source moves to clarify their responsibilities. Remove only verified duplicate or unused tracked assets, make the clean web assets canonical, and normalize decorative copy independently from functional UI glyphs and macOS notation.

**Tech Stack:** Git, Markdown, TypeScript/React, Vite, Electron, npm, Vitest.

---

### Task 1: Establish a documented repository map

**Files:**
- Create: `docs/architecture.md`
- Create: `apps/README.md`
- Create: `packages/README.md`
- Create: `shared/README.md`
- Modify: `README.md`
- Delete: `apps/web/BEACON_CONTEXT.md`

- [ ] **Step 1: Confirm the web context file duplicates the root reference**

Run:

```bash
cmp -s BEACON_CONTEXT.md apps/web/BEACON_CONTEXT.md
echo $?
```

Expected: `0`, proving `apps/web/BEACON_CONTEXT.md` is an exact duplicate and can be removed without losing information.

- [ ] **Step 2: Add `docs/architecture.md`**

```markdown
# Repository Architecture

Beacon is a macOS desktop application with a separate marketing website. The repository is organized by executable surface and dependency boundary.

## Directory map

| Path | Responsibility |
| --- | --- |
| `apps/main/` | Electron main process: lifecycle, native windows, tray, shortcuts, integrations, and IPC handlers. |
| `apps/preload/` | The typed, context-isolated bridge between Electron and the renderer. |
| `apps/renderer/` | React desktop interface, surface views, hooks, components, and visual tokens. |
| `apps/web/` | Standalone Vite marketing website for `beacon.tarunya.me`. |
| `packages/core/` | Pure domain models, services, activities, commands, and AI orchestration. No Electron, DOM, or React imports. |
| `packages/database/` | SQLite migrations and repositories. No Electron, DOM, or React imports. |
| `shared/` | Cross-process DTOs, IPC channel constants, and contracts. |
| `assets/` | Desktop application icons and packaging assets only. |
| `scripts/` | Build, packaging, and platform helper scripts. |
| `docs/` | Maintained project, architecture, release, and contributor documentation. |

## Dependency direction

`apps/renderer` calls the typed API exposed by `apps/preload`; `apps/main` owns IPC handlers and composes `packages/core`, `packages/database`, and `shared`. Domain and database packages must not depend on Electron or React.

## Commands

Run desktop checks from the repository root:

```bash
npm test
npm run build
npm run dev
```

Run the marketing website from `apps/web/`:

```bash
npm install
npm run dev
npm run build
```
```

- [ ] **Step 3: Add concise directory guides**

Create `apps/README.md`:

```markdown
# Applications

`main`, `preload`, and `renderer` form the Electron desktop application and must preserve context isolation. `web` is the independent Beacon marketing website. Do not import renderer code into the main process or Electron APIs into the renderer.
```

Create `packages/README.md`:

```markdown
# Packages

`core` contains pure goal, activity, command, and AI domain logic. `database` owns SQLite schema and repository access. Both packages must remain free of Electron, DOM, and React dependencies.
```

Create `shared/README.md`:

```markdown
# Shared Contracts

This directory holds data-transfer types and IPC channel constants shared by Electron main, preload, and renderer code. Keep these modules serializable and free of process-specific dependencies.
```

- [ ] **Step 4: Link the architecture guide from the root README and remove the duplicate web context file**

Add this sentence immediately after the target architecture tree in `README.md`:

```markdown
For module responsibilities and dependency rules, see the [repository architecture guide](docs/architecture.md).
```

Then delete `apps/web/BEACON_CONTEXT.md` after the successful `cmp` check.

- [ ] **Step 5: Verify documentation links and commit**

Run:

```bash
git diff --check -- README.md docs/architecture.md apps/README.md packages/README.md shared/README.md apps/web/BEACON_CONTEXT.md
```

Expected: no whitespace errors.

```bash
git add README.md docs/architecture.md apps/README.md packages/README.md shared/README.md apps/web/BEACON_CONTEXT.md
git commit -m "docs: clarify repository architecture"
```

### Task 2: Remove redundant assets and empty local folders

**Files:**
- Delete: `assets/screenshots/Screenshot 2026-09-01 at 7.37.50 PM.png`
- Delete: `assets/screenshots/Screenshot 2026-09-03 at 11.01.25 PM.png`
- Delete: `assets/screenshots/Screenshot 2026-09-03 at 11.01.44 PM.png`
- Delete: `assets/screenshots/Screenshot 2026-09-03 at 11.01.54 PM.png`
- Delete: `assets/screenshots/Screenshot 2026-09-03 at 11.02.36 PM.png`
- Delete: `assets/screenshots/Screenshot 2026-09-03 at 11.04.47 PM.png`
- Delete: `apps/web/public/Screenshot 2026-09-01 at 7.37.50 PM.png`
- Delete: `apps/web/public/Screenshot 2026-09-03 at 11.01.25 PM.png`
- Delete: `apps/web/public/Screenshot 2026-09-03 at 11.01.44 PM.png`
- Delete: `apps/web/public/Screenshot 2026-09-03 at 11.01.54 PM.png`
- Delete: `apps/web/public/Screenshot 2026-09-03 at 11.02.36 PM.png`
- Delete: `apps/web/public/Screenshot 2026-09-03 at 11.04.47 PM.png`
- Delete: `Logo.png`
- Delete: `assets/Beacon.icns`
- Delete: untracked empty `apps/browser-media-companion/`

- [ ] **Step 1: Verify every timestamp-named screenshot has a canonical web asset and no source reference**

Run:

```bash
rg -n "assets/screenshots|Screenshot 2026-09" -g '!node_modules/**' -g '!dist/**' -g '!dist-electron/**' .
shasum -a 256 assets/Beacon.png Logo.png assets/icon.icns assets/Beacon.icns
```

Expected: the reference search returns only cleanup documentation, `Logo.png` matches `assets/Beacon.png`, and `assets/Beacon.icns` matches `assets/icon.icns`.

- [ ] **Step 2: Delete only verified redundant tracked assets**

Use `git rm` with the 14 exact tracked paths listed above. Do not remove `assets/Beacon.png`, `assets/icon.icns`, `docs/Beacon.png`, `brand-identity.png`, or the user’s pre-existing `image.png` deletion.

- [ ] **Step 3: Remove the empty, untracked browser companion directory**

Run:

```bash
find apps/browser-media-companion -type f -print
```

Expected: no output. Remove only that empty directory tree after this confirmation.

- [ ] **Step 4: Verify canonical assets and commit**

Run:

```bash
test -f apps/web/public/assets/dashboard-full.png
test -f apps/web/public/assets/dynamic-island-desktop.png
test -f apps/web/public/assets/menubar-hub.png
test -f apps/web/public/assets/command-engine.png
test -f apps/web/public/assets/spirit-companion-chat.png
git diff --check
```

Expected: every canonical asset exists and the diff has no whitespace errors.

```bash
git add -u assets apps/web/public Logo.png
git commit -m "chore: remove redundant repository assets"
```

### Task 3: Remove decorative emoji from public and product copy

**Files:**
- Modify: `README.md`
- Modify: `BEACON_CONTEXT.md`
- Modify: `apps/web/README.md`
- Modify: `apps/web/src/components/BeaconSpiritCompanion.tsx`
- Modify: `packages/core/ai/orchestrator.ts`
- Modify: `docs/progress.md`
- Modify: `packages/core/services/habit-evaluator.test.ts`
- Modify: `packages/core/services/streak-engine.test.ts`

- [ ] **Step 1: Make README feature headings professional**

Replace the five headings exactly:

```markdown
### Sub-2-Second Progress Updates
### Dynamic Island Top Notch Overlay
### Ambient AI Spirit Companion & Focus Engine
### Multi-Surface Synchronization
### Local-First SQLite Persistence
```

- [ ] **Step 2: Remove decorative headings and language from public web documentation**

Replace every `## ✦ ` prefix in `apps/web/README.md` with `## `. Replace the five mascot strings in `BEACON_CONTEXT.md` and `BeaconSpiritCompanion.tsx` with:

```text
Hey! I live in your MacBook notch. Touch the notch below to test me out.
Try clicking [+10] or hover the notch to test live progress sync.
Checkboxes are boring. We built six psychological models for ambitious people.
Software you own forever. No monthly subscriptions.
30-day unconditional refund guarantee. Try Beacon completely risk-free.
```

Replace the rotating mascot lines with:

```text
Let's make progress on today's deep work goals.
Focus is a muscle. You are building it right now.
I am keeping your notch ready for you.
No subscriptions. You own Beacon.
Fourteen days and counting. Keep the streak alive.
```

- [ ] **Step 3: Normalize assistant prompts and historical/test comments**

In `packages/core/ai/orchestrator.ts`, replace the prompt examples with `"I've got your back.", "Progress logged.", "Timer set—let's make it count."` and replace the action response with ``Progress logged: ${actionsTaken.join('. ')}.``. Remove checkmark characters from the three dated comments in `habit-evaluator.test.ts` and the checkmark from the `streak-engine.test.ts` comment. Replace `対応済み ✅` in `docs/progress.md` with `対応済み`, and `10k★` with `10k stars`.

- [ ] **Step 4: Preserve intentional functional characters**

Do not change `CLAUDE.md` light-metaphor guidance, checkmark controls in `AppScreenshotsGallery.tsx` and `IslandSimulator.tsx`, macOS keyboard symbols, Japanese text, or test data. Those characters are functional notation rather than decorative public emoji.

- [ ] **Step 5: Verify professional-copy cleanup and commit**

Run:

```bash
rg -n --pcre2 '[\x{1F000}-\x{1FAFF}]' README.md BEACON_CONTEXT.md apps/web/README.md apps/web/src/components/BeaconSpiritCompanion.tsx packages/core/ai/orchestrator.ts docs/progress.md packages/core/services/habit-evaluator.test.ts packages/core/services/streak-engine.test.ts
npm test
```

Expected: no matches from the selected files and a passing test suite.

```bash
git add README.md BEACON_CONTEXT.md apps/web/README.md apps/web/src/components/BeaconSpiritCompanion.tsx packages/core/ai/orchestrator.ts docs/progress.md packages/core/services/habit-evaluator.test.ts packages/core/services/streak-engine.test.ts
git commit -m "docs: standardize professional copy"
```

### Task 4: Verify the production-ready repository state

**Files:**
- Modify: `docs/github-maintainer-setup.md`

- [ ] **Step 1: Add repository hygiene expectations to the maintainer guide**

Append this section:

```markdown
## Repository hygiene

Keep generated output, dependency folders, local databases, and editor metadata out of Git. Place desktop packaging assets in `assets/`, website-served media in `apps/web/public/assets/`, and architecture documentation in `docs/`. Before merging a cleanup pull request, run `git diff --check`, `npm test`, and `npm run build`.
```

- [ ] **Step 2: Run final verification**

Run:

```bash
git diff --check
npm test
npm run build
npm --prefix apps/web run build
git status --short
```

Expected: formatting, desktop tests, desktop build, and independent website build pass; the only remaining unrelated paths are the user’s existing calendar/settings work and `image.png` deletion.

- [ ] **Step 3: Commit the hygiene guide**

```bash
git add docs/github-maintainer-setup.md
git commit -m "docs: define repository hygiene"
```

## Plan Self-Review

- Coverage: Task 1 maps every major source boundary; Task 2 removes only verified redundant assets and an empty untracked folder; Task 3 removes decorative emoji without erasing functional notation; Task 4 makes the maintenance standard explicit and validates the full repository.
- Placeholder scan: Exact paths, replacement copy, commands, and validation outcomes are included; no implementation placeholders remain.
- Type consistency: The plan preserves the existing Electron `main`, `preload`, and `renderer` names and uses the canonical website asset path `apps/web/public/assets/` throughout.
