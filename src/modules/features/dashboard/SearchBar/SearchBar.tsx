import {
  CaretDown,
  FunnelSimple,
  MagnifyingGlass,
  X,
} from "@phosphor-icons/react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";
import { COURSES } from "@/modules/core/data/courses";
import type { Course } from "@/modules/core/types";

type Props = {
  query: string;
  setQuery: (v: string) => void;
  filterOpen: boolean;
  setFilterOpen: (v: boolean | ((o: boolean) => boolean)) => void;
  filtered: Course[];
  activeFilter: string;
};

export function SearchBar({
  query,
  setQuery,
  filterOpen,
  setFilterOpen,
  filtered,
  activeFilter,
}: Props) {
  const normalizedActive =
    activeFilter === "Custom" ? `“${query}”` : activeFilter;
  const isFiltered = query !== "";

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative w-full flex-1 sm:max-w-[420px] sm:flex-none">
        <MagnifyingGlass
          size={16}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-300"
        />
        <label htmlFor="search-learning" className="sr-only">
          Search learning material
        </label>
        <input
          id="search-learning"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search — try “Biology”, “Quadratic”, “Essay” …"
          aria-label="Search learning material"
          className="h-[42px] w-full rounded-full border border-black/[0.08] bg-white pl-10 pr-10 text-[14px] placeholder:text-ink-300 focus:border-black/15 focus:outline-none focus:ring-4 focus:ring-black/[0.04]"
        />
        {query ? (
          <button
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-black/[0.04] p-1.5 text-ink-500 hover:bg-black/[0.06]"
          >
            <X size={14} weight="bold" />
          </button>
        ) : (
          <span className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-black/[0.04] px-1.5 py-1 font-mono text-[10px] leading-none text-ink-400 sm:inline-flex">
            ⌘K
          </span>
        )}
      </div>

      <div className="relative shrink-0 self-start sm:self-auto">
        <button
          onClick={() => setFilterOpen((o: boolean) => !o)}
          aria-haspopup="menu"
          aria-expanded={filterOpen}
          className={cn(
            "inline-flex h-[42px] items-center gap-2.5 rounded-full border px-5 text-[13.5px] font-medium tracking-[-0.01em] transition",
            filterOpen || isFiltered
              ? "border-ink-900 bg-ink-900 text-white"
              : "border-black/[0.08] bg-white text-ink-700 hover:border-black/15 hover:bg-black/[0.02]",
          )}
        >
          <FunnelSimple
            size={14}
            weight="regular"
            className={cn(
              filterOpen || isFiltered ? "text-white/80" : "text-ink-400",
            )}
          />
          <span className="max-w-[14ch] truncate">{normalizedActive}</span>
          <CaretDown
            size={12}
            weight="bold"
            className={cn(
              "ml-0.5 transition-transform duration-200",
              filterOpen ? "rotate-180" : "rotate-0",
              filterOpen || isFiltered ? "text-white/60" : "text-ink-300",
            )}
          />
        </button>

        {filterOpen && (
          <button
            className="fixed inset-0 z-10 cursor-default"
            onClick={() => setFilterOpen(false)}
            aria-label="Close filter menu"
            tabIndex={-1}
          />
        )}

        <AnimatePresence>
          {filterOpen && (
            <m.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="absolute right-0 z-20 mt-3 w-[200px] overflow-hidden rounded-[20px] border border-black/[0.06] bg-white p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.08)]"
              role="menu"
            >
              <div className="px-3 pb-1.5 pt-2">
                <p className="text-[11px] font-medium tracking-[0.08em] text-ink-400">
                  FILTER
                </p>
              </div>
              <div className="flex flex-col gap-0.5">
                {[
                  { label: "All", value: "All" },
                  { label: "Biology", value: "Biology" },
                  { label: "Mathematics", value: "Mathematics" },
                  { label: "Literature", value: "Literature" },
                ].map((f) => {
                  const active =
                    f.value === "All"
                      ? query === ""
                      : query.toLowerCase() === f.value.toLowerCase();
                  return (
                    <button
                      key={f.value}
                      role="menuitem"
                      onClick={() => {
                        setQuery(f.value === "All" ? "" : f.value);
                        setFilterOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between rounded-full px-3.5 py-2.5 text-left text-[13.5px] transition",
                        active
                          ? "bg-ink-900 text-white"
                          : "text-ink-600 hover:bg-black/[0.04] hover:text-ink-900",
                      )}
                    >
                      <span
                        className={cn(active ? "font-medium" : "font-normal")}
                      >
                        {f.label}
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
                  {filtered.length} of {COURSES.length} shown
                </p>
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
