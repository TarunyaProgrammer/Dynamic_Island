# Local setup

This guide gets Beacon running from source on macOS. Beacon is an Electron desktop app with a separate web app in `apps/web/`.

## Requirements

- macOS 13 or later
- Node.js 22 or later
- npm 10 or later
- Full Xcode installed and selected. `npm run dev` compiles a Swift EventKit helper on macOS; the Xcode Command Line Tools alone are not enough for that step.

Check your tools:

```bash
node --version
npm --version
xcode-select -p
```

If `xcode-select -p` does not point inside `/Applications/Xcode.app/Contents/Developer`, select your installed Xcode:

```bash
sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
```

## Get the desktop app running

Clone the repository, install dependencies, and start Vite with Electron:

```bash
git clone https://github.com/TarunyaProgrammer/Dynamic_Island.git
cd Dynamic_Island
npm install
npm run dev
```

The first dependency install may take a while because `better-sqlite3` has native components. Keep the terminal open while the app is running. Stop the development process with `Ctrl+C`.

If you plan to submit changes, fork the repository on GitHub first and clone your fork instead. See [CONTRIBUTING.md](CONTRIBUTING.md) for the contribution flow.

## Useful commands

| Command | What it does |
|---|---|
| `npm run dev` | Builds the EventKit helper and preload, then starts the desktop app in development mode. |
| `npm test` | Runs the Vitest suite once. |
| `npm run test:watch` | Runs Vitest in watch mode. |
| `npm run build` | Type-checks TypeScript, builds preload, and builds the renderer. |
| `npm run package` | Builds and packages macOS installers. Apple notarization is skipped unless the required Apple credentials are provided. |

For the website app in `apps/web/`, install its own dependencies and use its scripts:

```bash
cd apps/web
npm install
npm run dev
```

The web app has its own `package.json`; desktop root commands do not start it.

## Troubleshooting

- **EventKit helper build fails or says Xcode is required:** Install full Xcode, open it once to accept its license/components, then run `sudo xcode-select -s /Applications/Xcode.app/Contents/Developer` and retry `npm run dev`.
- **Native SQLite install fails:** Confirm Node.js 22 is active and that Xcode command line build tools are available. Remove `node_modules` and run `npm install` again if an earlier install was interrupted.
- **The app window does not open:** Check the terminal for the first error, stop the process, then retry `npm run dev`. Include the error text and macOS version when asking for help; remove any private paths or data first.
- **A command is unclear or your setup differs:** Ask in [GitHub Discussions](https://github.com/TarunyaProgrammer/Dynamic_Island/discussions). New contributors are welcome to ask before changing code.

## Next steps

- Read [CONTRIBUTING.md](CONTRIBUTING.md) for issues and pull requests.
- Browse [open issues](https://github.com/TarunyaProgrammer/Dynamic_Island/issues); `swoc`, `good first issue`, and `help wanted` labels are optional starting points.
- Copy a prompt from [`prompts/README.md`](prompts/README.md) if you want an AI coding assistant to help with setup or orientation.
