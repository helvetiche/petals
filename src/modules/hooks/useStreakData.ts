import { useMemo, useState } from "react";
import { STREAK_YEAR_DATA } from "@/modules/core/data/streak";
import type { StreakCell } from "@/modules/core/types";

export function useStreakData(initialYear = 2026) {
  const [selectedYear, setSelectedYear] = useState(initialYear);
  const [yearOpen, setYearOpen] = useState(false);

  const streakData: StreakCell[] = useMemo(
    () => STREAK_YEAR_DATA[selectedYear] ?? STREAK_YEAR_DATA[2026],
    [selectedYear]
  );

  return {
    selectedYear,
    setSelectedYear,
    yearOpen,
    setYearOpen,
    streakData,
  };
}
