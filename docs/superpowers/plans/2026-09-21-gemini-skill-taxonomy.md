# Gemini Skill Taxonomy Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add seven directly slash-addressable category routers to the global Gemini skill directory without changing existing detailed skills.

**Architecture:** `/Users/tarunyakesh/.gemini/config/skills/` remains the canonical discovery root. Each category is a direct child folder containing one concise `SKILL.md`; routers reference existing skills by exact name and never duplicate their full bodies. A generated inventory and validator prove discoverability and prevent broken references.

**Tech Stack:** Gemini/Antigravity Markdown skills, YAML frontmatter, Bash, `rg`.

---

### Task 1: Create the seven slash-addressable category routers

**Files:**
- Create: `/Users/tarunyakesh/.gemini/config/skills/ui-humanization/SKILL.md`
- Create: `/Users/tarunyakesh/.gemini/config/skills/orchestration/SKILL.md`
- Create: `/Users/tarunyakesh/.gemini/config/skills/gstack-workflows/SKILL.md`
- Create: `/Users/tarunyakesh/.gemini/config/skills/browser-quality/SKILL.md`
- Create: `/Users/tarunyakesh/.gemini/config/skills/code-review-security/SKILL.md`
- Create: `/Users/tarunyakesh/.gemini/config/skills/web-research-scraping/SKILL.md`
- Create: `/Users/tarunyakesh/.gemini/config/skills/repository-maintenance/SKILL.md`

- [ ] **Step 1: Create each router with valid frontmatter and exact routing rules**

Use this complete content for `ui-humanization/SKILL.md`:

```markdown
---
name: ui-humanization
description: Use when improving interface copy, human-centered interaction, accessibility, or visual polish.
---

# UI Humanization

Route interface work to the smallest existing skill set that covers the request.

- Copy, empty states, errors, onboarding, and tone: use `ui-humanizer`.
- Visual critique, refinement, accessibility, or UX polish: use `impeccable` and `accessibility-engineer`.
- Frontend implementation and performance: use `frontend-engineer` and `frontend-performance`.
- Minimal editorial direction: use `minimalist-ui`; bold anti-generic direction: use `gpt-taste`.
- Existing-site redesign: use `redesign-existing-projects`.
- User research or flow validation: use `ux-researcher`.

Keep copy specific, restrained, and accessible. Do not invent visual changes when the request is copy-only.
```

Use the same router structure with these exact mappings:

`orchestration/SKILL.md`:

```markdown
---
name: orchestration
description: Use when a request needs decomposition, requirements discovery, architecture decisions, or coordinated specialist work.
---

# Orchestration

- Requirements and scope: `requirements-analyst`, `product-manager`.
- Architecture and boundaries: `architecture-planner`, `decision-engine`.
- Context continuity: `context-manager`.
- Multi-agent decomposition and synchronization: `agent-orchestrator`, `agent-engineer`.

Define deliverables, dependencies, ownership, and verification before parallel work. Keep each delegated task independently testable.
```

`gstack-workflows/SKILL.md`:

```markdown
---
name: gstack-workflows
description: Use when running a structured think-plan-build-review-test-ship-reflect workflow inspired by gstack.
---

# Gstack-Inspired Workflows

Use this as a workflow router; gstack itself is not vendored here.

- Think and challenge scope: `product-manager`, `requirements-analyst`.
- Plan and review architecture: `architecture-planner`, `decision-engine`.
- Design review: `impeccable`, `ux-researcher`.
- Build and test: `frontend-engineer`, `backend-engineer`, `tdd-engineer`.
- Review and harden: `code-reviewer`, `security-engineer`, `threat-modeler`.
- Browser QA: `playwright-cli`.
- Release and reflection: `repository-maintenance` and the repository's release workflow.

Carry outputs forward between stages. Do not claim slash commands from an external gstack installation are available unless verified.
```

`browser-quality/SKILL.md`:

```markdown
---
name: browser-quality
description: Use when interacting with websites, testing browser flows, validating frontend behavior, or diagnosing web performance.
---

# Browser Quality

- Browser interaction and end-to-end checks: `playwright-cli`.
- Rendering and runtime performance: `frontend-performance`.
- UI implementation fixes: `frontend-engineer`.
- Accessibility verification: `accessibility-engineer`.

Use a real browser when behavior depends on navigation, focus, layout, or network state. Record reproducible steps and verify the final state.
```

`code-review-security/SKILL.md`:

```markdown
---
name: code-review-security
description: Use when reviewing diffs, assessing security, auditing dependencies, or evaluating production risk.
---

# Code Review and Security

- General diff review: `code-reviewer`.
- Threat modeling and abuse paths: `threat-modeler`, `security-engineer`.
- Secrets and sensitive-data checks: `secrets-auditor`.
- Dependency and supply-chain risk: `dependency-guardian`.
- API and boundary review: `api-designer`, `architecture-planner`.

Report findings with severity, file and line evidence, impact, and a concrete remediation. Separate confirmed issues from recommendations.
```

