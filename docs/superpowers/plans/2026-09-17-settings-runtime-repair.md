# Settings Runtime Repair Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make each non-license Setting work immediately, persist canonical state, and show accurate outcomes.

**Architecture:** A main-process `SettingsRuntimeController` validates and applies settings through focused Electron adapters before persistence and broadcasts. Island window APIs own native geometry/visibility; the renderer consumes settings for theme, sound and Island content.

**Tech Stack:** Electron 34, TypeScript, React 19, Vitest, better-sqlite3.

---

## File structure

- Create: `apps/main/settings/SettingsRuntimeController.ts`, `apps/main/settings/SettingsRuntimeController.test.ts`
- Create: `apps/renderer/src/surfaces/island-settings.ts`, `apps/renderer/src/surfaces/island-settings.test.ts`
- Create: `apps/renderer/src/components/settings-state.ts`, `apps/renderer/src/components/settings-state.test.ts`
- Modify: `packages/database/repository/settings-repository.ts`, `packages/database/repository/repository.test.ts`
- Modify: `apps/main/index.ts`, `apps/main/ipc/goalHandlers.ts`, `apps/main/ipc/calendarHandlers.ts`, `apps/main/notifications/NotificationService.ts`, `apps/main/data/DataTrustService.ts`, `apps/main/data/DataTrustService.test.ts`
- Modify: `apps/main/windows/islandWindowLayout.ts`, `apps/main/windows/islandWindowLayout.test.ts`, `apps/main/windows/IslandWindow.ts`
- Modify: `shared/ipc-channels.ts`, `apps/preload/index.ts`, `apps/preload/types.ts`
- Modify: `apps/renderer/src/App.tsx`, `apps/renderer/src/styles/tokens.css`, `apps/renderer/src/components/SettingsView.tsx`, `apps/renderer/src/surfaces/DynamicIslandView.tsx`, `apps/renderer/src/utils/audio.ts`

### Task 1: Defaults and native settings runtime

**Files:**
- Create: `apps/main/settings/SettingsRuntimeController.ts`
- Create: `apps/main/settings/SettingsRuntimeController.test.ts`
- Modify: `packages/database/repository/settings-repository.ts:5-49`
- Test: `packages/database/repository/repository.test.ts:68-88`

- [ ] **Step 1: Write failing tests.**

```ts
it('defaults a missing login preference to enabled but preserves explicit opt-out', () => {
  expect(repo.hasStoredSetting('launchAtLogin')).toBe(false);
  expect(repo.getSettings().launchAtLogin).toBe(true);
  repo.updateSettings({ launchAtLogin: false });
  expect(repo.hasStoredSetting('launchAtLogin')).toBe(true);
  expect(repo.getSettings().launchAtLogin).toBe(false);
});

it('enables the native login item only on first run', () => {
  const controller = createController({ stored: false, nativeLoginEnabled: false });
  controller.initialize();
  expect(native.setLoginItemSettings).toHaveBeenCalledWith({ openAtLogin: true, openAsHidden: true });
});

it('does not persist an unavailable global shortcut', () => {
  const controller = createController({ shortcutRegisters: false });
  expect(() => controller.update({ globalShortcut: 'CommandOrControl+Shift+Q' })).toThrow('unavailable');
  expect(repo.getSettings().globalShortcut).toBe('CommandOrControl+Shift+B');
});
```

- [ ] **Step 2: Run the tests and verify failure.**

Run: `npx vitest run packages/database/repository/repository.test.ts apps/main/settings/SettingsRuntimeController.test.ts`

Expected: FAIL because the runtime controller and explicit-key lookup do not exist.

- [ ] **Step 3: Implement the minimal persistence and runtime API.**

```ts
export const DEFAULT_SETTINGS: AppSettings = {
  launchAtLogin: true,
  soundMode: 'silent',
  // retain all other existing defaults
};

hasStoredSetting(key: keyof AppSettings): boolean {
  return Boolean(this.db.prepare('SELECT 1 FROM settings WHERE key = ?').get(key));
}
```

