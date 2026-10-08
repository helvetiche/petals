import { memo } from "react";
import type { KeyboardEvent } from "react";
import { ArrowUpRight, UserCircle } from "@phosphor-icons/react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";
import { ButterflyRating } from "@/modules/ui/primitives/ButterflyRating";
import { courseImageAvifSrcSet } from "@/modules/features/courses/courseImage";
import type { Course } from "@/modules/core/types";

type Props = {
  course: Course;
  index: number;
  reduce: boolean | null;
  onPeek: (c: Course) => void;
  /** "catalog" preserves CoursesView styling, "dashboard" preserves CoursesGrid styling. */
  variant?: "catalog" | "dashboard";
};

function CourseCardInner({
  course: c,
  index: i,
  reduce,
  onPeek,
  variant = "catalog",
}: Props) {
  const isDashboard = variant === "dashboard";

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    // Ignore key events bubbled from the inner "Peek inside" button.
    if (e.target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onPeek(c);
    }
  };

  return (
    <m.article
      initial={reduce ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: isDashboard ? 0.15 : 0.2 }}
      transition={{
        duration: 0.4,
        delay: i * 0.04,
        ease: [0.16, 1, 0.3, 1],
      }}
      onClick={() => onPeek(c)}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-label={`Open details for ${c.title}`}
      className={cn(
        "group flex cursor-pointer flex-col overflow-hidden rounded-[20px] border bg-white transition-colors transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-300 focus-visible:ring-offset-2",
        isDashboard
          ? "border-blush-200 hover:border-blush-300 hover:shadow-[0_8px_24px_rgba(90,112,96,0.08)]"
          : "border-black/[0.06] hover:border-black/10 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)]",
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden bg-blush-50",
          isDashboard ? "h-[148px]" : "h-[172px]",
        )}
      >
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
      <div className={cn("flex flex-1 flex-col", isDashboard ? "p-4" : "p-5")}>
        <p className="text-[11px] font-medium tracking-wide text-ink-400">
          {c.meta}
        </p>
        {isDashboard ? (
          <h4 className="mt-1 text-[15px] font-medium leading-tight tracking-tight text-ink-900">
            {c.title}
          </h4>
        ) : (
          <h3 className="mt-1.5 text-[16px] font-medium leading-tight tracking-tight text-ink-900">
            {c.title}
          </h3>
        )}
        <p
          className={cn(
            "line-clamp-2 text-sm leading-relaxed text-ink-500",
            isDashboard ? "mt-2.5" : "mt-3 font-light",
          )}
        >
          {c.description}
        </p>

        <div className="mt-auto pt-4">
          <span className="inline-flex min-w-0 items-center gap-2">
            <span
              className={cn(
                "flex shrink-0 items-center justify-center rounded-full bg-sage-50 text-sage-700 ring-1 ring-sage-100",
                isDashboard ? "size-6" : "size-7",
              )}
            >
              <UserCircle
                size={isDashboard ? 14 : 15}
                weight="fill"
                aria-hidden="true"
              />
            </span>
            <span className="truncate text-xs font-medium text-ink-700">
              {isDashboard ? `${c.author} · ${c.authorHandle}` : c.author}
            </span>
          </span>
          <div
            className={cn(
              "mt-3 flex flex-wrap items-center justify-between gap-y-2",
              isDashboard ? "gap-x-2" : "gap-x-3",
            )}
          >
            <span className="flex flex-col items-start gap-1">
              <ButterflyRating rating={c.rating} className="shrink-0" />
              <span className="text-[10px] leading-none text-ink-500">
                {c.reviews} {c.reviews === 1 ? "review" : "reviews"} · {c.forks}{" "}
                regrows
              </span>
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPeek(c);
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
    </m.article>
  );
}

export const CourseCard = memo(CourseCardInner);