`web-research-scraping/SKILL.md`:

```markdown
---
name: web-research-scraping
description: Use when researching the web, extracting structured information, or inspecting documentation and public pages.
---

# Web Research and Scraping

- Source-backed research: `web-researcher`.
- Official documentation discovery: `documentation-researcher`.
- Interactive extraction and browser state: `playwright-cli`.

Prefer authoritative sources, respect robots rules and access limits, avoid authentication bypass, and cite the source for time-sensitive claims. Extract only the fields needed for the task.
```

`repository-maintenance/SKILL.md`:

```markdown
---
name: repository-maintenance
description: Use when mapping an unfamiliar repository, refactoring safely, adding tests, or auditing skills and project hygiene.
---

# Repository Maintenance

- Repository mapping and conventions: `repo-archaeologist`.
- Safe refactoring: `refactoring-engineer`.
- Test-first implementation: `tdd-engineer`.
- Skill structure and quality: `skill-auditor`, `skill-creator`.

Preserve working-tree changes, identify ownership before edits, keep commits focused, and verify behavior after structural changes.
```

- [ ] **Step 2: Verify routers do not overwrite existing skills**

Before creating files, run:

```bash
for name in ui-humanization orchestration gstack-workflows browser-quality code-review-security web-research-scraping repository-maintenance; do
  test ! -e "/Users/tarunyakesh/.gemini/config/skills/$name" || { echo "already exists: $name"; exit 1; }
done
```

Expected: no output and exit code `0`.

- [ ] **Step 3: Validate each router**

Run:

```bash
for file in /Users/tarunyakesh/.gemini/config/skills/{ui-humanization,orchestration,gstack-workflows,browser-quality,code-review-security,web-research-scraping,repository-maintenance}/SKILL.md; do
  test -s "$file"
  rg -q '^name: [a-z0-9-]+$' "$file"
  rg -q '^description: ' "$file"
done
```

Expected: all seven files are non-empty and have valid required frontmatter fields.

### Task 2: Build a discoverable inventory and broken-reference check

**Files:**
- Create: `/Users/tarunyakesh/.gemini/config/skills/SKILL_INDEX.md`

- [ ] **Step 1: Add the category inventory**

Create `SKILL_INDEX.md` with this content:

```markdown
# Gemini Skill Index

Invoke category routers directly with slash names:

| Slash skill | Focus |
| --- | --- |
| `/ui-humanization` | Human-centered UI copy, accessibility, and visual polish |
| `/orchestration` | Requirements, decomposition, architecture, and coordination |
| `/gstack-workflows` | Think-plan-build-review-test-ship-reflect workflow |
| `/browser-quality` | Playwright, browser verification, and frontend performance |
| `/code-review-security` | Review, threat modeling, secrets, and dependencies |
| `/web-research-scraping` | Research, documentation, and respectful extraction |
| `/repository-maintenance` | Archaeology, refactoring, TDD, and skill auditing |

Detailed skills remain independently addressable from their own directories, including `/ui-humanizer`, `/playwright-cli`, and `/code-reviewer`.
```

- [ ] **Step 2: Check every router reference against the existing directory names**

Run:

```bash
for skill in ui-humanizer impeccable accessibility-engineer frontend-engineer frontend-performance minimalist-ui gpt-taste ux-researcher redesign-existing-projects requirements-analyst product-manager architecture-planner decision-engine context-manager agent-orchestrator agent-engineer code-reviewer security-engineer threat-modeler secrets-auditor dependency-guardian api-designer playwright-cli web-researcher documentation-researcher repo-archaeologist refactoring-engineer tdd-engineer skill-auditor skill-creator; do
  test -f "/Users/tarunyakesh/.gemini/config/skills/$skill/SKILL.md" || { echo "missing: $skill"; exit 1; }
done
```

Expected: no missing skill names.

- [ ] **Step 3: Commit the global skill taxonomy snapshot in the repository**

The global files are outside this repository; commit only the inventory copy for auditability:

```bash
git add docs/superpowers/specs/2026-09-21-gemini-skill-taxonomy-design.md
git commit -m "docs: record gemini skill taxonomy"
```

### Task 3: Final safety verification

**Files:**
- No application source files.

- [ ] **Step 1: Confirm existing detailed skills are unchanged**

Run:

```bash
git status --short
```

Expected: only the planned repository documentation commit is present; no application files are staged or modified by this task.

- [ ] **Step 2: Confirm slash names and frontmatter**

Run:

```bash
find /Users/tarunyakesh/.gemini/config/skills -mindepth 2 -maxdepth 2 -name SKILL.md | sort | tail -20
```

Expected: the seven new category paths appear with their exact slash names.

## Plan Self-Review

- Coverage: all seven approved categories have concrete router content, gstack is adapted without being copied, and slash discoverability has explicit validation.
- Placeholder scan: no unfinished or scaffold placeholders remain.
- Safety: existing skills are preserved, application code is untouched, and global writes are limited to seven routers plus one index.
