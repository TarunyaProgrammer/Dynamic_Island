# Gemini Skill Taxonomy Design

## Goal

Organize the user-level Gemini/Antigravity skill collection into directly slash-addressable category routers while preserving all existing detailed skills and their current locations.

## Canonical Location

The global source of truth is `/Users/tarunyakesh/.gemini/config/skills/`. The repository-local `.agents/skills/` directory is not modified by this work.

## Category Routers

Create seven direct child skill folders with matching names and valid `SKILL.md` frontmatter:

- `ui-humanization`: UI copy, human-centered interaction, visual polish, accessibility, and anti-generic design.
- `orchestration`: decomposition, requirements, context, decisions, product framing, and agent delegation.
- `gstack-workflows`: adapted think, plan, design review, engineering review, QA, release, and retrospective workflows inspired by gstack; do not vendor or blindly copy gstack.
- `browser-quality`: Playwright interaction, browser QA, frontend performance, and web verification.
- `code-review-security`: review, threat modeling, secret scanning, dependency risk, and security engineering.
- `web-research-scraping`: source-backed research, documentation discovery, and respectful browser-based scraping.
- `repository-maintenance`: repository archaeology, refactoring, TDD, and skill auditing.

Each router names the existing detailed skills it delegates to and contains concise routing rules. Existing skills remain directly available, so both `/ui-humanization` and `/ui-humanizer` continue to work.

## gstack Boundary

The official gstack repository is treated as inspiration and an optional separate installation, not copied into the Gemini skill directory. The router will describe compatible workflow ideas without claiming gstack commands are installed.

## Validation

- Every router folder is a direct child of the canonical skills directory.
- Every router has lowercase hyphenated naming, YAML `name` and `description`, and no scaffold placeholders.
- Every referenced detailed skill exists before the router is published.
- Existing skill directories and files are unchanged.
- A generated inventory makes all category and detailed slash names easy to inspect.
