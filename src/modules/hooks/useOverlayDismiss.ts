// Reading this as: the one behavior contract for a full-viewport overlay panel — scroll lock, Escape dismissal, focus trap, focus restore. Shared so Modal and Drawer cannot drift apart.
import { useEffect, type RefObject } from "react";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

function tabbableWithin(root: HTMLElement): HTMLElement[] {
  return Array.from(
    root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  ).filter(
    (node) =>
      !node.hasAttribute("hidden") &&
      node.getAttribute("aria-hidden") !== "true",
  );
}

export type UseOverlayDismissOptions = {
  open: boolean;
  onClose: () => void;
  panelRef: RefObject<HTMLElement | null>;
  dismissOnEscape?: boolean;
  /** Cycle Tab within the panel. Keep on for `aria-modal` surfaces. */
  trapFocus?: boolean;
  /** Element to focus on open. Defaults to the panel itself. */
  initialFocusRef?: RefObject<HTMLElement | null>;
};

/**
 * Locks body scroll, handles Escape, traps focus inside the panel and restores
 * focus to the previously active element on close. Runs only while `open` is
 * true, so a caller can keep the component mounted and flip the flag.
 *
 * Deliberately has no `aria-hidden`/`inert` on background content: the panel is
 * portaled, so marking siblings would need coordination with React's tree and
 * would break on nested overlays. The focus trap covers the keyboard path and
 * the Overlay veil covers the pointer path.
 */
export function useOverlayDismiss({
  open,
  onClose,
  panelRef,
  dismissOnEscape = true,
  trapFocus = true,
  initialFocusRef,
}: UseOverlayDismissOptions): void {
  useEffect(() => {
    if (!open || typeof document === "undefined") return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const previouslyFocused = document.activeElement as HTMLElement | null;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && dismissOnEscape) {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !trapFocus) return;

      const panel = panelRef.current;
      if (!panel) return;

      const tabbables = tabbableWithin(panel);
      if (tabbables.length === 0) {
        event.preventDefault();
        panel.focus({ preventScroll: true });
        return;
      }

      const first = tabbables[0];
      const last = tabbables[tabbables.length - 1];
      const active = document.activeElement as HTMLElement | null;
      const focusEscaped = !active || !panel.contains(active);

      if (event.shiftKey && (active === first || focusEscaped)) {
        event.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!event.shiftKey && (active === last || focusEscaped)) {
        event.preventDefault();
        first.focus({ preventScroll: true });
      }
    };

    document.addEventListener("keydown", onKeyDown);
    (initialFocusRef?.current ?? panelRef.current)?.focus({
      preventScroll: true,
    });

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open, onClose, panelRef, dismissOnEscape, trapFocus, initialFocusRef]);
}
