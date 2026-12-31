import React, { useMemo, useState } from 'react';
import { CalendarEvent, Goal, GoalAction } from '@shared/types';
import { useCalendar } from '../hooks/useCalendar';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { getMeetingLink } from '../utils/meeting-link';
import { CalendarDays, ChevronLeft, ChevronRight, Clock3, ExternalLink, MapPin, Plus, Search, Trash2, X } from 'lucide-react';

type CalendarMode = 'month' | 'week' | 'day' | 'agenda';

interface CalendarViewProps {
  goals: Goal[];
  actions: GoalAction[];
  onStartFocus: (goalId: string, actionId: string, minutes: number) => void;
}

export const dayKey = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};
const startOfDay = (date: Date): Date => {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
};
const startOfWeek = (date: Date): Date => {
  const result = startOfDay(date);
  const offset = (result.getDay() + 6) % 7;
  result.setDate(result.getDate() - offset);
  return result;
};
const addDays = (date: Date, amount: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
};
export const eventOverlapsDay = (event: CalendarEvent, date: Date): boolean => {
  const start = startOfDay(date).getTime();
  const end = addDays(startOfDay(date), 1).getTime();
  return new Date(event.start).getTime() < end && new Date(event.end).getTime() > start;
};
const timeLabel = (iso: string): string => new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const rangeLabel = (date: Date, mode: CalendarMode): string => {
  if (mode === 'month') return date.toLocaleDateString([], { month: 'long', year: 'numeric' });
  if (mode === 'day') return date.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
  const start = startOfWeek(date);
  const end = addDays(start, 6);
  return `${start.toLocaleDateString([], { month: 'short', day: 'numeric' })} – ${end.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}`;
};
const eventColor = (event: CalendarEvent): string => event.color || (event.source === 'google' ? '#4285F4' : '#FF7A00');

