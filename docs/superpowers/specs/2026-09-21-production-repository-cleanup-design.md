# Beacon Production Repository Cleanup Design

## Goal

Make Beacon easier to navigate, maintain, and contribute to by removing redundant repository material, clarifying ownership of folders and assets, and standardizing professional public copy without destabilizing the desktop application.

## Scope

The cleanup has three coordinated tracks:

1. **Repository taxonomy and hygiene**: retain `apps/` for executable products, `packages/` for reusable domain and persistence code, `shared/` for cross-process contracts, `docs/` for maintained documentation, `scripts/` for build helpers, and root files only for repository-wide configuration or governance. Add concise directory guides where discovery would otherwise require reading implementation code.
2. **Asset ownership**: keep desktop runtime and packaging artwork in `assets/`; keep website-served media in `apps/web/public/assets/`; remove only duplicate root screenshots after verifying no tracked documentation or code uses them. Do not modify the user’s pre-existing deletion of `image.png`.
3. **Professional language**: remove decorative emoji from public documentation, GitHub templates, website copy, and UI strings. Preserve semantic UI glyphs that are part of Beacon’s light metaphor, code examples where literal test input requires a character, and macOS keyboard notation such as `⌘⇧B`.

## Folder Decisions

- Keep `apps/main`, `apps/preload`, and `apps/renderer` unchanged. They are established Electron process boundaries and moving them would create wide import churn without improving contributor understanding.
- Keep `apps/web` and `apps/browser-media-companion` as separate deployable applications. Give each a short README describing purpose, local commands, and its relationship to the desktop application.
- Keep the existing core, database, and shared package boundaries. Add package-level READMEs that state responsibility, dependency rules, and test commands.
- Keep build output ignored. Remove an ignored local `apps/web/dist/` directory only if it is generated output and not tracked; no tracked source or user work will be deleted.

## Asset Migration

The canonical web screenshots are the cleanly named files under `apps/web/public/assets/`. The duplicate timestamp-named copies under `assets/screenshots/` and `apps/web/public/` will be removed after a repository-wide reference search proves no active source depends on them. README-facing images will use a stable canonical path.

## Quality Gates

- `rg` confirms decorative emojis are gone from the selected public surfaces; intentional glyphs and keyboard notation remain.
- `rg` confirms no references to removed asset paths remain.
- `npm test` and `npm run build` pass.
- `git diff --check` passes.
- The cleanup commit stages only its own files and never stages the user’s existing calendar/settings work or pending `image.png` deletion.
