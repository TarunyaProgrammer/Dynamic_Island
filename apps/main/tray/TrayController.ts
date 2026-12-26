// apps/main/tray/TrayController.ts
import path from 'node:path';
import { app, Menu, Tray, nativeImage } from '@electron-bridge';
import { TrayPopoverController } from '../windows/TrayPopoverWindow';
import { MainWindowController } from '../windows/MainWindow';
import { GoalService } from '@core/services/goal-service';

export class TrayController {
  private tray: Tray | null = null;

  constructor(
    private popoverController: TrayPopoverController,
    private mainWindowController: MainWindowController,
    private goalService: GoalService,
    private preloadPath: string,
    private rendererUrl?: string
  ) {}

  initialize(): Tray {
    // Generate a clean 16x16 native icon for the status bar
    const icon = this.createDefaultIcon();
    this.tray = new Tray(icon);
    this.tray.setToolTip('Beacon — Goal Operating Layer');

    this.updateTitle();

    this.tray.on('click', () => {
      const bounds = this.tray?.getBounds();
      if (bounds) {
        this.popoverController.toggle(bounds, this.preloadPath, this.rendererUrl);
      }
    });

    this.tray.on('right-click', () => {
      const contextMenu = Menu.buildFromTemplate([
        {
          label: 'Open Beacon',
          click: () => this.mainWindowController.createOrShow(this.preloadPath, this.rendererUrl),
        },
        { type: 'separator' },
        {
          label: 'Quit Beacon',
          role: 'quit',
        },
      ]);
      this.tray?.popUpContextMenu(contextMenu);
    });

    // Subscribe to goal service updates
    this.goalService.subscribe(() => {
      this.updateTitle();
    });

    return this.tray;
  }

  updateTitle(): void {
    if (!this.tray) return;
    const stats = this.goalService.getStats();
    if (stats.activeGoals === 0) {
      this.tray.setTitle(' Beacon');
    } else {
      const percent = Math.round(stats.overallProgressFraction * 100);
      this.tray.setTitle(` ${percent}%`);
    }
  }

  private createDefaultIcon(): Electron.NativeImage {
    // Electron cannot decode SVG, so the glyph ships as PNG (the @2x variant is
    // picked up automatically).
    const root = app.isPackaged ? process.resourcesPath : app.getAppPath();
    const image = nativeImage.createFromPath(path.join(root, 'assets/menubar-icon.png'));
    image.setTemplateImage(true); // Automatically adapts to macOS light/dark menu bar
    return image;
  }
}
