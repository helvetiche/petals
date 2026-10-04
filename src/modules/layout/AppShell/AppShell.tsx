import type { ReactNode } from "react";
import { List } from "@phosphor-icons/react";
import { Background } from "@/modules/layout/Background/Background";
import { PageHeader } from "@/modules/layout/PageHeader/PageHeader";
import { DesktopSidebar } from "@/modules/features/navigation/DesktopSidebar/DesktopSidebar";
import { MobileDrawer } from "@/modules/features/navigation/MobileDrawer/MobileDrawer";
import { GardenCreateButton } from "@/modules/features/dashboard/GardenCreateButton/GardenCreateButton";
import { NAV_ITEMS } from "@/modules/core/data/navigation";

type Props = {
  activeNav: string;
  setActiveNav: (v: string) => void;
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
  isDark?: boolean;
  stargaze?: boolean;
  onCreateGarden?: () => void;
  children: ReactNode;
};

export function AppShell({
  activeNav,
  setActiveNav,
  mobileOpen,
  setMobileOpen,
  isDark = false,
  stargaze = false,
  onCreateGarden,
  children,
}: Props) {
  return (
    <div className="relative min-h-screen text-ink-900 selection:bg-sage-200">
      <Background stargaze={stargaze} />
      <MobileDrawer
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        activeNav={activeNav}
        setActiveNav={setActiveNav}
        navItems={NAV_ITEMS}
      />
      <DesktopSidebar
        activeNav={activeNav}
        setActiveNav={setActiveNav}
        navItems={NAV_ITEMS}
      />
      <div className="lg:pl-[300px]">
        {/* Mobile menu trigger — floats so the top bar can stay gone */}
        <button
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          className="fixed left-5 top-4 z-30 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink-700 shadow-sm ring-1 ring-black/5 transition hover:bg-white active:scale-[0.96] lg:hidden"
        >
          <List size={18} weight="regular" />
        </button>
        <main
          id="main-content"
          className="w-full px-5 pb-8 pt-[72px] lg:px-10 lg:py-10"
        >
          <PageHeader
            activeNav={activeNav}
            isDark={isDark}
            action={
              activeNav === "Garden" ? (
                <GardenCreateButton onCreate={onCreateGarden} />
              ) : undefined
            }
          />
          {children}
        </main>
      </div>
    </div>
  );
}
