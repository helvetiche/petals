"use client";
import { useState, useEffect } from "react";
import { LazyMotion, domAnimation, AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import {
  House,
  Books,
  BookmarkSimple,
  ClipboardText,
  GearSix,
  MagnifyingGlass,
  Bell,
  Play,
  List,
  X,
  PencilSimple,
  GraduationCap,
  Dna,
  Calculator,
  BookOpen,
  CaretDown,
  FunnelSimple,
  Check,
  Star,
  Fire,
  ChartBar,
  TrendUp,
  Palette,
  PaintRoller,
  ArrowCounterClockwise,
  Clock,
  ArrowRight,
  Sparkle,
  Users,
  Eye,
} from "@phosphor-icons/react";

const courses = [
  {
    id: 1,
    title: "Cell Structure & Function",
    meta: "Biology · 12 lessons",
    progress: 68,
    lessons: "8/12",
    time: "4.2h left",
    tag: "In progress",
    img: "https://picsum.photos/seed/biology-cells/600/400",
    icon: Dna,
    iconWrap: "bg-sage-50 text-sage-700 ring-sage-100",
    description: "Visual guide through ER, Golgi and vesicles — with your bookmarked diagrams and past-paper practice.",
    instructor: "Ms. Hart",
    level: "Core",
    students: 124,
  },
  {
    id: 2,
    title: "Quadratic Equations",
    meta: "Mathematics · 9 lessons",
    progress: 42,
    lessons: "4/9",
    time: "6h left",
    tag: "New",
    img: "https://picsum.photos/seed/math-quad/600/400",
    icon: Calculator,
    iconWrap: "bg-blush-50 text-ink-700 ring-blush-200",
    description: "Factor intuitively — split the middle term, complete the square, and check with quick drills.",
    instructor: "Mr. Chen",
    level: "Core",
    students: 98,
  },
  {
    id: 3,
    title: "Narrative Writing Lab",
    meta: "Literature · 8 lessons",
    progress: 91,
    lessons: "7/8",
    time: "0.5h left",
    tag: "Almost done",
    img: "https://picsum.photos/seed/literature-write/600/400",
    icon: BookOpen,
    iconWrap: "bg-sage-50 text-sage-700 ring-sage-100",
    description: "Unpack unreliable narration in The Yellow Wallpaper and shape your thesis with evidence prompts.",
    instructor: "Ms. Alvarez",
    level: "Workshop",
    students: 76,
  },
  {
    id: 4,
    title: "Genetics & Inheritance",
    meta: "Biology · 10 lessons",
    progress: 24,
    lessons: "2/10",
    time: "7h left",
    tag: "New",
    img: "https://picsum.photos/seed/genetics-dna/600/400",
    icon: Dna,
    iconWrap: "bg-sage-50 text-sage-700 ring-sage-100",
    description: "Mendel to modern sequencing — Punnett squares, pedigrees, and real case studies.",
    instructor: "Dr. Wu",
    level: "Core",
    students: 112,
  },
  {
    id: 5,
    title: "Calculus Foundations",
    meta: "Mathematics · 14 lessons",
    progress: 56,
    lessons: "8/14",
    time: "5h left",
    tag: "In progress",
    img: "https://picsum.photos/seed/calculus-graph/600/400",
    icon: Calculator,
    iconWrap: "bg-blush-50 text-ink-700 ring-blush-200",
    description: "Limits and derivatives made visual — motion, slopes, and the intuition behind the notation.",
    instructor: "Mr. Chen",
    level: "Advanced",
    students: 88,
  },
  {
    id: 6,
    title: "Poetry & Close Reading",
    meta: "Literature · 6 lessons",
    progress: 12,
    lessons: "1/6",
    time: "3h left",
    tag: "New",
    img: "https://picsum.photos/seed/poetry-close/600/400",
    icon: BookOpen,
    iconWrap: "bg-sage-50 text-sage-700 ring-sage-100",
    description: "Six poems, six lenses — imagery, meter, and voice with guided annotations.",
    instructor: "Ms. Alvarez",
    level: "Seminar",
    students: 64,
  },
];

function cn(...c: (string | false | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

const palettes = [
  {
    id: "blush-sage",
    name: "Blush & Sage",
    desc: "Default warm blush, sage accent",
    preview: { bg: "#FFF7F8", blush: "#F2D5D9", sage: "#6B8470" },
    vars: {
      "--color-blush-50": "#FFF7F8",
      "--color-blush-100": "#FDF2F4",
      "--color-blush-200": "#FCE7EA",
      "--color-blush-300": "#F2D5D9",
      "--color-blush-400": "#E8B4B8",
      "--color-blush-500": "#E0A0A6",
      "--color-sage-50": "#F2F5F1",
      "--color-sage-100": "#E8EDE7",
      "--color-sage-200": "#D6E0D4",
      "--color-sage-300": "#B8C9B5",
      "--color-sage-400": "#9CAF88",
      "--color-sage-500": "#8FA98B",
      "--color-sage-600": "#7A9676",
      "--color-sage-700": "#6B8470",
      "--color-sage-800": "#5A7060",
      "--color-sage-900": "#485A4D",
      "--background": "#FFF7F8",
      "--border": "#F2D5D9",
      "--primary": "#6B8470",
      "--ring": "#6B8470",
    } as Record<string, string>,
  },
  {
    id: "peach-moss",
    name: "Peach & Moss",
    desc: "Soft peach canvas, deep moss",
    preview: { bg: "#FFFBF7", blush: "#FFD8B8", sage: "#5A755A" },
    vars: {
      "--color-blush-50": "#FFFBF7",
      "--color-blush-100": "#FFF4EC",
      "--color-blush-200": "#FFE8D6",
      "--color-blush-300": "#FFD8B8",
      "--color-blush-400": "#F2B88A",
      "--color-blush-500": "#E0A070",
      "--color-sage-50": "#F4F6F3",
      "--color-sage-100": "#E6EBE4",
      "--color-sage-200": "#D0D9CC",
      "--color-sage-300": "#B5C4B0",
      "--color-sage-400": "#8FA98B",
      "--color-sage-500": "#7A9A7A",
      "--color-sage-600": "#6B8A6B",
      "--color-sage-700": "#5A755A",
      "--color-sage-800": "#4A604A",
      "--color-sage-900": "#3D4F3D",
      "--background": "#FFFBF7",
      "--border": "#FFD8B8",
      "--primary": "#5A755A",
      "--ring": "#5A755A",
    } as Record<string, string>,
  },
  {
    id: "sky-stone",
    name: "Sky & Stone",
    desc: "Cool sky canvas, slate accent",
    preview: { bg: "#F7F9FB", blush: "#DDE6F0", sage: "#5A6B7A" },
    vars: {
      "--color-blush-50": "#F7F9FB",
      "--color-blush-100": "#EFF4F8",
      "--color-blush-200": "#DDE6F0",
      "--color-blush-300": "#C8D6E5",
      "--color-blush-400": "#A8B8CC",
      "--color-blush-500": "#8A9AB3",
      "--color-sage-50": "#F1F4F6",
      "--color-sage-100": "#E3E8EC",
      "--color-sage-200": "#D0D9E0",
      "--color-sage-300": "#B8C6D1",
      "--color-sage-400": "#8A9AA8",
      "--color-sage-500": "#6B7D8E",
      "--color-sage-600": "#5A6B7A",
      "--color-sage-700": "#4A5A68",
      "--color-sage-800": "#3D4A56",
      "--color-sage-900": "#2F3A44",
      "--background": "#F7F9FB",
      "--border": "#C8D6E5",
      "--primary": "#4A5A68",
      "--ring": "#4A5A68",
    } as Record<string, string>,
  },
  {
    id: "lavender-clay",
    name: "Lavender & Clay",
    desc: "Soft lavender, warm clay",
    preview: { bg: "#F8F7FB", blush: "#E8D9E6", sage: "#8B6F6B" },
    vars: {
      "--color-blush-50": "#F8F7FB",
      "--color-blush-100": "#F2EEF4",
      "--color-blush-200": "#E8D9E6",
      "--color-blush-300": "#D9C2D6",
      "--color-blush-400": "#C2A0B8",
      "--color-blush-500": "#A87D9A",
      "--color-sage-50": "#F6F1F1",
      "--color-sage-100": "#EDE5E5",
      "--color-sage-200": "#DDD0D0",
      "--color-sage-300": "#C9B5B5",
      "--color-sage-400": "#A88F8F",
      "--color-sage-500": "#8B6F6B",
      "--color-sage-600": "#7A625F",
      "--color-sage-700": "#6B5552",
      "--color-sage-800": "#5A4744",
      "--color-sage-900": "#4A3B39",
      "--background": "#F8F7FB",
      "--border": "#D9C2D6",
      "--primary": "#6B5552",
      "--ring": "#6B5552",
    } as Record<string, string>,
  },
  {
    id: "deep-violet",
    name: "Deep Violet",
    desc: "Darker violet, royal accent",
    preview: { bg: "#F2EFF6", blush: "#E6D9F0", sage: "#7A5AC4" },
    vars: {
      "--color-blush-50": "#F2EFF6",
      "--color-blush-100": "#EDE7F5",
      "--color-blush-200": "#E6D9F0",
      "--color-blush-300": "#D5C2E6",
      "--color-blush-400": "#B8A0D6",
      "--color-blush-500": "#9B7AC4",
      "--color-sage-50": "#F2EFF6",
      "--color-sage-100": "#E8E0F0",
      "--color-sage-200": "#D5C8E8",
      "--color-sage-300": "#B8A0D6",
      "--color-sage-400": "#9B7AC4",
      "--color-sage-500": "#7A5AC4",
      "--color-sage-600": "#6B4EB8",
      "--color-sage-700": "#5A3EA8",
      "--color-sage-800": "#4A3290",
      "--color-sage-900": "#3D2A78",
      "--color-ink-500": "#4A4458",
      "--color-ink-300": "#6B6580",
      "--background": "#F2EFF6",
      "--border": "#D5C2E6",
      "--primary": "#7A5AC4",
      "--ring": "#7A5AC4",
    } as Record<string, string>,
  },
  {
    id: "plum-noir",
    name: "Plum Noir",
    desc: "Deeper plum, muted mauve",
    preview: { bg: "#FDF2F6", blush: "#F0D9E6", sage: "#A86B8B" },
    vars: {
      "--color-blush-50": "#FDF2F6",
      "--color-blush-100": "#FBE8F0",
      "--color-blush-200": "#F0D9E6",
      "--color-blush-300": "#E2B8D0",
      "--color-blush-400": "#C99AB8",
      "--color-blush-500": "#B87AA0",
      "--color-sage-50": "#FDF2F6",
      "--color-sage-100": "#FBE8F0",
      "--color-sage-200": "#F0D9E6",
      "--color-sage-300": "#E2B8D0",
      "--color-sage-400": "#B87AA0",
      "--color-sage-500": "#A86B8B",
      "--color-sage-600": "#955A7A",
      "--color-sage-700": "#834A68",
      "--color-sage-800": "#6B3D56",
      "--color-sage-900": "#583246",
      "--color-ink-500": "#5A4A52",
      "--color-ink-300": "#7A6A72",
      "--background": "#FDF2F6",
      "--border": "#E2B8D0",
      "--primary": "#A86B8B",
      "--ring": "#A86B8B",
    } as Record<string, string>,
  },
  {
    id: "midnight-indigo",
    name: "Midnight Indigo",
    desc: "Deeper indigo, slate violet",
    preview: { bg: "#EFF2F9", blush: "#DDE6F0", sage: "#6B7AB8" },
    vars: {
      "--color-blush-50": "#EFF2F9",
      "--color-blush-100": "#E6EEF6",
      "--color-blush-200": "#DDE6F0",
      "--color-blush-300": "#C8D6E5",
      "--color-blush-400": "#A8B8CC",
      "--color-blush-500": "#8A9AB3",
      "--color-sage-50": "#EFF2F9",
      "--color-sage-100": "#E6EEF6",
      "--color-sage-200": "#DDE6F0",
      "--color-sage-300": "#C8D6E5",
      "--color-sage-400": "#A8B8CC",
      "--color-sage-500": "#6B7AB8",
      "--color-sage-600": "#5A6AA8",
      "--color-sage-700": "#4A5A98",
      "--color-sage-800": "#3D4A7E",
      "--color-sage-900": "#323D68",
      "--color-ink-500": "#4A4A5A",
      "--color-ink-300": "#6B6B78",
      "--background": "#EFF2F9",
      "--border": "#C8D6E5",
      "--primary": "#4A5A98",
      "--ring": "#4A5A98",
    } as Record<string, string>,
  },
  {
    id: "obsidian-violet",
    name: "Obsidian Violet",
    desc: "Darker violet, royal — still light",
    preview: { bg: "#F1EFF6", blush: "#E0D4EE", sage: "#8B6FC4" },
    vars: {
      "--color-blush-50": "#F1EFF6",
      "--color-blush-100": "#E9E2F0",
      "--color-blush-200": "#E0D4EE",
      "--color-blush-300": "#C9B5E0",
      "--color-blush-400": "#B098D0",
      "--color-blush-500": "#9B7AC4",
      "--color-sage-50": "#F1EFF6",
      "--color-sage-100": "#E9E2F0",
      "--color-sage-200": "#E0D4EE",
      "--color-sage-300": "#C9B5E0",
      "--color-sage-400": "#B098D0",
      "--color-sage-500": "#8B6FC4",
      "--color-sage-600": "#7A5EB8",
      "--color-sage-700": "#6B4EA8",
      "--color-sage-800": "#584090",
      "--color-sage-900": "#483478",
      "--color-ink-500": "#4A4458",
      "--color-ink-300": "#6B6580",
      "--background": "#F1EFF6",
      "--border": "#C9B5E0",
      "--primary": "#8B6FC4",
      "--ring": "#8B6FC4",
    } as Record<string, string>,
  },
  {
    id: "arctic-frost",
    name: "Arctic Frost",
    desc: "Cool frost, ice blue accent",
    preview: { bg: "#F0F7FA", blush: "#DDEBF0", sage: "#4A7A96" },
    vars: {
      "--color-blush-50": "#F0F7FA",
      "--color-blush-100": "#E6F0F6",
      "--color-blush-200": "#DDEBF0",
      "--color-blush-300": "#C8DDE6",
      "--color-blush-400": "#A8C4D6",
      "--color-blush-500": "#8AB0C8",
      "--color-sage-50": "#F0F7FA",
      "--color-sage-100": "#E6F0F6",
      "--color-sage-200": "#DDEBF0",
      "--color-sage-300": "#C8DDE6",
      "--color-sage-400": "#6B9AB8",
      "--color-sage-500": "#4A7A96",
      "--color-sage-600": "#3D6A85",
      "--color-sage-700": "#345A72",
      "--color-sage-800": "#2E4A5E",
      "--color-sage-900": "#263D4E",
      "--background": "#F0F7FA",
      "--border": "#C8DDE6",
      "--primary": "#4A7A96",
      "--ring": "#4A7A96",
    } as Record<string, string>,
  },
  {
    id: "forest-moss",
    name: "Forest Moss",
    desc: "Woodland moss, soft fern",
    preview: { bg: "#F2F6F0", blush: "#DDE8D6", sage: "#5A7A52" },
    vars: {
      "--color-blush-50": "#F2F6F0",
      "--color-blush-100": "#E8F0E6",
      "--color-blush-200": "#DDE8D6",
      "--color-blush-300": "#C8D9C2",
      "--color-blush-400": "#A8C2A0",
      "--color-blush-500": "#8AAD84",
      "--color-sage-50": "#F2F6F0",
      "--color-sage-100": "#E8F0E6",
      "--color-sage-200": "#DDE8D6",
      "--color-sage-300": "#C8D9C2",
      "--color-sage-400": "#7A9A72",
      "--color-sage-500": "#5A7A52",
      "--color-sage-600": "#4A6844",
      "--color-sage-700": "#3D5638",
      "--color-sage-800": "#33482E",
      "--color-sage-900": "#2A3B26",
      "--background": "#F2F6F0",
      "--border": "#C8D9C2",
      "--primary": "#5A7A52",
      "--ring": "#5A7A52",
    } as Record<string, string>,
  },
  {
    id: "sunset-coral",
    name: "Sunset Coral",
    desc: "Warm coral, soft terracotta",
    preview: { bg: "#FFF5F0", blush: "#FFDCC2", sage: "#C47A5A" },
    vars: {
      "--color-blush-50": "#FFF5F0",
      "--color-blush-100": "#FFEEE6",
      "--color-blush-200": "#FFDCC2",
      "--color-blush-300": "#FFC9A8",
      "--color-blush-400": "#E8A88A",
      "--color-blush-500": "#D48A6B",
      "--color-sage-50": "#FFF5F0",
      "--color-sage-100": "#FFEEE6",
      "--color-sage-200": "#FFDCC2",
      "--color-sage-300": "#FFC9A8",
      "--color-sage-400": "#D48A6B",
      "--color-sage-500": "#C47A5A",
      "--color-sage-600": "#B36A4A",
      "--color-sage-700": "#A25A3E",
      "--color-sage-800": "#8A4A34",
      "--color-sage-900": "#723D2A",
      "--background": "#FFF5F0",
      "--border": "#FFC9A8",
      "--primary": "#C47A5A",
      "--ring": "#C47A5A",
    } as Record<string, string>,
  },
  {
    id: "ocean-teal",
    name: "Ocean Teal",
    desc: "Coastal teal, sea mist",
    preview: { bg: "#F0F9F8", blush: "#D6EDE8", sage: "#3A8A7A" },
    vars: {
      "--color-blush-50": "#F0F9F8",
      "--color-blush-100": "#E6F4F1",
      "--color-blush-200": "#D6EDE8",
      "--color-blush-300": "#C2DDD8",
      "--color-blush-400": "#A8CFC8",
      "--color-blush-500": "#8AB8B0",
      "--color-sage-50": "#F0F9F8",
      "--color-sage-100": "#E6F4F1",
      "--color-sage-200": "#D6EDE8",
      "--color-sage-300": "#B8D9D2",
      "--color-sage-400": "#6BB0A0",
      "--color-sage-500": "#3A8A7A",
      "--color-sage-600": "#357A6E",
      "--color-sage-700": "#2E6A5E",
      "--color-sage-800": "#285A50",
      "--color-sage-900": "#224A42",
      "--background": "#F0F9F8",
      "--border": "#C2DDD8",
      "--primary": "#3A8A7A",
      "--ring": "#3A8A7A",
    } as Record<string, string>,
  },
  {
    id: "berry-wine",
    name: "Berry Wine",
    desc: "Berry blush, wine accent",
    preview: { bg: "#FDF2F5", blush: "#F0D9E6", sage: "#8B4A6B" },
    vars: {
      "--color-blush-50": "#FDF2F5",
      "--color-blush-100": "#FBE8F0",
      "--color-blush-200": "#F0D9E6",
      "--color-blush-300": "#E2B8D0",
      "--color-blush-400": "#C99AB8",
      "--color-blush-500": "#B87AA0",
      "--color-sage-50": "#FDF2F5",
      "--color-sage-100": "#FBE8F0",
      "--color-sage-200": "#F0D9E6",
      "--color-sage-300": "#E2B8D0",
      "--color-sage-400": "#A87AA0",
      "--color-sage-500": "#8B4A6B",
      "--color-sage-600": "#7A3F5E",
      "--color-sage-700": "#6B3552",
      "--color-sage-800": "#5A2E44",
      "--color-sage-900": "#4A2638",
      "--background": "#FDF2F5",
      "--border": "#E2B8D0",
      "--primary": "#8B4A6B",
      "--ring": "#8B4A6B",
    } as Record<string, string>,
  },
  {
    id: "desert-sand",
    name: "Desert Sand",
    desc: "Warm sand, clay accent",
    preview: { bg: "#FDF8F0", blush: "#F0E6D6", sage: "#8B735A" },
    vars: {
      "--color-blush-50": "#FDF8F0",
      "--color-blush-100": "#FBF2E6",
      "--color-blush-200": "#F0E6D6",
      "--color-blush-300": "#E2D5C2",
      "--color-blush-400": "#C9B8A0",
      "--color-blush-500": "#B8A08A",
      "--color-sage-50": "#FDF8F0",
      "--color-sage-100": "#FBF2E6",
      "--color-sage-200": "#F0E6D6",
      "--color-sage-300": "#E2D5C2",
      "--color-sage-400": "#A89078",
      "--color-sage-500": "#8B735A",
      "--color-sage-600": "#7A654E",
      "--color-sage-700": "#6B5744",
      "--color-sage-800": "#5A4A3A",
      "--color-sage-900": "#4A3D30",
      "--background": "#FDF8F0",
      "--border": "#E2D5C2",
      "--primary": "#8B735A",
      "--ring": "#8B735A",
    } as Record<string, string>,
  },
  {
    id: "lavender-dream",
    name: "Lavender Dream",
    desc: "Soft lavender, dreamy violet",
    preview: { bg: "#F5F0FA", blush: "#E6D9F0", sage: "#7A5AC4" },
    vars: {
      "--color-blush-50": "#F5F0FA",
      "--color-blush-100": "#EFE6F6",
      "--color-blush-200": "#E6D9F0",
      "--color-blush-300": "#D5C2E6",
      "--color-blush-400": "#B8A0D6",
      "--color-blush-500": "#9B7AC4",
      "--color-sage-50": "#F5F0FA",
      "--color-sage-100": "#EFE6F6",
      "--color-sage-200": "#E6D9F0",
      "--color-sage-300": "#D5C2E6",
      "--color-sage-400": "#9B7AC4",
      "--color-sage-500": "#7A5AC4",
      "--color-sage-600": "#6B4EB8",
      "--color-sage-700": "#5A3EA8",
      "--color-sage-800": "#4A3290",
      "--color-sage-900": "#3D2A78",
      "--background": "#F5F0FA",
      "--border": "#D5C2E6",
      "--primary": "#7A5AC4",
      "--ring": "#7A5AC4",
    } as Record<string, string>,
  },
  {
    id: "charcoal-mint",
    name: "Charcoal Mint",
    desc: "Soft charcoal, fresh mint",
    preview: { bg: "#F0F5F3", blush: "#D9E8E0", sage: "#4A7A6B" },
    vars: {
      "--color-blush-50": "#F0F5F3",
      "--color-blush-100": "#E6F0EA",
      "--color-blush-200": "#D9E8E0",
      "--color-blush-300": "#C2D9CC",
      "--color-blush-400": "#A8C2B4",
      "--color-blush-500": "#8AAD9A",
      "--color-sage-50": "#F0F5F3",
      "--color-sage-100": "#E6F0EA",
      "--color-sage-200": "#D9E8E0",
      "--color-sage-300": "#C2D9CC",
      "--color-sage-400": "#6B9A84",
      "--color-sage-500": "#4A7A6B",
      "--color-sage-600": "#426A5E",
      "--color-sage-700": "#395A50",
      "--color-sage-800": "#304A42",
      "--color-sage-900": "#283D36",
      "--background": "#F0F5F3",
      "--border": "#C2D9CC",
      "--primary": "#4A7A6B",
      "--ring": "#4A7A6B",
    } as Record<string, string>,
  },
  {
    id: "sunset-amber",
    name: "Sunset Amber",
    desc: "Golden amber, warm honey",
    preview: { bg: "#FFFBF0", blush: "#FFE8C2", sage: "#B87A3A" },
    vars: {
      "--color-blush-50": "#FFFBF0",
      "--color-blush-100": "#FFF6E6",
      "--color-blush-200": "#FFE8C2",
      "--color-blush-300": "#FFD9A0",
      "--color-blush-400": "#E8B86B",
      "--color-blush-500": "#D4A05A",
      "--color-sage-50": "#FFFBF0",
      "--color-sage-100": "#FFF6E6",
      "--color-sage-200": "#FFE8C2",
      "--color-sage-300": "#FFD9A0",
      "--color-sage-400": "#D4A05A",
      "--color-sage-500": "#B87A3A",
      "--color-sage-600": "#A66E32",
      "--color-sage-700": "#94622C",
      "--color-sage-800": "#7A5124",
      "--color-sage-900": "#64421E",
      "--background": "#FFFBF0",
      "--border": "#FFD9A0",
      "--primary": "#B87A3A",
      "--ring": "#B87A3A",
    } as Record<string, string>,
  },
  {
    id: "nordic-slate",
    name: "Nordic Slate",
    desc: "Cool slate, nordic grey",
    preview: { bg: "#F2F4F6", blush: "#DDE2E8", sage: "#5A6B7A" },
    vars: {
      "--color-blush-50": "#F2F4F6",
      "--color-blush-100": "#E8ECEE",
      "--color-blush-200": "#DDE2E8",
      "--color-blush-300": "#C8D0D8",
      "--color-blush-400": "#A8B4C2",
      "--color-blush-500": "#8A9AB3",
      "--color-sage-50": "#F2F4F6",
      "--color-sage-100": "#E8ECEE",
      "--color-sage-200": "#DDE2E8",
      "--color-sage-300": "#C8D0D8",
      "--color-sage-400": "#8A9AB3",
      "--color-sage-500": "#5A6B7A",
      "--color-sage-600": "#4E5C6B",
      "--color-sage-700": "#424E5A",
      "--color-sage-800": "#38424C",
      "--color-sage-900": "#2E3640",
      "--background": "#F2F4F6",
      "--border": "#C8D0D8",
      "--primary": "#5A6B7A",
      "--ring": "#5A6B7A",
    } as Record<string, string>,
  },
];

function DesktopSidebar({
  activeNav,
  setActiveNav,
  navItems,
}: {
  activeNav: string;
  setActiveNav: (v: string) => void;
  navItems: { label: string; icon: React.ElementType }[];
}) {
  return (
    <aside className="fixed left-0 top-0 z-30 hidden h-dvh w-[300px] flex-col border-r border-blush-200 bg-white/90 backdrop-blur-xl lg:flex">
      <div className="h-[68px] w-full border-b border-blush-100" />
      <div className="flex-1 overflow-y-auto px-3 py-6">
        <p className="mb-3 px-3 text-[11px] font-medium tracking-widest text-ink-400">MENU</p>
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const active = activeNav === item.label;
            return (
              <button
                key={item.label}
                onClick={() => setActiveNav(item.label)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active ? "bg-sage-700 text-white shadow-sm" : "text-ink-500 hover:bg-blush-50 hover:text-ink-900"
                )}
                aria-current={active ? "page" : undefined}
              >
                <item.icon size={18} weight={active ? "fill" : "regular"} />
                <span className="flex-1 text-left">{item.label}</span>
                {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
              </button>
            );
          })}
        </nav>
        <p className="mb-3 mt-8 px-3 text-[11px] font-medium tracking-widest text-ink-400">ACCOUNT</p>
        <button
          onClick={() => setActiveNav("Settings")}
          className={cn(
            "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
            activeNav === "Settings" ? "bg-sage-700 text-white shadow-sm" : "text-ink-500 hover:bg-blush-50 hover:text-ink-900"
          )}
        >
          <GearSix size={18} weight={activeNav === "Settings" ? "fill" : "regular"} />
          <span className="flex-1 text-left">Settings</span>
        </button>
      </div>
      <div className="border-t border-blush-100 p-4">
        <div className="flex items-center gap-3 rounded-2xl bg-blush-50 p-3">
          <img src="https://picsum.photos/seed/amara/80/80" alt="Amara" className="h-9 w-9 rounded-full object-cover" />
          <div className="flex-1">
            <p className="text-sm font-medium leading-none">Amara Sato</p>
            <p className="mt-1 text-xs leading-none text-ink-500">Grade 11 · STEM</p>
          </div>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-ink-400 ring-1 ring-blush-200">
            <CaretDown size={12} weight="bold" />
          </span>
        </div>
        <p className="mt-3 text-center text-[11px] leading-none text-ink-400">© 2026 Petals Learn</p>
      </div>
    </aside>
  );
}

