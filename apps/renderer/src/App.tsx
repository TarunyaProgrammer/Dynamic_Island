// apps/renderer/src/App.tsx
import React, { useEffect, useMemo } from 'react';
import { MainAppView } from './surfaces/MainAppView';
import { TrayPopoverView } from './surfaces/TrayPopoverView';
import { DynamicIslandView } from './surfaces/DynamicIslandView';
import { CommandPaletteView } from './surfaces/CommandPaletteView';
import { useSettings } from './hooks/useSettings';
import { soundEffects } from './utils/audio';

export const App: React.FC = () => {
  const { settings } = useSettings();
  const surface = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('surface') || 'main';
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = settings?.theme ?? 'dark';
    soundEffects.setSoundMode(settings?.soundMode ?? 'silent');
  }, [settings?.soundMode, settings?.theme]);

  switch (surface) {
    case 'tray':
      return <TrayPopoverView />;
    case 'island':
      return <DynamicIslandView />;
    case 'palette':
      return <CommandPaletteView />;
    case 'main':
    default:
      return <MainAppView />;
  }
};
