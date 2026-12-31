<div align="center">
  <img src="assets/Beacon.png" width="108" alt="Beacon logo">

  # Beacon

  **Minimalist macOS Goal Operating Layer — Glance, Update, Move On**  
  *Engineered & Maintained by [Tarunya K](https://github.com/TarunyaProgrammer)*

  [![macOS](https://img.shields.io/badge/macOS-13%2B-black?logo=apple&logoColor=white)](https://www.apple.com/macos/)
  [![Version](https://img.shields.io/badge/version-1.1.0-orange)](https://github.com/TarunyaProgrammer/Dynamic_Island/releases)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
  [![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=black)](https://react.dev)
  [![Electron](https://img.shields.io/badge/Electron-45-47848f?logo=electron&logoColor=white)](https://www.electronjs.org)
  [![SQLite](https://img.shields.io/badge/SQLite-Local_First-003b57?logo=sqlite&logoColor=white)](https://sqlite.org)
  [![GitHub](https://img.shields.io/badge/Repository-TarunyaProgrammer%2FDynamic__Island-blue?logo=github)](https://github.com/TarunyaProgrammer/Dynamic_Island)
  [![CI](https://github.com/TarunyaProgrammer/Dynamic_Island/actions/workflows/ci.yml/badge.svg)](https://github.com/TarunyaProgrammer/Dynamic_Island/actions/workflows/ci.yml)
  [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
  [![Contributions welcome](https://img.shields.io/badge/contributions-welcome-7C6CFF.svg)](CONTRIBUTING.md)
  [![Social Winter of Code](https://img.shields.io/badge/SWOC-Social%20Winter%20of%20Code-F9A825)](CONTRIBUTING.md)
</div>

---

**Beacon** is a fast, minimalist macOS goal and progress operating layer built on **Electron, TypeScript, React 19, Vite, and SQLite**.

It eliminates the friction of traditional goal-tracking tools by embedding progress directly into your active workspace via the macOS menu bar, a Dynamic Island top overlay, and a global `⌘ + Shift + B` command palette.

---

## Install

Requires macOS 13 or later. Download the file for your Mac from the [latest release](https://github.com/TarunyaProgrammer/Dynamic_Island/releases/latest):

| Your Mac | File |
|---|---|
| Apple Silicon (M1 or newer) | `Beacon-<version>-arm64.dmg` |
| Intel | `Beacon-<version>-x64.dmg` |

Not sure which you have? Open the Apple menu → **About This Mac**. "Chip: Apple …" means Apple Silicon; "Processor: … Intel …" means Intel.

Open the DMG and drag **Beacon** into **Applications**.

### First launch

Beacon is free and is not signed with a paid Apple Developer certificate, so macOS blocks it the first time:

1. Open Beacon. When macOS says it could not verify the app, click **Done**.
2. Open **System Settings → Privacy & Security**, scroll down, and click **Open Anyway** next to Beacon.
3. Confirm with **Open Anyway**. You only need to do this once.

If macOS does not offer that button, run this in Terminal:

```bash
xattr -dr com.apple.quarantine /Applications/Beacon.app
```

---

## Key Highlights

### ⚡ Sub-2-Second Progress Updates
- One-click `+1` / `+step` quick increments from the menu bar popover, top notch pill, or keyboard palette.
- Instant feedback with undo/redo stack (`⌘Z` / `⌘⇧Z`) and automatic goal completion detection.

### 🏝️ Dynamic Island Top Notch Overlay
- Frameless, translucent pill pinned to the top center of your screen.
- Auto-detects notch geometry, expands smoothly on hover to reveal focus goals, and auto-collapses on leave.

### 🧘 Ambient AI Spirit Companion & Focus Engine
- Contextual spirit companion that reacts to session productivity, milestones, and focus timers.
- Integrated Pomodoro and custom focus session timers synchronized across all five surfaces.

### 🎯 Multi-Surface Synchronization
- **Main Workspace**: Full goal dashboard, category filters, milestone breakdown, and live activity stream.
- **Menu Bar Quick Hub**: Instant dropdown showing aggregated progress gauge and quick increment capsules.
- **Command Palette (`⌘⇧B`)**: Spotlight-style modal supporting natural commands (`+1 Rust`, `new Read 20 books`).

### 🔒 Local-First SQLite Persistence
- Pure offline storage in macOS `Application Support/Beacon/beacon.sqlite` with WAL mode and atomic transactions.
- Zero cloud requirement, zero tracking, instant query latency.

---

## Development & Quick Start

Beacon is a macOS desktop app. The development command compiles its Apple EventKit helper, so macOS contributors need full Xcode installed and selected, as well as Node.js 22+ and npm 10+. See [SETUP.md](SETUP.md) for the complete setup guide and troubleshooting.

```bash
git clone https://github.com/TarunyaProgrammer/Dynamic_Island.git
cd Dynamic_Island
npm install
npm run dev
```

Use the [copyable contributor prompts](prompts/README.md) if you want an AI coding assistant to guide you through setup or your first change.

---

## Target Architecture

```text
Beacon
├── apps/
│   ├── main/                    # Electron Main Process (Lifecycle, Windows, Tray, Shortcuts, IPC)
│   ├── preload/                 # Typed ContextBridge (window.beacon)
│   └── renderer/                # React 19 + Vite (Main, Tray Popover, Island, Palette)
├── packages/
│   ├── core/                    # Pure Domain Logic (GoalService, UndoManager, Models)
│   └── database/                # SQLite Relational Engine (better-sqlite3, Migrations, Repositories)
└── shared/                      # Shared DTOs and IPC channel constants
```

The codebase also includes `apps/web/`, a separate web app. Follow the existing package and app boundaries when making changes; the layout above summarizes the desktop app rather than every repository directory.

## Where Beacon Is Going

Beacon is growing from a goal layer into a **local utility layer for macOS**: one calm place, a shortcut away, for small jobs that normally mean opening a browser tab and uploading a file.

| Area | Today | Planned |
|---|---|---|
| **Goals and focus** | Goals, Today plan, focus sessions, weekly review | More reliable dates, streaks, undo, and reminders |
| **Assistant** | Chat that manages goals and focus sessions | Asks before it acts, shows what it did, can run on your Mac |
| **Screen context** | Not available yet | Ask about a window or region you choose; copy text from images |
| **Calendar** | Apple and Google events, Reminders import | Answers from your real schedule, daily briefing, free-time search |
| **File tools** | Not available yet | Word to PDF, PDF to Word, PDF merge and split, image conversion |
| **Quick utilities** | Not available yet | Calculator, units, time zones, text helpers, clipboard history |
| **Platform** | `beacon://` links and a small CLI | A shared tool contract, Shortcuts support, later extensions |

Tools stay opt-in, run on your Mac wherever possible, and never crowd the core goal loop. Read the [full roadmap](docs/ROADMAP.md) for the order of work, the rules every tool follows, and what we will not build.

## Project Goals

These are the larger outcomes Beacon is working toward. They are direction, not a fixed promise or schedule; contributors can help refine them and propose better paths.

1. **Make progress easy to notice and update.** Keep the core loop quick, calm, and useful across Beacon’s desktop surfaces.
2. **Make goals work for different kinds of progress.** Support measurable outcomes, routines, scheduled work, focus time, and milestones without forcing one tracking model on everyone.
3. **Help people understand their trajectory.** Show consistency and progress over time without punitive streaks or pressure-heavy gamification.
4. **Keep Beacon local-first and trustworthy.** Make local storage the default and keep integrations optional, clearly explained, and under the user’s control.
5. **Make Beacon easier to extend.** Improve architecture, accessibility, reliability, tests, and contributor documentation as the product grows.
6. **Build a welcoming open-source project.** Give contributors a clear setup path, room to ask questions, and meaningful work across product, engineering, design, and documentation.

---

## Open Source & SWOC

Beacon is open source under the [MIT License](LICENSE) and welcomes contributors through **Social Winter of Code (SWOC)** and beyond. You do not need to know the whole codebase before getting involved: read [SETUP.md](SETUP.md), browse issues, and ask questions in [GitHub Discussions](https://github.com/TarunyaProgrammer/Dynamic_Island/discussions). Issues tagged `swoc` or `good first issue` are entry points; the labels do not limit you to those tasks.

Read [CONTRIBUTING.md](CONTRIBUTING.md) for the contribution flow and [SETUP.md](SETUP.md) to get the project running. You can also open an issue in your own words; the issue form is intentionally short.

## Security

Please report vulnerabilities privately as described in [SECURITY.md](SECURITY.md). Do not open public issues for security reports.

<div align="center">
  <sub>Created with care by <b>Tarunya K</b> • <a href="https://github.com/TarunyaProgrammer">@TarunyaProgrammer</a></sub>
</div>
