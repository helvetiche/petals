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

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return COURSES.filter((c: Course) => {
      const matchesSearch = [c.title, c.meta, c.description].join(" ").toLowerCase().includes(q);
      const matchesCat = category === "All" || c.meta.toLowerCase().includes(category.toLowerCase());
      return matchesSearch && matchesCat;
    });
  }, [query, category]);

  const sorted = useMemo(() => [...filtered].sort((a, b) => b.progress - a.progress), [filtered]);

  const featured = useMemo(() => sorted[0] ?? COURSES[0], [sorted]);

  return {
    query,
    setQuery,
    category,
    setCategory,
    filtered,
    sorted,
    featured,
    total: COURSES.length,
    allCourses: COURSES,
  };
}

/**
 * Simple query-only filter (used by Dashboard).
 */
export function useDashboardCourseFilter() {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return COURSES.filter((c) =>
      [c.title, c.meta, c.description, c.tag].join(" ").toLowerCase().includes(q)
    );
  }, [query]);

  const activeFilter = useMemo(() => {
    if (query === "") return "All";
    const found = ["Biology", "Mathematics", "Literature"].find((f) => query.toLowerCase() === f.toLowerCase());
    return found ?? "Custom";
  }, [query]);

  return { query, setQuery, filtered, activeFilter };
}
