// Card form — responsive 3-col at xl, 4-col at 2xl, fluid with w-full container
import { MagnifyingGlass } from "@phosphor-icons/react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";
import { COURSES } from "@/modules/core/data/courses";
import type { Course } from "@/modules/core/types";

type Props = {
  filtered: Course[];
  reduce: boolean | null;
  setQuery: (v: string) => void;
  isDark: boolean;
};

export function CoursesGrid({ filtered, reduce, setQuery, isDark }: Props) {
  return (
    <div className="mt-10">
      <div className="flex items-baseline justify-between border-b border-blush-100 pb-3">
        <div>
          <h3
            className={cn(
              "text-[17px] font-medium tracking-tight",
              isDark ? "text-white" : "text-ink-900",
            )}
          >
            Your courses
          </h3>
          <p
            className={cn(
              "mt-1 text-xs",
              isDark ? "text-white/60" : "text-ink-500",
            )}
          >
            {COURSES.length} active this semester
          </p>
        </div>
        <span className="hidden text-xs text-ink-400 sm:inline">
          {filtered.length} of {COURSES.length}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-5 flex flex-col items-center rounded-[20px] border border-dashed border-blush-200 bg-white px-6 py-12 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blush-50 text-ink-400">
            <MagnifyingGlass size={18} />
          </div>
          <p className="mt-3 text-sm font-medium text-ink-900">
            No learning material found
          </p>
          <p className="mt-1 max-w-[32ch] text-sm leading-relaxed text-ink-500">
            Try “Biology”, “Math” or “Literature” — or clear the search.
          </p>
          <button
            onClick={() => setQuery("")}
            className="mt-4 rounded-full bg-sage-700 px-5 py-2 text-sm font-medium text-white hover:bg-sage-800 active:scale-[0.98]"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((c, i) => (
            <m.div
              key={c.id}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.4,
                delay: i * 0.04,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="group flex flex-col overflow-hidden rounded-[20px] border border-blush-200 bg-white transition-colors transition-shadow hover:border-blush-300 hover:shadow-[0_8px_24px_rgba(90,112,96,0.08)]"
            >
              <div className="relative h-[148px] overflow-hidden bg-blush-50">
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
              <div className="flex flex-1 flex-col p-4">
                <p className="text-[11px] font-medium tracking-wide text-ink-400">
                  {c.meta}
                </p>
                <h4 className="mt-1 text-[15px] font-medium leading-tight tracking-tight text-ink-900">
                  {c.title}
                </h4>
                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-500">
                  {c.description}
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-blush-100">
                    <div
                      className="h-full rounded-full bg-sage-700"
                      style={{ width: `${c.progress}%` }}
                    />
                  </div>
                  <span className="font-mono text-xs font-medium text-ink-600">
                    {c.progress}%
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-blush-100 pt-3">
                  <span className="text-xs text-ink-500">
                    {c.lessons} · {c.time}
                  </span>
                  <span className="text-xs font-medium text-sage-700">
                    Continue{" "}
                    <span className="transition-transform group-hover:translate-x-0.5">
                      →
                    </span>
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
