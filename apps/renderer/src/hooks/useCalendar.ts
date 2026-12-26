// apps/renderer/src/hooks/useCalendar.ts
import { useState, useEffect, useCallback } from 'react';
import { CalendarEvent, GoogleOAuthStatus, UnifiedCalendarInfo } from '@shared/types';

interface CalendarState {
  events: CalendarEvent[];
  calendars: UnifiedCalendarInfo[];
  googleStatus: GoogleOAuthStatus;
  loading: boolean;
  error: string | null;
}

function getDateRange(): { start: string; end: string } {
  const start = new Date();
  start.setDate(start.getDate() - 14);
  const end = new Date();
  end.setDate(end.getDate() + 60);
  return { start: start.toISOString(), end: end.toISOString() };
}

function startOfDay(): Date {
  const r = new Date(); r.setHours(0, 0, 0, 0); return r;
}
function endOfDay(): Date {
  const r = new Date(); r.setHours(23, 59, 59, 999); return r;
}

export function useCalendar() {
  const [state, setState] = useState<CalendarState>({
    events: [],
    calendars: [],
    googleStatus: 'disconnected',
    loading: true,
    error: null,
  });

  const fetchAll = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const { start, end } = getDateRange();
      const [events, statusRes, calendars] = await Promise.all([
        window.beacon.calendar.getEvents(start, end),
        window.beacon.calendar.googleAuth.status(),
        window.beacon.calendar.getCalendars(),
      ]);
      setState({ events, calendars, googleStatus: statusRes.status, loading: false, error: null });
    } catch (err) {
      setState((prev) => ({
        ...prev, loading: false,
        error: err instanceof Error ? err.message : 'Failed to load calendar events',
      }));
    }
  }, []);

  useEffect(() => { void fetchAll(); }, [fetchAll]);

  useEffect(() => {
    return window.beacon.onCalendarChanged(() => { void fetchAll(); });
  }, [fetchAll]);

  const connectGoogle = useCallback(async () => {
    setState((prev) => ({ ...prev, googleStatus: 'connecting' }));
    try {
      await window.beacon.calendar.googleAuth.start();
      void fetchAll();
    } catch (err) {
      setState((prev) => ({
        ...prev, googleStatus: 'error',
        error: err instanceof Error ? err.message : 'Google Calendar connection failed',
      }));
    }
  }, [fetchAll]);

  const disconnectGoogle = useCallback(async () => {
    await window.beacon.calendar.googleAuth.disconnect();
    void fetchAll();
  }, [fetchAll]);

  const createEvent = useCallback(async (params: { calendar?: string; title: string; start: string; end: string; isAllDay?: boolean; location?: string; notes?: string }) => {
    const result = await window.beacon.calendar.createEvent(params);
    await fetchAll();
    return result;
  }, [fetchAll]);

  const deleteEvent = useCallback(async (id: string) => {
    const result = await window.beacon.calendar.deleteEvent(id);
    await fetchAll();
    return result;
  }, [fetchAll]);

  const openSystemCalendar = useCallback(() => window.beacon.calendar.openSystemCalendar(), []);

  const now = new Date();
  const todayStart = startOfDay();
  const todayEnd = endOfDay();

  /** Events overlapping with today (local time) */
  const todayEvents = state.events.filter((e) => {
    const s = new Date(e.start);
    const en = new Date(e.end);
    return s < todayEnd && en > todayStart;
  });

  /** Today's events not yet fully ended, sorted by start */
  const todayUpcomingEvents = todayEvents
    .filter((e) => new Date(e.end) >= now)
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());

  /** All upcoming events across all days */
  const upcomingEvents = state.events
    .filter((e) => new Date(e.end) >= now)
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());

  /** Next TIMED (non-all-day) meeting TODAY — drives countdown & meeting alert */
  const nextMeeting = todayUpcomingEvents.find((e) => !e.isAllDay) ?? null;

  const minutesUntilNext = nextMeeting
    ? Math.round((new Date(nextMeeting.start).getTime() - now.getTime()) / 60_000)
    : null;

  /** Next event of any kind from now (for "preview next" empty-state) */
  const nextUpcomingEvent = upcomingEvents[0] ?? null;

  return {
    ...state,
    todayEvents,
    todayUpcomingEvents,
    upcomingEvents,
    nextMeeting,
    minutesUntilNext,
    nextUpcomingEvent,
    // Legacy alias so DynamicIslandView's existing nextEvent refs still work
    nextEvent: nextMeeting,
    refetch: fetchAll,
    connectGoogle,
    disconnectGoogle,
    createEvent,
    deleteEvent,
    openSystemCalendar,
  };
}
