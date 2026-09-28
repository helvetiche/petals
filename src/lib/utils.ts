/**
 * Shared utilities — single source for class merging.
 * `clsx` handles conditionals/arrays, `tailwind-merge` resolves conflicting
 * Tailwind utilities so the *last* class wins. That second half is what makes
 * `className` overrides on primitives (Drawer width, Modal size) actually work
 * instead of silently emitting both utilities and letting CSS order decide.
 */
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
