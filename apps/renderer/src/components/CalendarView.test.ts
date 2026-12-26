import { describe, expect, it } from 'vitest';
import { eventOverlapsDay } from './CalendarView';
import type { CalendarEvent } from '@shared/types';

const event = (start: string, end: string, isAllDay = false): CalendarEvent => ({
  id: `${start}-${end}`,
  title: 'Event',
  start,
  end,
  calendar: 'Personal',
  source: 'apple',
  isAllDay,
});

describe('CalendarView date boundaries', () => {
  it('includes timed events that overlap a local day', () => {
    expect(eventOverlapsDay(event('2026-09-17T23:30:00+05:30', '2026-09-18T00:30:00+05:30'), new Date(2026, 8, 17))).toBe(true);
    expect(eventOverlapsDay(event('2026-09-18T00:00:00+05:30', '2026-09-18T01:00:00+05:30'), new Date(2026, 8, 17))).toBe(false);
  });

  it('includes all-day events only on the day they cover', () => {
    expect(eventOverlapsDay(event('2026-09-17T00:00:00+05:30', '2026-09-18T00:00:00+05:30', true), new Date(2026, 8, 17))).toBe(true);
    expect(eventOverlapsDay(event('2026-09-17T00:00:00+05:30', '2026-09-18T00:00:00+05:30', true), new Date(2026, 8, 18))).toBe(false);
  });
});
