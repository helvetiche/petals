// Lightweight behavior contract for anchored popovers: outside press + Escape.
import { useEffect, type RefObject } from "react";

/**
 * Dismisses a non-modal popover when the pointer lands outside `ref` or Escape
 * is pressed. Escape is captured (not bubbled) so an open popover closes
 * without also closing the overlay panel behind it.
 *
 * Deliberately no focus trap or scroll lock — these are popovers, not dialogs.
 */
export function usePopoverDismiss({
  open,
  onClose,
  ref,
}: {
  open: boolean;
  onClose: () => void;
  ref: RefObject<HTMLElement | null>;
}) {
  useEffect(() => {
    if (!open || typeof document === "undefined") return;

    const onPointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) onClose();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      onClose();
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open, onClose, ref]);
}
