import { lazy } from "react";
import { DashboardView } from "@/modules/features/dashboard/DashboardView/DashboardView";

// The builder is an on-demand page: keep its editor and crop/drawer stack out
// of the initial bundle until someone actually opens it.
export function preloadBuilder() {
  return import("@/modules/features/builder/BuilderView/BuilderView");
}

const BuilderView = lazy(() =>
  preloadBuilder().then((m) => ({ default: m.BuilderView })),
);

const CoursesView = lazy(() =>
  import("@/modules/features/courses/CoursesView/CoursesView").then((m) => ({
    default: m.CoursesView,
  })),
);
const LibraryView = lazy(() =>
  import("@/modules/features/library/LibraryView/LibraryView").then((m) => ({
    default: m.LibraryView,
  })),
);
const ProfileView = lazy(() =>
  import("@/modules/features/profile/ProfileView/ProfileView").then((m) => ({
    default: m.ProfileView,
  })),
);
const SettingsView = lazy(() =>
  import("@/modules/features/settings/SettingsView/SettingsView").then((m) => ({
    default: m.SettingsView,
  })),
);
const PlaceholderView = lazy(() =>
  import("@/modules/features/placeholder/PlaceholderView/PlaceholderView").then(
    (m) => ({
      default: m.PlaceholderView,
    }),
  ),
);

export type ActiveViewProps = {
  activeNav: string;
  night: boolean;
  reduce: boolean | null;
  paletteId: string;
  setPaletteId: (id: string) => void;
  stargaze: boolean;
  toggleStargaze: () => void;
  nightDepth: number;
  setNightDepth: (d: number) => void;
  setActiveNav: (v: string) => void;
};

export function ActiveView({
  activeNav,
  night,
  reduce,
  paletteId,
  setPaletteId,
  stargaze,
  toggleStargaze,
  nightDepth,
  setNightDepth,
  setActiveNav,
}: ActiveViewProps) {
  if (activeNav === "Settings") {
    return (
      <SettingsView
        paletteId={paletteId}
        setPaletteId={setPaletteId}
        isDark={night}
        stargaze={stargaze}
        onToggleStargaze={toggleStargaze}
        nightDepth={nightDepth}
        onDepthChange={setNightDepth}
      />
    );
  }
  if (activeNav === "Explore") {
    return (
      <CoursesView isDark={night} reduce={reduce} setActiveNav={setActiveNav} />
    );
  }
  if (activeNav === "My Shelf") {
    return <LibraryView reduce={reduce} />;
  }
  if (activeNav === "Profile") {
    return (
      <ProfileView isDark={night} reduce={reduce} setActiveNav={setActiveNav} />
    );
  }
  if (activeNav === "Garden" || activeNav === "Builder") {
    return (
      <DashboardView
        isDark={night}
        reduce={reduce}
        setActiveNav={setActiveNav}
        refreshKey={activeNav}
      />
    );
  }
  return <PlaceholderView activeNav={activeNav} setActiveNav={setActiveNav} />;
}

export { BuilderView };
