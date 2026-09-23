import { useState } from "react";
import { cn } from "@/lib/utils";
import { SearchBar } from "@/modules/features/dashboard/SearchBar";
import { ContinueCard } from "@/modules/features/dashboard/ContinueCard";
import { StreakSection } from "@/modules/features/dashboard/StreakSection";
import { AnalyticsCard } from "@/modules/features/dashboard/AnalyticsCard";
import { CoursesGrid } from "@/modules/features/dashboard/CoursesGrid";
import { useDashboardCourseFilter } from "@/modules/hooks/useCourses";
import { useStreakData } from "@/modules/hooks/useStreakData";

type Props = {
  isDark: boolean;
  reduce: boolean | null;
};

export function DashboardView({ isDark, reduce }: Props) {
  const [filterOpen, setFilterOpen] = useState(false);
  const { query, setQuery, filtered, activeFilter } =
    useDashboardCourseFilter();
  const { selectedYear, setSelectedYear, yearOpen, setYearOpen, streakData } =
    useStreakData();

  return (
    <>
      <div className="mb-8">
        <SearchBar
          query={query}
          setQuery={setQuery}
          filterOpen={filterOpen}
          setFilterOpen={setFilterOpen}
          filtered={filtered}
          activeFilter={activeFilter}
        />
      </div>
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
        <CoursesGrid
          filtered={filtered}
          reduce={reduce}
          setQuery={setQuery}
          isDark={isDark}
        />
      </div>
      <p
        className={cn(
          "mx-auto mt-10 max-w-[65ch] text-center text-xs leading-relaxed",
          isDark ? "text-white/40" : "text-ink-300",
        )}
      >
        Petals Learn · Purely educational workspace
      </p>
    </>
  );
}
