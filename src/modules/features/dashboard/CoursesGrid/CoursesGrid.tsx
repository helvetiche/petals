// Card form — responsive 3-col at xl, fluid with w-full container
import { useState } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { COURSES } from "@/modules/core/data/courses";
import { CourseCard } from "@/modules/features/courses/CoursesView/CourseCard";
import { CoursePeekDrawer } from "@/modules/features/courses/CoursePeekDrawer/CoursePeekDrawer";
import type { Course } from "@/modules/core/types";

type Props = {
  reduce: boolean | null;
  isDark: boolean;
  onViewAll?: () => void;
};

export function CoursesGrid({ reduce, isDark, onViewAll }: Props) {
  const [peekCourse, setPeekCourse] = useState<Course | null>(null);
  // The dashboard is a highlight reel; Explore owns the full catalog.
  const featured = COURSES.slice(0, 6);

  return (
    <div className="mt-8 [contain-intrinsic-size:auto_720px] [content-visibility:auto]">
      <div className="flex items-baseline justify-between pb-3">
        <div>
          <h3
            className={cn(
              "text-[17px] font-medium tracking-tight",
              isDark ? "text-white" : "text-ink-900",
            )}
          >
            Gardens to explore
          </h3>
          <p
            className={cn(
              "mt-1 text-xs",
              isDark ? "text-white/60" : "text-ink-500",
            )}
          >
            A few from the community
          </p>
        </div>
        {onViewAll ? (
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-sage-700 transition hover:text-sage-800"
          >
            View all
            <ArrowRight size={12} weight="bold" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {featured.map((c, i) => (
          <CourseCard
            key={c.id}
            course={c}
            index={i}
            reduce={reduce}
            onPeek={setPeekCourse}
            variant="dashboard"
          />
        ))}
      </div>

      <CoursePeekDrawer
        course={peekCourse}
        onClose={() => setPeekCourse(null)}
      />
    </div>
  );
}
