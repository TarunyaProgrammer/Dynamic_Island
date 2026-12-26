import type { CalendarEvent } from '@shared/types';

export const resolveCollapseDelayMs = (seconds: number): number => Math.round(seconds * 1000);

export const shouldShowCalendarContent = (
  enabled: boolean,
  event: CalendarEvent | null,
): event is CalendarEvent => enabled && event !== null;
