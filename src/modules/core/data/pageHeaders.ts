import type { PageMeta } from "@/modules/core/types";

/** Page header titles — pure data, no React. */
export const PAGE_HEADERS: Record<string, PageMeta> = {
  "Bloom Space": { title: "Bloom Space" },
  // Legacy alias — pre-rename sessions may still carry the old label.
  Dashboard: { title: "Bloom Space" },
  Courses: { title: "Courses" },
  Library: { title: "Library" },
  Assessments: { title: "Assessments" },
  Settings: { title: "Settings" },
};

/** Fallback keeps unknown routes readable instead of blank. */
export function getPageMeta(label: string): PageMeta {
  return PAGE_HEADERS[label] ?? { title: label };
}
