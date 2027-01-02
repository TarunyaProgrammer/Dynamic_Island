import { SidebarActivity } from '@shared/types';
import { toLocalDate } from '../time/local-date';

export function getSidebarActivity(
  readSessions: (start: string, end: string) => SidebarActivity['focusSessions'],
  countProgress: (start: string, end: string) => number,
  now = new Date(),
): SidebarActivity {
  const localDay = (offset: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
  const focusSessions = readSessions(localDay(0).toISOString(), localDay(1).toISOString());
  const progressDays = Array.from({ length: 7 }, (_, index) => {
    const day = localDay(index - 6);
    return {
      date: toLocalDate(day),
      count: countProgress(day.toISOString(), localDay(index - 5).toISOString()),
    };
  });
  const focusMinutes = focusSessions.reduce((sum, session) => sum + session.durationMinutes, 0);
  return { focusSessions, focusMinutes, progressDays };
}
