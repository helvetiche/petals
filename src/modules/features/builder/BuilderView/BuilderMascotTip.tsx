import { useRef, useState } from "react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { Lightbulb, X } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { usePopoverDismiss } from "@/modules/hooks/usePopoverDismiss";
import { Mascot } from "@/modules/ui/primitives/Mascot";

/** Short enough to read at a glance — one rule per card, not an essay. */
const EXAM_TIPS = [
  {
    title: "Less is More",
    body: "We tend to understand more with fewer, clearer ideas per slide.",
  },
  {
    title: "Plausible Wrongs",
    body: "Make every wrong option believable — nothing that gives the answer away.",
  },
  {
    title: "Mix It Up",
    body: "Vary the four seedling types; ten identical formats test stamina, not knowledge.",
  },
  {
    title: "Ask Why",
    body: "Ask why and how, not just what — recall fades, understanding grows.",
  },
  {
    title: "Keep It Clear",
    body: "Say it plainly. Ambiguity tests reading speed, not the subject.",
  },
] as const;

/**
 * BuilderMascotTip — the header's bedsitter and her exam-writing tips.
 *
 * She used to perch on the seedling bed, where she competed with the cards for
 * room. Sitting at the far right of the header keeps her as a calm presence
 * above the work, and makes the tips reachable from the top of the canvas.
 */
export function BuilderMascotTip({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const tip = EXAM_TIPS[index];

  // A real disclosure: click, tap, Escape and outside-press all work, and
  // Escape won't take the builder down with it.
  usePopoverDismiss({
    open,
    onClose: () => setOpen(false),
    ref,
  });

  return (
    <div ref={ref} className={cn("relative shrink-0", className)}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="builder-exam-tip"
        aria-label="Tip"
        title="Exam-writing tips"
        className="block cursor-pointer select-none rounded-2xl outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-sage-300 focus-visible:ring-offset-2 active:translate-y-0"
      >
        <span className="block sm:hidden">
          <Mascot
            expression="happy-laying-down"
            width={84}
            glow
            className="-scale-x-100"
          />
        </span>
        <span className="hidden sm:block">
          <Mascot
            expression="happy-laying-down"
            width={104}
            glow
            className="-scale-x-100"
          />
        </span>
      </button>
      <AnimatePresence>
        {open && (
          <m.div
            id="builder-exam-tip"
            key="exam-tip"
            initial={reduce ? false : { opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
            transition={
              reduce ? { duration: 0 } : { duration: 0.18, ease: "easeOut" }
            }
            className="absolute right-0 top-full z-50 mt-2 w-[min(19rem,calc(100vw-1.5rem))] rounded-2xl border border-blush-200 bg-white p-3.5 text-left shadow-[0_16px_40px_-16px_rgba(26,30,29,0.35)]"
          >
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-blush-100 text-sage-700">
                <Lightbulb size={13} weight="bold" aria-hidden="true" />
              </span>
              <p className="min-w-0 flex-1 text-[13px] font-semibold leading-snug text-ink-900">
                {tip.title}
              </p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close tip"
                className="-mr-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-ink-300 transition hover:bg-blush-100 hover:text-ink-700"
              >
                <X size={12} weight="bold" />
              </button>
            </div>
            <p className="mt-2 text-[11.5px] leading-snug text-ink-500">
              {tip.body}
            </p>
            <div className="mt-2.5 flex items-center gap-1">
              {EXAM_TIPS.map((entry, tipPosition) => (
                <button
                  key={entry.title}
                  type="button"
                  onClick={() => setIndex(tipPosition)}
                  aria-label={`Tip ${tipPosition + 1} of ${EXAM_TIPS.length}: ${entry.title}`}
                  aria-current={tipPosition === index ? "true" : undefined}
                  className="flex h-4 w-4 items-center justify-center rounded-full transition hover:bg-blush-100"
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full transition-colors",
                      tipPosition === index ? "bg-sage-500" : "bg-blush-300",
                    )}
                  />
                </button>
              ))}
              <span className="ml-auto text-[10px] font-medium tabular-nums text-ink-300">
                {index + 1}/{EXAM_TIPS.length}
              </span>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
