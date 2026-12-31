import type { CalendarEvent } from '@shared/types';

export interface MeetingLink { url: string; host: string }

/** Finds an event's web link and its real host, so people can see where it leads before opening it. */
export function getMeetingLink(event: Pick<CalendarEvent, 'url' | 'location'>): MeetingLink | null {
  for (const candidate of [event.url, event.location]) {
    if (!candidate) continue;
    try {
      const url = new URL(candidate.trim());
      if ((url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password) {
        return { url: url.href, host: url.host };
      }
    } catch {
      // Not a URL, for example a room name.
    }
  }
  return null;
}
