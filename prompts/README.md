# Copyable contributor prompts

These prompts are optional. Paste one into your AI coding assistant after opening a local clone of Beacon. They are a starting point, not a substitute for checking commands and reviewing changes yourself.

## Set up this clone

```text
Help me set up this Beacon repository on my computer. First read SETUP.md and inspect the repository's package scripts. Check the available Node.js, npm, operating system, and Xcode versions without changing anything. Tell me which prerequisites are missing, then give me the exact commands to install dependencies and start the desktop app. Explain any command before running it, and do not change project files or run packaging/signing commands as part of setup. If the environment cannot run the macOS app, explain what I can still do (such as review docs or run available checks) and what machine/tool is required.
```

## Get oriented for a contribution

```text
I want to contribute to Beacon. Read README.md, SETUP.md, CONTRIBUTING.md, and the relevant source files before suggesting work. Summarize the part of the codebase I should understand, identify a small useful task that is not already implemented, and point me to relevant open issues if you have GitHub access. Do not assume I need a beginner-only task. Before editing, explain the proposed change and likely files; then wait for my direction. Keep Beacon's Electron, preload, renderer, and domain boundaries intact, and tell me which checks fit the change.
```

## Work on an issue

```text
Help me implement this Beacon issue: [paste issue link or description]. Read SETUP.md and CONTRIBUTING.md, inspect the current code and tests, and check the issue's assumptions against the implementation. Start by summarizing the likely cause or design and the files involved. Then make a focused change, add or update relevant tests when behavior changes, and run only checks that are appropriate for this change. Report what changed, what you ran, and any limitation. Do not modify unrelated files or overwrite existing local changes.
```
