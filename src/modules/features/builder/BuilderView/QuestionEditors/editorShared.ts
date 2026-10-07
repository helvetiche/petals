import { cn } from "@/lib/utils";
import type { QuizQuestion } from "@/modules/core/types";

export type Update = (patch: Partial<QuizQuestion> & { id: string }) => void;

export const LETTERS = ["A", "B", "C", "D", "E", "F"];

export function fieldClass(extra?: string) {
  return cn(
    "w-full rounded-xl border border-blush-200 bg-white px-3 py-2.5 text-sm text-ink-900 placeholder:text-ink-300 transition focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200",
    extra,
  );
}
