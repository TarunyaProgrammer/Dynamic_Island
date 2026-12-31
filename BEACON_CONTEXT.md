# Beacon — Complete Master Product, Architecture, Design & Branding Context

> **Canonical Master Reference Document**  
> *Target Production Domain*: `beacon.tarunya.me`  
> *Author & Creator*: Tarunya Kesharwani ([GitHub @tarunyaprogrammer](https://github.com/tarunyaprogrammer) • [LinkedIn](https://www.linkedin.com/in/tarunyakesharwani/))  
> *Target OS*: macOS 12+ (Apple Silicon M1/M2/M3/M4 & Intel Universal Binary)  
> *Status*: Production-Ready Marketing Website & macOS App Architecture

---

## 1. Executive Summary & Core Philosophy

### What is Beacon?
**Beacon** is the first intentional **Dynamic Island HUD & Autonomous AI Companion Workspace** engineered natively for macOS. It transforms the physical camera notch of Apple Silicon MacBooks (and external Liquid Retina displays) into an ambient, zero-distance hardware heads-up display (HUD) for daily goal pacing, deep work sprints, and context-free task execution.

### The Problem with Modern Productivity Software
1. **Catastrophic Context-Switching**: Opening a browser tab or heavy SaaS app to check off a task destroys attention and cognitive flow.
2. **The Subscription Rent Trap**: Users are tired of paying $12–$20/month indefinitely for simple habit trackers and timers.
3. **Severe Resource Bloat**: Modern web-wrapped apps consume 300MB–800MB RAM and chew 4–12% CPU idle, quietly destroying MacBook battery life.
4. **Privacy Invasions**: Personal daily ambitions, habits, and private notes are routinely uploaded to third-party cloud servers.

### The Beacon Counter-Philosophy
- **Free and Open Source**: Beacon is free to download and use under the MIT License. Optional personalized builds start at $10.
- **Hardware-Native Efficiency**: 0.1% idle CPU, zero battery impact on Apple Silicon, <16ms 60fps spring transitions.
- **Local-First Data**: All habits, notes, and metrics persist in a local SQLite database in Write-Ahead Logging (WAL) mode. No telemetry. Optional calendar and AI features contact the services the user connects.

---

## 2. Master Brand Identity & Visual Language

### The Visual Evolution (Wispr Flow Editorial Trust Standard)
Beacon discarded the generic, high-saturation "AI prototype dark mode" in favor of an **editorial, high-converting design system** inspired by high-end craft brands like Wispr Flow and Linear:
- **Canvas (`--bg-canvas`)**: Warm Alabaster / Oatmeal Linen (`#FAF8EE`) with subtle contrast section panels (`#F3F1E4`).
- **Typography Ink (`--text-ink`)**: Deep Charcoal Ink (`#191A19`) with high WCAG 2.2 AA contrast (15.5:1 ratio).
- **Primary CTA**: Wispr Signature Soft Lilac Pill (`#ECE6FC` / `#E2D9F9`) with Apple hardware glyph (`[ Get started on macOS]`).
- **Trust Accent**: British Racing Forest Green (`#0D523F`) used for verified badges, security seals, and permanent purchase triggers.
- **Energy Accent**: Horological Solar Amber (`#D97706` / `#FF7A00`) reserved exclusively for streak flames, live progress rings, and active timer pills.

### Master Typography Hierarchy
- **Editorial Headliner**: `EB Garamond` (Garamond) classic serif with italic emotional contrast:
  > **Don't break flow,**  
  > *just glance.*
- **UI & Technical Body**: `Figtree` modern geometric sans-serif with generous 1.65 line-height for effortless readability.
- **Tabular Data & Code**: `JetBrains Mono` for latency numbers, currency figures, and shortcut chords (`⌘⇧B`).

### The Master Brand Logo (Borderless 3D Crystal Lantern)
- **Geometry**: A 3D faceted crystal prism lantern with an internal glowing solar amber core, resting on an obsidian pedestal.
- **Transparency**: 100% transparent alpha channel with zero outer black boxes, metallic phone cases, or fuzzy halo borders.
- **Production Asset Matrix**:
  - `public/logo.png`: 512×512 Master high-resolution transparent icon
  - `public/favicon.png`: 64×64 Crisp browser favicon
  - `public/apple-touch-icon.png`: 180×180 iOS & Safari bookmark touch icon
  - `public/favicon.ico`: 32×32 Legacy compatibility icon

---

## 3. The 5 Synchronized macOS Application Surfaces

Beacon provides five distinct interfaces for interaction:

### Surface 1: Hardware Dynamic Island Notch HUD
- Pinned directly beneath the MacBook physical camera notch.
- Adapts smoothly to notch geometry or displays a floating island on external monitors.
- **Collapsed**: Ultra-compact 200px pill displaying current habit streak and active focus timer.
- **Expanded**: 640px × 146px spring-loaded 3-column HUD with one-click increment pills (`[+10]`, `[+1]`), weekly streak calendar, and focus controls.

### Surface 2: System Menu Bar Hub
- Single-click tray popover accessible from the macOS top status bar.
- Glanceable daily momentum summary (`3 of 6 completed today`).
- Complete habit list with quick increment buttons without leaving full-screen apps.

### Surface 3: Command Engine (`⌘⇧B`)
- Spotlight / Raycast-style floating keyboard HUD activated with global hotkey.
- Natural language parsing (e.g. `+10 LeetCode`, `sprint 25m Deep Work`).
- 0ms activation latency; designed for keyboard-first developers.

### Surface 4: Obsidian Command Dashboard
- Comprehensive management window for reviewing long-term trajectories.
- Features weekly rhythm spline curves, deep-work momentum pacing, and streak health calculators.

### Surface 5: Spirit AI Companion
- Optional assistant that uses the cloud AI provider the user configures. It is not offline or on-device.
- Context-aware intelligence for habit re-framing, timer management, and milestone planning.

---

## 4. The 6 Human Behavioral Paradigms

Traditional habit trackers fail because they treat every human ambition as a simple yes/no daily checkbox. Beacon implements 6 distinct psychological models:

1. **Habit (Binary Streak)**: Classic recurring daily or weekly behaviors (Gym, Meditation) with streak-freeze protection.
2. **Accumulative (Numeric Quota)**: Volume-based tracking (e.g. 1,250 LeetCode problems, 100 cold emails) with inline `+10` increments.
3. **Deadline (Time-Sensitive Objective)**: Hard calendar cutoffs (e.g. YC Application, App Store launch) with urgency color shifts.
4. **Milestone (Phased Checklist)**: Multi-step linear projects with visual phase gates.
5. **Duration (Hour-Logging Sprint)**: Timed deep work blocks with native Pomodoro integration.
6. **Avoidance (Harm Reduction)**: Negative habit counters that track days free from compulsive behaviors.

---

## 5. Website

The live site is maintained in the website repository listed below and copied into `apps/web/`. It presents Beacon as free and open source, links to the GitHub release, and has no checkout or licence keys.

---

## 6. Accessibility

- Text and controls meet WCAG 2.2 AA contrast.
- Every interactive element works with the keyboard and has a visible focus state.
- Animation respects the reduced-motion setting.

---

## 7. Technical Stack & Repository Structure

- **Framework**: React 19 + TypeScript + Vite 6
- **Styling**: Modern CSS variables (`tokens.css`, `global.css`) without heavyweight runtime dependencies
- **Icons**: Lucide React
- **Animations & Effects**: Hardware-accelerated CSS transitions
- **Repositories**:
  - Marketing Website Repo: `https://github.com/TarunyaProgrammer/Dynamic_Island_Website-Beacon.git`
  - Desktop App & Monorepo: `https://github.com/TarunyaProgrammer/Dynamic_Island.git` (Website mirrored in `apps/web/`)
