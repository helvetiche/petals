import * as m from "motion/react-m";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

type OverlayProps = {
  /** Called on pointer dismissal (click / tap). Omit for non-dismissable veils. */
  onClose?: () => void;
  className?: string;
};

/**
 * Overlay — single theme-aware backdrop veil.
 *
 * Color comes from `.themed-overlay` (day: ink-900 tint, night: the
 * palette's own stargaze-sky), so every drawer/popover shares one
 * veil that follows the theme. Pointer dismissal only — keyboard dismissal
 * (Escape) and the accessible close affordance belong to the owning panel,
 * which is why this renders aria-hidden.
 *
 * No AnimatePresence inside — the parent conditionally renders this inside
 * its own presence so enter/exit stay in sync with the panel it backs.
 */
export function Overlay({ onClose, className }: OverlayProps) {
  const reduce = useReducedMotion();

  return (
    <m.div
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduce ? 0 : 0.18 }}
      aria-hidden="true"
      onClick={onClose}
      data-testid="themed-overlay"
      className={cn(
        "themed-overlay themed-overlay--blur-md fixed inset-0",
        onClose && "cursor-pointer",
        className,
      )}
    />
  );
}
