import { app } from '@electron-bridge';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';
import fs from 'node:fs';
import { describeAppleIntegrationError, shouldFallbackToJxa } from './AppleIntegrationErrors';

const execFileAsync = promisify(execFile);
export interface AppleCalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  calendar: string;
  isAllDay?: boolean;
  location?: string;
  notes?: string;
  color?: string;
  url?: string;
}
export interface AppleCalendarInfo {
  id: string;
  title: string;
  color?: string;
  isSubscribed?: boolean;
}
export interface AppleReminder { id: string; title: string; dueDate?: string; list: string; }

/**
 * Native EventKit boundary.
 *
 * Strategy:
 *   1. Try the compiled BeaconEventKitHelper binary, which requests access on demand.
 *   2. Fall back to JXA via osascript (works when binary is absent in dev).
 *   3. On any failure, surface a clean human-readable error (never the raw script).
 */
export class AppleCalendarService {
  constructor(
    private readonly helperPath = app.isPackaged
      ? path.join(process.resourcesPath, 'BeaconEventKitHelper.app', 'Contents', 'MacOS', 'BeaconEventKitHelper')
      : path.join(process.cwd(), 'build', 'BeaconEventKitHelper.app', 'Contents', 'MacOS', 'BeaconEventKitHelper'),
  ) {}

  async events(start: Date, end: Date): Promise<AppleCalendarEvent[]> {
    try {
      const startIso = start.toISOString().replace(/\.\d{3}Z$/, 'Z');
      const endIso = end.toISOString().replace(/\.\d{3}Z$/, 'Z');
      return await this.run<AppleCalendarEvent[]>('calendar', startIso, endIso);
    } catch (error) {
      if (!shouldFallbackToJxa(error)) throw error;
      return this.runJxaCalendar(start, end);
    }
  }

  async calendars(): Promise<AppleCalendarInfo[]> {
    try {
      return await this.run<AppleCalendarInfo[]>('calendars');
    } catch (error) {
      if (!shouldFallbackToJxa(error)) throw error;
      return this.runJxaCalendars();
    }
  }

  async createEvent(params: {
    calendar?: string;
    title: string;
    start: string;
    end: string;
    isAllDay?: boolean;
    location?: string;
    notes?: string;
  }): Promise<{ id: string; title?: string }> {
    try {
      return await this.run<{ id: string; title?: string }>(
        'create_event',
        params.calendar || '',
        params.title,
        params.start,
        params.end,
        params.isAllDay ? 'true' : 'false',
        params.location || '',
        params.notes || '',
      );
    } catch (error) {
      if (!shouldFallbackToJxa(error)) throw error;
      return this.runJxaCreateEvent(params);
    }
  }

  async deleteEvent(id: string): Promise<{ success: boolean }> {
    const rawId = id.replace(/^apple:/, '');
    try {
      return await this.run<{ success: boolean }>('delete_event', rawId);
    } catch (error) {
      if (!shouldFallbackToJxa(error)) throw error;
      return this.runJxaDeleteEvent(rawId);
    }
  }

  async reminders(): Promise<AppleReminder[]> {
    try {
      return await this.run<AppleReminder[]>('reminders');
    } catch (error) {
      if (!shouldFallbackToJxa(error)) throw error;
      return this.runJxaReminders();
    }
  }

  // ─── JXA Fallback ─────────────────────────────────────────────────────────

  private async runJxaCalendar(start: Date, end: Date): Promise<AppleCalendarEvent[]> {
    // Minimal script — avoids any Application("Calendar").launch() that triggers
    // a permission dialog. We simply query; if access is denied the error is clean.
    const startIso = start.toISOString();
    const endIso = end.toISOString();

    const script = `
(() => {
  try {
    const cal = Application("Calendar");
    const startDate = new Date("${startIso}");
    const endDate = new Date("${endIso}");
    const cals = cal.calendars();
    const results = [];
    for (let i = 0; i < cals.length; i++) {
      const c = cals[i];
      let evts;
      try {
        evts = c.events.whose({
          _and: [
            { endDate: { _greaterThan: startDate } },
            { startDate: { _lessThan: endDate } }
          ]
        })();
      } catch(e) { evts = []; }
      for (let j = 0; j < evts.length; j++) {
        const e = evts[j];
        try {
          results.push({
            id: String(e.uid()),
            title: e.summary() || "Untitled Event",
            start: e.startDate().toISOString(),
            end: e.endDate().toISOString(),
            calendar: c.name(),
            isAllDay: Boolean(e.alldayEvent ? e.alldayEvent() : false),
            location: e.location ? e.location() : undefined,
            notes: e.description ? e.description() : undefined,
            url: e.url ? e.url() : undefined,
            color: c.color ? c.color() : undefined
          });
        } catch(e2) {}
      }
    }
    return JSON.stringify(results);
  } catch(err) {
    return JSON.stringify({ error: String(err.message || err) });
  }
})()
`;

    return this.execOsascript<AppleCalendarEvent[]>(script, 'calendar');
  }

  private async runJxaCalendars(): Promise<AppleCalendarInfo[]> {
    const script = `
(() => {
  try {
    const cal = Application("Calendar");
    const cals = cal.calendars();
    const results = [];
    for (let i = 0; i < cals.length; i++) {
      const c = cals[i];
      try {
        results.push({
          id: String(c.id ? c.id() : c.name()),
          title: String(c.name()),
          color: c.color ? c.color() : undefined,
          isSubscribed: false
        });
      } catch(e) {}
    }
    return JSON.stringify(results);
  } catch(err) {
    return JSON.stringify({ error: String(err.message || err) });
  }
})()
`;
    return this.execOsascript<AppleCalendarInfo[]>(script, 'calendars');
  }

