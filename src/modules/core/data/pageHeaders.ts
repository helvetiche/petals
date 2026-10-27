import type { PageMeta } from "@/modules/core/types";

/** Page header copy — pure data, no React. */
export const PAGE_HEADERS: Record<string, PageMeta> = {
  Garden: {
    title: "Garden",
    description: "A garden of knowledge — share, regrow, and learn together.",
  },
  // Legacy aliases — pre-rename sessions may still carry old labels.
  "Bloom Space": {
    title: "Garden",
    description: "A garden of knowledge — share, regrow, and learn together.",
  },
  Dashboard: {
    title: "Garden",
    description: "A garden of knowledge — share, regrow, and learn together.",
  },
  Explore: {
    title: "Explore",
    description:
      "Gardens shared by learners, for learners. Pick one to practice.",
  },
  Courses: {
    title: "Explore",
    description:
      "Gardens shared by learners, for learners. Pick one to practice.",
  },
  Library: {
    title: "My Shelf",
    description: "Your saved shelf — gardens you starred and files you kept.",
  },
  "My Shelf": {
    title: "My Shelf",
    description: "Your saved shelf — gardens you starred and files you kept.",
  },
  Profile: {
    title: "Profile",
    description: "Your contributor card — shared gardens, regrows, and shelf.",
  },
  Settings: {
    title: "Settings",
    description: "Make this little garden feel like yours.",
  },
  Builder: {
    title: "Builder",
    description:
      "Grow a quiz slide by slide — choice, short answer, essays, lists, ordering and more.",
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
