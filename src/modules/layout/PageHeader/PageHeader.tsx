import type { ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";
import { Butterfly } from "@/modules/ui/primitives/Butterfly";
import { getPageMeta } from "@/modules/core/data/pageHeaders";
import { PAGE_MASCOTS } from "@/modules/layout/PageMascot/pageMascots";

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
  // Pages with a corner mascot keep their copy to two lines on the left half.
  const hasMascot = Boolean(PAGE_MASCOTS[activeNav]);

  return (
    <m.header key={activeNav} className="relative z-10 mb-6 lg:mb-8">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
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
              "mt-2 text-sm leading-relaxed",
              // 14.5rem is the widest measure that still holds two lines on a
              // 390px screen for every mascot page, while leaving her the corner;
              // 22rem gives the copy room to breathe on desktop. Pages without a
              // mascot keep the wider editorial measure.
              hasMascot ? "max-w-[14.5rem] lg:max-w-[22rem]" : "max-w-[42ch]",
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
