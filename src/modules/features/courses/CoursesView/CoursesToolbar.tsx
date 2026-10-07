import { useState } from "react";
import {
  CaretDown,
  FunnelSimple,
  MagnifyingGlass,
  X,
} from "@phosphor-icons/react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";

const CATEGORIES = ["All", "Biology", "Mathematics", "Literature"] as const;
export type Category = (typeof CATEGORIES)[number];

type Props = {
  query: string;
  setQuery: (v: string) => void;
  category: string;
  setCategory: (v: string) => void;
  shown: number;
  total: number;
  reduce: boolean | null;
};

export function CoursesToolbar({
  query,
  setQuery,
  category,
  setCategory,
  shown,
  total,
  reduce,
}: Props) {
  const [catOpen, setCatOpen] = useState(false);

  return (
    <m.div
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="pb-8"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-[420px] sm:flex-none flex-1">
          <MagnifyingGlass
            size={16}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-300"
          />
          <label htmlFor="courses-search-card" className="sr-only">
            Search shared gardens
          </label>
          <input
            id="courses-search-card"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search gardens"
            className="h-[42px] w-full rounded-full border border-black/[0.08] bg-white pl-10 pr-10 text-[14px] placeholder:text-ink-300 focus:border-black/15 focus:outline-none focus:ring-4 focus:ring-black/[0.04]"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-black/[0.04] p-1.5 text-ink-500 hover:bg-black/[0.06]"
            >
              <X size={14} weight="bold" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <button
              onClick={() => setCatOpen((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={catOpen}
              className={cn(
                "inline-flex h-[42px] items-center gap-2.5 rounded-full border px-5 text-[13.5px] font-medium tracking-[-0.01em] transition",
                catOpen || category !== "All"
                  ? "border-ink-900 bg-ink-900 text-white"
                  : "border-black/[0.08] bg-white text-ink-700 hover:border-black/15 hover:bg-black/[0.02]",
              )}
            >
              <FunnelSimple
                size={14}
                weight="regular"
                className={cn(
                  catOpen || category !== "All"
                    ? "text-white/80"
                    : "text-ink-400",
                )}
              />
              <span>{category}</span>
              <CaretDown
                size={12}
                weight="bold"
                className={cn(
                  "ml-0.5 transition-transform duration-200",
                  catOpen ? "rotate-180" : "rotate-0",
                  catOpen || category !== "All"
                    ? "text-white/60"
                    : "text-ink-300",
                )}
              />
            </button>

            {catOpen && (
              <button
                className="fixed inset-0 z-10 cursor-default"
                onClick={() => setCatOpen(false)}
                aria-label="Close filter menu"
                tabIndex={-1}
              />
            )}

            <AnimatePresence>
              {catOpen && (
                <m.div
                  initial={
                    reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }
                  }
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute left-0 z-20 mt-3 w-[200px] overflow-hidden rounded-[20px] border border-black/[0.06] bg-white p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.08)]"
                  role="menu"
                >
                  <div className="px-3 pb-1.5 pt-2">
                    <p className="text-[11px] font-medium tracking-[0.08em] text-ink-400">
                      FILTER
                    </p>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    {CATEGORIES.map((cat) => {
                      const active = category === cat;
                      return (
                        <button
                          key={cat}
                          role="menuitem"
                          onClick={() => {
                            setCategory(cat);
                            setCatOpen(false);
                          }}
                          className={cn(
                            "flex w-full items-center justify-between rounded-full px-3.5 py-2.5 text-left text-[13.5px] transition",
                            active
                              ? "bg-ink-900 text-white"
                              : "text-ink-600 hover:bg-black/[0.04] hover:text-ink-900",
                          )}
                        >
                          <span
                            className={cn(
                              active ? "font-medium" : "font-normal",
                            )}
                          >
                            {cat}
                          </span>
                          {active && (
                            <span className="h-1.5 w-1.5 rounded-full bg-white" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-1.5 border-t border-black/[0.06] px-3 py-2">
                    <p className="text-center text-[11px] font-light tracking-wide text-ink-400">
                      {shown} of {total} gardens
                    </p>
                  </div>
                </m.div>
              )}
            </AnimatePresence>
          </div>

          <span className="hidden text-xs font-light tracking-wide text-ink-400 sm:inline">
            {shown} / {total}
          </span>
        </div>
      </div>

      <p className="mt-3 text-xs font-light tracking-wide text-ink-400 sm:hidden">
        {shown} of {total} gardens · {category}
      </p>
    </m.div>
  );
}
