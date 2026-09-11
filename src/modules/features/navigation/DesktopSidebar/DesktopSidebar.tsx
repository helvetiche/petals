import { CaretDown, GearSix } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/modules/core/types";

type Props = {
  activeNav: string;
  setActiveNav: (v: string) => void;
  navItems: NavItem[];
};

export function DesktopSidebar({ activeNav, setActiveNav, navItems }: Props) {
  return (
    <aside className="fixed left-0 top-0 z-30 hidden h-dvh w-[300px] flex-col border-r border-black/[0.06] bg-white lg:flex">
      <div className="flex h-[88px] shrink-0 items-center gap-3 px-8">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink-900 text-white">
          <span className="text-[11px] font-semibold">◈</span>
        </div>
        <span className="text-[16px] font-semibold tracking-[-0.02em] text-ink-900">petals</span>
        <span className="ml-auto text-[11px] font-light tracking-wide text-ink-400">Learn</span>
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-10">
        <p className="mb-4 px-3 text-[11px] font-medium tracking-[0.14em] text-ink-300">MENU</p>
        <nav className="flex flex-col gap-1.5">
          {navItems.map((item) => {
            const active = activeNav === item.label;
            return (
              <button
                key={item.label}
                onClick={() => setActiveNav(item.label)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active ? "bg-sage-700 text-white shadow-sm" : "text-ink-500 hover:bg-blush-50 hover:text-ink-900"
                )}
                aria-current={active ? "page" : undefined}
              >
                <item.icon size={18} weight={active ? "fill" : "regular"} />
                <span className="flex-1 text-left">{item.label}</span>
                {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
              </button>
            );
          })}
        </nav>
        <p className="mb-4 mt-10 px-3 text-[11px] font-medium tracking-[0.14em] text-ink-300">ACCOUNT</p>
        <button
          onClick={() => setActiveNav("Settings")}
          className={cn(
            "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
            activeNav === "Settings" ? "bg-sage-700 text-white shadow-sm" : "text-ink-500 hover:bg-blush-50 hover:text-ink-900"
          )}
        >
          <GearSix size={18} weight={activeNav === "Settings" ? "fill" : "regular"} />
          <span className="flex-1 text-left">Settings</span>
        </button>
      </div>
      <div className="border-t border-black/[0.06] p-5">
        <div className="flex items-center gap-3 rounded-2xl bg-blush-50/70 p-3">
          <img src="https://picsum.photos/seed/amara/80/80" alt="Amara" className="h-9 w-9 rounded-full object-cover" />
          <div className="flex-1">
            <p className="text-sm font-medium leading-none">Amara Sato</p>
            <p className="mt-1 text-xs leading-none text-ink-500">Grade 11 · STEM</p>
          </div>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-ink-400 ring-1 ring-black/5">
            <CaretDown size={12} weight="bold" />
          </span>
        </div>
        <p className="mt-4 text-center text-[11px] font-light leading-none text-ink-300">© 2026 Petals Learn</p>
      </div>
    </aside>
  );
}
