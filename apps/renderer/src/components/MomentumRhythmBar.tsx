import React from 'react';
import type { SidebarActivity } from '@shared/types';

export const MomentumRhythmBar: React.FC<{ days: SidebarActivity['progressDays'] }> = ({ days }) => {
  const maxCount = Math.max(1, ...days.map((day) => day.count));
  const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'short' });

  return (
    <div role="list" aria-label="Progress events by day" style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(7, 1fr)',
      gap: '6px',
      height: '56px',
    }}>
      {days.map((day, index) => {
        const label = weekday.format(new Date(`${day.date}T12:00:00`));
        const detail = `${label} ${day.date}: ${day.count} ${day.count === 1 ? 'event' : 'events'}`;
        return (
          <div key={day.date} role="listitem" aria-label={detail} title={detail} style={{
            display: 'grid',
            gridTemplateRows: '1fr auto',
            justifyItems: 'center',
            alignItems: 'end',
            gap: '4px',
          }}>
            <span style={{
              width: '100%',
              maxWidth: '18px',
              height: day.count === 0 ? '1px' : `${Math.max(8, day.count / maxCount * 100)}%`,
              borderRadius: '4px',
              background: index === days.length - 1 ? 'var(--text-primary)' : 'var(--text-muted)',
            }} />
            <span style={{ color: 'var(--text-muted)', fontSize: '10px' }}>{label}</span>
          </div>
        );
      })}
    </div>
  );
};
