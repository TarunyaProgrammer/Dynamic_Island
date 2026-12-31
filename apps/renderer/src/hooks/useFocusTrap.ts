import { RefObject, useEffect, useRef } from 'react';

const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]';

/** The containers of all open dialogs, the topmost last. Only that one holds the focus. */
const openContainers: RefObject<HTMLElement | null>[] = [];

/**
 * Where Tab has to be taken over: the index to focus, or null if the browser's own
 * step stays inside. `current` is -1 while the focus is outside of the dialog.
 */
export function wrappedFocusIndex(count: number, current: number, backwards: boolean): number | null {
  if (count === 0) return null;
  const last = count - 1;
  if (backwards) return current <= 0 ? last : null;
  return current === -1 || current === last ? 0 : null;
}

function focusableIn(container: HTMLElement): HTMLElement[] {
  return [...container.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (element) => element.tabIndex >= 0 && !element.matches(':disabled') && element.getClientRects().length > 0
  );
}

interface UseFocusTrapOptions<T extends HTMLElement> {
  /** The dialog, if its component already has a ref for it */
  containerRef?: RefObject<T | null>;
  /** Element to return focus to; by default the one that had it before the dialog opened */
  restoreFocusRef?: RefObject<HTMLElement | null>;
}

/** Keeps Tab and Shift+Tab inside an open dialog, and returns the focus when it closes. */
export function useFocusTrap<T extends HTMLElement = HTMLDivElement>(
  isOpen: boolean,
  { containerRef, restoreFocusRef }: UseFocusTrapOptions<T> = {}
): RefObject<T | null> {
  const ownRef = useRef<T>(null);
  const ref = containerRef ?? ownRef;

  // Read while rendering: after that, an `autoFocus` field in the dialog has the focus.
  const wasOpen = useRef(false);
  const opener = useRef<Element | null>(null);
  if (isOpen && !wasOpen.current) opener.current = document.activeElement;
  wasOpen.current = isOpen;

  useEffect(() => {
    if (!isOpen) return;
    openContainers.push(ref);

    const handleTab = (e: KeyboardEvent) => {
      const container = ref.current;
      if (e.key !== 'Tab' || !container || openContainers.filter((open) => open.current).at(-1) !== ref) return;
      const elements = focusableIn(container);
      const current = elements.indexOf(document.activeElement as HTMLElement);
      // On something in between, such as the dialog itself, the browser finds the next element.
      if (elements.length > 0 && current === -1 && container.contains(document.activeElement)) return;
      const next = wrappedFocusIndex(elements.length, current, e.shiftKey);
      if (next === null && elements.length > 0) return;
      e.preventDefault();
      if (next !== null) elements[next].focus();
    };

    window.addEventListener('keydown', handleTab, true);
    return () => {
      window.removeEventListener('keydown', handleTab, true);
      openContainers.splice(openContainers.lastIndexOf(ref), 1);
      const target = restoreFocusRef?.current ?? opener.current;
      if (target instanceof HTMLElement && target.isConnected) target.focus();
    };
  }, [isOpen, ref, restoreFocusRef]);

  return ref;
}
