import { useEffect, useState } from 'react';
import type { SidebarActivity } from '@shared/types';

export function useSidebarActivity() {
  const [activity, setActivity] = useState<SidebarActivity | null>();

  useEffect(() => {
    let request = 0;
    let active = true;
    let midnight: ReturnType<typeof setTimeout>;

    const reload = async () => {
      const current = ++request;
      try {
        const result = await window.beacon.focus.getSidebarActivity();
        if (active && current === request) setActivity(result);
      } catch {
        if (active && current === request) setActivity(null);
      }
    };
    const refreshForDay = () => {
      clearTimeout(midnight);
      void reload();
      const now = new Date();
      const nextDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      midnight = setTimeout(refreshForDay, nextDay.getTime() - now.getTime());
    };

    const unsubscribeFocus = window.beacon.onFocusCompleted(reload);
    const unsubscribeGoals = window.beacon.onGoalsChanged(reload);
    window.addEventListener('focus', refreshForDay);
    refreshForDay();
    return () => {
      active = false;
      clearTimeout(midnight);
      unsubscribeFocus();
      unsubscribeGoals();
      window.removeEventListener('focus', refreshForDay);
    };
  }, []);

  return activity;
}
