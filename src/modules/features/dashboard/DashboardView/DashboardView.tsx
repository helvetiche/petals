import { useState } from "react";
import { cn } from "@/lib/utils";
import { ContinueCard } from "@/modules/features/dashboard/ContinueCard/ContinueCard";
import { StreakSection } from "@/modules/features/dashboard/StreakSection/StreakSection";
import { AnalyticsCard } from "@/modules/features/dashboard/AnalyticsCard/AnalyticsCard";
import { CoursesGrid } from "@/modules/features/dashboard/CoursesGrid/CoursesGrid";
import { STREAK_YEAR_DATA } from "@/modules/core/data/streak";
import type { StreakCell } from "@/modules/core/types";

type Props = {
  isDark: boolean;
  reduce: boolean | null;
};

export function DashboardView({ isDark, reduce }: Props) {
  const [selectedYear, setSelectedYear] = useState(2026);
  const [yearOpen, setYearOpen] = useState(false);

  const streakData: StreakCell[] =
    STREAK_YEAR_DATA[selectedYear] ?? STREAK_YEAR_DATA[2026];

  return (
    <>
      <div className="grid grid-cols-12 gap-4 lg:gap-6">
        <ContinueCard reduce={reduce} />
      </div>
      <div className="mt-6 grid grid-cols-12 gap-4 lg:gap-6">
        <StreakSection
          reduce={reduce}
          streakData={streakData}
          selectedYear={selectedYear}
          setSelectedYear={setSelectedYear}
          yearOpen={yearOpen}
          setYearOpen={setYearOpen}
        />
        <AnalyticsCard reduce={reduce} selectedYear={selectedYear} />
      </div>
      <div className="mt-6">
        <CoursesGrid reduce={reduce} isDark={isDark} />
      </div>
      <p
        className={cn(
          "mx-auto mt-10 max-w-[65ch] text-center text-xs leading-relaxed",
          isDark ? "text-white/40" : "text-ink-300",
        )}
      >
        Garden · A garden of knowledge — grow together
      </p>
    </>
  );
}
