import { cn } from "@/lib/utils";
import { ContinueCard } from "@/modules/features/dashboard/ContinueCard/ContinueCard";
import { StreakSection } from "@/modules/features/dashboard/StreakSection/StreakSection";
import { AnalyticsCard } from "@/modules/features/dashboard/AnalyticsCard/AnalyticsCard";
import { CoursesGrid } from "@/modules/features/dashboard/CoursesGrid/CoursesGrid";
import { useStreakData } from "@/modules/hooks/useStreakData";

type Props = {
  isDark: boolean;
  reduce: boolean | null;
};

export function DashboardView({ isDark, reduce }: Props) {
  const { selectedYear, setSelectedYear, yearOpen, setYearOpen, streakData } =
    useStreakData();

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
