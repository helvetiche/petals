/**
 * Shared utilities — single source for class merging.
 * Kept intentionally tiny and dependency-free for reliability.
 */
export function cn(...classes: (string | false | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}
