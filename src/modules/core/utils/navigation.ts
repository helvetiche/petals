/**
 * Navigation route utilities — pure, testable, single responsibility.
 * Hash routing keeps the app routeless (single index.html, no server
 * routes, no router dep) while making pages shareable + history-aware.
 */

export const NAV_STORAGE_KEY = "petals-active-nav";

export function navSlug(label: string): string {
  return label.trim().toLowerCase();
}

/** Canonical `#/courses` form for a nav label. */
export function hashForNav(label: string): string {
  return `#/${navSlug(label)}`;
}

/**
 * Parse a location.hash (`#/courses`, `#courses`, `#/Courses`) back to the
 * canonical label from `validLabels` (case-insensitive). Null when missing
 * or unknown — caller decides fallback.
 */
export function parseHashToNav(
  hash: string,
  validLabels: string[],
): string | null {
  const slug = hash
    .replace(/^#\/?/, "")
    .split("?")[0]
    .split("/")[0]
    .trim()
    .toLowerCase();
  if (!slug) return null;
  return validLabels.find((l) => navSlug(l) === slug) ?? null;
}

export function getStoredNav(
  fallback: string,
  validLabels: string[],
): string {
  try {
    const saved = localStorage.getItem(NAV_STORAGE_KEY);
    if (saved && validLabels.includes(saved)) return saved;
  } catch {
    // storage unavailable (SSR/private mode) — fall through
  }
  return fallback;
}

export function persistNav(label: string): void {
  try {
    localStorage.setItem(NAV_STORAGE_KEY, label);
  } catch {
    // ignore write failures
  }
}
