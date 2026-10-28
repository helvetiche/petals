// Reusable slide-in panel over the shared Overlay. Dumb by design: callers own the open state and the content.
import { useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { X } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { useOverlayDismiss } from "@/modules/hooks/useOverlayDismiss";
import { Butterfly } from "@/modules/ui/primitives/Butterfly";
import { Overlay } from "@/modules/ui/primitives/Overlay/Overlay";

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
  /** Optional decorative mascot in the header, left of the close button. */
  mascot?: ReactNode;
  /** Edge the panel slides in from. */
  side?: "right" | "left";
  closeLabel?: string;
  /** Sit above another overlay (e.g. a drawer opened from the quiz builder). */
  elevated?: boolean;
  /** `compact` is the default drawer title; `page` mirrors the app page headers. */
  headerVariant?: "compact" | "page";
  className?: string;
  bodyClassName?: string;
};

const SHADOW = "shadow-[0_0_72px_-8px_rgba(26,30,29,0.30)]";

/**
 * Drawer — animated edge-anchored panel over the shared Overlay veil.
 *
 * Owns its AnimatePresence, portal, scroll lock, Escape,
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
  mascot,
  side = "right",
  closeLabel = "Close panel",
  elevated = false,
  headerVariant = "compact",
  className,
  bodyClassName,
}: DrawerProps) {
  const reduce = useReducedMotion();
  const titleId = useId();
  const descId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  // Above the quiz builder's full-screen panel when opened from inside it.
  const layer = elevated ? "z-[80]" : "z-50";
  const pageHeader = headerVariant === "page";

  useOverlayDismiss({
    open,
    onClose,
    panelRef,
  });

  if (typeof document === "undefined") return null;

  const offscreen = side === "right" ? "100%" : "-100%";

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <Overlay onClose={onClose} className={layer} />
          <m.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descId : undefined}
            tabIndex={-1}
            data-testid="themed-drawer"
            initial={reduce ? false : { x: offscreen }}
            animate={{ x: 0 }}
            exit={reduce ? { opacity: 0 } : { x: offscreen }}
            transition={
              reduce
                ? { duration: 0 }
                : { type: "spring", stiffness: 340, damping: 34 }
            }
            className={cn(
              "fixed top-0 flex h-dvh w-full flex-col overscroll-contain border-blush-200 bg-white",
              layer,
              SHADOW,
              side === "right" ? "right-0 border-l" : "left-0 border-r",
              "sm:w-[75vw] sm:max-w-[75vw]",
              className,
            )}
          >
            <DrawerHeader
              titleId={titleId}
              descId={descId}
              title={title}
              description={description}
              pageHeader={pageHeader}
              reduce={reduce ?? false}
              mascot={mascot}
              closeLabel={closeLabel}
              onClose={onClose}
            />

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

function DrawerHeader({
  titleId,
  descId,
  title,
  description,
  pageHeader,
  reduce,
  mascot,
  closeLabel,
  onClose,
}: {
  titleId: string;
  descId: string;
  title: string;
  description?: string;
  pageHeader: boolean;
  reduce: boolean;
  mascot?: ReactNode;
  closeLabel: string;
  onClose: () => void;
}) {
  return (
    <header className="flex shrink-0 items-start gap-3 border-b border-blush-100 px-6 py-5">
      <div className="min-w-0 flex-1">
        <h2
          id={titleId}
          className={cn(
            "text-[17px] font-semibold tracking-tight text-ink-900",
            pageHeader &&
              "relative inline-block pr-6 font-serif text-[28px] font-semibold leading-[1.1] tracking-[-0.02em] sm:text-[32px]",
          )}
        >
          {title}
          {pageHeader ? (
            <span className="pointer-events-none absolute -right-6 -top-4">
              <Butterfly reduce={reduce} />
            </span>
          ) : null}
        </h2>
        {description && (
          <p
            id={descId}
            className={cn(
              "mt-1 text-[13px] leading-relaxed text-ink-500",
              pageHeader && "mt-1.5 max-w-[42ch] text-[13px]",
            )}
          >
            {description}
          </p>
        )}
      </div>
      {mascot ? (
        <div className="shrink-0 self-center">{mascot}</div>
      ) : null}
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        className="-mr-2 -mt-1 shrink-0 rounded-full p-2 text-ink-500 transition hover:bg-blush-50 hover:text-ink-900"
      >
        <X size={18} />
      </button>
    </header>
  );
}
