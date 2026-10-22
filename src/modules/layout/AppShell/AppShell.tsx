import { useState, type ReactNode } from "react";
import { Background } from "@/modules/layout/Background/Background";
import { PageHeader } from "@/modules/layout/PageHeader/PageHeader";
import { DesktopSidebar } from "@/modules/features/navigation/DesktopSidebar/DesktopSidebar";
import { MobileBottomNav } from "@/modules/features/navigation/MobileBottomNav/MobileBottomNav";
import { PageMascot } from "@/modules/layout/PageMascot/PageMascot";
import { PAGE_MASCOTS } from "@/modules/layout/PageMascot/pageMascots";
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
  const mascot = PAGE_MASCOTS[activeNav];
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="relative min-h-dvh text-ink-900 selection:bg-sage-200">
      <Background stargaze={stargaze} />
      <DesktopSidebar
        activeNav={activeNav}
        setActiveNav={setActiveNav}
        navItems={NAV_ITEMS}
        onCreate={onCreateGarden}
        collapsed={sidebarCollapsed}
        onToggleCollapsed={() => setSidebarCollapsed((v) => !v)}
      />
      <div
        className={
          sidebarCollapsed
            ? "transition-[padding-left] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:pl-[88px]"
            : "transition-[padding-left] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:pl-[300px]"
        }
      >
        <main
          id="main-content"
          className="relative w-full px-5 pb-32 pt-[calc(1.5rem+env(safe-area-inset-top))] [padding-left:calc(1.25rem+env(safe-area-inset-left))] [padding-right:calc(1.25rem+env(safe-area-inset-right))] lg:px-10 lg:pb-10 lg:pt-10"
        >
          {/* Decorative Garden art sits under the content, so the continue card
              overlaps her instead of the reverse. */}
          {mascot ? <PageMascot expression={mascot} /> : null}
          <PageHeader activeNav={activeNav} isDark={isDark} />
          <div className="relative z-10">{children}</div>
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
