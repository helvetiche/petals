// Reading this as: in-app course catalog for students, calm minimalist language, leaning toward editorial whitespace + Tailwind + restrained motion.
"use client";
import { MagnifyingGlass, X } from "@phosphor-icons/react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";
import { useCourseFilter } from "@/modules/hooks/useCourses";

type Props = {
  isDark: boolean;
  reduce: boolean | null;
  setActiveNav: (v: string) => void;
};

export function CoursesView({ isDark, reduce, setActiveNav }: Props) {
  const { query, setQuery, category, setCategory, sorted, total } = useCourseFilter();
  const categories = ["All", "Biology", "Mathematics", "Literature"] as const;

  return (
    <div className="w-full">
      {/* ── Header: editorial, airy ── */}
      <m.div
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="pb-8"
      >
        <h1 className="text-[32px] font-medium leading-[0.95] tracking-[-0.03em] text-ink-900 lg:text-[40px]">
          Courses shaped{" "}
          <span className="font-serif italic font-normal tracking-tight text-sage-700">around you</span>
        </h1>
        <p className="mt-3 max-w-[48ch] text-[14px] leading-relaxed text-ink-500">
          Six courses, one quiet place. Pick up where you left off.
        </p>

        <div className="mt-8 flex flex-col gap-4">
          <div className="relative max-w-[520px]">
            <MagnifyingGlass
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300"
            />
            <label htmlFor="courses-search-card" className="sr-only">
              Search courses
            </label>
            <input
              id="courses-search-card"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses"
              className="h-11 w-full rounded-full border border-blush-200 bg-white pl-10 pr-10 text-sm placeholder:text-ink-300 focus:border-sage-300 focus:outline-none focus:ring-4 focus:ring-sage-100"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-blush-50 p-1.5 text-ink-500 hover:bg-blush-100"
              >
                <X size={14} weight="bold" />
              </button>
            )}
          </div>

          {/* Filters — underline indicator, shape-locked */}
          <div className="flex flex-wrap items-center gap-1 border-b border-blush-100">
            {categories.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={cn(
                    "relative px-3 py-2.5 text-sm transition-colors",
                    active ? "font-medium text-ink-900" : "text-ink-500 hover:text-ink-700"
                  )}
                >
                  {cat}
                  {active && <span className="absolute inset-x-3 bottom-0 h-[2px] bg-sage-700" />}
                </button>
              );
            })}
            <span className="ml-auto hidden pb-2 text-xs text-ink-400 sm:inline">
              {sorted.length} of {total}
            </span>
            <span className="ml-auto pb-2 text-xs text-ink-400 sm:hidden">
              {sorted.length}/{total}
            </span>
          </div>
        </div>
      </m.div>

      {/* ── Card grid: responsive — 3 cols at lg, 4 at 2xl, fluid with w-full container ── */}
      {sorted.length === 0 ? (
        <div className="rounded-[20px] border border-dashed border-blush-200 bg-white px-6 py-16 text-center">
          <p className="text-sm font-medium text-ink-900">No courses match</p>
          <p className="mx-auto mt-1 max-w-[32ch] text-sm leading-relaxed text-ink-500">
            Try a different search or category.
          </p>
          <button
            onClick={() => {
              setQuery("");
              setCategory("All");
            }}
            className="mt-5 rounded-full bg-ink-900 px-5 py-2 text-sm font-medium text-white hover:bg-ink-700 active:scale-[0.98]"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {sorted.map((c, i) => (
            <m.div
              key={c.id}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: i * 0.04, ease: [0.16, 1, 0.3, 1] }}
              className="group flex flex-col overflow-hidden rounded-[20px] border border-blush-200 bg-white transition-all hover:border-blush-300 hover:shadow-[0_8px_24px_rgba(90,112,96,0.08)]"
            >
              <div className="relative h-[172px] overflow-hidden bg-blush-50">
                <img
                  src={c.img}
                  alt={c.title}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                  loading="lazy"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-ink-700 shadow-sm ring-1 ring-black/5">
                  {c.tag}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-[11px] font-medium tracking-wide text-ink-400">{c.meta}</p>
                <h3 className="mt-1.5 text-[16px] font-medium leading-tight tracking-tight text-ink-900">
                  {c.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-500">{c.description}</p>

                <div className="mt-4 flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-blush-100">
                    <div className="h-full rounded-full bg-sage-700" style={{ width: `${c.progress}%` }} />
                  </div>
                  <span className="font-mono text-xs font-medium text-ink-600">{c.progress}%</span>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-blush-100 pt-3">
                  <span className="text-xs text-ink-500">
                    {c.lessons} · {c.time} left
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-sage-700">
                    Continue <span className="transition-transform group-hover:translate-x-0.5">→</span>
                  </span>
                </div>
              </div>
            </m.div>
          ))}
        </div>
      )}


    </div>
  );
}