```ts
export interface NativeSettingsAdapter {
  getLoginItemSettings(): { openAtLogin: boolean; wasOpenedAtLogin: boolean };
  setLoginItemSettings(value: { openAtLogin: boolean; openAsHidden: boolean }): void;
  setDockBadge(value: string): void;
}

export class SettingsRuntimeController {
  initialize(): AppSettings {
    if (this.native && !this.repo.hasStoredSetting('launchAtLogin')) {
      this.native.setLoginItemSettings({ openAtLogin: true, openAsHidden: true });
    }
    return this.getSettings();
  }

  update(partial: Partial<AppSettings>): AppSettings {
    validateSettingsPatch(partial);
    if (partial.globalShortcut && !this.shortcuts.register(partial.globalShortcut)) {
      throw new Error('That global shortcut is unavailable. Choose another combination.');
    }
    if (typeof partial.launchAtLogin === 'boolean' && this.native) {
      this.native.setLoginItemSettings({ openAtLogin: partial.launchAtLogin, openAsHidden: true });
      partial = { ...partial, launchAtLogin: this.native.getLoginItemSettings().openAtLogin };
    }
    const updated = this.repo.updateSettings(partial);
    this.island.applySettings(updated);
    if (partial.notificationBadge === false) this.native?.setDockBadge('');
    return updated;
  }
}
```

Validate only known settings: enums, finite collapse delay 1–10, opacity 0.6–1, booleans, and a non-empty shortcut below 128 characters. Reject invalid patches before native calls or persistence.

- [ ] **Step 4: Run focused tests.**

Run: `npx vitest run packages/database/repository/repository.test.ts apps/main/settings/SettingsRuntimeController.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit.**

```bash
git add packages/database/repository/settings-repository.ts packages/database/repository/repository.test.ts apps/main/settings
git commit -m "feat(settings): apply native runtime preferences"
```

### Task 2: Apply Dynamic Island settings live

**Files:**
- Modify: `apps/main/windows/islandWindowLayout.ts:1-39`
- Modify: `apps/main/windows/islandWindowLayout.test.ts:1-46`
- Modify: `apps/main/windows/IslandWindow.ts:35-270`
- Create: `apps/renderer/src/surfaces/island-settings.ts`
- Modify: `apps/renderer/src/surfaces/DynamicIslandView.tsx:24-160,238-540`

- [ ] **Step 1: Write failing geometry and pure renderer tests.**

```ts
expect(islandBoundsFor(display, 'collapsed', 'floating').y).toBe(display.y + 28);
expect(islandBoundsFor(display, 'collapsed', 'notch').y).toBe(display.y);
expect(resolveCollapseDelayMs(2.5)).toBe(2500);
expect(shouldShowCalendarContent(false, { id: 'event' } as CalendarEvent)).toBe(false);
```

- [ ] **Step 2: Run the tests and verify failure.**

Run: `npx vitest run apps/main/windows/islandWindowLayout.test.ts apps/renderer/src/surfaces/island-settings.test.ts`

Expected: FAIL because neither settings-aware layout nor renderer helpers exist.

- [ ] **Step 3: Implement native Island application and renderer consumption.**

```ts
export const islandBoundsFor = (
  display: DisplayBounds,
  state: IslandVisualState,
  position: IslandPosition = 'notch',
): DisplayBounds => ({
  x: Math.round(display.x + (display.width - sizeFor(state).width) / 2),
  y: position === 'floating' ? display.y + 28 : display.y,
  ...sizeFor(state),
});
```

```ts
applySettings(settings: AppSettings): void {
  this.settings = settings;
  for (const [id, win] of this.windows) {
    if (win.isDestroyed()) continue;
    win.setOpacity(settings.islandOpacity ?? 1);
    win.setVisibleOnAllWorkspaces(settings.showInAllSpaces, { visibleOnFullScreen: settings.showInAllSpaces });
    const display = screen.getAllDisplays().find((item) => item.id === id);
    if (display) this.setBoundsForState(display, win, this.stateFor(id));
  }
}
```

Create `resolveCollapseDelayMs(seconds) => Math.round(seconds * 1000)` and `shouldShowCalendarContent(enabled, event) => enabled && Boolean(event)`. In `DynamicIslandView`, use `useSettings`, replace the hard-coded 650ms delay, and gate the calendar tab, status pill and event card with the calendar helper.

- [ ] **Step 4: Run focused tests.**

Run: `npx vitest run apps/main/windows/islandWindowLayout.test.ts apps/renderer/src/surfaces/island-settings.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit.**

