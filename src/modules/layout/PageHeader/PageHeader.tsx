import type { ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";
import { Butterfly } from "@/modules/ui/primitives/Butterfly";
import { getPageMeta } from "@/modules/core/data/pageHeaders";

type Props = {
  activeNav: string;
  isDark?: boolean;
  /** Optional right-aligned header action (e.g. Garden's Create button). */
  action?: ReactNode;
};

/**
 * PageHeader — left-aligned page title with a brief, playful introduction.
 * Newsreader semibold keeps it elegant while carrying real weight.
 * Every page gets a butterfly perched at the word's top-right.
 * Remounts per route (key) so each page gets the entrance.
 */
export function PageHeader({ activeNav, isDark = false, action }: Props) {
  const reduce = useReducedMotion();
  const { title, description } = getPageMeta(activeNav);

  return (
    <m.header key={activeNav} className="mb-6 lg:mb-8">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <m.h1
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              "relative inline-block font-serif text-[32px] font-semibold leading-[1.1] tracking-[-0.02em] sm:text-[38px] lg:text-[44px]",
              isDark ? "text-white" : "text-ink-900",
            )}
          >
            {title}
            <span className="pointer-events-none absolute -right-8 -top-5 sm:-right-10 sm:-top-6">
              <Butterfly reduce={reduce} />
            </span>
          </m.h1>
          <m.p
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.4,
              delay: reduce ? 0 : 0.08,
              ease: [0.16, 1, 0.3, 1],
            }}
            className={cn(
              "mt-2 max-w-[42ch] text-sm leading-relaxed",
              isDark ? "text-white/55" : "text-ink-500",
            )}
          >
            {description}
          </m.p>
        </div>
        {action ? <div className="shrink-0 self-center">{action}</div> : null}
      </div>
    </m.header>
  );
}
