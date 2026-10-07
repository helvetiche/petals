import { ProgressBar } from "@/modules/ui/primitives/ProgressBar";
import { courseImageAvifSrcSet } from "@/modules/features/courses/courseImage";
import { CourseSyllabus } from "./CourseSyllabus";
import { CourseSidebar } from "./CourseSidebar";
import type { Course } from "@/modules/core/types";

export function CoursePeekBody({ course }: { course: Course }) {
  const completedUnits = course.modules.filter((m) => m.progress >= 100).length;

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="flex min-w-0 flex-col gap-7">
        <figure className="relative h-[188px] overflow-hidden rounded-[16px] bg-blush-50 lg:h-[260px]">
          <picture className="contents">
            <source
              type="image/avif"
              srcSet={courseImageAvifSrcSet(course.img)}
              sizes="(min-width: 1280px) 45vw, (min-width: 1024px) 50vw, (min-width: 640px) 70vw, 100vw"
            />
            <img
              src={course.img}
              alt={course.title}
              className="h-full w-full object-cover"
              width={1200}
              height={600}
              decoding="async"
            />
          </picture>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-900/75 to-transparent p-4 pt-10">
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-medium text-ink-700 ring-1 ring-black/5">
                {course.tag}
              </span>
              <span className="font-mono text-[12px] font-medium text-white">
                {course.progress}%
              </span>
            </div>
          </div>
        </figure>

        <section aria-label="About this garden">
          <p className="max-w-[65ch] text-[13.5px] font-light leading-relaxed text-ink-600">
            {course.description}
          </p>
          <div className="mt-4 max-w-[65ch]">
            <ProgressBar
              value={course.progress}
              size="sm"
              aria-label={`${course.title} progress`}
            />
            <p className="mt-2 text-[11px] text-ink-400">
              {completedUnits} of {course.modules.length} units complete ·{" "}
              {course.forks} regrows
            </p>
          </div>
        </section>

        <CourseSyllabus modules={course.modules} />
      </div>

      <CourseSidebar course={course} />
    </div>
  );
}
