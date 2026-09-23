import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";
import { Butterfly } from "@/modules/ui/primitives/Butterfly";
import { getPageMeta } from "@/modules/core/data/pageHeaders";

type Props = {
  activeNav: string;
  isDark?: boolean;
};

/**
 * PageHeader — left-aligned page title. Nothing else: no deck, no icon.
 * Newsreader semibold keeps it elegant while carrying real weight.
 * Dashboard gets a butterfly perched at the word's top-right.
 * Remounts per route (key) so each page gets the entrance.
 */
export function PageHeader({ activeNav, isDark = false }: Props) {
  const reduce = useReducedMotion();
  const { title } = getPageMeta(activeNav);

  return (
    <m.header key={activeNav} className="mb-6 lg:mb-8">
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
        {activeNav === "Dashboard" && (
          <span className="pointer-events-none absolute -right-8 -top-5 sm:-right-10 sm:-top-6">
            <Butterfly reduce={reduce} />
          </span>
        )}
      </m.h1>
    </m.header>
  );
}
