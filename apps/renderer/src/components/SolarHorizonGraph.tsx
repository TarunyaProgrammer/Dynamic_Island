import React from 'react';
import type { SidebarActivity } from '@shared/types';

export const SolarHorizonGraph: React.FC<{ sessions: SidebarActivity['focusSessions'] }> = ({ sessions }) => {
  const longest = Math.max(1, ...sessions.map((session) => session.durationMinutes));
  const timeFormat = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });

  return (
    <div role="list" aria-label="Today's focus sessions by completion time" style={{
      position: 'relative',
      height: '48px',
      borderBottom: '1px solid var(--border-subtle)',
      marginInline: '3px',
    }}>
      {sessions.map((session) => {
        const time = new Date(session.timestamp);
        const minuteOfDay = time.getHours() * 60 + time.getMinutes();
        const description = `${timeFormat.format(time)} ? ${Math.round(session.durationMinutes)} min`;
        return (
          <span key={session.id} role="listitem" aria-label={description} title={description} style={{
            position: 'absolute',
            bottom: 0,
            left: `${minuteOfDay / 1440 * 100}%`,
            transform: 'translateX(-50%)',
            width: '5px',
            height: `${Math.max(8, session.durationMinutes / longest * 100)}%`,
            borderRadius: '3px 3px 0 0',
            background: 'var(--text-secondary)',
          }} />
        );
      })}
    </div>
  );
};
