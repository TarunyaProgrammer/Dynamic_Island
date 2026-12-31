// apps/renderer/src/hooks/useDesktopOverlay.ts
import { useEffect, useCallback } from 'react';
import { useFocusTrap } from './useFocusTrap';

interface UseDesktopOverlayOptions {
  isOpen: boolean;
  onClose: () => void;
  /** Disable closing when an active operation is executing */
  isProcessing?: boolean;
  /** Element to return focus to when overlay closes */
  restoreFocusRef?: React.RefObject<HTMLElement | null>;
  /** Automatically focus this element when overlay opens */
  autoFocusRef?: React.RefObject<HTMLElement | null>;
  /** Close when clicking outside of this container */
  containerRef?: React.RefObject<HTMLElement | null>;
  /** Nested overlays or popovers that should take precedence for Escape/ClickOutside */
  hasNestedOverlay?: boolean;
  /** Callback before closing (e.g., to check unsaved changes) - return false to abort close */
  onBeforeClose?: () => boolean;
}

/**
 * Native macOS Desktop Overlay Controller.
 * Provides consistent Escape key handling, click-outside dismissal,
 * focus trapping, and focus restoration without listener accumulation.
 */
export function useDesktopOverlay({
  isOpen,
  onClose,
  isProcessing = false,
  restoreFocusRef,
  autoFocusRef,
  containerRef,
  hasNestedOverlay = false,
  onBeforeClose,
}: UseDesktopOverlayOptions) {
  // Keeps Tab in the container and restores the focus on close
  useFocusTrap(isOpen, { containerRef, restoreFocusRef });

  const handleSafeClose = useCallback(() => {
    if (isProcessing) return;
    if (onBeforeClose && !onBeforeClose()) return;
    onClose();
  }, [isProcessing, onBeforeClose, onClose]);

  // Autofocus on open, slightly deferred to ensure DOM is mounted
  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => autoFocusRef?.current?.focus(), 30);
    return () => clearTimeout(timer);
  }, [isOpen, autoFocusRef]);

  // Escape key handler with nested overlay awareness
  useEffect(() => {
    if (!isOpen || hasNestedOverlay) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        handleSafeClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen, hasNestedOverlay, handleSafeClose]);

  // Click outside handler
  useEffect(() => {
    if (!isOpen || !containerRef) return;

    const handleMouseDown = (e: MouseEvent) => {
      if (hasNestedOverlay) return;
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        handleSafeClose();
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    return () => document.removeEventListener('mousedown', handleMouseDown);
  }, [isOpen, containerRef, hasNestedOverlay, handleSafeClose]);

  return { handleSafeClose };
}