export const CalendarView: React.FC<CalendarViewProps> = ({ goals, actions, onStartFocus }) => {
  const calendar = useCalendar();
  const [mode, setMode] = useState<CalendarMode>('month');
  const [cursor, setCursor] = useState(() => new Date());
  const [selected, setSelected] = useState<CalendarEvent | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState('');
  const [calendarFilter, setCalendarFilter] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const visibleEvents = useMemo(() => calendar.events
    .filter((event) => calendarFilter.length === 0 || calendarFilter.includes(event.calendar))
    .filter((event) => !search.trim() || [event.title, event.calendar, event.location ?? ''].join(' ').toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime()), [calendar.events, calendarFilter, search]);

  const days = useMemo(() => {
    if (mode === 'month') {
      const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
      const gridStart = startOfWeek(first);
      return Array.from({ length: 42 }, (_, index) => addDays(gridStart, index));
    }
    if (mode === 'week') return Array.from({ length: 7 }, (_, index) => addDays(startOfWeek(cursor), index));
    return [startOfDay(cursor)];
  }, [cursor, mode]);

  const move = (amount: number) => setCursor((current) => {
    const next = new Date(current);
    if (mode === 'month') next.setMonth(next.getMonth() + amount);
    else if (mode === 'week') next.setDate(next.getDate() + amount * 7);
    else next.setDate(next.getDate() + amount);
    return next;
  });

  const eventsForDay = (date: Date) => visibleEvents.filter((event) => eventOverlapsDay(event, date));
  const setDay = (date: Date) => { setCursor(date); setMode('day'); };

  return (
    <div className="calendar-workspace">
      <div className="calendar-toolbar">
        <div>
          <div className="settings-section-title">Calendar</div>
          <div className="calendar-range-title">{rangeLabel(cursor, mode)}</div>
        </div>
        <div className="calendar-toolbar-actions">
          <button className="btn-ghost" type="button" onClick={() => setCursor(new Date())}>Today</button>
          <button className="btn-icon btn-ghost" type="button" aria-label="Previous period" onClick={() => move(-1)}><ChevronLeft size={15} /></button>
          <button className="btn-icon btn-ghost" type="button" aria-label="Next period" onClick={() => move(1)}><ChevronRight size={15} /></button>
          {(['month', 'week', 'day', 'agenda'] as CalendarMode[]).map((item) => (
            <button key={item} type="button" className={`calendar-mode-btn ${mode === item ? 'is-active' : ''}`} onClick={() => setMode(item)}>{item[0].toUpperCase() + item.slice(1)}</button>
          ))}
          <button className="btn-secondary" type="button" onClick={() => setShowCreate(true)}><Plus size={13} /> New Event</button>
          <button className="btn-ghost" type="button" title="Open Apple Calendar" onClick={() => void calendar.openSystemCalendar()}><ExternalLink size={13} /></button>
        </div>
      </div>

      <div className="calendar-filterbar">
        <Search size={13} color="var(--text-muted)" />
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search events, calendars, locations" aria-label="Search calendar" />
        <span className="calendar-filter-label">Calendars</span>
        {calendar.calendars.map((item) => {
          const active = calendarFilter.length === 0 || calendarFilter.includes(item.name);
          return <button key={`${item.source}:${item.id}`} type="button" className={`calendar-filter-chip ${active ? 'is-active' : ''}`} onClick={() => setCalendarFilter((current) => active && current.length === 0 ? [item.name] : active ? current.filter((name) => name !== item.name) : [...current, item.name])}><span style={{ background: item.color || (item.source === 'google' ? '#4285F4' : '#FF7A00') }} />{item.name}</button>;
        })}
      </div>

      {calendar.error && <div className="calendar-error">{calendar.error}</div>}
      {error && <div className="calendar-error">{error}</div>}
      {calendar.loading && <div className="calendar-loading">Syncing your calendars…</div>}

      {!calendar.loading && mode === 'month' && (
        <div className="calendar-month-grid">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((label) => <div key={label} className="calendar-weekday">{label}</div>)}
          {days.map((date) => {
            const events = eventsForDay(date);
            const inMonth = date.getMonth() === cursor.getMonth();
            const isToday = dayKey(date) === dayKey(new Date());
            return <button key={dayKey(date)} type="button" className={`calendar-month-day ${inMonth ? '' : 'is-muted'} ${isToday ? 'is-today' : ''}`} onClick={() => setDay(date)}>
              <span className="calendar-day-number">{date.getDate()}</span>
              <span className="calendar-day-events">{events.slice(0, 3).map((event) => <span key={event.id} className="calendar-event-pill" onClick={(click) => { click.stopPropagation(); setSelected(event); }}><i style={{ background: eventColor(event) }} />{event.title}</span>)}{events.length > 3 && <small>+{events.length - 3} more</small>}</span>
            </button>;
          })}
        </div>
      )}

      {!calendar.loading && (mode === 'week' || mode === 'day') && (
        <TimeGrid mode={mode} days={days} eventsForDay={eventsForDay} actions={actions} goals={goals} onSelect={setSelected} onStartFocus={onStartFocus} />
      )}

      {!calendar.loading && mode === 'agenda' && (
        <div className="calendar-agenda">
          {visibleEvents.length === 0 && <div className="calendar-empty"><CalendarDays size={20} />No events match this view.</div>}
          {visibleEvents.map((event) => <button key={event.id} type="button" className="calendar-agenda-item" onClick={() => setSelected(event)}><span className="calendar-agenda-date">{new Date(event.start).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}</span><span className="calendar-agenda-dot" style={{ background: eventColor(event) }} /><span className="calendar-agenda-main"><strong>{event.title}</strong><small>{event.isAllDay ? 'All Day' : `${timeLabel(event.start)} – ${timeLabel(event.end)}`}{event.location ? ` · ${event.location}` : ''}</small></span></button>)}
        </div>
      )}

      {selected && <EventDetails event={selected} onClose={() => setSelected(null)} onDelete={async () => { try { await calendar.deleteEvent(selected.id); setSelected(null); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not delete event.'); } }} onStartFocus={onStartFocus} />}
      {showCreate && <CreateEventModal calendars={calendar.calendars} onClose={() => setShowCreate(false)} onCreate={async (input) => { try { await calendar.createEvent(input); setShowCreate(false); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not create event.'); } }} />}
    </div>
  );
};

const TimeGrid: React.FC<{
  mode: 'week' | 'day';
  days: Date[];
  eventsForDay: (date: Date) => CalendarEvent[];
  actions: GoalAction[];
  goals: Goal[];
  onSelect: (event: CalendarEvent) => void;
  onStartFocus: (goalId: string, actionId: string, minutes: number) => void;
}> = ({ mode, days, eventsForDay, actions, goals, onSelect, onStartFocus }) => {
  const hours = Array.from({ length: 24 }, (_, index) => index);
  const now = new Date();
  const goalNames = new Map(goals.map((goal) => [goal.id, goal.name]));
  return <div className="calendar-time-shell">
    <div className="calendar-all-day-row"><span>All day</span>{days.map((date) => <div key={dayKey(date)}>{eventsForDay(date).filter((event) => event.isAllDay).map((event) => <button key={event.id} type="button" className="calendar-timed-event all-day" style={{ borderColor: eventColor(event) }} onClick={() => onSelect(event)}>{event.title}</button>)}</div>)}</div>
    <div className={`calendar-time-grid ${mode === 'day' ? 'is-day' : ''}`}><div className="calendar-time-axis">{hours.map((hour) => <span key={hour}>{String(hour).padStart(2, '0')}:00</span>)}</div>{days.map((date) => <div key={dayKey(date)} className="calendar-time-column"><div className="calendar-hour-lines">{hours.map((hour) => <span key={hour} />)}</div>{dayKey(date) === dayKey(now) && <span className="calendar-now-line" style={{ top: `${(now.getHours() * 60 + now.getMinutes()) / 1440 * 100}%` }} />}{eventsForDay(date).filter((event) => !event.isAllDay).map((event) => { const start = new Date(event.start); const end = new Date(event.end); const top = (start.getHours() * 60 + start.getMinutes()) / 1440 * 100; const height = Math.max(3, ((end.getTime() - start.getTime()) / 86400000) * 100); return <button key={event.id} type="button" className="calendar-timed-event" style={{ top: `${top}%`, height: `${height}%`, borderColor: eventColor(event), background: `${eventColor(event)}22` }} onClick={() => onSelect(event)}><strong>{event.title}</strong><small>{timeLabel(event.start)} – {timeLabel(event.end)}</small></button>; })}{actions.filter((action) => action.plannedDate === dayKey(date)).map((action) => <div key={action.id} className="calendar-goal-action" title={`${goalNames.get(action.goalId) || 'Beacon goal'}: ${action.title}`}><Clock3 size={11} />{action.title}<button type="button" onClick={() => onStartFocus(action.goalId, action.id, action.estimatedMinutes || 25)}>Focus</button></div>)}</div>)}</div>
  </div>;
};

const EventDetails: React.FC<{ event: CalendarEvent; onClose: () => void; onDelete: () => Promise<void>; onStartFocus: (goalId: string, actionId: string, minutes: number) => void }> = ({ event, onClose, onDelete, onStartFocus }) => {
  const meetingLink = getMeetingLink(event);
  const dialogRef = useFocusTrap(true);
  return (
  <div className="calendar-modal-backdrop" role="presentation" onMouseDown={onClose}><div ref={dialogRef} className="calendar-modal" role="dialog" aria-modal="true" onMouseDown={(click) => click.stopPropagation()}><button className="btn-icon btn-ghost calendar-modal-close" type="button" onClick={onClose}><X size={15} /></button><div className="calendar-detail-color" style={{ background: eventColor(event) }} /><h2>{event.title}</h2><p className="calendar-detail-meta">{event.isAllDay ? 'All Day' : `${timeLabel(event.start)} – ${timeLabel(event.end)}`} · {event.calendar}</p>{(event.location || meetingLink) && <p><MapPin size={13} /> {meetingLink ? <a href={meetingLink.url} target="_blank" rel="noreferrer">Join meeting ({meetingLink.host}) <ExternalLink size={11} /></a> : event.location}</p>}{event.notes && <p className="calendar-detail-notes">{event.notes}</p>}<div className="calendar-modal-actions"><button type="button" className="btn-secondary" onClick={() => void window.beacon.calendar.openSystemCalendar()}><ExternalLink size={13} /> Open in Apple Calendar</button>{event.source === 'apple' && <button type="button" className="btn-ghost" onClick={() => void onDelete()}><Trash2 size={13} /> Delete</button>}<button type="button" className="btn-primary" onClick={() => onStartFocus('', '', 25)}>Start Focus</button></div></div></div>
  );
};

const CreateEventModal: React.FC<{ calendars: Array<{ id: string; name: string; color?: string; source: string }>; onClose: () => void; onCreate: (input: { calendar?: string; title: string; start: string; end: string; isAllDay?: boolean; location?: string; notes?: string }) => Promise<void> }> = ({ calendars, onClose, onCreate }) => {
  const now = new Date();
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(dayKey(now));
  const [start, setStart] = useState('09:00');
  const [end, setEnd] = useState('10:00');
  const [allDay, setAllDay] = useState(false);
  const [calendar, setCalendar] = useState(calendars.find((item) => item.source === 'apple')?.id);
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const dialogRef = useFocusTrap<HTMLFormElement>(true);
  return <div className="calendar-modal-backdrop" role="presentation" onMouseDown={onClose}><form ref={dialogRef} className="calendar-modal" role="dialog" aria-modal="true" onSubmit={(event) => { event.preventDefault(); if (!title.trim()) return; const startIso = new Date(`${date}T${allDay ? '00:00' : start}:00`).toISOString(); const endIso = new Date(`${date}T${allDay ? '23:59' : end}:00`).toISOString(); void onCreate({ calendar, title: title.trim(), start: startIso, end: endIso, isAllDay: allDay, location: location.trim() || undefined, notes: notes.trim() || undefined }); }} onMouseDown={(click) => click.stopPropagation()}><button className="btn-icon btn-ghost calendar-modal-close" type="button" onClick={onClose}><X size={15} /></button><h2>New Calendar Event</h2><label>Title<input required value={title} onChange={(event) => setTitle(event.target.value)} autoFocus /></label><div className="calendar-form-grid"><label>Date<input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label><label>Calendar<select value={calendar || ''} onChange={(event) => setCalendar(event.target.value || undefined)}><option value="">Default Apple Calendar</option>{calendars.filter((item) => item.source === 'apple').map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label></div><label className="calendar-checkbox"><input type="checkbox" checked={allDay} onChange={(event) => setAllDay(event.target.checked)} /> All day</label>{!allDay && <div className="calendar-form-grid"><label>Starts<input type="time" value={start} onChange={(event) => setStart(event.target.value)} /></label><label>Ends<input type="time" value={end} onChange={(event) => setEnd(event.target.value)} /></label></div>}<label>Location<input value={location} onChange={(event) => setLocation(event.target.value)} /></label><label>Notes<textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={3} /></label><div className="calendar-modal-actions"><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button><button type="submit" className="btn-primary">Create Event</button></div></form></div>;
};
