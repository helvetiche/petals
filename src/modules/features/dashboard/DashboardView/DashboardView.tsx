import { ContinueCard } from "@/modules/features/dashboard/ContinueCard/ContinueCard";
import { CoursesGrid } from "@/modules/features/dashboard/CoursesGrid/CoursesGrid";

type Props = {
  isDark: boolean;
  reduce: boolean | null;
  setActiveNav: (v: string) => void;
  /** Route key, so the continue card re-reads the shelf after editing. */
  refreshKey?: string;
};

export function DashboardView({
  isDark,
  reduce,
  setActiveNav,
  refreshKey,
}: Props) {
  return (
    <>
      <div className="grid grid-cols-12 gap-4 lg:gap-6">
        <ContinueCard reduce={reduce} refreshKey={refreshKey} />
      </div>
      <div className="mt-6">
        <CoursesGrid
          reduce={reduce}
          isDark={isDark}
          onViewAll={() => setActiveNav("Explore")}
        />
      </div>
    </>
  );
}
