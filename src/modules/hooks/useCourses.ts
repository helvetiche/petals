import { useState } from "react";
import { COURSES } from "@/modules/core/data/courses";
import type { Course } from "@/modules/core/types";

export type CourseFilterOptions = {
  query: string;
  category: string; // "All" | subject
};

export function useCourseFilter(initialQuery = "", initialCategory = "All") {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);

  const q = query.toLowerCase();
  const filtered = COURSES.filter((c: Course) => {
    const matchesSearch = [c.title, c.meta, c.description]
      .join(" ")
      .toLowerCase()
      .includes(q);
    const matchesCat =
      category === "All" ||
      c.meta.toLowerCase().includes(category.toLowerCase());
    return matchesSearch && matchesCat;
  });

  const sorted = filtered.toSorted((a, b) => b.progress - a.progress);

  const featured = sorted[0] ?? COURSES[0];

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

  const q = query.toLowerCase();
  const filtered = COURSES.filter((c) =>
    [c.title, c.meta, c.description, c.tag].join(" ").toLowerCase().includes(q),
  );

  const activeFilter = (() => {
    if (query === "") return "All";
    const found = ["Biology", "Mathematics", "Literature"].find(
      (f) => query.toLowerCase() === f.toLowerCase(),
    );
    return found ?? "Custom";
  })();

  return { query, setQuery, filtered, activeFilter };
}
