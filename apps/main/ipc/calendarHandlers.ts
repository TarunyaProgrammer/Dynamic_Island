// apps/main/ipc/calendarHandlers.ts — Unified Calendar IPC Bridge
// Handles: Apple Calendar + Google Calendar merged event fetch, Google OAuth flow,
// and open-at-login / app-level system settings.

import { BrowserWindow, app, ipcMain, shell } from '@electron-bridge';
import { IPC_CHANNELS } from '@shared/ipc-channels';
import { CalendarEvent, GoogleCalendarInfo, GoogleOAuthStatus } from '@shared/types';
import { SettingsRepository } from '@database/repository/settings-repository';
import { CredentialRepository } from '@database/repository/credential-repository';
import { AppleCalendarService } from '../integrations/apple/AppleCalendarService';
import { GoogleCalendarService } from '../integrations/google/GoogleCalendarService';

/** Safe broadcast — skips destroyed windows and crashed renderers. */
function safeBroadcast(channel: string, ...args: any[]): void {
  for (const win of BrowserWindow.getAllWindows()) {
    try {
      if (!win.isDestroyed() && !win.webContents.isDestroyed() && !win.webContents.isCrashed()) {
        win.webContents.send(channel, ...args);
      }
    } catch {
      // Ignore if frame was disposed during Vite HMR
    }
  }
}

export function registerCalendarHandlers(
  settingsRepo: SettingsRepository,
  credentialRepo: CredentialRepository,
): void {
  const appleCalendar = new AppleCalendarService();
  const googleCalendar = new GoogleCalendarService(
    credentialRepo,
    (status: GoogleOAuthStatus) => {
      // Broadcast status change so renderer can update UI immediately
      safeBroadcast(IPC_CHANNELS.EVENT_CALENDAR_CHANGED, { type: 'google-status', status });
      // Persist connected flag in settings
      if (status === 'connected' || status === 'disconnected') {
        settingsRepo.updateSettings({ googleCalendarConnected: status === 'connected' });
      }
    },
  );

  // ─── Unified event fetch ─────────────────────────────────────────────────

  ipcMain.handle(IPC_CHANNELS.CALENDAR_GET_EVENTS, async (_evt, startIso: string, endIso: string) => {
    const start = new Date(startIso);
    const end = new Date(endIso);

    const settings = settingsRepo.getSettings();

    const results = await Promise.allSettled([
      // Apple Calendar (JXA — no auth prompt on subsequent reads)
      appleCalendar.events(start, end).then((events) =>
        events.map((e) => ({
          id: `apple:${e.id}`,
          title: e.title,
          start: e.start,
          end: e.end,
          calendar: e.calendar,
          source: 'apple' as const,
          isAllDay: e.isAllDay ?? false,
          location: e.location,
          notes: e.notes,
          url: e.url,
          color: e.color,
        } satisfies CalendarEvent)),
      ),

      // Google Calendar (only if connected)
      settings.googleCalendarConnected
        ? googleCalendar.getEvents(start, end, settings.googleCalendarSyncedCalendars)
        : Promise.resolve([] as CalendarEvent[]),
    ]);

    const events: CalendarEvent[] = [];
    for (const result of results) {
      if (result.status === 'fulfilled') {
        events.push(...result.value);
      }
      // Silently ignore individual provider failures — partial data is better than nothing
    }

    // Sort by start time ascending
    return events.sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
  });

  // ─── Unified calendar list (Apple + Google) ────────────────────────────

  ipcMain.handle(IPC_CHANNELS.CALENDAR_GET_CALENDARS, async () => {
    const settings = settingsRepo.getSettings();
    const [appleCals, googleCals] = await Promise.allSettled([
      appleCalendar.calendars(),
      settings.googleCalendarConnected ? googleCalendar.getCalendars() : Promise.resolve([] as GoogleCalendarInfo[]),
    ]);
    const result: Array<{ id: string; name: string; color?: string; source: string; isSubscribed?: boolean }> = [];
    if (appleCals.status === 'fulfilled') {
      for (const c of appleCals.value) result.push({ id: c.id, name: c.title, color: c.color, source: 'apple', isSubscribed: c.isSubscribed });
    }
    if (googleCals.status === 'fulfilled') {
      for (const c of googleCals.value) result.push({ id: c.id, name: c.name, color: c.color, source: 'google' });
    }
    return result;
  });

  // ─── Create / Delete Events ──────────────────────────────────────────────

  ipcMain.handle(IPC_CHANNELS.CALENDAR_CREATE_EVENT, async (_evt, params: {
    calendar?: string; title: string; start: string; end: string;
    isAllDay?: boolean; location?: string; notes?: string;
  }) => appleCalendar.createEvent(params));

  ipcMain.handle(IPC_CHANNELS.CALENDAR_DELETE_EVENT, async (_evt, id: string) => {
    const rawId = id.startsWith('apple:') ? id.slice(6) : id;
    return appleCalendar.deleteEvent(rawId);
  });

  ipcMain.handle(IPC_CHANNELS.CALENDAR_OPEN_SYSTEM, async () => {
    const error = await shell.openPath('/System/Applications/Calendar.app');
    if (error) throw new Error(error);
    return { success: true };
  });


  // ─── Google OAuth ────────────────────────────────────────────────────────

  ipcMain.handle(IPC_CHANNELS.CALENDAR_GOOGLE_AUTH_START, async () => {
    await googleCalendar.startAuth();
    // Broadcast so all windows refresh
    safeBroadcast(IPC_CHANNELS.EVENT_CALENDAR_CHANGED, { type: 'google-connected' });
    return { success: true };
  });

  ipcMain.handle(IPC_CHANNELS.CALENDAR_GOOGLE_AUTH_STATUS, () => {
    return {
      status: googleCalendar.getStatus(),
      connected: settingsRepo.getSettings().googleCalendarConnected ?? false,
    };
  });

  ipcMain.handle(IPC_CHANNELS.CALENDAR_GOOGLE_DISCONNECT, async () => {
    await googleCalendar.disconnect();
    settingsRepo.updateSettings({ googleCalendarConnected: false, googleCalendarSyncedCalendars: [] });
    safeBroadcast(IPC_CHANNELS.EVENT_CALENDAR_CHANGED, { type: 'google-disconnected' });
    return { success: true };
  });

  ipcMain.handle(IPC_CHANNELS.CALENDAR_GOOGLE_GET_CONFIG, () => {
    return googleCalendar.getConfig();
  });

  ipcMain.handle(
    IPC_CHANNELS.CALENDAR_GOOGLE_SET_CONFIG,
    (_evt, config: { clientId: string; clientSecret?: string }) => {
      googleCalendar.setConfig(config.clientId, config.clientSecret);
      return googleCalendar.getConfig();
    },
  );

  // ─── App system handlers ─────────────────────────────────────────────────

  ipcMain.handle(IPC_CHANNELS.APP_OPEN_AT_LOGIN_SET, (_evt, openAtLogin: boolean) => {
    if (process.platform === 'darwin') {
      app.setLoginItemSettings({
        openAtLogin,
        openAsHidden: true, // start in menu bar, not as foreground window
      });
    }
    settingsRepo.updateSettings({ launchAtLogin: openAtLogin });
    return { success: true, openAtLogin };
  });

  ipcMain.handle(IPC_CHANNELS.APP_CHECK_FOR_UPDATE, () => {
    return { configured: false, message: 'Updates are not configured for this build.' };
  });
}
