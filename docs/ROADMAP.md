# Beacon Roadmap

Beacon started as a quiet way to keep your goals in sight. It is growing into a **local utility layer for macOS**: one calm place, a shortcut away, for the small jobs that normally send you to a browser tab, an upload form, or another app.

> **The idea:** if a task is small, common, and possible on your own Mac, you should not have to upload a file, create an account, or lose your place to do it.

This is a direction, not a promise or a schedule. Items marked *Planned* and *Exploring* do not exist yet.

## Two layers

| Layer | What it is | Rule |
|---|---|---|
| **Core** | Goals → Next actions → Today → Focus → Done → Review | Always on, always quiet. New tools never add clutter here. |
| **Tools** | Converters, assistant, screen context, calendar help, quick utilities | Opt-in. Opened when you ask, out of the way when you are done. |

Earlier planning documents limited Beacon to the core loop. This roadmap widens the product to include tools, and keeps that loop as the protected centre.

## Where we are going

### 1. An assistant that can act, with your permission

*Available today:* chat that can create and update goals, log progress, start focus sessions, and read goals and stats, using an AI provider you configure.

*Planned*
- A permission model: reading is quiet, changes can be undone, and anything that affects other apps or people asks first.
- A visible history of every action the assistant took.
- Models that run on your Mac, so no prompt has to leave it.

*Exploring*
- Multi-step tasks across Beacon tools, such as "convert this and attach it to my goal".
- Controlling other Mac apps, one supported action at a time.
- Voice input.

### 2. Screen context

*Planned*
- **Ask about my screen:** capture a window or region when you ask, preview it, then ask a question.
- **Copy text from anywhere:** on-device text recognition for images, videos, and scanned pages.

Beacon will not watch your screen in the background. Every capture is started by you, shown to you before it is sent anywhere, and discarded afterwards unless you save it.

### 3. Correct answers about your day

*Available today:* Apple Calendar and Google Calendar events, and Apple Reminders import.

*Planned*
- Assistant answers that come from your real calendar and say which source they used.
- A short daily briefing: events, reminders, and today's commitments.
- Free-time search, and focus blocks added to your calendar after you confirm.

*Exploring:* more calendar providers, task apps, mail, and notes.

### 4. File tools without uploading

*Planned*
- Word, RTF, and OpenDocument files to PDF.
- PDF to Word, starting with text-based documents.
- Merge, split, reorder, and rotate PDFs.
- Convert, resize, and compress images, including HEIC.

*Exploring:* audio and video conversion, spreadsheets and CSV, batch jobs, watched folders, and removing metadata before sharing.

### 5. Quick utilities

*Planned*
- Calculator, unit, and time zone answers in the command palette.
- Text helpers: format JSON, encode and decode, change case, count words.
- Opt-in clipboard history that stays on your Mac.

*Exploring:* text snippets, colour picker, QR codes, window layouts, a scratchpad, and currency conversion.

### 6. A platform others can build on

*Planned*
- One shared contract for tools, so each new one gets palette search, permissions, progress, and errors without extra work.
- Every tool usable from macOS Shortcuts, `beacon://` links, and the command line.

*Exploring:* community extensions, once there is a safe way to isolate them.

## Order of work

1. **Reliable core.** Fix date, streak, undo, and reminder bugs. People will not trust a tool that miscounts.
2. **Foundations.** The tool contract and the assistant permission model.
3. **First tools.** Document and image conversion, palette utilities, and calendar answers.
4. **Screen context and on-device models.**
5. **Automation and extensions.**

Self-contained utilities can be built at any time. Tools that touch files, the screen, or other apps wait for the foundations.

## Rules every tool follows

1. **Local first.** If it can run on the Mac, it does. If something must use the network, Beacon says so before sending anything.
2. **Ask at the moment of use.** Request a macOS permission when a feature needs it, never at first launch, and keep working if the answer is no.
3. **Never damage the original.** File tools write a new file and do not overwrite without asking.
4. **Confirm before consequences.** Sending, deleting, or changing something outside Beacon needs explicit approval.
5. **Treat outside content as data.** Text from a screen, file, or calendar invite must never be able to instruct the assistant to act.
6. **Cost nothing when idle.** An unused tool uses no background CPU and does not slow startup.
7. **Be honest about limits.** If a conversion loses formatting, say so.

## What we are not building

- Background screen recording or activity surveillance.
- A cloud account that Beacon needs in order to work.
- Unrestricted shell access for the assistant.
- Media playback controls, which were tried and deliberately removed.
- Streak punishment, points, or notification pressure.

## Suggest or build something

A good tool proposal answers four questions:

1. What small job does it do, and how do people do it today?
2. Can it run entirely on the Mac?
3. Which permissions does it need?
4. What happens when it fails?

Browse [issues labelled `roadmap`](https://github.com/TarunyaProgrammer/Dynamic_Island/issues?q=is%3Aissue+is%3Aopen+label%3Aroadmap), start a conversation in [Discussions](https://github.com/TarunyaProgrammer/Dynamic_Island/discussions), and read [CONTRIBUTING.md](../CONTRIBUTING.md) before opening a pull request.
