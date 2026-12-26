import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DatabaseConnection } from '@database/connection';
import { SettingsRepository } from '@database/repository/settings-repository';

vi.mock('../notifications/NotificationService', () => ({
  NotificationService: {
    setBadgeEnabled: vi.fn(),
  },
}));

import { NotificationService } from '../notifications/NotificationService';
import { SettingsRuntimeController, type NativeSettingsAdapter } from './SettingsRuntimeController';

function createHarness(options: {
  nativeLoginEnabled?: boolean;
  shortcutRegisters?: boolean;
  withNative?: boolean;
} = {}) {
  const db = DatabaseConnection.initializeInMemory();
  const repo = new SettingsRepository(db);
  const island = { applySettings: vi.fn() };
  const shortcuts = { register: vi.fn(() => options.shortcutRegisters ?? true) };
  let openAtLogin = options.nativeLoginEnabled ?? true;
  const native: NativeSettingsAdapter | null = options.withNative === false
    ? null
    : {
        getLoginItemSettings: vi.fn(() => ({ openAtLogin, wasOpenedAtLogin: false })),
        setLoginItemSettings: vi.fn((next) => {
          openAtLogin = next.openAtLogin;
        }),
      };

  const controller = new SettingsRuntimeController(
    repo,
    island as never,
    shortcuts as never,
    native,
  );

  return { repo, island, shortcuts, native, controller };
}

describe('SettingsRuntimeController', () => {
  beforeEach(() => {
    DatabaseConnection.close();
    vi.clearAllMocks();
  });

  it('enables the native login item only when launchAtLogin has not been stored yet', () => {
    const firstRun = createHarness({ nativeLoginEnabled: false });
    const initial = firstRun.controller.initialize();

    expect(firstRun.native?.setLoginItemSettings).toHaveBeenCalledWith({
      openAtLogin: true,
      openAsHidden: true,
    });
    expect(initial.launchAtLogin).toBe(true);
    expect(firstRun.island.applySettings).toHaveBeenCalledWith(initial);
    expect(NotificationService.setBadgeEnabled).toHaveBeenCalledWith(true);

    vi.clearAllMocks();
    firstRun.controller.update({ launchAtLogin: false });
    vi.clearAllMocks();

    const secondRun = firstRun.controller.initialize();
    expect(firstRun.native?.setLoginItemSettings).not.toHaveBeenCalled();
    expect(secondRun.launchAtLogin).toBe(false);
  });

  it('rejects invalid patches before touching native state or persistence', () => {
    const { controller, native, island, repo } = createHarness();

    expect(() => controller.update({ autoCollapseDelay: 12 })).toThrow('between 1 and 10 seconds');
    expect(() => controller.update({ islandOpacity: 0.2 })).toThrow('between 60% and 100%');
    expect(() => controller.update({ globalShortcut: '   ' })).toThrow('valid global shortcut');

    expect(native?.setLoginItemSettings).not.toHaveBeenCalled();
    expect(island.applySettings).not.toHaveBeenCalled();
    expect(repo.getSettings().autoCollapseDelay).toBe(3.0);
  });

  it('does not persist an unavailable global shortcut', () => {
    const { controller, repo } = createHarness({ shortcutRegisters: false });

    expect(() => controller.update({ globalShortcut: 'CommandOrControl+Shift+Q' })).toThrow('unavailable');
    expect(repo.getSettings().globalShortcut).toBe('CommandOrControl+Shift+B');
  });

  it('syncs notification badge and Island settings on update', () => {
    const { controller, island } = createHarness();

    const updated = controller.update({
      islandPosition: 'floating',
      islandOpacity: 0.85,
      notificationBadge: false,
    });

    expect(updated.islandPosition).toBe('floating');
    expect(updated.islandOpacity).toBe(0.85);
    expect(updated.notificationBadge).toBe(false);
    expect(island.applySettings).toHaveBeenCalledWith(updated);
    expect(NotificationService.setBadgeEnabled).toHaveBeenCalledWith(false);
  });
});
