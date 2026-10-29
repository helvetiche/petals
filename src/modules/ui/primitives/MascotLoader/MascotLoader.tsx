import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";
import { Mascot, type MascotExpression } from "@/modules/ui/primitives/Mascot";

export type MascotLoaderProps = {
  /** Keep the overlay mounted and animate it out when false. */
  open?: boolean;
  label?: string;
  detail?: string;
  /** The character waiting with the learner. */
  mascot?: MascotExpression;
  /** Extra classes for nested surfaces that need a different z-index. */
  className?: string;
};

/**
 * MascotLoader — the system's full-screen waiting room.
 *
 * Deliberately copy-light and reusable: give it a label, a line of detail, and
 * a mascot. It covers the app while a lazy page or a route transition settles,
 * and its dots keep moving only when reduced motion is off.
 */
export function MascotLoader({
  open = true,
  label = "Planting your workspace…",
  detail = "A fresh page, a few seeds, and off we grow.",
  mascot = "lets-go-happy",
  className,
}: MascotLoaderProps) {
  const reduce = useReducedMotion();

  return (
    <AnimatePresence>
      {open ? (
        <m.div
          key="mascot-loader"
          role="status"
          aria-live="polite"
          aria-busy="true"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={
            reduce
              ? { opacity: 0 }
              : { opacity: 0, transition: { duration: 0.2 } }
          }
          transition={{ duration: reduce ? 0 : 0.24, ease: "easeOut" }}
          className={cn(
            "fixed inset-0 z-[95] flex flex-col items-center justify-center overflow-hidden bg-[var(--background)] px-6 text-center",
            className,
          )}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(60% 50% at 50% 42%, color-mix(in srgb, var(--primary) 14%, transparent), transparent 70%)",
            }}
          />

          <m.div
            initial={reduce ? false : { opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: reduce ? 0 : 0.45,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative flex flex-col items-center"
          >
            <m.div
              animate={reduce ? undefined : { y: [0, -7, 0] }}
              transition={
                reduce
                  ? undefined
                  : { duration: 3.2, repeat: Infinity, ease: "easeInOut" }
              }
            >
              <Mascot expression={mascot} width={148} glow />
            </m.div>

            <p className="mt-5 max-w-[20ch] font-serif text-[26px] font-semibold leading-tight tracking-[-0.02em] text-ink-900 sm:text-[30px]">
              {label}
            </p>
            {detail ? (
              <p className="mt-2 max-w-[38ch] text-[13px] leading-relaxed text-ink-500">
                {detail}
              </p>
            ) : null}

            <div aria-hidden="true" className="mt-6 flex items-center gap-1.5">
              {[0, 1, 2].map((dot) => (
                <m.span
                  key={dot}
                  className="h-1.5 w-1.5 rounded-full bg-sage-500"
                  animate={
                    reduce
                      ? undefined
                      : { opacity: [0.25, 1, 0.25], y: [0, -2, 0] }
                  }
                  transition={
                    reduce
                      ? undefined
                      : {
                          duration: 1.1,
                          repeat: Infinity,
                          delay: dot * 0.16,
                          ease: "easeInOut",
                        }
                  }
                />
              ))}
            </div>
          </m.div>
        </m.div>
      ) : null}
    </AnimatePresence>
  );
}