```bash
git add apps/main/windows/islandWindowLayout.ts apps/main/windows/islandWindowLayout.test.ts apps/main/windows/IslandWindow.ts apps/renderer/src/surfaces/DynamicIslandView.tsx apps/renderer/src/surfaces/island-settings.ts apps/renderer/src/surfaces/island-settings.test.ts
git commit -m "feat(island): apply live display preferences"
```

### Task 3: Connect lifecycle, IPC, notifications, calendar recovery and data reset

**Files:**
- Modify: `apps/main/index.ts:109-151,223-249`
- Modify: `apps/main/ipc/goalHandlers.ts:175-209,299-333`
- Modify: `apps/main/ipc/calendarHandlers.ts:124-137`
- Modify: `apps/main/notifications/NotificationService.ts:1-51`
- Modify: `apps/main/data/DataTrustService.ts:6-66`
- Test: `apps/main/data/DataTrustService.test.ts`
- Modify: `shared/ipc-channels.ts`, `apps/preload/index.ts`, `apps/preload/types.ts`

- [ ] **Step 1: Write failing safe-reset coverage.**

```ts
it('creates a backup then clears Beacon tables, settings and credentials', () => {
  const result = service.resetAllData();
  expect(fs.existsSync(result.backupPath)).toBe(true);
  expect(db.prepare('SELECT count(*) AS count FROM goals').get()).toEqual({ count: 0 });
  expect(db.prepare('SELECT count(*) AS count FROM credentials').get()).toEqual({ count: 0 });
  expect(db.prepare('SELECT count(*) AS count FROM settings').get()).toEqual({ count: 0 });
});
```

- [ ] **Step 2: Run the test and verify failure.**

Run: `npx vitest run apps/main/data/DataTrustService.test.ts`

Expected: FAIL because `resetAllData` does not exist.

- [ ] **Step 3: Implement the wired behavior.**

```ts
resetAllData(): { backupPath: string } {
  const backupPath = this.createBackup();
  this.db.transaction(() => {
    for (const table of [...TABLES].reverse()) this.db.prepare(`DELETE FROM ${table}`).run();
    this.db.prepare('DELETE FROM credentials').run();
  })();
  return { backupPath };
}
```

Instantiate the controller in `BeaconApp` with adapters for `app.getLoginItemSettings`, `app.setLoginItemSettings`, and `app.dock?.setBadge`. Initialise it before surfaces, apply settings to Islands, and derive a `wasOpenedAtLogin` flag. A login launch creates tray and Island but not the workspace, and hides the Dock. `showMainWindow` shows the Dock first.

Pass the controller to `registerIpcHandlers`; use its `getSettings/update` methods, then broadcast the returned canonical settings. Remove the duplicate login handler from `calendarHandlers`; the UI uses generic `settings.update`. Add `DATA_RESET_ALL` and its typed preload API, reset and broadcast all refresh events. Change the Apple Calendar recovery button to `apple.openCalendarSettings()`.

Give `NotificationService` an initialized `isBadgeEnabled` callback; set `app.dock?.setBadge('•')` for a goal reminder only while enabled and clear it immediately when disabled. Make the update IPC return `{ configured: false, message: 'Updates are not configured for this build.' }`.

- [ ] **Step 4: Run focused verification.**

Run: `npx vitest run apps/main/data/DataTrustService.test.ts && npm run build`

