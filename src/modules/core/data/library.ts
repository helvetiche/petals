import type { LibraryCategory, LibraryResource } from "@/modules/core/types";

export const LIBRARY_CATEGORIES = [
  "All",
  "Biology",
  "Mathematics",
  "Literature",
  "Study skills",
] as const satisfies readonly LibraryCategory[];

// Sample learning content for the Library prototype.
export const LIBRARY_RESOURCES: readonly LibraryResource[] = [
  {
    id: "cell-structure-notes",
    title: "Cell Structure & Function",
    subject: "Biology",
    format: "Study notes",
    source: "@amara.learns",
    length: "24 min",
    image:
      "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1400&q=85",
    summary: "Cell membranes, organelles, and transport systems in one guide.",
    progress: 68,
    progressLabel: "8 of 12 sections",
  },
  {
    id: "genetics-reference",
    title: "Mendelian Genetics Reference",
    subject: "Biology",
    format: "Reference guide",
    source: "@daniel.wu",
    length: "18 min",
    image:
      "https://images.unsplash.com/photo-1530026405186-ed1f139313f8?auto=format&fit=crop&w=700&q=85",
    summary: "A quick reference for inheritance patterns and Punnett squares.",
  },
  {
    id: "poetry-close-reading",
    title: "Poetry Close Reading Pack",
    subject: "Literature",
    format: "Reading",
    source: "@sofia.reads",
    length: "6 poems",
    image:
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=700&q=85",
    summary: "Six short poems with prompts for imagery, meter, and voice.",
  },
  {
    id: "yellow-wallpaper-annotated",
    title: "The Yellow Wallpaper: Annotated Edition",
    subject: "Literature",
    format: "Reading",
    source: "@open.shelf",
    length: "18 min",
    image:
      "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=700&q=85",
    summary: "A clean reading copy with context for narration and symbolism.",
  },
  {
    id: "quadratics-formula-sheet",
    title: "Quadratic Equations Formula Sheet",
    subject: "Mathematics",
    format: "Study notes",
    source: "@chen.wei",
    length: "6 min",
    image:
      "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=700&q=85",
    summary: "Key formulas, common patterns, and worked examples.",
  },
  {
    id: "calculus-revision-map",
    title: "Calculus Foundations Revision Map",
    subject: "Mathematics",
    format: "Reference guide",
    source: "@chen.wei",
    length: "14 sections",
    image:
      "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=700&q=85",
    summary: "A compact path through limits, derivatives, and applications.",
  },
  {
    id: "essay-planning-workbook",
    title: "Essay Planning Workbook",
    subject: "Study skills",
    format: "Workbook",
    source: "@garden",
    length: "32 min",
    image:
      "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=700&q=85",
    summary: "Turn a prompt into a clear outline before the first draft.",
  },
];

export const CURRENT_LIBRARY_RESOURCE = LIBRARY_RESOURCES[0];
