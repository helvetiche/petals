import { Dna, Calculator, BookOpen } from "@phosphor-icons/react";
import type { Course } from "@/modules/core/types";

export const COURSES: Course[] = [
  {
    id: 1,
    title: "Cell Structure & Function",
    meta: "Biology",
    progress: 68,
    tag: "In progress",
    img: "/courses/course-cell-structure.jpg",
    icon: Dna,
    iconWrap: "bg-sage-50 text-sage-700 ring-sage-100",
    description:
      "Visual guide through ER, Golgi and vesicles — with your bookmarked diagrams and past-paper practice.",
    author: "Amara Sato",
    authorHandle: "@amara.learns",
    forks: 18,
    rating: 5,
    reviews: 62,
    modules: [
      {
        id: 101,
        title: "The cell as a factory",
        detail: "Organelles, membranes and why compartmentalisation matters.",

        progress: 100,
        kind: "Lesson",
      },
      {
        id: 102,
        title: "Microscopy lab",
        detail: "Slide prep, staining and reading a prepared onion cell.",

        progress: 100,
        kind: "Practice",
      },
      {
        id: 103,
        title: "Protein folding & trafficking",
        detail: "Ribosomes, ER and the signal peptide that starts export.",

        progress: 100,
        kind: "Lesson",
      },
      {
        id: 104,
        title: "Golgi, vesicles and secretion",
        detail: "Packaging, labelling and the journey out of the cell.",

        progress: 40,
        kind: "Reading",
      },
      {
        id: 105,
        title: "Mitochondria & ATP",
        detail: "Inner membrane, the gradient, and past-paper drill.",

        progress: 0,
        kind: "Quiz",
      },
    ],
    resources: [
      {
        id: 201,
        title: "Organelle quick-reference sheet",
        format: "PDF",
        size: "1.2 MB",
      },
      {
        id: 202,
        title: "Unit 3 — ER & Golgi slides",
        format: "Slides",
        size: "8.4 MB",
      },
      {
        id: 203,
        title: "Microscopy practice set",
        format: "Dataset",
        size: "640 KB",
      },
    ],
  },
  {
    id: 2,
    title: "Quadratic Equations",
    meta: "Mathematics",
    progress: 42,
    tag: "New",
    img: "/courses/course-quadratic-equations.jpg",
    icon: Calculator,
    iconWrap: "bg-blush-50 text-ink-700 ring-blush-200",
    description:
      "Factor intuitively — split the middle term, complete the square, and check with quick drills.",
    author: "Chen Wei",
    authorHandle: "@chen.wei",
    forks: 11,
    rating: 4,
    reviews: 44,
    modules: [
      {
        id: 111,
        title: "Factoring by grouping",
        detail: "Split the middle term and re-group until it collapses.",

        progress: 100,
        kind: "Lesson",
      },
      {
        id: 112,
        title: "Completing the square",
        detail: "Turning any quadratic into a perfect square plus a constant.",

        progress: 100,
        kind: "Lesson",
      },
      {
        id: 113,
        title: "The quadratic formula",
        detail: "Where it comes from, and when it beats factoring.",

        progress: 50,
        kind: "Reading",
      },
      {
        id: 114,
        title: "Roots and graphs",
        detail: "Discriminants, x-intercepts and sketching the parabola.",

        progress: 0,
        kind: "Practice",
      },
      {
        id: 115,
        title: "Word problems",
        detail: "Translate real scenarios into a, b and c — then solve.",

        progress: 0,
        kind: "Quiz",
      },
    ],
    resources: [
      {
        id: 211,
        title: "12 worked examples",
        format: "Notes",
        size: "2.0 MB",
      },
      {
        id: 212,
        title: "Graphing drill pack",
        format: "Dataset",
        size: "410 KB",
      },
      {
        id: 213,
        title: "Unit 2 slides — completing the square",
        format: "Slides",
        size: "6.1 MB",
      },
    ],
  },
  {
    id: 3,
    title: "Narrative Writing Lab",
    meta: "Literature",
    progress: 91,
    tag: "Almost done",
    img: "/courses/course-narrative-writing.jpg",
    icon: BookOpen,
    iconWrap: "bg-sage-50 text-sage-700 ring-sage-100",
    description:
      "Unpack unreliable narration in The Yellow Wallpaper and shape your thesis with evidence prompts.",
    author: "Sofia Alvarez",
    authorHandle: "@sofia.reads",
    forks: 9,
    rating: 5,
    reviews: 31,
    modules: [
      {
        id: 121,
        title: "Voice, focalisation and distance",
        detail: "Who is telling, and how close are we to them?",

        progress: 100,
        kind: "Lesson",
      },
      {
        id: 122,
        title: "Reading unreliable narrators",
        detail: "The Yellow Wallpaper — where the gap opens up.",

        progress: 100,
        kind: "Reading",
      },
      {
        id: 123,
        title: "Building an evidence ladder",
        detail: "Quote, paraphrase, analyse — in that order, every time.",

        progress: 100,
        kind: "Lesson",
      },
      {
        id: 124,
        title: "Thesis workshop",
        detail: "Draft three claims, then defend the strongest one.",

        progress: 100,
        kind: "Practice",
      },
      {
        id: 125,
        title: "Final portfolio",
        detail: "2,000-word close reading with a working thesis.",

        progress: 50,
        kind: "Quiz",
      },
    ],
    resources: [
      {
        id: 221,
        title: "Annotated Yellow Wallpaper extract",
        format: "PDF",
        size: "980 KB",
      },
      {
        id: 222,
        title: "Evidence ladder — worked examples",
        format: "Notes",
        size: "1.6 MB",
      },
      {
        id: 223,
        title: "Thesis statement worksheet",
        format: "PDF",
        size: "320 KB",
      },
    ],
  },
  {
    id: 4,
    title: "Genetics & Inheritance",
    meta: "Biology",
    progress: 24,
    tag: "New",
    img: "/courses/course-genetics-inheritance.jpg",
    icon: Dna,
    iconWrap: "bg-sage-50 text-sage-700 ring-sage-100",
    description:
      "Mendel to modern sequencing — Punnett squares, pedigrees, and real case studies.",
    author: "Daniel Wu",
    authorHandle: "@daniel.wu",
    forks: 14,
    rating: 4,
    reviews: 27,
    modules: [
      {
        id: 131,
        title: "Mendel's laws",
        detail: "Dominance, segregation and independent assortment.",

        progress: 100,
        kind: "Lesson",
      },
      {
        id: 132,
        title: "Punnett squares",
        detail: "Single, dihybrid, and reading the ratios out loud.",

        progress: 60,
        kind: "Practice",
      },
      {
        id: 133,
        title: "Pedigree analysis",
        detail: "Tracing a trait through three generations.",

        progress: 0,
        kind: "Lesson",
      },
      {
        id: 134,
        title: "Non-Mendelian inheritance",
        detail: "Incomplete dominance, codominance and sex linkage.",

        progress: 0,
        kind: "Reading",
      },
      {
        id: 135,
        title: "Sequencing case study",
        detail: "From a family genome to a diagnosis.",

        progress: 0,
        kind: "Quiz",
      },
    ],
    resources: [
      {
        id: 241,
        title: "Pedigree templates",
        format: "PDF",
        size: "540 KB",
      },
      {
        id: 242,
        title: "Punnett square drill set",
        format: "Dataset",
        size: "1.1 MB",
      },
      {
        id: 243,
        title: "Unit 1 slides — Mendel's laws",
        format: "Slides",
        size: "7.3 MB",
      },
    ],
  },
  {
    id: 5,
    title: "Calculus Foundations",
    meta: "Mathematics",
    progress: 56,
    tag: "In progress",
    img: "/courses/course-calculus-foundations.jpg",
    icon: Calculator,
    iconWrap: "bg-blush-50 text-ink-700 ring-blush-200",
    description:
      "Limits and derivatives made visual — motion, slopes, and the intuition behind the notation.",
    author: "Chen Wei",
    authorHandle: "@chen.wei",
    forks: 7,
    rating: 4,
    reviews: 19,
    modules: [
      {
        id: 141,
        title: "Limits, intuitively",
        detail: "The idea before the ε–δ notation.",

        progress: 100,
        kind: "Lesson",
      },
      {
        id: 142,
        title: "Derivative as a slope",
        detail: "Secant lines converging on the tangent.",

        progress: 100,
        kind: "Lesson",
      },
      {
        id: 143,
        title: "The power, product and chain rules",
        detail: "Three rules that cover most first-year problems.",

        progress: 80,
        kind: "Lesson",
      },
      {
        id: 144,
        title: "Optimisation problems",
        detail: "Setting a derivative to zero and checking the endpoints.",

        progress: 0,
        kind: "Practice",
      },
      {
        id: 145,
        title: "Applied problem set",
        detail: "Motion, related rates, and a past-paper under time.",

        progress: 0,
        kind: "Quiz",
      },
    ],
    resources: [
      {
        id: 251,
        title: "Differentiation formula sheet",
        format: "Notes",
        size: "720 KB",
      },
      {
        id: 252,
        title: "Graphical limits set",
        format: "Dataset",
        size: "2.4 MB",
      },
      {
        id: 253,
        title: "Unit 3 slides — the chain rule",
        format: "Slides",
        size: "5.8 MB",
      },
    ],
  },
  {
    id: 6,
    title: "Poetry & Close Reading",
    meta: "Literature",
    progress: 12,
    tag: "New",
    img: "/courses/course-poetry-close-reading.jpg",
    icon: BookOpen,
    iconWrap: "bg-sage-50 text-sage-700 ring-sage-100",
    description:
      "Six poems, six lenses — imagery, meter, and voice with guided annotations.",
    author: "Sofia Alvarez",
    authorHandle: "@sofia.reads",
    forks: 5,
    rating: 5,
    reviews: 24,
    modules: [
      {
        id: 161,
        title: "Imagery & the senses",
        detail: "What a poem asks you to see, hear and feel.",

        progress: 100,
        kind: "Lesson",
      },
      {
        id: 162,
        title: "Scansion without fear",
        detail: "Metre, foot and the difference between stress and accent.",

        progress: 30,
        kind: "Practice",
      },
      {
        id: 163,
        title: "Voice & tone",
        detail: "Who is speaking, to whom, and with what pressure.",

        progress: 0,
        kind: "Reading",
      },
      {
        id: 164,
        title: "Annotating a full poem",
        detail: "Line by line, with a claim at the end of each stanza.",

        progress: 0,
        kind: "Lesson",
      },
      {
        id: 165,
        title: "Comparative response",
        detail: "Two poems, one argument, evidence for both.",

        progress: 0,
        kind: "Quiz",
      },
    ],
    resources: [
      {
        id: 261,
        title: "The six-poem reading list",
        format: "PDF",
        size: "860 KB",
      },
      {
        id: 262,
        title: "Scansion notation guide",
        format: "Notes",
        size: "1.4 MB",
      },
      {
        id: 263,
        title: "Unit 1 slides — imagery",
        format: "Slides",
        size: "6.7 MB",
      },
    ],
  },
];
