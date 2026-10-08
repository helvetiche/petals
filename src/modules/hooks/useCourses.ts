import { useMemo, useState } from "react";
import { COURSES } from "@/modules/core/data/courses";
import type { Course } from "@/modules/core/types";

export type CourseFilterOptions = {
  query: string;
  category: string; // "All" | subject
};

export function useCourseFilter(initialQuery = "", initialCategory = "All") {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);

  const sorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    const cat = category.trim().toLowerCase();
    const filtered = COURSES.filter((c: Course) => {
      const matchesSearch =
        q.length === 0 ||
        [c.title, c.meta, c.description].join(" ").toLowerCase().includes(q);
      const matchesCat = cat === "all" || c.meta.toLowerCase().includes(cat);
      return matchesSearch && matchesCat;
    });

    return filtered.toSorted((a, b) => b.progress - a.progress);
  }, [query, category]);

  return {
    query,
    setQuery,
    category,
    setCategory,
    sorted,
    total: COURSES.length,
  };
}
