import type { StreakCell } from "@/modules/core/types";

/**
 * Deterministic streak generation — pure function, no side-effects.
 * Extracted for testability and isolation from UI.
 */
function generateYear2024(): StreakCell[] {
  return Array.from({ length: 371 }, (_, i) => ({
    id: `2024-${i}`,
    value:
      i % 7 === 0
        ? 0
        : i % 11 === 0
          ? 1
          : i % 5 === 0
            ? 2
            : i > 300 && i < 312
              ? 3
              : ((i * 9301 + 49297) % 233280) % 2,
  }));
}

function generateYear2025(): StreakCell[] {
  return Array.from({ length: 371 }, (_, i) => ({
    id: `2025-${i}`,
    value:
      i % 9 === 0
        ? 0
        : i % 6 === 0
          ? 1
          : i % 4 === 0
            ? 2
            : i > 320
              ? 3
              : ((i * 9301 + 49297) % 233280) % 3,
  }));
}

function generateYear2026(): StreakCell[] {
  const raw: number[] = [
    1,
    2,
    0,
    3,
    2,
    1,
    0,
    2,
    3,
    3,
    2,
    1,
    0,
    3,
    3,
    2,
    3,
    3,
    3,
    3,
    3,
    3,
    3,
    3,
    3,
    3,
    3,
    2,
    ...Array(343)
      .fill(0)
      .map((_, i) => {
        const idx = i + 28;
        if (idx >= 340) return 3;
        if (idx % 13 === 0) return 0;
        if (idx % 7 === 0) return 1;
        if (idx % 4 === 0) return 2;
        return idx % 3 === 0 ? 1 : 2;
      }),
  ].flat();
  return raw.map((value, idx) => ({ id: `2026-${idx}`, value }));
}

export const STREAK_YEAR_DATA: Record<number, StreakCell[]> = {
  2024: generateYear2024(),
  2025: generateYear2025(),
  2026: generateYear2026(),
};

export const BEST_BY_YEAR: Record<number, number> = {
  2024: 22,
  2025: 16,
  2026: 18,
};
export const CURRENT_STREAK = 12;