Expected: PASS and completed production bundles.

- [ ] **Step 5: Commit.**

```bash
git add apps/main/index.ts apps/main/ipc apps/main/notifications/NotificationService.ts apps/main/data/DataTrustService.ts apps/main/data/DataTrustService.test.ts shared/ipc-channels.ts apps/preload
git commit -m "fix(settings): wire startup and data actions"
```

### Task 4: Make Settings controls and outcomes truthful

**Files:**
- Modify: `apps/renderer/src/App.tsx:1-25`
- Modify: `apps/renderer/src/styles/tokens.css:1-95`
- Modify: `apps/renderer/src/components/SettingsView.tsx:568-1147`
- Modify: `apps/renderer/src/utils/audio.ts:1-30`
- Create: `apps/renderer/src/components/settings-state.ts`
- Test: `apps/renderer/src/components/settings-state.test.ts`

- [ ] **Step 1: Write failing pure UI-state tests.**

```ts
expect(startupFrictionCopy(false)).toContain('Friction to your goals increases');
expect(startupFrictionCopy(true)).toBeNull();
expect(updateResultCopy({ configured: false, message: 'Updates are not configured for this build.' }))
  .toBe('Updates are not configured for this build.');
```

- [ ] **Step 2: Run the test and verify failure.**

Run: `npx vitest run apps/renderer/src/components/settings-state.test.ts`

Expected: FAIL because the UI-state helpers do not exist.

- [ ] **Step 3: Implement renderer synchronization.**

In `App`, use `useSettings` to set `document.documentElement.dataset.theme` and `soundEffects.setSoundMode(settings?.soundMode ?? 'silent')`. Add `:root[data-theme='light']` and a light-media block scoped to `:root[data-theme='system']` to `tokens.css`.

In `SettingsView`, make the login toggle use `updateSettings({ launchAtLogin: value })`; show its returned setting state. When false, show the compact copy **“Friction to your goals increases when Beacon does not open at login.”** and an **Enable Open at Login** action. Show rejected-operation messages inline. Keep License entirely unchanged. Replace Delete All Data’s quit behavior with reset, show the backup path, and report export dialog cancellation as cancellation. Display the update endpoint’s message without claiming that the current version is latest.

- [ ] **Step 4: Run focused tests and build.**

Run: `npx vitest run apps/renderer/src/components/settings-state.test.ts apps/renderer/src/surfaces/island-settings.test.ts && npm run build`

Expected: PASS and completed production bundles.

- [ ] **Step 5: Commit.**

```bash
git add apps/renderer/src/App.tsx apps/renderer/src/styles/tokens.css apps/renderer/src/components/SettingsView.tsx apps/renderer/src/components/settings-state.ts apps/renderer/src/components/settings-state.test.ts apps/renderer/src/surfaces/DynamicIslandView.tsx apps/renderer/src/surfaces/island-settings.ts apps/renderer/src/surfaces/island-settings.test.ts apps/renderer/src/utils/audio.ts
git commit -m "fix(settings): show live state and action outcomes"
```

### Task 5: Full test and packaged macOS acceptance

**Files:**
- Modify only the owner file and its test if this verification exposes a defect.

- [ ] **Step 1: Run all automated checks.**

Run: `npm test && npm run build`

Expected: all test suites pass and production bundles complete.

- [ ] **Step 2: Build a distributable app and verify macOS behavior.**

Run: `npm run package:dir`

Expected: a runnable Beacon application in `release/mac*`.

Verify: Open at Login changes the Login Items entry and survives refresh; a login launch starts tray/Island-only; the friction warning enables it; all five Island controls take effect immediately; theme, sound and shortcut apply without restart; Calendar denial opens privacy settings; cancelled exports say Cancelled; reset creates a backup and clears a disposable profile; update status says unconfigured.

- [ ] **Step 3: Commit a regression test if acceptance finds a defect.**

```bash
git add <exact-owner-file> <exact-regression-test>
git commit -m "test(settings): cover macOS regression"
```

