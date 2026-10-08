// Card form — responsive 3-col at xl, 4-col at 2xl, fluid with w-full container
import { useState } from "react";
import { cn } from "@/lib/utils";
import { COURSES } from "@/modules/core/data/courses";
import { CourseCard } from "@/modules/features/courses/CoursesView/CourseCard";
import { CoursePeekDrawer } from "@/modules/features/courses/CoursePeekDrawer/CoursePeekDrawer";
import type { Course } from "@/modules/core/types";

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
