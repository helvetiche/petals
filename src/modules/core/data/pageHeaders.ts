import type { PageMeta } from "@/modules/core/types";

/** Page header copy — pure data, no React. */
export const PAGE_HEADERS: Record<string, PageMeta> = {
  "Bloom Space": {
    title: "Bloom Space",
    description: "A little room to grow, glow, and get back into it.",
  },
  // Legacy alias — pre-rename sessions may still carry the old label.
  Dashboard: {
    title: "Bloom Space",
    description: "A little room to grow, glow, and get back into it.",
  },
  Courses: {
    title: "Courses",
    description: "Pick a new adventure or keep following the old one.",
  },
  Library: {
    title: "Library",
    description: "A calm shelf of curious things, ready when you are.",
  },
  Assessments: {
    title: "Assessments",
    description: "A quick check-in on your blooming brain.",
  },
  Profile: {
    title: "Profile",
    description: "Your little learner card — level, streak, and shelf.",
  },
  Settings: {
    title: "Settings",
    description: "Make this little learning nook feel like yours.",
  },
};

/** Fallback keeps unknown routes readable instead of blank. */
export function getPageMeta(label: string): PageMeta {
  return (
    PAGE_HEADERS[label] ?? {
      title: label,
      description: "A fresh little corner to explore.",
    }
  );
}
