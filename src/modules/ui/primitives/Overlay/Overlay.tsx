import * as m from "motion/react-m";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type OverlayBlur = "none" | "sm" | "md" | "lg";
export type OverlayDim = "soft" | "medium" | "strong";

type OverlayProps = {
  /** Called on pointer dismissal (click / tap). Omit for non-dismissable veils. */
  onClose?: () => void;
  /** Blur density — color stays theme-derived, only the radius changes. */
  blur?: OverlayBlur;
  /** Veil darkness. */
  dim?: OverlayDim;
  className?: string;
};

const BLUR_CLASS: Record<OverlayBlur, string> = {
  none: "themed-overlay--blur-none",
  sm: "themed-overlay--blur-sm",
  md: "themed-overlay--blur-md",
  lg: "themed-overlay--blur-lg",
};

const DIM_CLASS: Record<OverlayDim, string> = {
  soft: "themed-overlay--soft",
  medium: "",
  strong: "themed-overlay--strong",
};

/**
 * Overlay — modular theme-aware backdrop veil.
 *
 * Color comes from `.themed-overlay` (day: ink-900 tint, night: the
 * palette's own stargaze-sky), so every modal/drawer/popover shares one
 * veil that follows the theme. Pointer dismissal only — keyboard dismissal
 * (Escape) and the accessible close affordance belong to the owning panel
 * (e.g. Modal), which is why this renders aria-hidden.
 *
 * No AnimatePresence inside — the parent conditionally renders this inside
 * its own presence so enter/exit stay in sync with the panel it backs.
 */
export function Overlay({
  onClose,
  blur = "md",
  dim = "medium",
  className,
}: OverlayProps) {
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
      data-blur={blur}
      data-dim={dim}
      className={cn(
        "themed-overlay fixed inset-0",
        BLUR_CLASS[blur],
        DIM_CLASS[dim],
        onClose && "cursor-pointer",
        className,
      )}
    />
  );
}
