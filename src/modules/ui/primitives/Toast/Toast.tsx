import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { ArrowCounterClockwise, X } from "@phosphor-icons/react";
import { Mascot, type MascotExpression } from "@/modules/ui/primitives/Mascot";
import {
  ToastContext,
  type ToastOptions,
  type ToastTone,
} from "@/modules/ui/primitives/Toast/toastContext";

type ToastRecord = ToastOptions & { id: string };

/** Keep the corner calm: older notifications yield to newer ones. */
const MAX_TOASTS = 4;
const DEFAULT_DURATION = 6000;

const TONE_MASCOT: Record<ToastTone, MascotExpression> = {
  info: "thinking",
  success: "thumbs-up",
  warning: "confused",
  error: "sad",
};

/**
 * Tone → tint. Mixed with the surface colour in `ToastItem`, so the muted
 * background follows both the status and the active theme (day / Stargaze).
 */
const TONE_TINT: Record<ToastTone, string> = {
  info: "var(--color-sage-500, #8fa98b)",
  success: "var(--color-sage-500, #8fa98b)",
  warning: "var(--color-orange-400, #fb923c)",
  error: "var(--color-red-500, #ef4444)",
};

/** How much tone is mixed into the card. Warming the wash reads as a status. */
const TONE_WASH: Record<ToastTone, number> = {
  info: 12,
  success: 12,
  warning: 20,
  error: 16,
};

/**
 * ToastProvider — the app's single notification corner.
 *
 * Toasts stack from the top-right, newest first, each with its own timer so a
 * burst of events never resets or starves the others. Four are kept at once;
 * older ones step aside. Hovering or focusing a toast pauses only that toast.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);
  const seq = useRef(0);
  // Mirror for dismiss(), so a toast's onDismiss can be read without putting
  // side effects inside a state updater.
  const toastsRef = useRef<ToastRecord[]>([]);

  useEffect(() => {
    toastsRef.current = toasts;
  }, [toasts]);

  const dismiss = useCallback((id: string) => {
    const target = toastsRef.current.find((t) => t.id === id);
    setToasts((prev) => prev.filter((t) => t.id !== id));
    target?.onDismiss?.();
  }, []);

  const dismissAll = useCallback(() => {
    const all = toastsRef.current;
    setToasts([]);
    all.forEach((t) => t.onDismiss?.());
  }, []);

  const toast = useCallback((options: ToastOptions) => {
    seq.current += 1;
    const id = `toast-${seq.current}`;
    setToasts((prev) => {
      const next = [...prev, { ...options, id }];
      // A burst keeps the newest four; older ones leave without ceremony.
      return next.length > MAX_TOASTS
        ? next.slice(next.length - MAX_TOASTS)
        : next;
    });
    return id;
  }, []);

  const value = useMemo(
    () => ({ toast, dismiss, dismissAll }),
    [toast, dismiss, dismissAll],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      {typeof document === "undefined"
        ? null
        : createPortal(
            <ToastViewport toasts={toasts} onDismiss={dismiss} />,
            document.body,
          )}
    </ToastContext.Provider>
  );
}

function ToastViewport({
  toasts,
  onDismiss,
}: {
  toasts: ToastRecord[];
  onDismiss: (id: string) => void;
}) {
  // Newest first: the freshest event lands nearest the corner.
  const ordered = useMemo(() => [...toasts].reverse(), [toasts]);

  return (
    <div
      role="region"
      aria-label="Notifications"
      className="pointer-events-none fixed inset-x-0 top-0 z-[90] flex flex-col items-end gap-2.5 p-3 pt-[calc(0.75rem+env(safe-area-inset-top))] sm:inset-x-auto sm:right-0 sm:p-4"
    >
      <AnimatePresence initial={false} mode="popLayout">
        {ordered.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: ToastRecord;
  onDismiss: (id: string) => void;
}) {
  const reduce = useReducedMotion();
  const tone = toast.tone ?? "info";
  const duration = toast.duration ?? DEFAULT_DURATION;
  const [paused, setPaused] = useState(false);
  // Remaining time survives a hover: pausing keeps what was left, not a reset.
  const remaining = useRef(duration);

  const close = useCallback(() => onDismiss(toast.id), [onDismiss, toast.id]);

  useEffect(() => {
    if (duration <= 0 || paused) return;
    const startedAt = Date.now();
    const timer = window.setTimeout(close, remaining.current);
    return () => {
      window.clearTimeout(timer);
      remaining.current = Math.max(
        0,
        remaining.current - (Date.now() - startedAt),
      );
    };
  }, [paused, duration, close]);

  const titleId = `toast-title-${toast.id}`;
  const descriptionId = `toast-description-${toast.id}`;

  const action = toast.action ? (
    <button
      type="button"
      onClick={() => {
        toast.action?.onClick();
        close();
      }}
      className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg bg-[#ffffff] px-2.5 text-[11.5px] font-semibold text-[#1a1e1d] ring-1 ring-black/10 transition hover:bg-[#fff7ed] active:scale-[0.98]"
    >
      <ArrowCounterClockwise size={12} weight="bold" aria-hidden="true" />
      {toast.action.label}
    </button>
  ) : null;

  return (
    <m.article
      role="status"
      aria-labelledby={titleId}
      aria-describedby={toast.description ? descriptionId : undefined}
      layout={!reduce}
      initial={reduce ? false : { opacity: 0, x: 28, scale: 0.97 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, x: 28, scale: 0.97 }}
      transition={
        reduce ? { duration: 0 } : { duration: 0.22, ease: [0.16, 1, 0.3, 1] }
      }
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
      style={{
        // Solid, muted tone wash — the status decides the colour, the theme
        // decides how dark or light that colour sits.
        backgroundColor: `color-mix(in srgb, ${TONE_TINT[tone]} ${TONE_WASH[tone]}%, var(--card))`,
      }}
      className="pointer-events-auto relative flex w-[min(26rem,calc(100vw-1.5rem))] items-start gap-3 overflow-hidden rounded-2xl border border-blush-200 px-3.5 py-3 shadow-[0_18px_40px_-18px_rgba(26,30,29,0.45)]"
    >
      <span className="relative -my-1 shrink-0">
        <Mascot expression={toast.mascot ?? TONE_MASCOT[tone]} width={52} />
      </span>

      <div className="flex min-w-0 flex-1 items-center gap-3 pt-0.5">
        <div className="min-w-0 flex-1">
          <p
            id={titleId}
            className="text-[13px] font-semibold leading-snug text-ink-900"
          >
            {toast.title}
          </p>
          {toast.description ? (
            <p
              id={descriptionId}
              className="mt-0.5 line-clamp-2 text-[11.5px] leading-snug text-ink-500"
            >
              {toast.description}
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {action}
          <button
            type="button"
            onClick={close}
            aria-label="Dismiss notification"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-ink-500 transition hover:bg-black/10 hover:text-ink-900"
          >
            <X size={13} weight="bold" />
          </button>
        </div>
      </div>
    </m.article>
  );
}
