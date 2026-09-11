import type { ReactNode } from "react";
import { Background, NoiseOverlay } from "@/modules/layout/Background";
import { AppHeader } from "@/modules/layout/AppHeader";
import { DesktopSidebar } from "@/modules/features/navigation/DesktopSidebar";
import { MobileDrawer } from "@/modules/features/navigation/MobileDrawer";
import { NAV_ITEMS } from "@/modules/core/data/navigation";

type Props = {
  activeNav: string;
  setActiveNav: (v: string) => void;
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
  children: ReactNode;
};

export function AppShell({ activeNav, setActiveNav, mobileOpen, setMobileOpen, children }: Props) {
  return (
    <div className="relative min-h-screen text-ink-900 selection:bg-sage-200">
      <Background />
      <MobileDrawer
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        activeNav={activeNav}
        setActiveNav={setActiveNav}
        navItems={NAV_ITEMS}
      />
      <DesktopSidebar activeNav={activeNav} setActiveNav={setActiveNav} navItems={NAV_ITEMS} />
      <div className="lg:pl-[300px]">
        <AppHeader onOpenMenu={() => setMobileOpen(true)} />
        <main className="w-full px-4 py-4 lg:px-6 lg:py-5">{children}</main>
      </div>
      <NoiseOverlay />
    </div>
  );
}
