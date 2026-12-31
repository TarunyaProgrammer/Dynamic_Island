// SPDX-License-Identifier: MIT

import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';
import { DatabaseConnection } from '@database/connection';
import { SQLiteGoalRepository } from '@database/repository/goal-repository';
import { SettingsRepository } from '@database/repository/settings-repository';
import { GoalService } from '@core/services/goal-service';
import { MainSurface, MainWindowController } from './windows/MainWindow';
import { TrayPopoverController } from './windows/TrayPopoverWindow';
import { IslandWindowController } from './windows/IslandWindow';
import { PaletteWindowController } from './windows/PaletteWindow';
import { TrayController } from './tray/TrayController';
import { ShortcutManager } from './shortcuts/ShortcutManager';
import { registerIpcHandlers } from './ipc/goalHandlers';
import { registerCalendarHandlers } from './ipc/calendarHandlers';
import { CredentialRepository } from '@database/repository/credential-repository';
import { ReminderRunner } from './reminders/ReminderRunner';
import { ReminderPolicyRepository } from '@database/repository/reminder-policy-repository';
import { OperationLogRepository } from '@database/repository/operation-log-repository';
import { BeaconProtocolRouter } from './automation/BeaconProtocolRouter';
import { createDailyServices } from './daily/DailyServices';
import { SettingsRuntimeController } from './settings/SettingsRuntimeController';
import { guardExternalLinks } from './security/externalLinks';
import fs from 'fs';

// Electron exposes a CommonJS bridge. Loading it through createRequire avoids
// Electron 34's static ESM interop crash before any renderer can start.
const electron = createRequire(import.meta.url)('electron') as typeof import('electron');
const { app, session, powerMonitor, nativeImage, systemPreferences, shell } = electron;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load local environment files (.env / .env.local) if present
try {
  if (typeof process.loadEnvFile === 'function') {
    const rootDir = process.cwd();
    const envPath = path.resolve(rootDir, '.env');
    if (fs.existsSync(envPath)) process.loadEnvFile(envPath);
    const envLocalPath = path.resolve(rootDir, '.env.local');
    if (fs.existsSync(envLocalPath)) process.loadEnvFile(envLocalPath);
  }
} catch {
  // Ignore missing or malformed environment files
}

const isDev = process.env.NODE_ENV !== 'production' && !app.isPackaged;
const RENDERER_URL = process.env.VITE_DEV_SERVER_URL;

const PRELOAD_PATH = fs.existsSync(path.join(__dirname, '../preload/index.cjs'))
  ? path.join(__dirname, '../preload/index.cjs')
  : path.join(__dirname, '../preload/index.js');

// Enforce single instance in production, allow hot-reloading in dev
if (!isDev) {
  const gotTheLock = app.requestSingleInstanceLock();
  if (!gotTheLock) {
    app.quit();
  }
}

if (process.defaultApp && process.argv.length >= 2) {
  app.setAsDefaultProtocolClient('beacon', process.execPath, [path.resolve(process.argv[1])]);
} else {
  app.setAsDefaultProtocolClient('beacon');
}

class BeaconApp {
  private db = DatabaseConnection.getDatabase();
  private goalRepository = new SQLiteGoalRepository(this.db);
  private settingsRepository = new SettingsRepository(this.db);
  private credentialRepository = new CredentialRepository(this.db);
  private operationLog = new OperationLogRepository(this.db);
  private goalService = new GoalService(this.goalRepository, undefined, { record: (operation) => { this.operationLog.append(operation); } });
  private dailyServices = createDailyServices(this.db, this.goalService);
  private reminderRunner = new ReminderRunner(
    this.goalService,
    new ReminderPolicyRepository(this.db),
    () => this.showMainWindow('today'),
  );
  private protocolRouter = new BeaconProtocolRouter(this.goalService, () => this.showMainWindow('today'), () => this.showMainWindow('goals'), this.dailyServices.actionService, this.dailyServices.todayService);

  private mainWindow = new MainWindowController();
  private popoverWindow = new TrayPopoverController();
  private islandWindow = new IslandWindowController();
  private paletteWindow = new PaletteWindowController();

  private trayController: TrayController;
  private shortcutManager: ShortcutManager;
  private settingsRuntime: SettingsRuntimeController;
  private wasOpenedAtLogin = false;

  constructor() {
    this.trayController = new TrayController(
      this.popoverWindow,
      this.mainWindow,
      this.goalService,
      PRELOAD_PATH,
      RENDERER_URL
    );

    this.shortcutManager = new ShortcutManager(
      this.paletteWindow,
      PRELOAD_PATH,
      RENDERER_URL
    );
    this.wasOpenedAtLogin = process.platform === 'darwin' && app.getLoginItemSettings().wasOpenedAtLogin;
    this.settingsRuntime = new SettingsRuntimeController(
      this.settingsRepository,
      this.islandWindow,
      this.shortcutManager,
      process.platform === 'darwin'
        ? {
            getLoginItemSettings: () => app.getLoginItemSettings(),
            setLoginItemSettings: (settings) => app.setLoginItemSettings(settings),
          }
        : null,
    );
  }

