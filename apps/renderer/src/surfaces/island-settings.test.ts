import { describe, expect, it } from 'vitest';
import type { CalendarEvent } from '@shared/types';
import { resolveCollapseDelayMs, shouldShowCalendarContent } from './island-settings';

const sampleEvent: CalendarEvent = {
  id: 'ev-1',
  title: 'Design Review',
  start: '2026-09-17T10:00:00.000Z',
  end: '2026-09-17T10:30:00.000Z',
  calendar: 'Work',
  source: 'apple',
};

describe('island-settings', () => {
  it('converts auto-collapse delay seconds to milliseconds', () => {
    expect(resolveCollapseDelayMs(2.5)).toBe(2500);
    expect(resolveCollapseDelayMs(3)).toBe(3000);
  });

  it('gates calendar display on both preference and next event availability', () => {
    expect(shouldShowCalendarContent(false, sampleEvent)).toBe(false);
    expect(shouldShowCalendarContent(true, null)).toBe(false);
    expect(shouldShowCalendarContent(true, sampleEvent)).toBe(true);
  });
});
