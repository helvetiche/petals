import { CaretDown, Check, FunnelSimple, MagnifyingGlass, X } from "@phosphor-icons/react";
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

export function SearchBar({ query, setQuery, filterOpen, setFilterOpen, filtered, activeFilter }: Props) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <MagnifyingGlass size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" />
        <label htmlFor="search-learning" className="sr-only">
          Search learning material
        </label>
        <input
          id="search-learning"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search learning material — try “Biology”, “Quadratic”, “Essay” …"
          aria-label="Search learning material"
          className="h-11 w-full rounded-xl border border-blush-200 bg-white pl-10 pr-10 text-sm placeholder:text-ink-300 focus:border-sage-300 focus:outline-none focus:ring-4 focus:ring-sage-100"
        />
        {query ? (
          <button
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-blush-50 p-1.5 text-ink-500 hover:bg-blush-100"
          >
            <X size={14} weight="bold" />
          </button>
        ) : (
          <span className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded bg-blush-50 px-1.5 py-1 font-mono text-[10px] leading-none text-ink-400 sm:inline-flex">
            ⌘K
          </span>
        )}
      </div>
      <div className="relative">
        <button
          onClick={() => setFilterOpen((o: boolean) => !o)}
          className={cn(
            "inline-flex h-11 items-center gap-2 rounded-xl border bg-white px-4 text-sm font-medium shadow-sm transition-colors",
            filterOpen || query !== "" ? "border-sage-700 text-sage-800" : "border-blush-200 text-ink-700 hover:bg-blush-50"
          )}
        >
          <FunnelSimple size={16} weight="regular" className={filterOpen || query !== "" ? "text-sage-700" : "text-ink-400"} />
          <span>{activeFilter === "Custom" ? `“${query}”` : activeFilter}</span>
          <CaretDown size={12} weight="bold" className={cn("ml-1 text-ink-400 transition-transform", filterOpen && "rotate-180")} />
        </button>
        {filterOpen && (
          <button className="fixed inset-0 z-10" onClick={() => setFilterOpen(false)} aria-label="Close filter menu" />
        )}
        <AnimatePresence>
          {filterOpen && (
            <m.div
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="absolute right-0 z-20 mt-2 w-[220px] overflow-hidden rounded-2xl border border-blush-200 bg-white p-1.5 shadow-[0_12px_32px_rgba(26,30,29,0.12)]"
            >
              <p className="px-3 py-2 text-[11px] font-medium tracking-wide text-ink-500">FILTER BY SUBJECT</p>
              {[
                { label: "All courses", value: "All", desc: "Show everything" },
                { label: "Biology", value: "Biology", desc: "Cells, genetics" },
                { label: "Mathematics", value: "Mathematics", desc: "Equations, drills" },
                { label: "Literature", value: "Literature", desc: "Essays, analysis" },
              ].map((f) => {
                const active = f.value === "All" ? query === "" : query.toLowerCase() === f.value.toLowerCase();
                return (
                  <button
                    key={f.value}
                    onClick={() => {
                      setQuery(f.value === "All" ? "" : f.value);
                      setFilterOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors",
                      active ? "bg-sage-700 text-white" : "hover:bg-blush-50 text-ink-700"
                    )}
                  >
                    <div>
                      <p className={cn("text-sm font-medium leading-none", active ? "text-white" : "text-ink-900")}>{f.label}</p>
                      <p className={cn("mt-1 text-xs leading-none", active ? "text-white/70" : "text-ink-500")}>{f.desc}</p>
                    </div>
                    {active && <Check size={16} weight="bold" className="text-white" />}
                  </button>
                );
              })}
              <div className="mt-1 border-t border-blush-100 p-1">
                <p className="px-2 py-1.5 text-center font-mono text-[10px] tracking-wide text-ink-400">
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