  async start(): Promise<void> {
    this.reminderRunner.start();
    // Register all IPC handlers
    registerIpcHandlers(
      this.goalService,
      this.settingsRepository,
      this.settingsRuntime,
      this.mainWindow,
      this.paletteWindow,
      this.islandWindow,
      this.popoverWindow,
      PRELOAD_PATH,
      RENDERER_URL,
      this.dailyServices,
    );

    // Register Calendar + App System IPC handlers
    registerCalendarHandlers(this.settingsRepository, this.credentialRepository);

    const settings = this.settingsRuntime.initialize();

    // Initialize Tray
    this.trayController.initialize();

    // Register global shortcuts (⌘⇧B)
    this.shortcutManager.register(settings.globalShortcut);

    // Initialize Dynamic Island overlay
    this.islandWindow.createOrShow(PRELOAD_PATH, RENDERER_URL);

    // Login launches should be available immediately, without stealing focus.
    if (this.wasOpenedAtLogin) app.dock?.hide();
    else this.mainWindow.createOrShow(PRELOAD_PATH, RENDERER_URL);
  }

  showMainWindow(surface?: MainSurface): void {
    app.dock?.show();
    this.mainWindow.createOrShow(PRELOAD_PATH, RENDERER_URL);
    if (surface) this.mainWindow.navigate(surface);
  }

  handleDeepLink(url: string): void { this.protocolRouter.handle(url); }

  cleanup(): void {
    this.shortcutManager.unregisterAll();
    this.reminderRunner.stop();
    DatabaseConnection.close();
  }
}

let beaconApp: BeaconApp | null = null;
// Links that launched the app arrive before it is ready; hold them until then.
const pendingDeepLinks: string[] = [];

app.on('before-quit', () => {
  (app as any).isQuitting = true;
});

app.on('second-instance', (_event, commandLine) => {
  const url = commandLine.find((argument) => argument.startsWith('beacon://'));
  if (url) beaconApp?.handleDeepLink(url);
  else beaconApp?.showMainWindow();
});

app.on('open-url', (event, url) => {
  event.preventDefault();
  if (beaconApp) beaconApp.handleDeepLink(url);
  else pendingDeepLinks.push(url);
});

// Registered before any window exists so that every surface is covered.
app.on('web-contents-created', (_event, contents) => {
  guardExternalLinks(contents, (url) => shell.openExternal(url));
});

app.whenReady().then(async () => {
  // ─── Security: Content Security Policy ──────────────────────────────────────
  // Restrict what content can be loaded in any renderer.
  // In development: permits Vite HMR WebSockets, React Fast Refresh preamble, and Google Fonts.
  // In production: strict origin isolation with Google Fonts and local asset loading.
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    const csp = isDev
      ? "default-src 'self' http://localhost:* http://127.0.0.1:*; script-src 'self' 'unsafe-inline' 'unsafe-eval' http://localhost:* http://127.0.0.1:*; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self' ws://localhost:* ws://127.0.0.1:* http://localhost:* http://127.0.0.1:* https://oauth2.googleapis.com https://www.googleapis.com https://accounts.google.com; img-src 'self' data: blob: https:;"
      : "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self' https://oauth2.googleapis.com https://www.googleapis.com https://accounts.google.com; img-src 'self' data: blob: https:;";

    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [csp],
      },
    });
  });

  // ─── Security: Deny unsolicited web permission requests ─────────────────────
  // Prevents any renderer from requesting mic, camera, geolocation, etc.
  session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => {
    callback(false);
  });

  // ─── Performance: React to macOS sleep/wake cycle ───────────────────────────
  powerMonitor.on('suspend', () => {
    // Future: pause AI polling / media polling on macOS sleep
  });

  powerMonitor.on('resume', () => {
    // Future: resume services on macOS wake
  });

  // ─── macOS Accessibility: Deferred, non-blocking check ──────────────────────
  // We check trust status WITHOUT prompting (false). If the user tries a feature
  // that needs accessibility (e.g. global shortcut fails), the renderer sends
  // an IPC event that triggers a user-initiated dialog. We never pop a system
  // dialog automatically at startup — that is poor macOS UX per HIG.
  if (process.platform === 'darwin') {
    try {
      // false = query only, does not trigger a system permission dialog
      const trusted = systemPreferences.isTrustedAccessibilityClient(false);
      if (!trusted) {
        // Store status — ShortcutManager will surface an in-app nudge if needed
        process.env.BEACON_ACCESSIBILITY_TRUSTED = 'false';
      } else {
        process.env.BEACON_ACCESSIBILITY_TRUSTED = 'true';
      }
    } catch {
      // Graceful fallback — accessibility is optional for core functionality
      process.env.BEACON_ACCESSIBILITY_TRUSTED = 'unknown';
    }
  }

  // ─── Dock icon on macOS ─────────────────────────────────────────────────────
  if (process.platform === 'darwin' && app.dock) {
    try {
      const candidatePaths = [
        path.join(app.getAppPath(), 'assets/Beacon.png'),
        path.join(__dirname, '../../assets/Beacon.png'),
        path.resolve(process.cwd(), 'assets/Beacon.png'),
      ];
      for (const p of candidatePaths) {
        const icon = nativeImage.createFromPath(p);
        if (!icon.isEmpty()) {
          app.dock.setIcon(icon);
          break;
        }
      }
    } catch {
      // Graceful fallback if asset path isn't resolved in packaged app
    }
    app.dock.show();
  }

  beaconApp = new BeaconApp();
  await beaconApp.start();
  for (const url of pendingDeepLinks.splice(0)) beaconApp.handleDeepLink(url);

  app.on('activate', () => {
    beaconApp?.showMainWindow();
  });
});

app.on('window-all-closed', () => {
  // macOS convention: keep app alive in menu bar and dynamic island
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  beaconApp?.cleanup();
});
