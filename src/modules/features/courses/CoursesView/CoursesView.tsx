// Reading this as: the shared-garden catalog — anyone can share, anyone can practice. Calm minimalist language, editorial whitespace + Tailwind + restrained motion.
"use client";
import { useState } from "react";
import {
  ArrowUpRight,
  CaretDown,
  FunnelSimple,
  MagnifyingGlass,
  UserCircle,
  X,
} from "@phosphor-icons/react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";
import { useCourseFilter } from "@/modules/hooks/useCourses";
import { ButterflyRating } from "@/modules/ui/primitives/ButterflyRating";
import { CoursePeekDrawer } from "../CoursePeekDrawer/CoursePeekDrawer";
import type { Course } from "@/modules/core/types";

function courseImageAvifSrcSet(src: string): string {
  const base = src.replace(/\.jpg$/, "");
  return `${base}-360.avif 360w, ${base}-600.avif 600w`;
}

type Props = {
  isDark?: boolean;
  reduce: boolean | null;
  setActiveNav?: (v: string) => void;
};

export function CoursesView({ reduce }: Props) {
  const { query, setQuery, category, setCategory, sorted, total } =
    useCourseFilter();
  const categories = ["All", "Biology", "Mathematics", "Literature"] as const;
  const [catOpen, setCatOpen] = useState(false);
  const [peekCourse, setPeekCourse] = useState<Course | null>(null);

  return (
    <div className="w-full">
      {/* ── Toolbar — minimalist filter as button + dropdown ── */}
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
            {/* Filter — button triggers custom dropdown */}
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
                      reduce
                        ? { opacity: 0 }
                        : { opacity: 0, y: 8, scale: 0.96 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={
                      reduce
                        ? { opacity: 0 }
                        : { opacity: 0, y: 8, scale: 0.96 }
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
                      {categories.map((cat) => {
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
                        {sorted.length} of {total} gardens
                      </p>
                    </div>
                  </m.div>
                )}
              </AnimatePresence>
            </div>

            <span className="hidden text-xs font-light tracking-wide text-ink-400 sm:inline">
              {sorted.length} / {total}
            </span>
          </div>
        </div>

        {/* Count on mobile — subtle */}
        <p className="mt-3 text-xs font-light tracking-wide text-ink-400 sm:hidden">
          {sorted.length} of {total} gardens · {category}
        </p>
      </m.div>

      {/* ── Card grid: responsive — 3 cols at lg, 4 at 2xl, fluid with w-full container ── */}
      {sorted.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-black/10 bg-white px-6 py-16 text-center">
          <p className="text-sm font-medium tracking-[-0.01em] text-ink-900">
            No gardens match
          </p>
          <p className="mx-auto mt-1 max-w-[32ch] text-sm font-light leading-relaxed text-ink-500">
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
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {sorted.map((c, i) => (
            <m.div
              key={c.id}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.4,
                delay: i * 0.04,
                ease: [0.16, 1, 0.3, 1],
              }}
              onClick={() => setPeekCourse(c)}
              className="group flex cursor-pointer flex-col overflow-hidden rounded-[20px] border border-black/[0.06] bg-white transition-colors transition-shadow hover:border-black/10 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
            >
              <div className="relative h-[172px] overflow-hidden bg-blush-50">
                <picture className="contents">
                  <source
                    type="image/avif"
                    srcSet={courseImageAvifSrcSet(c.img)}
                    sizes="(min-width: 1280px) 30vw, (min-width: 640px) 50vw, 100vw"
                  />
                  <img
                    src={c.img}
                    alt={c.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
                    width={600}
                    height={400}
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
                <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-ink-700 shadow-sm ring-1 ring-black/5">
                  {c.tag}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-[11px] font-medium tracking-wide text-ink-400">
                  {c.meta}
                </p>
                <h3 className="mt-1.5 text-[16px] font-medium leading-tight tracking-tight text-ink-900">
                  {c.title}
                </h3>
                <p className="mt-3 line-clamp-2 text-sm font-light leading-relaxed text-ink-500">
                  {c.description}
                </p>

                <div className="mt-auto pt-4">
                  <span className="inline-flex min-w-0 items-center gap-2">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-sage-50 text-sage-700 ring-1 ring-sage-100">
                      <UserCircle size={15} weight="fill" aria-hidden="true" />
                    </span>
                    <span className="truncate text-xs font-medium text-ink-700">
                      {c.author}
                    </span>
                  </span>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                    <span className="flex flex-col items-start gap-1">
                      <ButterflyRating rating={c.rating} className="shrink-0" />
                      <span className="text-[10px] leading-none text-ink-500">
                        {c.reviews} {c.reviews === 1 ? "review" : "reviews"} ·{" "}
                        {c.forks} regrows
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPeekCourse(c);
                      }}
                      aria-label={`Peek inside ${c.title}`}
                      className="ml-auto inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-sage-50 px-3 text-[11px] font-medium text-sage-700 ring-1 ring-sage-100 transition-colors group-hover:bg-sage-100"
                    >
                      Peek inside
                      <ArrowUpRight
                        size={12}
                        weight="bold"
                        className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </button>
                  </div>
                </div>
              </div>
            </m.div>
          ))}
        </div>
      )}

      <CoursePeekDrawer
        course={peekCourse}
        onClose={() => setPeekCourse(null)}
      />
    </div>
  );
}
