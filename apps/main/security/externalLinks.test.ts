import { describe, expect, it, vi } from 'vitest';
import { guardExternalLinks, isInternalNavigation, toExternalWebUrl } from './externalLinks';

describe('toExternalWebUrl', () => {
  it('accepts plain web links', () => {
    expect(toExternalWebUrl('https://meet.example.com/abc?x=1')).toBe('https://meet.example.com/abc?x=1');
  });

  it.each([
    'file:///etc/passwd',
    'javascript:alert(1)',
    'data:text/html,hi',
    'beacon://goal/1/increment?amount=99',
    'x-apple.systempreferences:com.apple.preference.security',
    'https://zoom.us@evil.example/login',
    'httpfoo',
    '',
  ])('rejects %s', (url) => {
    expect(toExternalWebUrl(url)).toBeNull();
  });
});

describe('isInternalNavigation', () => {
  it('allows reloads of the packaged page and the dev server', () => {
    expect(isInternalNavigation('file:///App/dist/index.html?surface=main', 'file:///App/dist/index.html?surface=main')).toBe(true);
    expect(isInternalNavigation('http://localhost:5173/?surface=tray', 'http://localhost:5173/?surface=main')).toBe(true);
  });

  it('rejects other files, origins and unloaded pages', () => {
    expect(isInternalNavigation('file:///tmp/evil.html', 'file:///App/dist/index.html')).toBe(false);
    expect(isInternalNavigation('https://evil.example/', 'file:///App/dist/index.html')).toBe(false);
    expect(isInternalNavigation('http://localhost:9999/', 'http://localhost:5173/')).toBe(false);
    expect(isInternalNavigation('https://evil.example/', '')).toBe(false);
  });
});

describe('guardExternalLinks', () => {
  function setup() {
    let open!: (details: { url: string }) => { action: 'deny' };
    let navigate!: (event: { preventDefault(): void }, url: string) => void;
    const openExternal = vi.fn(async () => {});
    guardExternalLinks(
      {
        getURL: () => 'file:///App/dist/index.html',
        setWindowOpenHandler: (handler) => { open = handler; },
        on: (_event, listener) => { navigate = listener; },
      },
      openExternal,
    );
    return { open, navigate, openExternal };
  }

  it('never opens an app window and sends web links to the browser', () => {
    const { open, openExternal } = setup();
    expect(open({ url: 'https://meet.example.com/' })).toEqual({ action: 'deny' });
    expect(openExternal).toHaveBeenCalledWith('https://meet.example.com/');
  });

  it('drops unsafe links without opening anything', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { open, openExternal } = setup();
    expect(open({ url: 'file:///etc/passwd' })).toEqual({ action: 'deny' });
    expect(openExternal).not.toHaveBeenCalled();
  });

  it('stops the app window from navigating to a remote page', () => {
    const { navigate, openExternal } = setup();
    const event = { preventDefault: vi.fn() };
    navigate(event, 'https://evil.example/');
    expect(event.preventDefault).toHaveBeenCalled();
    expect(openExternal).toHaveBeenCalledWith('https://evil.example/');
  });
});