function MobileDrawer({
  mobileOpen,
  setMobileOpen,
  activeNav,
  setActiveNav,
  navItems,
}: {
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
  activeNav: string;
  setActiveNav: (v: string) => void;
  navItems: { label: string; icon: React.ElementType }[];
}) {
  return (
    <AnimatePresence>
      {mobileOpen && (
        <>
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-ink-900/20 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
            onKeyDown={(e) => {
              if (e.key === "Escape" || e.key === "Enter" || e.key === " ") setMobileOpen(false);
            }}
            role="button"
            tabIndex={0}
            aria-label="Close navigation menu"
          />
          <m.div
            initial={{ x: -320 }}
            animate={{ x: 0 }}
            exit={{ x: -320 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed left-0 top-0 z-50 flex h-dvh w-[300px] flex-col border-r border-blush-200 bg-white lg:hidden"
          >
            <div className="flex items-center justify-between px-6 py-6">
              <div className="flex items-center gap-3">
                <span className="text-[15px] font-medium tracking-tight">petals</span>
              </div>
              <button onClick={() => setMobileOpen(false)} aria-label="Close navigation menu" className="rounded-full p-2 hover:bg-blush-50">
                <X size={18} />
              </button>
            </div>
            <nav className="flex-1 px-3">
              {navItems.map((n) => (
                <button
                  key={n.label}
                  onClick={() => {
                    setActiveNav(n.label);
                    setMobileOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors",
                    activeNav === n.label ? "bg-sage-700 text-white" : "text-ink-500 hover:bg-blush-50 hover:text-ink-900"
                  )}
                >
                  <n.icon size={20} weight={activeNav === n.label ? "fill" : "regular"} />
                  {n.label}
                </button>
              ))}
              <button
                onClick={() => {
                  setActiveNav("Settings");
                  setMobileOpen(false);
                }}
                className={cn(
                  "mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors",
                  activeNav === "Settings" ? "bg-sage-700 text-white" : "text-ink-500 hover:bg-blush-50 hover:text-ink-900"
                )}
              >
                <GearSix size={20} weight={activeNav === "Settings" ? "fill" : "regular"} />
                Settings
              </button>
            </nav>
            <div className="border-t border-blush-100 p-4">
              <div className="flex items-center gap-3 rounded-2xl bg-blush-50 p-3">
                <img src="https://picsum.photos/seed/amara/80/80" alt="Amara" className="h-9 w-9 rounded-full object-cover" />
                <div className="flex-1">
                  <p className="text-sm font-medium leading-none">Amara Sato</p>
                  <p className="text-xs text-ink-500">Grade 11 · STEM</p>
                </div>
                <GearSix size={18} className="text-ink-300" />
              </div>
            </div>
          </m.div>
        </>
      )}
    </AnimatePresence>
  );
}

function AppHeader({ setMobileOpen }: { setMobileOpen: (v: boolean) => void }) {
  return (
    <header className="sticky top-0 z-20 border-b border-blush-200/70 bg-blush-50/70 backdrop-blur-xl">
      <div className="mx-auto flex h-[64px] max-w-[1280px] items-center gap-4 px-4 lg:h-[68px] lg:px-8">
        <div className="flex items-center gap-3 lg:hidden">
          <button onClick={() => setMobileOpen(true)} aria-label="Open navigation menu" className="rounded-xl bg-white p-2.5 shadow-sm ring-1 ring-blush-200">
            <List size={18} />
          </button>
          <div className="flex items-center gap-2">
            <span className="text-[15px] font-medium tracking-tight">petals</span>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <button aria-label="View notifications" className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-blush-200 bg-white text-ink-500 shadow-sm hover:text-ink-900">
            <Bell size={18} weight="regular" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-sage-500 ring-2 ring-white" />
          </button>
          <div className="hidden items-center gap-3 rounded-full border border-blush-200 bg-white py-1 pl-1 pr-3 shadow-sm sm:flex">
            <img src="https://picsum.photos/seed/amara/80/80" alt="Amara" className="h-8 w-8 rounded-full object-cover" />
            <div className="hidden leading-none lg:block">
              <p className="text-sm font-medium">Amara</p>
              <p className="text-[11px] text-ink-500">Grade 11</p>
            </div>
          </div>
          <img src="https://picsum.photos/seed/amara/80/80" alt="Amara mobile" className="h-9 w-9 rounded-full object-cover ring-2 ring-white sm:hidden" />
        </div>
      </div>
    </header>
  );
}

function SettingsView({
  paletteId,
  setPaletteId,
  isDark,
}: {
  paletteId: string;
  setPaletteId: (v: string) => void;
  isDark: boolean;
}) {
  return (
    <div>
      <div className="mb-4 flex items-center gap-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-700 text-white shadow-sm">
          <Palette size={22} weight="fill" />
        </span>
        <div>
          <h1 className={cn("text-[24px] font-medium leading-none tracking-[-0.02em] lg:text-[28px]", isDark ? "text-white" : "text-ink-900")}>Settings</h1>
          <p className={cn("mt-1 text-sm", isDark ? "text-white/60" : "text-ink-500")}>Manage appearance and color palette — changes apply instantly</p>
        </div>
        <button
          onClick={() => setPaletteId("blush-sage")}
          className="ml-auto hidden items-center gap-1.5 rounded-xl border border-blush-200 bg-white px-4 py-2 text-sm font-medium text-ink-700 hover:bg-blush-50 sm:inline-flex"
        >
          <ArrowCounterClockwise size={14} weight="bold" /> Reset to default
        </button>
      </div>
      <div className="grid grid-cols-12 gap-5">
        <div className="col-span-12 lg:col-span-8">
          <div className="rounded-[20px] border border-blush-200 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blush-50 text-sage-700 ring-1 ring-blush-200">
                <PaintRoller size={16} weight="fill" />
              </span>
              <div>
                <h2 className="text-sm font-medium leading-none tracking-tight">Color palette</h2>
                <p className="mt-1 text-xs text-ink-500">Blush is canvas, sage is accent — pick a preset</p>
              </div>
              <span className="ml-auto hidden rounded-full bg-sage-700 px-2.5 py-1 text-[11px] font-medium text-white sm:inline-flex">Live preview</span>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {palettes.map((pal) => {
                const active = pal.id === paletteId;
                return (
                  <button
                    key={pal.id}
                    onClick={() => setPaletteId(pal.id)}
                    className={cn(
                      "group relative overflow-hidden rounded-2xl border p-4 text-left transition-all",
                      active ? "border-sage-700 bg-sage-50/50 shadow-[0_4px_12px_rgba(90,112,96,0.12)]" : "border-blush-200 bg-white hover:border-blush-300 hover:bg-blush-50/30"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex -space-x-1.5">
                        <span className="h-8 w-8 rounded-full border-2 border-white shadow-sm" style={{ background: pal.preview.bg }} />
                        <span className="h-8 w-8 rounded-full border-2 border-white shadow-sm" style={{ background: pal.preview.blush }} />
                        <span className="h-8 w-8 rounded-full border-2 border-white shadow-sm" style={{ background: pal.preview.sage }} />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium leading-none">{pal.name}</p>
                        <p className="mt-1 text-xs leading-none text-ink-500">{pal.desc}</p>
                      </div>
                      <span className={cn("flex h-6 w-6 items-center justify-center rounded-full border", active ? "border-sage-700 bg-sage-700 text-white" : "border-blush-200 bg-white text-transparent")}>
                        <Check size={12} weight="bold" />
                      </span>
                    </div>
                    <div className="mt-3 flex gap-1.5">
                      <span className="h-1.5 flex-1 rounded-full" style={{ background: pal.preview.bg, border: "1px solid rgba(0,0,0,0.06)" }} />
                      <span className="h-1.5 flex-1 rounded-full" style={{ background: pal.preview.blush }} />
                      <span className="h-1.5 flex-1 rounded-full" style={{ background: pal.preview.sage }} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <div className="col-span-12 lg:col-span-4">
          <div className="sticky top-[84px] rounded-[20px] border border-blush-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <p className="text-xs font-medium tracking-wide text-ink-500">LIVE PREVIEW</p>
            <div className="mt-4 overflow-hidden rounded-2xl border border-blush-200">
              <div className="h-20 bg-gradient-to-br from-blush-50 to-sage-50 p-4">
                <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-sage-700 text-white">
                  <BookOpen size={14} weight="fill" />
                </div>
              </div>
              <div className="bg-white p-4">
                <p className="text-[11px] font-medium tracking-wide text-ink-500">Biology · 12 lessons</p>
                <p className="mt-1 text-sm font-medium leading-tight">Cell Structure Preview</p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-blush-100">
                  <div className="h-full w-[68%] rounded-full bg-sage-700" />
                </div>
                <button className="mt-3 w-full rounded-xl bg-sage-700 py-2 text-xs font-medium text-white">Sage button</button>
                <div className="mt-3 h-8 rounded-xl border border-blush-200 bg-blush-50" />
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-ink-500">Palette: <span className="font-medium text-ink-700">{palettes.find((p) => p.id === paletteId)?.name}</span> · persists via localStorage</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function PlaceholderView({ activeNav, setActiveNav }: { activeNav: string; setActiveNav: (v: string) => void }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center rounded-[20px] border border-dashed border-blush-200 bg-white p-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blush-50 text-ink-400">
        <Books size={24} weight="regular" />
      </div>
      <h2 className="mt-4 text-[18px] font-medium tracking-tight">{activeNav}</h2>
      <p className="mt-2 max-w-[36ch] text-sm leading-relaxed text-ink-500">This section is a placeholder — dashboard holds the purely educational home. Switch to Dashboard or Settings.</p>
      <button onClick={() => setActiveNav("Dashboard")} className="mt-4 rounded-xl bg-sage-700 px-4 py-2 text-sm font-medium text-white hover:bg-sage-800">Back to Dashboard</button>
    </div>
  );
}

function GreetingHeader({ isDark, reduce }: { isDark: boolean; reduce: boolean | null }) {
  return (
    <m.div
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="mb-4 flex items-center gap-4"
    >
      <div className="relative shrink-0 self-stretch flex items-center">
        <img
          src="https://picsum.photos/seed/amara/300/300"
          alt="Amara Sato"
          className="h-[80px] w-[80px] rounded-[20px] object-cover ring-1 ring-blush-200 shadow-sm lg:h-[88px] lg:w-[88px] lg:rounded-[22px]"
        />
      </div>
      <div>
        <h1 className={cn("text-[26px] font-medium leading-none tracking-[-0.03em] lg:text-[34px]", isDark ? "text-white" : "text-ink-900")}>
          Good morning, <span className={cn("font-serif italic font-normal tracking-tight", isDark ? "text-white" : "text-sage-800")}>Amara</span>
        </h1>
        <p className={cn("mt-1.5 max-w-[52ch] text-sm leading-relaxed", isDark ? "text-white/70" : "text-ink-500")}>Your semester at a glance — continue where you left off and track your courses.</p>
      </div>
    </m.div>
  );
}

function SearchBar({
  query,
  setQuery,
  filterOpen,
  setFilterOpen,
  filtered,
  activeFilter,
}: {
  query: string;
  setQuery: (v: string) => void;
  filterOpen: boolean;
  setFilterOpen: (v: boolean | ((o: boolean) => boolean)) => void;
  filtered: typeof courses;
  activeFilter: string;
}) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <MagnifyingGlass size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" />
        <label htmlFor="search-learning" className="sr-only">Search learning material</label>
        <input
          id="search-learning"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search learning material — try “Biology”, “Quadratic”, “Essay” …"
          aria-label="Search learning material"
          className="h-11 w-full rounded-xl border border-blush-200 bg-white pl-10 pr-10 text-sm placeholder:text-ink-300 focus:border-sage-300 focus:outline-none focus:ring-4 focus:ring-sage-100"
        />
        {query ? (
          <button onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-blush-50 p-1.5 text-ink-500 hover:bg-blush-100">
            <X size={14} weight="bold" />
          </button>
        ) : (
          <span className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded bg-blush-50 px-1.5 py-1 font-mono text-[10px] leading-none text-ink-400 sm:inline-flex">⌘K</span>
        )}
      </div>
      <div className="relative">
        <button
          onClick={() => setFilterOpen((o: boolean) => !o)}
          className={cn(
            "inline-flex h-11 items-center gap-2 rounded-xl border bg-white px-4 text-sm font-medium shadow-sm transition-colors",
            filterOpen || query !== "" ? "border-sage-700 text-sage-800" : "border-blush-200 text-ink-700 hover:bg-blush-50"
          )}
        >
          <FunnelSimple size={16} weight="regular" className={filterOpen || query !== "" ? "text-sage-700" : "text-ink-400"} />
          <span>{activeFilter === "Custom" ? `“${query}”` : activeFilter}</span>
          <CaretDown size={12} weight="bold" className={cn("ml-1 text-ink-400 transition-transform", filterOpen && "rotate-180")} />
        </button>
        {filterOpen && (
          <button
            className="fixed inset-0 z-10"
            onClick={() => setFilterOpen(false)}
            aria-label="Close filter menu"
          />
        )}
        <AnimatePresence>
          {filterOpen && (
            <m.div
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="absolute right-0 z-20 mt-2 w-[220px] overflow-hidden rounded-2xl border border-blush-200 bg-white p-1.5 shadow-[0_12px_32px_rgba(26,30,29,0.12)]"
            >
              <p className="px-3 py-2 text-[11px] font-medium tracking-wide text-ink-500">FILTER BY SUBJECT</p>
              {[
                { label: "All courses", value: "All", desc: "Show everything" },
                { label: "Biology", value: "Biology", desc: "Cells, genetics" },
                { label: "Mathematics", value: "Mathematics", desc: "Equations, drills" },
                { label: "Literature", value: "Literature", desc: "Essays, analysis" },
              ].map((f) => {
                const active = f.value === "All" ? query === "" : query.toLowerCase() === f.value.toLowerCase();
                return (
                  <button
                    key={f.value}
                    onClick={() => {
                      setQuery(f.value === "All" ? "" : f.value);
                      setFilterOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors",
                      active ? "bg-sage-700 text-white" : "hover:bg-blush-50 text-ink-700"
                    )}
                  >
                    <div>
                      <p className={cn("text-sm font-medium leading-none", active ? "text-white" : "text-ink-900")}>{f.label}</p>
                      <p className={cn("mt-1 text-xs leading-none", active ? "text-white/70" : "text-ink-500")}>{f.desc}</p>
                    </div>
                    {active && <Check size={16} weight="bold" className="text-white" />}
                  </button>
                );
              })}
              <div className="mt-1 border-t border-blush-100 p-1">
                <p className="px-2 py-1.5 text-center font-mono text-[10px] tracking-wide text-ink-400">{filtered.length} of {courses.length} shown</p>
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function ContinueCard({ reduce }: { reduce: boolean | null }) {
  return (
    <m.article
      initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay: 0.05 }}
      aria-label="Continue learning card"
      className="col-span-12 overflow-hidden rounded-[20px] border border-blush-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] lg:col-span-12"
    >
      <div className="grid h-full lg:grid-cols-[1.15fr_0.85fr]">
        <section className="flex flex-col p-4">
          <header>
            <div className="mb-2 flex items-center gap-2 text-xs text-ink-500">
              <span className="inline-flex items-center gap-1 rounded-full bg-sage-700 px-2 py-0.5 text-[10px] font-medium tracking-wide text-white">
                <Play size={8} weight="fill" /> CONTINUE
              </span>
              <span className="text-[11px]">Lesson 8 · 12 min</span>
            </div>
            <h2 className="text-[19px] font-medium leading-[1.3] tracking-[-0.01em] lg:text-[21px]">Cell Structure & Function: The Endomembrane System</h2>
            <p className="mt-1 text-sm leading-[1.6] text-ink-500">ER, Golgi and vesicles as one shipping network — with your bookmarked diagrams.</p>
          </header>
          <div className="mt-auto pt-4">
            <div className="flex items-center gap-3" role="progressbar" aria-valuenow={68} aria-valuemin={0} aria-valuemax={100} aria-label="Lesson progress 68%">
              <div className="relative flex h-[22px] flex-1 items-center overflow-hidden rounded-full bg-blush-100 p-1 ring-1 ring-black/[0.04]">
                <div className="relative h-full overflow-hidden rounded-full bg-sage-700" style={{ width: "68%" }}>
                  <div className="absolute inset-0 bg-gradient-to-r from-sage-700 via-sage-600 to-sage-700" />
                  <div
                    className="absolute inset-0 opacity-[0.12]"
                    style={{
                      backgroundImage: `repeating-linear-gradient(-45deg, transparent 0 7px, white 7px 8px)`,
                    }}
                  />
                  <div className="absolute inset-0 rounded-full shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]" />
                </div>
                <div className="pointer-events-none absolute left-[68%] top-1/2 flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-[0_1px_4px_rgba(26,30,29,0.18)] ring-1 ring-sage-200" style={{ marginLeft: "-4px" }}>
                  <Star size={10} weight="fill" className="text-sage-700" />
                </div>
              </div>
              <span className="min-w-[40px] text-right font-mono text-sm font-medium tracking-tight">68%</span>
            </div>
            <footer className="mt-3 flex items-center gap-3">
              <button className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-sage-700 px-3.5 text-[13px] font-medium text-white hover:bg-sage-800 active:scale-[0.98]">
                <Play size={13} weight="fill" />
                Resume lesson
              </button>
              <span className="hidden items-center gap-1.5 text-xs text-ink-500 lg:inline-flex">
                <GraduationCap size={14} weight="regular" /> Biology · Ms. Hart
              </span>
            </footer>
          </div>
        </section>
        <figure className="relative flex flex-col overflow-hidden border-t border-blush-100 bg-blush-50 lg:border-l lg:border-t-0">
          <img src="https://picsum.photos/seed/cell-diagram/600/600" alt="Endomembrane system diagram showing ER, Golgi and vesicles" className="h-[130px] w-full flex-1 object-cover lg:h-full lg:min-h-[160px]" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white/25 to-transparent lg:bg-gradient-to-l" />
          <figcaption className="absolute bottom-3 left-3 right-3 flex items-center gap-3 rounded-2xl border border-white/60 bg-white/85 p-3 shadow-[0_8px_24px_rgba(0,0,0,0.08)] backdrop-blur-md lg:bottom-4 lg:left-4 lg:right-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-700 text-white">
              <PencilSimple size={16} weight="bold" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-medium leading-none">Your bookmark</p>
              <p className="mt-1 text-xs leading-none text-ink-500">“Golgi = post office” — p. 4</p>
            </div>
          </figcaption>
        </figure>
      </div>
    </m.article>
  );
}

function StreakSection({
  reduce,
  streakData,
  selectedYear,
  setSelectedYear,
  yearOpen,
  setYearOpen,
}: {
  reduce: boolean | null;
  streakData: Array<{ id: string; value: number }>;
  selectedYear: number;
  setSelectedYear: (v: number) => void;
  yearOpen: boolean;
  setYearOpen: (v: boolean | ((o: boolean) => boolean)) => void;
}) {
  const streakCount = 12;
  const bestByYear: Record<number, number> = { 2024: 22, 2025: 16, 2026: 18 };
  return (
    <m.div
      initial={reduce ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: 0.08 }}
      className="col-span-12 overflow-hidden rounded-[20px] border border-blush-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] lg:col-span-8"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-700 text-white shadow-sm">
            <Fire size={16} weight="fill" />
          </span>
          <div>
            <p className="flex items-center gap-2 text-sm font-medium leading-none">
              {streakCount}-day streak
              <span className="rounded-full bg-sage-50 px-2 py-0.5 font-mono text-[11px] font-medium text-sage-700 ring-1 ring-sage-200">Best {bestByYear[selectedYear]}</span>
            </p>
            <p className="mt-1 text-xs leading-none text-ink-500">{bestByYear[selectedYear] - streakCount} days to beat your record — keep it alive!</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full bg-blush-50 px-3 py-1.5 text-xs font-medium text-ink-600 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-sage-700" /> {streakCount} days consistent
          </span>
          <div className="relative">
            <button
              onClick={() => setYearOpen((o: boolean) => !o)}
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-blush-200 bg-white px-3.5 text-sm font-medium text-ink-700 shadow-sm hover:bg-blush-50"
            >
              {selectedYear}
              <CaretDown size={12} weight="bold" className={yearOpen ? "rotate-180" : ""} />
            </button>
            {yearOpen && (
              <button
                className="fixed inset-0 z-10"
                onClick={() => setYearOpen(false)}
                aria-label="Close year selector"
              />
            )}
            <AnimatePresence>
              {yearOpen && (
                <m.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 z-20 mt-2 w-[140px] overflow-hidden rounded-xl border border-blush-200 bg-white p-1 shadow-lg"
                >
                  {[2026, 2025, 2024].map((y) => (
                    <button
                      key={y}
                      onClick={() => {
                        setSelectedYear(y);
                        setYearOpen(false);
                      }}
                      className={y === selectedYear ? "flex w-full items-center justify-between rounded-lg bg-sage-700 px-3 py-2 text-sm font-medium text-white" : "flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-ink-700 hover:bg-blush-50"}
                    >
                      {y}
                      {y === selectedYear && <Check size={14} weight="bold" />}
                    </button>
                  ))}
                </m.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
      <div className="mt-5 flex flex-col gap-6 lg:flex-row">
        <div className="-mx-5 flex-1 overflow-x-auto px-5 pb-2 lg:mx-0 lg:px-0">
          <div className="w-max">
            <div className="flex gap-2">
              <div className="w-[14px] shrink-0" />
              <div className="flex w-max min-w-[739px] justify-between px-1 text-[10px] font-mono tracking-wide text-ink-400">
                <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span>
              </div>
            </div>
            <div className="mt-1.5 flex gap-2">
              <div className="flex w-[14px] shrink-0 flex-col justify-between py-1 text-[9px] font-mono leading-none text-ink-400">
                <span>M</span><span>W</span><span>F</span>
              </div>
              <div className="grid w-max grid-rows-7 grid-flow-col gap-[3px] auto-cols-[11px]">
                {streakData.map((item, i) => {
                  const lvl = item.value;
                  const isToday = selectedYear === 2026 && i === 370;
                  return (
                    <m.div
                      key={item.id}
                      initial={reduce ? false : { opacity: 0, scale: 0.8 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.2, delay: (i % 53) * 0.002 }}
                      className={cn(
                        "h-[11px] w-[11px] rounded-[3px] ring-1 ring-black/[0.03]",
                        lvl === 0 ? "bg-sage-50" : lvl === 1 ? "bg-sage-200" : lvl === 2 ? "bg-sage-400" : "bg-sage-700",
                        lvl === 3 && "shadow-[0_1px_2px_rgba(90,112,96,0.12)]",
                        isToday && "ring-2 ring-sage-700 ring-offset-1 ring-offset-white"
                      )}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-2 border-t border-dashed border-blush-200 pt-3 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-xs text-ink-500">{streakData.filter((item) => item.value > 0).length} active days in {selectedYear} · {streakCount} day streak</span>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-ink-500">Less</span>
          <span className="h-[11px] w-[11px] rounded-[3px] bg-sage-50 ring-1 ring-black/[0.04]" />
          <span className="h-[11px] w-[11px] rounded-[3px] bg-sage-200" />
          <span className="h-[11px] w-[11px] rounded-[3px] bg-sage-400" />
          <span className="h-[11px] w-[11px] rounded-[3px] bg-sage-700" />
          <span className="text-ink-500">More</span>
          <span className="ml-2 hidden items-center gap-1 font-medium text-sage-700 sm:inline-flex">
            <Star size={10} weight="fill" /> Eager bonus in 2 days
          </span>
        </div>
      </div>
    </m.div>
  );
}

function AnalyticsCard({ reduce, selectedYear }: { reduce: boolean | null; selectedYear: number }) {
  return (
    <m.div
      initial={reduce ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="col-span-12 overflow-hidden rounded-[20px] border border-blush-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] lg:col-span-4"
    >
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-700 text-white shadow-sm">
          <ChartBar size={18} weight="fill" />
        </span>
        <div>
          <p className="text-sm font-medium leading-none">Weekly analytics</p>
          <p className="mt-1 text-xs leading-none text-ink-500">Avg. 18h / week · {selectedYear}</p>
        </div>
        <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-sage-700 px-2.5 py-1 text-[11px] font-medium text-white">
          <TrendUp size={12} weight="bold" /> +12%
        </span>
      </div>
      <div className="mt-5 flex h-[84px] items-end gap-2">
        {[12, 18, 9, 22, 15, 19, 11, 16].map((v, i) => (
          <div key={`week-${i}-${v}`} className="flex flex-1 flex-col items-center gap-1.5">
            <div className="flex h-[84px] w-full items-end justify-center">
              <div className="w-full max-w-[36px] rounded-full bg-sage-700" style={{ height: `${(v / 22) * 100}%` }} />
            </div>
            <span className="font-mono text-[10px] text-ink-400">W{i + 1}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-dashed border-blush-200 pt-4">
        <div className="rounded-xl border border-blush-100 bg-blush-50/50 p-3 text-center">
          <p className="font-mono text-sm font-medium">3.2h</p>
          <p className="text-[11px] text-ink-500">Daily avg</p>
        </div>
        <div className="rounded-xl border border-blush-100 bg-white p-3 text-center">
          <p className="font-mono text-sm font-medium">86%</p>
          <p className="text-[11px] text-ink-500">Consistency</p>
        </div>
      </div>
    </m.div>
  );
}

function CoursesGrid({
  filtered,
  reduce,
  setQuery,
  isDark,
}: {
  filtered: typeof courses;
  reduce: boolean | null;
  setQuery: (v: string) => void;
  isDark: boolean;
}) {
  return (
    <div className="mt-6">
      <div className="mb-4 flex items-end justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-700 text-white shadow-sm">
            <Books size={18} weight="fill" />
          </span>
          <div>
            <h3 className={cn("text-[19px] font-medium leading-none tracking-tight", isDark ? "text-white" : "text-ink-900")}>Your courses</h3>
            <p className={cn("mt-1 text-xs leading-none", isDark ? "text-white/60" : "text-ink-500")}>Continue learning — {courses.length} active this semester</p>
          </div>
        </div>
        <span className="hidden rounded-full border border-blush-200 bg-white px-3 py-1 text-xs font-medium text-ink-600 sm:inline-flex">{filtered.length} of {courses.length}</span>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {filtered.map((c, i) => {
          const Icon = c.icon;
          return (
            <m.div
              key={c.id}
              initial={reduce ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.06 }}
              className="group flex flex-col overflow-hidden rounded-[20px] border border-blush-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_28px_rgba(90,112,96,0.08)]"
            >
              <div className="relative h-[148px] overflow-hidden bg-blush-50">
                <img src={c.img} alt={c.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
                <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-ink-700 shadow-sm ring-1 ring-black/5">{c.tag}</span>
                <span className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink-700 shadow-sm backdrop-blur">
                  <Play size={12} weight="fill" className="ml-0.5" />
                </span>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center gap-2.5">
                  <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl ring-1", c.iconWrap)}>
                    <Icon size={18} weight="regular" />
                  </span>
                  <p className="text-[11px] font-medium tracking-wide text-ink-500">{c.meta}</p>
                </div>
                <h4 className="mt-3 text-[16px] font-medium leading-tight tracking-tight">{c.title}</h4>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-500">{c.description}</p>
                <div className="mt-4 flex items-center gap-2">
                  <span className="rounded-full bg-blush-50 px-2.5 py-1 text-xs font-medium text-ink-600">
                    {c.lessons} · {c.time}
                  </span>
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <div className="relative flex h-[16px] flex-1 items-center overflow-hidden rounded-full bg-blush-100 p-1 ring-1 ring-black/[0.04]">
                    <div className="relative h-full overflow-hidden rounded-full bg-sage-700" style={{ width: `${c.progress}%` }}>
                      <div className="absolute inset-0 bg-gradient-to-r from-sage-700 via-sage-600 to-sage-700 opacity-90" />
                    </div>
                  </div>
                  <span className="min-w-[36px] text-right font-mono text-xs font-medium">{c.progress}%</span>
                </div>
                <div className="mt-4 flex items-center gap-1.5 border-t border-blush-100 pt-4 text-xs font-medium text-sage-700">
                  <span>Continue lesson</span>
                  <Play size={10} weight="fill" />
                </div>
              </div>
            </m.div>
          );
        })}
        {filtered.length === 0 && (
          <div className="col-span-3 rounded-[20px] border border-dashed border-blush-300 bg-white px-6 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blush-50 text-ink-400">
              <MagnifyingGlass size={20} />
            </div>
            <p className="mt-3 text-sm font-medium">No learning material found</p>
            <p className="mt-1 text-sm text-ink-500">Try “Biology”, “Math” or “Literature” — or clear the search.</p>
            <button onClick={() => setQuery("")} className="mt-4 rounded-xl bg-sage-700 px-4 py-2 text-sm font-medium text-white hover:bg-sage-800">Clear search</button>
          </div>
        )}
      </div>
    </div>
  );
}

function CoursesView({ isDark, reduce, setActiveNav }: { isDark: boolean; reduce: boolean | null; setActiveNav: (v: string) => void }) {
  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState("All");
  const [sortBy, setSortBy] = useState<"Progress" | "Newest" | "Lessons">("Progress");
  const categories = ["All", "Biology", "Mathematics", "Literature"] as const;

  const filtered = courses.filter((c) => {
    const matchesSearch = [c.title, c.meta, c.description, c.tag, c.instructor].join(" ").toLowerCase().includes(query.toLowerCase());
    const matchesCat = activeCat === "All" || c.meta.toLowerCase().includes(activeCat.toLowerCase());
    return matchesSearch && matchesCat;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "Progress") return b.progress - a.progress;
    if (sortBy === "Newest") return b.id - a.id;
    return parseInt(a.lessons.split("/")[0]) - parseInt(b.lessons.split("/")[0]);
  });

  const totalProgress = Math.round(courses.reduce((acc, c) => acc + c.progress, 0) / courses.length);
  const featured = sorted[0] ?? courses[0];

  const bentoSpans = [
    "lg:col-span-7",
    "lg:col-span-5",
    "lg:col-span-5",
    "lg:col-span-7",
    "lg:col-span-4",
    "lg:col-span-8",
  ];

  return (
    <div className="space-y-6">
      {/* Header — asymmetric split, 1 eyebrow only for entire page */}
      <m.div
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-hidden rounded-[24px] border border-blush-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
      >
        <div className="grid lg:grid-cols-[1.35fr_0.65fr]">
          {/* Left: headline + search */}
          <div className="p-6 lg:p-8">
            <p className="text-[11px] font-medium tracking-[0.18em] text-sage-700">SEMESTER 2 · 2026</p>
            <h1 className={cn("mt-3 text-[30px] font-medium leading-[0.95] tracking-[-0.03em] lg:text-[40px]", isDark ? "text-ink-900" : "text-ink-900")}>
              Courses shaped <span className="font-serif italic font-normal tracking-tight text-sage-700">around you</span>
            </h1>
            <p className="mt-3 max-w-[46ch] text-sm leading-relaxed text-ink-500">Six active courses in one calm space — pick up where you left off or start something new.</p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <MagnifyingGlass size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" />
                <label htmlFor="courses-search" className="sr-only">Search courses</label>
                <input
                  id="courses-search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search courses — try Biology, Equations, Poetry …"
                  className="h-[44px] w-full rounded-xl border border-blush-200 bg-blush-50/50 pl-10 pr-10 text-sm placeholder:text-ink-300 focus:border-sage-300 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sage-100"
                />
                {query && (
                  <button
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white p-1.5 text-ink-500 ring-1 ring-blush-200 hover:bg-blush-50"
                  >
                    <X size={14} weight="bold" />
                  </button>
                )}
              </div>
              <div className="relative">
                <label htmlFor="sort-select" className="sr-only">Sort courses</label>
                <div className="flex h-[44px] items-center gap-2 rounded-xl border border-blush-200 bg-white px-3 shadow-sm">
                  <FunnelSimple size={14} className="text-ink-400" />
                  <select
                    id="sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    className="bg-transparent pr-6 text-sm font-medium text-ink-700 focus:outline-none"
                  >
                    <option value="Progress">Most progress</option>
                    <option value="Newest">Newest</option>
                    <option value="Lessons">Fewest lessons left</option>
                  </select>
                  <CaretDown size={12} weight="bold" className="pointer-events-none -ml-4 text-ink-400" />
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {categories.map((cat) => {
                const active = activeCat === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCat(cat)}
                    className={cn(
                      "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                      active ? "bg-sage-700 text-white shadow-sm" : "border border-blush-200 bg-white text-ink-600 hover:bg-blush-50 hover:text-ink-900"
                    )}
                  >
                    {cat}
                  </button>
                );
              })}
              <span className="ml-1 inline-flex items-center rounded-full bg-blush-50 px-3 py-1 text-xs font-medium text-ink-500">
                {sorted.length} of {courses.length} shown
              </span>
            </div>
          </div>

          {/* Right: stats — tinted, editorial */}
          <div className="relative flex flex-col justify-between border-t border-blush-100 bg-gradient-to-br from-sage-50 via-blush-50/60 to-white p-6 lg:border-l lg:border-t-0 lg:p-8">
            <div className="absolute right-6 top-6 hidden h-16 w-16 items-center justify-center rounded-2xl bg-white/80 text-sage-700 shadow-sm ring-1 ring-blush-200 backdrop-blur lg:flex">
              <GraduationCap size={22} weight="fill" />
            </div>
            <div>
              <p className="text-sm font-medium leading-none tracking-tight text-ink-900">Your progress</p>
              <p className="mt-1 text-xs leading-none text-ink-500">Across all courses</p>
              <div className="mt-5 flex items-end gap-3">
                <p className="font-serif text-[42px] font-medium leading-none tracking-[-0.03em] text-sage-800">{totalProgress}%</p>
                <p className="mb-1 text-xs font-medium leading-none text-sage-700">avg. completion</p>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white p-1 ring-1 ring-blush-200">
                <div className="h-full rounded-full bg-sage-700" style={{ width: `${totalProgress}%` }} />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-white p-3 ring-1 ring-blush-200">
                  <p className="flex items-center gap-1 font-mono text-sm font-medium leading-none"><Clock size={12} weight="bold" className="text-sage-700" /> 19.7h</p>
                  <p className="mt-1 text-[11px] leading-none text-ink-500">left to finish</p>
                </div>
                <div className="rounded-2xl bg-white p-3 ring-1 ring-blush-200">
                  <p className="flex items-center gap-1 font-mono text-sm font-medium leading-none"><BookOpen size={12} weight="bold" className="text-sage-700" /> 6</p>
                  <p className="mt-1 text-[11px] leading-none text-ink-500">active courses</p>
                </div>
                <div className="rounded-2xl bg-white p-3 ring-1 ring-blush-200">
                  <p className="flex items-center gap-1 font-mono text-sm font-medium leading-none"><Fire size={12} weight="fill" className="text-sage-700" /> 12d</p>
                  <p className="mt-1 text-[11px] leading-none text-ink-500">current streak</p>
                </div>
              </div>
            </div>
            <div className="mt-6 flex items-center gap-2 rounded-2xl border border-white bg-white/70 p-3 backdrop-blur">
              <img src="https://picsum.photos/seed/amara/80/80" alt="Amara" className="h-8 w-8 rounded-full object-cover ring-1 ring-blush-200" />
              <div className="flex-1 leading-none">
                <p className="text-xs font-medium">Next up: {featured?.title}</p>
                <p className="mt-1 text-[11px] text-ink-500">{featured?.instructor} · {featured?.lessons} · {featured?.time}</p>
              </div>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sage-700 text-white">
                <Play size={12} weight="fill" className="ml-0.5" />
              </span>
            </div>
          </div>
        </div>
      </m.div>

      {/* Featured — editorial split, distinct from header */}
      <m.div
        initial={reduce ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, delay: 0.05 }}
        className="overflow-hidden rounded-[24px] border border-blush-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
      >
        <div className="grid lg:grid-cols-[0.95fr_1.05fr]">
          <div className="relative overflow-hidden bg-blush-50 lg:order-2">
            <img src={featured.img} alt={featured.title} className="h-[260px] w-full object-cover lg:h-full lg:min-h-[360px]" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent" />
            <div className="absolute left-4 top-4 flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-ink-700 shadow-sm ring-1 ring-black/5">
                <Sparkle size={12} weight="fill" className="text-sage-700" /> Featured — continue
              </span>
            </div>
            <div className="absolute bottom-4 left-4 right-4 flex items-center gap-3 rounded-2xl border border-white/60 bg-white/90 p-3 shadow-[0_8px_24px_rgba(0,0,0,0.08)] backdrop-blur">
              <img src={`https://picsum.photos/seed/${featured.instructor.replace(/\W/g, "")}/80/80`} alt={featured.instructor} className="h-9 w-9 rounded-full object-cover ring-1 ring-blush-200" />
              <div className="flex-1 leading-none">
                <p className="text-sm font-medium">{featured.instructor}</p>
                <p className="mt-1 text-xs text-ink-500">{featured.level} · {featured.students} students</p>
              </div>
              <span className="rounded-full bg-sage-50 px-2.5 py-1 text-xs font-medium text-sage-700 ring-1 ring-sage-200">{featured.tag}</span>
            </div>
          </div>
          <div className="flex flex-col p-6 lg:p-8">
            <div className="flex items-center gap-2 text-xs text-ink-500">
              <span className={cn("flex h-7 w-7 items-center justify-center rounded-xl ring-1", featured.iconWrap)}>
                <featured.icon size={14} weight="regular" />
              </span>
              <span className="text-[12px] font-medium tracking-wide text-ink-500">{featured.meta}</span>
              <span className="h-1 w-1 rounded-full bg-ink-300" />
              <span className="inline-flex items-center gap-1 text-[12px]"><Clock size={12} /> {featured.time}</span>
            </div>
            <h2 className="mt-4 text-[24px] font-medium leading-[1.15] tracking-[-0.02em] lg:text-[26px]">{featured.title}</h2>
            <p className="mt-3 max-w-[48ch] text-sm leading-relaxed text-ink-500">{featured.description} — tactile diagrams, checkpoint quizzes, and a calm recap at the end of each lesson.</p>
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="text-ink-500">Progress</span>
                <span className="font-mono text-sage-700">{featured.progress}% · {featured.lessons}</span>
              </div>
              <div className="mt-2 relative flex h-[18px] items-center overflow-hidden rounded-full bg-blush-100 p-1 ring-1 ring-black/[0.04]">
                <div className="relative h-full overflow-hidden rounded-full bg-sage-700" style={{ width: `${featured.progress}%` }}>
                  <div className="absolute inset-0 bg-gradient-to-r from-sage-700 via-sage-600 to-sage-700" />
                  <div className="absolute inset-0 opacity-[0.1]" style={{ backgroundImage: `repeating-linear-gradient(-45deg, transparent 0 6px, white 6px 7px)` }} />
                </div>
                <div className="pointer-events-none absolute top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow ring-1 ring-sage-200" style={{ left: `calc(${featured.progress}% - 10px)` }}>
                  <Star size={10} weight="fill" className="text-sage-700" />
                </div>
              </div>
            </div>
            <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
              <button className="inline-flex h-[40px] items-center gap-2 rounded-xl bg-sage-700 px-5 text-sm font-medium text-white hover:bg-sage-800 active:scale-[0.98]">
                <Play size={14} weight="fill" /> Continue
              </button>
              <button
                onClick={() => setActiveNav("Library")}
                className="inline-flex h-[40px] items-center gap-2 rounded-xl border border-blush-200 bg-white px-4 text-sm font-medium text-ink-700 hover:bg-blush-50"
              >
                <Eye size={14} /> View details
              </button>
              <span className="hidden items-center gap-1.5 text-xs text-ink-500 lg:inline-flex">
                <Users size={14} /> {featured.students} enrolled · {featured.level}
              </span>
            </div>
          </div>
        </div>
      </m.div>

      {/* Bento catalog — asymmetric, varied spans */}
      <div>
        <div className="mb-4 flex items-end justify-between">
          <h3 className={cn("text-[18px] font-medium tracking-tight", isDark ? "text-white" : "text-ink-900")}>All courses</h3>
          <span className="rounded-full border border-blush-200 bg-white px-3 py-1 text-xs font-medium text-ink-600">{sorted.length} courses</span>
        </div>

        <div className="grid grid-cols-12 gap-4">
          {sorted.map((c, i) => {
            const Icon = c.icon;
            const span = bentoSpans[i % bentoSpans.length];
            const isWide = i % 6 === 0 || i % 6 === 3 || i % 6 === 5;
            return (
              <m.div
                key={c.id}
                initial={reduce ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: i * 0.05 }}
                className={cn(
                  "group flex flex-col overflow-hidden rounded-[20px] border border-blush-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_28px_rgba(90,112,96,0.08)]",
                  "col-span-12 md:col-span-6",
                  span
                )}
              >
                <div className={cn("relative overflow-hidden bg-blush-50", isWide ? "h-[190px]" : "h-[168px]")}>
                  <img src={c.img} alt={c.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
                  <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-ink-700 shadow-sm ring-1 ring-black/5">{c.tag}</span>
                  <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-ink-700 shadow-sm backdrop-blur">
                    <Clock size={11} weight="bold" /> {c.time}
                  </span>
                  <span className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink-700 shadow-sm backdrop-blur">
                    <Play size={12} weight="fill" className="ml-0.5" />
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center gap-2">
                    <span className={cn("flex h-8 w-8 items-center justify-center rounded-xl ring-1", c.iconWrap)}>
                      <Icon size={16} weight="regular" />
                    </span>
                    <div className="min-w-0 flex-1 leading-none">
                      <p className="truncate text-[11px] font-medium tracking-wide text-ink-500">{c.meta}</p>
                      <p className="mt-1 text-xs text-ink-500">{c.instructor} · {c.level}</p>
                    </div>
                    <span className="hidden items-center gap-1 rounded-full bg-blush-50 px-2 py-1 text-[11px] font-medium text-ink-600 md:inline-flex">
                      <Users size={11} /> {c.students}
                    </span>
                  </div>
                  <h4 className="mt-3 line-clamp-1 text-[16px] font-medium leading-tight tracking-tight">{c.title}</h4>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-500">{c.description}</p>
                  <div className="mt-4 flex items-center gap-2">
                    <span className="rounded-full bg-blush-50 px-2.5 py-1 text-xs font-medium text-ink-600">{c.lessons}</span>
                    <span className="text-xs text-ink-400">·</span>
                    <span className="text-xs font-medium text-sage-700">{c.progress}% complete</span>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="relative flex h-[10px] flex-1 items-center overflow-hidden rounded-full bg-blush-100 p-1 ring-1 ring-black/[0.04]">
                      <div className="h-full rounded-full bg-sage-700" style={{ width: `${c.progress}%` }} />
                    </div>
                    <span className="font-mono text-xs font-medium">{c.progress}%</span>
                  </div>
                  <div className="mt-4 flex items-center gap-1.5 border-t border-blush-100 pt-3 text-xs font-medium text-sage-700">
                    <span>Continue</span>
                    <ArrowRight size={12} weight="bold" />
                  </div>
                </div>
              </m.div>
            );
          })}
          {sorted.length === 0 && (
            <div className="col-span-12 rounded-[20px] border border-dashed border-blush-300 bg-white px-6 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blush-50 text-ink-400">
                <MagnifyingGlass size={20} />
              </div>
              <p className="mt-3 text-sm font-medium">No courses match</p>
              <p className="mt-1 text-sm text-ink-500">Try a different search or category — or clear filters.</p>
              <button
                onClick={() => {
                  setQuery("");
                  setActiveCat("All");
                }}
                className="mt-4 rounded-xl bg-sage-700 px-4 py-2 text-sm font-medium text-white hover:bg-sage-800"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Learning paths — different layout family: minimal rows, not image cards */}
      <m.div
        initial={reduce ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="overflow-hidden rounded-[20px] border border-blush-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-700 text-white">
              <Sparkle size={16} weight="fill" />
            </span>
            <div>
              <p className="text-sm font-medium leading-none">Learning paths</p>
              <p className="mt-1 text-xs leading-none text-ink-500">Curated sequences — follow the thread, not just single lessons</p>
            </div>
          </div>
          <button
            onClick={() => setActiveNav("Library")}
            className="hidden items-center gap-1.5 rounded-full border border-blush-200 bg-white px-3 py-1.5 text-xs font-medium text-ink-600 hover:bg-blush-50 sm:inline-flex"
          >
            Browse Library <ArrowRight size={12} weight="bold" />
          </button>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
          {[
            { title: "Biology Core", count: "3 courses · 32 lessons", desc: "Cells → genetics → systems", accent: "bg-sage-50 ring-sage-200", dot: "bg-sage-700" },
            { title: "Math Foundations", count: "2 courses · 23 lessons", desc: "Algebra → calculus, step by step", accent: "bg-blush-50 ring-blush-200", dot: "bg-ink-700" },
            { title: "Literary Craft", count: "2 courses · 14 lessons", desc: "Narrative → close reading & voice", accent: "bg-white ring-blush-200", dot: "bg-sage-700" },
          ].map((p) => (
            <div key={p.title} className={cn("flex items-center gap-4 rounded-2xl border p-4", p.accent)}>
              <span className={cn("h-2 w-2 shrink-0 rounded-full", p.dot)} />
              <div className="flex-1">
                <p className="text-sm font-medium leading-none">{p.title}</p>
                <p className="mt-1 text-xs font-medium leading-none text-ink-500">{p.count}</p>
                <p className="mt-1 text-xs leading-none text-ink-400">{p.desc}</p>
              </div>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-ink-600 ring-1 ring-black/5">
                <ArrowRight size={14} weight="bold" />
              </span>
            </div>
          ))}
        </div>
      </m.div>

      <p className={cn("mx-auto max-w-[60ch] text-center text-xs leading-relaxed", isDark ? "text-white/40" : "text-ink-300")}>
        Petals Learn · Courses update as you progress — your streak and analytics live on the Dashboard
      </p>
    </div>
  );
}

function DashboardView({ isDark, reduce }: { isDark: boolean; reduce: boolean | null }) {
  const [query, setQuery] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedYear, setSelectedYear] = useState(2026);
  const [yearOpen, setYearOpen] = useState(false);

  const filtered = courses.filter((c) =>
    [c.title, c.meta, c.description, c.tag].join(" ").toLowerCase().includes(query.toLowerCase())
  );

  const activeFilter = query === "" ? "All" : ["Biology", "Mathematics", "Literature"].find((f) => query.toLowerCase() === f.toLowerCase()) || "Custom";

  const yearData: Record<number, Array<{ id: string; value: number }>> = {
    2024: Array.from({ length: 371 }, (_, i) => ({ id: `2024-${i}`, value: i % 7 === 0 ? 0 : i % 11 === 0 ? 1 : i % 5 === 0 ? 2 : i > 300 && i < 312 ? 3 : ((i * 9301 + 49297) % 233280) % 2 })),
    2025: Array.from({ length: 371 }, (_, i) => ({ id: `2025-${i}`, value: i % 9 === 0 ? 0 : i % 6 === 0 ? 1 : i % 4 === 0 ? 2 : i > 320 ? 3 : ((i * 9301 + 49297) % 233280) % 3 })),
    2026: [
      1, 2, 0, 3, 2, 1, 0, 2, 3, 3, 2, 1, 0, 3, 3, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2, ...Array(343).fill(0).map((_, i) => {
        const idx = i + 28;
        if (idx >= 340) return 3;
        if (idx % 13 === 0) return 0;
        if (idx % 7 === 0) return 1;
        if (idx % 4 === 0) return 2;
        return idx % 3 === 0 ? 1 : 2;
      }),
    ].flat().map((value, idx) => ({ id: `2026-${idx}`, value })),
  };

  const streakData = yearData[selectedYear] || yearData[2026];

  return (
    <>
      <GreetingHeader isDark={isDark} reduce={reduce} />
      <SearchBar query={query} setQuery={setQuery} filterOpen={filterOpen} setFilterOpen={setFilterOpen} filtered={filtered} activeFilter={activeFilter} />
      <div className="grid grid-cols-12 gap-3 lg:gap-4">
        <ContinueCard reduce={reduce} />
      </div>
      <div className="mt-3 grid grid-cols-12 gap-3">
        <StreakSection reduce={reduce} streakData={streakData} selectedYear={selectedYear} setSelectedYear={setSelectedYear} yearOpen={yearOpen} setYearOpen={setYearOpen} />
        <AnalyticsCard reduce={reduce} selectedYear={selectedYear} />
      </div>
      <CoursesGrid filtered={filtered} reduce={reduce} setQuery={setQuery} isDark={isDark} />
      <p className={cn("mx-auto mt-6 max-w-[65ch] text-center text-xs leading-relaxed", isDark ? "text-white/40" : "text-ink-300")}>Petals Learn · Purely educational workspace</p>
    </>
  );
}

export default function App() {
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteId, setPaletteId] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("petals-palette");
      if (saved && palettes.find((p) => p.id === saved)) return saved;
    }
    return "blush-sage";
  });
  const reduce = useReducedMotion();
  const isDark = !!palettes.find((p) => p.id === paletteId && (p as unknown as { dark?: boolean }).dark);

  useEffect(() => {
    const pal = palettes.find((p) => p.id === paletteId);
    if (!pal) return;
    Object.entries(pal.vars).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));
    document.documentElement.style.setProperty("--background", pal.vars["--background"]);
    localStorage.setItem("petals-palette", paletteId);
  }, [paletteId]);

  const navItems = [
    { label: "Dashboard", icon: House },
    { label: "Courses", icon: Books },
    { label: "Library", icon: BookmarkSimple },
    { label: "Assessments", icon: ClipboardText },
  ];

  return (
    <LazyMotion features={domAnimation}>
      <div className="relative min-h-screen text-ink-900 selection:bg-sage-200">
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute inset-0 bg-[#FFF7F8]" />
          <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-transparent" />
          <div className="absolute -top-24 -left-24 h-[680px] w-[680px] rounded-full bg-gradient-to-br from-sage-100/40 via-sage-50/20 to-transparent blur-[80px]" />
          <div className="absolute -top-32 right-[-8%] h-[720px] w-[720px] rounded-full bg-gradient-to-br from-[#FADADD]/28 via-[#FADADD]/14 to-transparent blur-[90px]" />
          <div className="absolute left-[18%] top-[42%] h-[520px] w-[760px] -translate-x-1/2 rounded-full bg-gradient-to-r from-sage-50/30 via-blush-100/20 to-transparent blur-[70px]" />
          <div className="absolute inset-x-0 bottom-0 h-[420px] bg-gradient-to-t from-white/25 via-blush-50/15 to-transparent" />
          <div className="absolute bottom-[-6%] right-[-4%] h-[640px] w-[720px] rounded-full bg-gradient-to-tl from-sage-300/28 via-sage-200/18 to-transparent blur-[80px]" />
          <div className="absolute bottom-0 right-0 h-[520px] w-[520px] rounded-full bg-sage-400/14 blur-[65px]" />
          <div className="absolute bottom-[4%] right-[10%] h-[380px] w-[420px] rounded-full bg-sage-200/20 blur-[55px]" />
          <div
            className="absolute inset-0 opacity-[0.16]"
            style={{
              color: "var(--color-blush-400)",
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='240' height='240' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M 240 0 V 240 M 0 240 H 240' stroke='currentColor' stroke-width='2.5' stroke-dasharray='10 10' stroke-linecap='round' fill='none'/%3E%3C/svg%3E")`,
              backgroundSize: "240px 240px",
            }}
          />
          <div
            className="absolute inset-0 opacity-[0.022]"
            style={{
              backgroundImage: `radial-gradient(circle at 1px 1px, #1A1E1D 1px, transparent 0)`,
              backgroundSize: "28px 28px",
            }}
          />
          <div
            className="absolute inset-0 opacity-[0.015]"
            style={{
              backgroundImage: `repeating-linear-gradient( -45deg, transparent 0 28px, #5A7060 28px 29px)`,
            }}
          />
        </div>

        <MobileDrawer mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} activeNav={activeNav} setActiveNav={setActiveNav} navItems={navItems} />
        <DesktopSidebar activeNav={activeNav} setActiveNav={setActiveNav} navItems={navItems} />

        <div className="lg:pl-[300px]">
          <AppHeader setMobileOpen={setMobileOpen} />
          <main className="mx-auto max-w-[1280px] px-4 py-4 lg:px-6 lg:py-5">
            {activeNav === "Settings" ? (
              <SettingsView paletteId={paletteId} setPaletteId={setPaletteId} isDark={isDark} />
            ) : activeNav === "Courses" ? (
              <CoursesView isDark={isDark} reduce={reduce} setActiveNav={setActiveNav} />
            ) : activeNav === "Dashboard" ? (
              <DashboardView isDark={isDark} reduce={reduce} />
            ) : (
              <PlaceholderView activeNav={activeNav} setActiveNav={setActiveNav} />
            )}
          </main>
        </div>

        <div
          className="pointer-events-none fixed inset-0 z-10 opacity-[0.025] mix-blend-multiply"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          }}
        />
      </div>
    </LazyMotion>
  );
}
