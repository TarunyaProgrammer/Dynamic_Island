import type { AppSettings } from '@shared/types';
import { SettingsRepository } from '@database/repository/settings-repository';
import { IslandWindowController } from '../windows/IslandWindow';
import { ShortcutManager } from '../shortcuts/ShortcutManager';
import { NotificationService } from '../notifications/NotificationService';

export interface NativeSettingsAdapter {
  getLoginItemSettings(): { openAtLogin: boolean; wasOpenedAtLogin: boolean };
  setLoginItemSettings(settings: { openAtLogin: boolean; openAsHidden: boolean }): void;
}

/** Applies persisted preferences to the native process before reporting them to renderers. */
export class SettingsRuntimeController {
  constructor(
    private readonly repository: SettingsRepository,
    private readonly island: IslandWindowController,
    private readonly shortcuts: ShortcutManager,
    private readonly native: NativeSettingsAdapter | null,
  ) {}

  initialize(): AppSettings {
    if (this.native && !this.repository.hasStoredSetting('launchAtLogin')) {
      this.native.setLoginItemSettings({ openAtLogin: true, openAsHidden: true });
    }
    const settings = this.getSettings();
    this.island.applySettings(settings);
    NotificationService.setBadgeEnabled(settings.notificationBadge ?? true);
    return settings;
  }

  getSettings(): AppSettings {
    const stored = this.repository.getSettings();
    if (!this.native) return stored;
    const launchAtLogin = this.native.getLoginItemSettings().openAtLogin;
    return stored.launchAtLogin === launchAtLogin
      ? stored
      : this.repository.updateSettings({ launchAtLogin });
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
    const settings = this.repository.updateSettings(partial);
    this.island.applySettings(settings);
    if ('notificationBadge' in partial) NotificationService.setBadgeEnabled(settings.notificationBadge ?? true);
    return settings;
  }
}

function validateSettingsPatch(partial: Partial<AppSettings>): void {
  if (partial.islandPosition && !['notch', 'floating'].includes(partial.islandPosition)) throw new Error('Invalid Island position.');
  if (partial.theme && !['dark', 'system'].includes(partial.theme)) throw new Error('Invalid theme.');
  if (partial.soundMode && !['silent', 'subtle', 'full'].includes(partial.soundMode)) throw new Error('Invalid sound mode.');
  if (partial.autoCollapseDelay !== undefined && (!Number.isFinite(partial.autoCollapseDelay) || partial.autoCollapseDelay < 1 || partial.autoCollapseDelay > 10)) throw new Error('Auto-collapse delay must be between 1 and 10 seconds.');
  if (partial.islandOpacity !== undefined && (!Number.isFinite(partial.islandOpacity) || partial.islandOpacity < 0.6 || partial.islandOpacity > 1)) throw new Error('Island opacity must be between 60% and 100%.');
  if (partial.globalShortcut !== undefined && (!partial.globalShortcut.trim() || partial.globalShortcut.length > 128)) throw new Error('Enter a valid global shortcut.');
}
