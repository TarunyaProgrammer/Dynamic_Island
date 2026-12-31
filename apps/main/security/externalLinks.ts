/**
 * Link rules for every Beacon window. Calendar invites and other outside content
 * can contain any URL, so remote pages must never load inside the app.
 */

/** Returns a normalised web URL that is safe to hand to the default browser, or null. */
export function toExternalWebUrl(rawUrl: string): string | null {
  const url = parse(rawUrl);
  if (!url || (url.protocol !== 'https:' && url.protocol !== 'http:')) return null;
  // "https://zoom.us@evil.example" displays a trusted name but opens another host.
  if (url.username || url.password) return null;
  return url.href;
}

/** True when a navigation stays on the page Beacon itself loaded (reload or hash change). */
export function isInternalNavigation(targetUrl: string, currentUrl: string): boolean {
  const target = parse(targetUrl);
  const current = parse(currentUrl);
  if (!target || !current || target.protocol !== current.protocol) return false;
  if (target.protocol === 'file:') return target.host === current.host && target.pathname === current.pathname;
  return target.origin !== 'null' && target.origin === current.origin;
}

interface GuardedContents {
  getURL(): string;
  setWindowOpenHandler(handler: (details: { url: string }) => { action: 'deny' }): void;
  on(event: 'will-navigate', listener: (event: { preventDefault(): void }, url: string) => void): unknown;
}

/** Blocks remote pages in a window and sends web links to the default browser instead. */
export function guardExternalLinks(contents: GuardedContents, openExternal: (url: string) => Promise<void>): void {
  const openInBrowser = (rawUrl: string): void => {
    const url = toExternalWebUrl(rawUrl);
    if (!url) {
      console.warn('[Security] Blocked a link that is not a plain web address.');
      return;
    }
    openExternal(url).catch((error) => console.error('[Security] Could not open link in the browser:', error));
  };

  contents.setWindowOpenHandler(({ url }) => {
    openInBrowser(url);
    return { action: 'deny' };
  });

  contents.on('will-navigate', (event, url) => {
    if (isInternalNavigation(url, contents.getURL())) return;
    event.preventDefault();
    openInBrowser(url);
  });
}

function parse(value: string): URL | null {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}
