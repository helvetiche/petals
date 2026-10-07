"use client";

import * as m from "motion/react-m";
import { cn } from "@/lib/utils";
import { COURSES } from "@/modules/core/data/courses";

type Props = {
  isDark?: boolean;
  reduce: boolean | null;
  onExplore?: () => void;
};

export function ProfileSharedGardens({
  isDark = false,
  reduce,
  onExplore,
}: Props) {
  const enrolled = COURSES.slice(0, 2);

  return (
    <m.section
      aria-labelledby="profile-courses-title"
      initial={reduce ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-[20px] border border-blush-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-5"
    >
      <header className="flex min-h-9 items-center justify-between gap-4">
        <div className="flex min-w-0 flex-col justify-center">
          <h3
            id="profile-courses-title"
            className={cn(
              "text-[17px] font-medium leading-tight tracking-tight",
              isDark ? "text-white" : "text-ink-900",
            )}
          >
            Shared gardens
          </h3>
          <p className="mt-1 text-xs leading-none text-ink-500">
            {COURSES.length} shared with the community
          </p>
        </div>
        <button
          type="button"
          onClick={onExplore}
          className="inline-flex h-9 shrink-0 items-center px-1 text-xs font-medium leading-none text-sage-700 transition-colors hover:text-sage-800 active:scale-[0.98]"
        >
          View all
        </button>
      </header>
      <ul className="mt-4 flex flex-col gap-3">
        {enrolled.map((c) => (
          <li key={c.id}>
            <article
              aria-labelledby={`profile-course-${c.id}`}
              className="flex min-h-[80px] items-center gap-3.5 rounded-2xl border border-black/[0.06] bg-white p-3 transition-colors hover:border-black/10"
            >
              <img
                src={c.img}
                alt=""
                className="h-14 w-14 shrink-0 self-center rounded-xl object-cover"
                width={56}
                height={56}
                loading="lazy"
                decoding="async"
              />
              <div className="flex min-h-14 min-w-0 flex-1 flex-col justify-center">
                <p className="text-[11px] font-medium leading-none tracking-wide text-ink-400">
                  {c.meta} · {c.authorHandle}
                </p>
                <h4
                  id={`profile-course-${c.id}`}
                  className="mt-1.5 truncate text-sm font-medium leading-tight tracking-tight text-ink-900"
                >
                  {c.title}
                </h4>
                <div
                  role="progressbar"
                  aria-valuenow={c.progress ?? 0}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${c.title} progress ${c.progress ?? 0}%`}
                  className="mt-2 h-1.5 overflow-hidden rounded-full bg-blush-100"
                >
                  <div
                    className="h-full rounded-full bg-sage-700"
                    style={{ width: `${c.progress ?? 0}%` }}
                  />
                </div>
              </div>
              <span className="shrink-0 self-center font-mono text-xs font-medium leading-none text-ink-700">
                {c.progress ?? 0}%
              </span>
            </article>
          </li>
        ))}
      </ul>
    </m.section>
  );
}
