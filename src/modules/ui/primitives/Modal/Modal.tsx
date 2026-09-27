import {
  useEffect,
  useId,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { X } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { Overlay, type OverlayBlur, type OverlayDim } from "../Overlay";

export type ModalSize = "sm" | "md" | "lg";

type ModalProps = {
  /** Visibility — false renders nothing (portal unmounted). */
  open: boolean;
  onClose: () => void;
  /** Required for accessibility — announced as the dialog name. */
  title: string;
  description?: string;
  children: ReactNode;
  size?: ModalSize;
  showClose?: boolean;
  closeLabel?: string;
  dismissOnOverlay?: boolean;
  dismissOnEscape?: boolean;
  /** Element to receive focus on open. Defaults to the dialog itself. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  className?: string;
  overlayBlur?: OverlayBlur;
  overlayDim?: OverlayDim;
};

const SIZE_CLASS: Record<ModalSize, string> = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
};

/**
 * Modal — animated theme-aware dialog.
 *
 * Composes the shared Overlay veil (theme-derived dark + blur) with a
 * spring-animated panel. Panel uses bg-white/border-blush-200 so the
 * existing `.stargaze` remap turns it into a night card with no extra code.
 * Owns its AnimatePresence + portal + scroll lock + Escape + focus restore.
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  size = "md",
  showClose = true,
  closeLabel = "Close dialog",
  dismissOnOverlay = true,
  dismissOnEscape = true,
  initialFocusRef,
  className,
  overlayBlur = "md",
  overlayDim = "medium",
}: ModalProps) {
  const reduce = useReducedMotion();
  const titleId = useId();
  const descId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  // Scroll lock + Escape + focus management, active only while open.
  useEffect(() => {
    if (!open || typeof document === "undefined") return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const previouslyFocused = document.activeElement as HTMLElement | null;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && dismissOnEscape) onClose();
    };
    document.addEventListener("keydown", onKeyDown);

    // Focus the dialog (or caller-specified target) so screen readers land.
    const target = initialFocusRef?.current ?? panelRef.current;
    target?.focus({ preventScroll: true });

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open, onClose, dismissOnEscape, initialFocusRef]);

  if (typeof document === "undefined") return null;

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
          <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
            <m.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              aria-describedby={description ? descId : undefined}
              tabIndex={-1}
              data-testid="themed-modal"
              initial={
                reduce ? false : { opacity: 0, y: 16, scale: 0.96 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }}
              transition={
                reduce
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 320, damping: 30 }
              }
              className={cn(
                "pointer-events-auto w-full overflow-hidden rounded-[20px] border border-blush-200 bg-white shadow-[0_24px_64px_-16px_rgba(26,30,29,0.35)]",
                SIZE_CLASS[size],
                className,
              )}
            >
              <div className="flex items-start gap-3 p-5 pb-0">
                <div className="min-w-0 flex-1">
                  <h2
                    id={titleId}
                    className="text-[15px] font-semibold tracking-tight text-ink-900"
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
                    className="rounded-full p-2 text-ink-500 transition hover:bg-blush-50 hover:text-ink-900"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
              <div className="max-h-[70dvh] overflow-y-auto p-5 pt-3">
                {children}
              </div>
            </m.div>
          </div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
}
