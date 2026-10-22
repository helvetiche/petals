// Centered create-choice dialog over the shared Overlay veil.
// Thin composition: Overlay owns the backdrop, this owns the card.

import { useId, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { ArrowRight, BookOpen, X, type Icon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { Mascot } from "@/modules/ui/primitives/Mascot";
import { useOverlayDismiss } from "@/modules/hooks/useOverlayDismiss";
import { Overlay } from "@/modules/ui/primitives/Overlay/Overlay";

type Props = {
  open: boolean;
  onClose: () => void;
  /** Fired when "Create Study Materials" is picked (opens the builder). */
  onSelectStudyMaterials?: () => void;
};

const OPTIONS: ReadonlyArray<{
  id: string;
  icon: Icon;
  tile: string;
  title: string;
  description: string;
}> = [
  {
    id: "study-materials",
    icon: BookOpen,
    tile: "bg-sage-50 text-sage-700 ring-1 ring-sage-100",
    title: "Create Study Materials",
    description: "Notes, references, and readings for your shelf.",
  },
];

export function CreateModal({ open, onClose, onSelectStudyMaterials }: Props) {
  const reduce = useReducedMotion();
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useOverlayDismiss({ open, onClose, panelRef });

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <Overlay onClose={onClose} className="z-50" />
          <div className="pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center overflow-y-auto p-4 sm:p-6">
            <m.div
              aria-hidden="true"
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none relative -mb-7 shrink-0"
            >
              <Mascot expression="thinking" width={104} glow />
            </m.div>
            <m.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              tabIndex={-1}
              data-testid="create-modal"
              initial={reduce ? false : { opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto w-full max-w-[440px] rounded-[24px] border border-blush-200 bg-white p-6 shadow-[0_24px_64px_-16px_rgba(26,30,29,0.28)] sm:p-7"
            >
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <h2
                    id={titleId}
                    className="text-[19px] font-semibold leading-tight tracking-[-0.02em] text-ink-900"
                  >
                    What would you like to create?
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-ink-500">
                    Pick a starting point — you can add the other later.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close create dialog"
                  className="shrink-0 rounded-full p-2 text-ink-500 transition hover:bg-blush-50 hover:text-ink-900 active:scale-[0.96]"
                >
                  <X size={18} weight="regular" aria-hidden="true" />
                </button>
              </div>

              <ul className="mt-5 flex flex-col gap-2.5">
                {OPTIONS.map((opt) => (
                  <li key={opt.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectStudyMaterials?.();
                      }}
                      className="group flex w-full items-center gap-4 rounded-2xl border border-black/[0.06] bg-white p-4 text-left transition hover:border-black/10 hover:bg-blush-50/40 active:scale-[0.99]"
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
                          opt.tile,
                        )}
                      >
                        <opt.icon size={20} weight="fill" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium tracking-tight text-ink-900">
                          {opt.title}
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-ink-500">
                          {opt.description}
                        </span>
                      </span>
                      <ArrowRight
                        size={16}
                        weight="bold"
                        aria-hidden="true"
                        className="shrink-0 text-ink-300 transition-transform group-hover:translate-x-0.5 group-hover:text-ink-700"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </m.div>
          </div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
}
