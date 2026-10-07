// Reading this as: the shared-garden catalog — anyone can share, anyone can practice. Calm minimalist language, editorial whitespace + Tailwind + restrained motion.
import { useState } from "react";
import { useCourseFilter } from "@/modules/hooks/useCourses";
import { CoursePeekDrawer } from "../CoursePeekDrawer/CoursePeekDrawer";
import { CourseCard } from "./CourseCard";
import { CoursesToolbar } from "./CoursesToolbar";
import type { Course } from "@/modules/core/types";

type Props = {
  isDark?: boolean;
  reduce: boolean | null;
  setActiveNav?: (v: string) => void;
};

export function CoursesView({ reduce }: Props) {
  const { query, setQuery, category, setCategory, sorted, total } =
    useCourseFilter();
  const [peekCourse, setPeekCourse] = useState<Course | null>(null);

  return (
    <div className="w-full">
      <CoursesToolbar
        query={query}
        setQuery={setQuery}
        category={category}
        setCategory={setCategory}
        shown={sorted.length}
        total={total}
        reduce={reduce}
      />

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
            <CourseCard
              key={c.id}
              course={c}
              index={i}
              reduce={reduce}
              onPeek={setPeekCourse}
            />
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
