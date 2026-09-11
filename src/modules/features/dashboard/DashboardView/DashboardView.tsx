import { useState } from "react";
import { cn } from "@/lib/utils";
import { GreetingHeader } from "@/modules/features/dashboard/GreetingHeader";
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
  const { query, setQuery, filtered, activeFilter } = useDashboardCourseFilter();
  const { selectedYear, setSelectedYear, yearOpen, setYearOpen, streakData } = useStreakData();

  return (
    <>
      <GreetingHeader isDark={isDark} reduce={reduce} />
      <SearchBar query={query} setQuery={setQuery} filterOpen={filterOpen} setFilterOpen={setFilterOpen} filtered={filtered} activeFilter={activeFilter} />
      <div className="grid grid-cols-12 gap-3 lg:gap-4">
        <ContinueCard reduce={reduce} />
      </div>
      <div className="mt-3 grid grid-cols-12 gap-3">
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
      <CoursesGrid filtered={filtered} reduce={reduce} setQuery={setQuery} isDark={isDark} />
      <p className={cn("mx-auto mt-6 max-w-[65ch] text-center text-xs leading-relaxed", isDark ? "text-white/40" : "text-ink-300")}>
        Petals Learn · Purely educational workspace
      </p>
    </>
  );
}
