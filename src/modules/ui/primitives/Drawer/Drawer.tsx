// Reading this as: a reusable side panel that slides in from a viewport edge over the shared Overlay — the sidebar-shaped sibling of Modal. Dumb by design: callers own the open state and the content.
import { useId, useRef, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { X } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { useOverlayDismiss } from "@/modules/hooks/useOverlayDismiss";
import { Overlay, type OverlayBlur, type OverlayDim } from "../Overlay";

export type DrawerSide = "right" | "left";
export type DrawerWidth = "sm" | "md" | "lg" | "xl" | "full";

export type DrawerProps = {
  /** Visibility — false renders nothing (portal unmounted). */
  open: boolean;
  onClose: () => void;
  /** Required for accessibility — announced as the panel name. */
  title: string;
  description?: string;
  children: ReactNode;
  /** Pinned below the scroll area, outside the body's overflow context. */
  footer?: ReactNode;
  /** Edge the panel slides in from. */
  side?: DrawerSide;
  /** Responsive width — full-bleed on mobile, capped from `sm` up. */
  width?: DrawerWidth;
  showClose?: boolean;
  closeLabel?: string;
  dismissOnOverlay?: boolean;
  dismissOnEscape?: boolean;
  /** Element to receive focus on open. Defaults to the panel itself. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  className?: string;
  bodyClassName?: string;
  overlayBlur?: OverlayBlur;
  overlayDim?: OverlayDim;
};

const WIDTH_CLASS: Record<DrawerWidth, string> = {
  sm: "sm:max-w-[360px]",
  md: "sm:max-w-[440px]",
  lg: "sm:max-w-[560px]",
  xl: "sm:w-[75vw] sm:max-w-[75vw]",
  full: "sm:max-w-none",
};

const SHADOW =
  "shadow-[0_0_72px_-8px_rgba(26,30,29,0.30)]";

/**
 * Drawer — animated edge-anchored panel over the shared Overlay veil.
 *
 * Composes `Overlay` (theme-derived dim + blur) exactly like `Modal` does, so
 * both dialogs inherit one veil that follows day/night and the reduced
 * transparency setting. Owns its AnimatePresence, portal, scroll lock, Escape,
 * focus trap and focus restore via the shared `useOverlayDismiss` contract.
 *
 * Panel uses `bg-white`/`border-blush-200` so the existing `.stargaze` remap
 * turns it into a night panel with no extra code.
 */
export function Drawer({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  side = "right",
  width = "md",
  showClose = true,
  closeLabel = "Close panel",
  dismissOnOverlay = true,
  dismissOnEscape = true,
  initialFocusRef,
  className,
  bodyClassName,
  overlayBlur = "md",
  overlayDim = "medium",
}: DrawerProps) {
  const reduce = useReducedMotion();
  const titleId = useId();
  const descId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useOverlayDismiss({
    open,
    onClose,
    panelRef,
    dismissOnEscape,
    initialFocusRef,
  });

  if (typeof document === "undefined") return null;

  const offscreen = side === "right" ? "100%" : "-100%";

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <Overlay
            blur={overlayBlur}
            dim={overlayDim}
            onClose={dismissOnOverlay ? onClose : undefined}
            className="z-50"
          />
          <m.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descId : undefined}
            tabIndex={-1}
            data-testid="themed-drawer"
            data-side={side}
            data-width={width}
            initial={reduce ? false : { x: offscreen }}
            animate={{ x: 0 }}
            exit={reduce ? { opacity: 0 } : { x: offscreen }}
            transition={
              reduce
                ? { duration: 0 }
                : { type: "spring", stiffness: 340, damping: 34 }
            }
            className={cn(
              "fixed top-0 z-50 flex h-dvh w-full flex-col overscroll-contain border-blush-200 bg-white",
              SHADOW,
              side === "right" ? "right-0 border-l" : "left-0 border-r",
              WIDTH_CLASS[width],
              className,
            )}
          >
            <header className="flex shrink-0 items-start gap-3 border-b border-blush-100 px-6 py-5">
              <div className="min-w-0 flex-1">
                <h2
                  id={titleId}
                  className="text-[17px] font-semibold tracking-tight text-ink-900"
                >
                  {title}
                </h2>
                {description && (
                  <p
                    id={descId}
                    className="mt-1 text-[13px] leading-relaxed text-ink-500"
                  >
                    {description}
                  </p>
                )}
              </div>
              {showClose && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={closeLabel}
                  className="-mr-2 -mt-1 shrink-0 rounded-full p-2 text-ink-500 transition hover:bg-blush-50 hover:text-ink-900"
                >
                  <X size={18} />
                </button>
              )}
            </header>

            <div
              className={cn(
                "min-h-0 flex-1 overflow-y-auto overscroll-contain",
                bodyClassName,
              )}
            >
              {children}
            </div>

            {footer && (
              <footer className="shrink-0 border-t border-blush-100 bg-white px-6 py-4">
                {footer}
              </footer>
            )}
          </m.div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
}
