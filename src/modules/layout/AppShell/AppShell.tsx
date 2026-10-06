import type { ReactNode } from "react";
import { Background } from "@/modules/layout/Background/Background";
import { PageHeader } from "@/modules/layout/PageHeader/PageHeader";
import { DesktopSidebar } from "@/modules/features/navigation/DesktopSidebar/DesktopSidebar";
import { MobileBottomNav } from "@/modules/features/navigation/MobileBottomNav/MobileBottomNav";
import { GardenCreateButton } from "@/modules/features/dashboard/GardenCreateButton/GardenCreateButton";
import { NAV_ITEMS } from "@/modules/core/data/navigation";

type Props = {
  activeNav: string;
  setActiveNav: (v: string) => void;
  isDark?: boolean;
  stargaze?: boolean;
  onCreateGarden?: () => void;
  children: ReactNode;
};

export function AppShell({
  activeNav,
  setActiveNav,
  isDark = false,
  stargaze = false,
  onCreateGarden,
  children,
}: Props) {
  return (
    <div className="relative min-h-dvh text-ink-900 selection:bg-sage-200">
      <Background stargaze={stargaze} />
      <DesktopSidebar
        activeNav={activeNav}
        setActiveNav={setActiveNav}
        navItems={NAV_ITEMS}
      />
      <div className="lg:pl-[300px]">
        <main
          id="main-content"
          className="w-full px-5 pb-32 pt-[calc(1.5rem+env(safe-area-inset-top))] [padding-left:calc(1.25rem+env(safe-area-inset-left))] [padding-right:calc(1.25rem+env(safe-area-inset-right))] lg:px-10 lg:pb-10 lg:pt-10"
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
      <MobileBottomNav
        activeNav={activeNav}
        onNavigate={setActiveNav}
        onCreate={onCreateGarden}
      />
    </div>
  );
}
