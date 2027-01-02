import { describe, expect, it, vi } from 'vitest';
import { getSidebarActivity } from './sidebar-activity';

describe('getSidebarActivity', () => {
  it('keeps empty days and totals completed sessions in the local day', () => {
    const today = new Date(2027, 0, 2);
    const tomorrow = new Date(2027, 0, 3);
    const now = new Date(2027, 0, 2, 20);
    const read = vi.fn(() => [
      { id: 'one', timestamp: new Date(2027, 0, 2, 9).toISOString(), durationMinutes: 15 },
      { id: 'two', timestamp: new Date(2027, 0, 2, 17).toISOString(), durationMinutes: 25 },
    ]);
    const activity = getSidebarActivity(read, (start) => start === today.toISOString() ? 2 : 0, now);

    expect(read).toHaveBeenCalledWith(today.toISOString(), tomorrow.toISOString());
    expect(activity.focusMinutes).toBe(40);
    expect(activity.progressDays).toHaveLength(7);
    expect(activity.progressDays[0]).toEqual({ date: '2026-12-27', count: 0 });
    expect(activity.progressDays[6]).toEqual({ date: '2027-01-02', count: 2 });
  });
});