  private async runJxaCreateEvent(params: {
    calendar?: string;
    title: string;
    start: string;
    end: string;
    isAllDay?: boolean;
    location?: string;
    notes?: string;
  }): Promise<{ id: string; title?: string }> {
    const safeTitle = JSON.stringify(params.title);
    const safeStart = JSON.stringify(params.start);
    const safeEnd = JSON.stringify(params.end);
    const safeLoc = JSON.stringify(params.location || '');
    const safeNotes = JSON.stringify(params.notes || '');
    const safeCal = JSON.stringify(params.calendar || '');
    const isAllDay = Boolean(params.isAllDay);

    const script = `
(() => {
  try {
    const calApp = Application("Calendar");
    const targetName = ${safeCal};
    let targetCal = null;
    const cals = calApp.calendars();
    for (let i = 0; i < cals.length; i++) {
      if (targetName && cals[i].name().toLowerCase() === targetName.toLowerCase()) {
        targetCal = cals[i];
        break;
      }
    }
    if (!targetCal && cals.length > 0) targetCal = cals[0];
    if (!targetCal) throw new Error("No calendar available");

    const props = {
      summary: ${safeTitle},
      startDate: new Date(${safeStart}),
      endDate: new Date(${safeEnd}),
      alldayEvent: ${isAllDay}
    };
    if (${safeLoc}) props.location = ${safeLoc};
    if (${safeNotes}) props.description = ${safeNotes};

    const newEvt = calApp.Event(props);
    targetCal.events.push(newEvt);
    return JSON.stringify({ id: String(newEvt.uid ? newEvt.uid() : "created"), title: ${safeTitle} });
  } catch(err) {
    return JSON.stringify({ error: String(err.message || err) });
  }
})()
`;
    return this.execOsascript<{ id: string; title?: string }>(script, 'create_event');
  }

  private async runJxaDeleteEvent(id: string): Promise<{ success: boolean }> {
    const safeId = JSON.stringify(id);
    const script = `
(() => {
  try {
    const calApp = Application("Calendar");
    const targetId = ${safeId};
    const cals = calApp.calendars();
    for (let i = 0; i < cals.length; i++) {
      const c = cals[i];
      let evts;
      try {
        evts = c.events.whose({ uid: targetId })();
      } catch(e) { evts = []; }
      if (evts && evts.length > 0) {
        calApp.delete(evts[0]);
        return JSON.stringify({ success: true });
      }
    }
    return JSON.stringify({ success: false, error: "Event not found" });
  } catch(err) {
    return JSON.stringify({ error: String(err.message || err) });
  }
})()
`;
    return this.execOsascript<{ success: boolean }>(script, 'delete_event');
  }

  private async runJxaReminders(): Promise<AppleReminder[]> {
    const script = `
(() => {
  try {
    const rem = Application("Reminders");
    const lists = rem.lists();
    const results = [];
    for (let i = 0; i < lists.length; i++) {
      const list = lists[i];
      let items;
      try { items = list.reminders.whose({ completed: false })(); } catch(e) { items = []; }
      for (let j = 0; j < Math.min(items.length, 50); j++) {
        const item = items[j];
        let dueStr;
        try { const d = item.dueDate(); if (d) dueStr = d.toISOString(); } catch(e) {}
        try {
          results.push({
            id: item.id(),
            title: item.name() || "Untitled Reminder",
            dueDate: dueStr,
            list: list.name()
          });
        } catch(e2) {}
      }
    }
    return JSON.stringify(results);
  } catch(err) {
    return JSON.stringify({ error: String(err.message || err) });
  }
})()
`;

    return this.execOsascript<AppleReminder[]>(script, 'reminders');
  }

  /**
   * Runs an osascript JXA string and parses the JSON output.
   * Never throws with the raw script in the message — always sanitized.
   */
  private async execOsascript<T>(script: string, command: string): Promise<T> {
    let stdout: string;
    try {
      ({ stdout } = await execFileAsync('osascript', ['-l', 'JavaScript', '-e', script], {
        timeout: 12_000,
        // Prevent the raw script from appearing in error.message via the cmd line
        windowsHide: true,
      }));
    } catch (err: any) {
      // err.message often contains the full command string with the script embedded.
      // Extract only the stderr/message part, not the cmd.
      const detail: string = (err.stderr ?? err.message ?? '').split('\n')[0] ?? '';
      throw new Error(describeAppleIntegrationError(command, new Error(detail)));
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(stdout.trim());
    } catch {
      throw new Error(describeAppleIntegrationError(command, new Error('Invalid response from Calendar')));
    }

    if (parsed && typeof parsed === 'object' && 'error' in (parsed as object)) {
      const msg = (parsed as { error: string }).error;
      throw new Error(describeAppleIntegrationError(command, new Error(msg)));
    }

    return parsed as T;
  }

  // ─── Binary Helper ────────────────────────────────────────────────────────

  private async run<T>(command: string, ...args: string[]): Promise<T> {
    if (!fs.existsSync(this.helperPath)) {
      throw new Error('BeaconEventKitHelper app not found — falling back to JXA.');
    }
    try {
      const { stdout } = await execFileAsync(this.helperPath, [command, ...args], { timeout: 10_000 });
      return JSON.parse(stdout) as T;
    } catch (error) {
      throw new Error(describeAppleIntegrationError(command, error));
    }
  }
}
