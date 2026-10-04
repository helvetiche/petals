// Card form — responsive 3-col at xl, 4-col at 2xl, fluid with w-full container
import { useState } from "react";
import { ArrowUpRight, UserCircle } from "@phosphor-icons/react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";
import { COURSES } from "@/modules/core/data/courses";
import { ButterflyRating } from "@/modules/ui/primitives/ButterflyRating";
import { CoursePeekDrawer } from "@/modules/features/courses/CoursePeekDrawer/CoursePeekDrawer";
import type { Course } from "@/modules/core/types";

function courseImageAvifSrcSet(src: string): string {
  const base = src.replace(/\.jpg$/, "");
  return `${base}-360.avif 360w, ${base}-600.avif 600w`;
}

type Props = {
  reduce: boolean | null;
  isDark: boolean;
};

export function CoursesGrid({ reduce, isDark }: Props) {
  const [peekCourse, setPeekCourse] = useState<Course | null>(null);

  return (
    <div className="mt-10 [contain-intrinsic-size:auto_720px] [content-visibility:auto]">
      <div className="flex items-baseline justify-between border-b border-blush-100 pb-3">
        <div>
          <h3
            className={cn(
              "text-[17px] font-medium tracking-tight",
              isDark ? "text-white" : "text-ink-900",
            )}
          >
            Your gardens
          </h3>
          <p
            className={cn(
              "mt-1 text-xs",
              isDark ? "text-white/60" : "text-ink-500",
            )}
          >
            {COURSES.length} shared by the community
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {COURSES.map((c, i) => (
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
            onClick={() => setPeekCourse(c)}
            className="group flex cursor-pointer flex-col overflow-hidden rounded-[20px] border border-blush-200 bg-white transition-colors transition-shadow hover:border-blush-300 hover:shadow-[0_8px_24px_rgba(90,112,96,0.08)]"
          >
            <div className="relative h-[148px] overflow-hidden bg-blush-50">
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
            <div className="flex flex-1 flex-col p-4">
              <p className="text-[11px] font-medium tracking-wide text-ink-400">
                {c.meta}
              </p>
              <h4 className="mt-1 text-[15px] font-medium leading-tight tracking-tight text-ink-900">
                {c.title}
              </h4>
              <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-ink-500">
                {c.description}
              </p>
              <div className="mt-auto pt-4">
                <span className="inline-flex min-w-0 items-center gap-2">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-sage-50 text-sage-700 ring-1 ring-sage-100">
                    <UserCircle size={14} weight="fill" aria-hidden="true" />
                  </span>
                  <span className="truncate text-xs font-medium text-ink-700">
                    {c.author} · {c.authorHandle}
                  </span>
                </span>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-2">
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

      <CoursePeekDrawer
        course={peekCourse}
        onClose={() => setPeekCourse(null)}
      />
    </div>
  );
}
