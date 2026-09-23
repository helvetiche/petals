import { Fire, GearSix, Trophy } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/modules/core/types";
import { USER_PROFILE } from "@/modules/core/data/profile";

type Props = {
  activeNav: string;
  setActiveNav: (v: string) => void;
  navItems: NavItem[];
};

export function DesktopSidebar({ activeNav, setActiveNav, navItems }: Props) {
  const profile = USER_PROFILE;
  const topPercent = Math.max(
    1,
    Math.round((profile.rank / profile.cohortSize) * 100),
  );
  const levelPercent = Math.min(
    100,
    Math.round((profile.xp / profile.xpToNextLevel) * 100),
  );

  return (
    <aside className="fixed left-0 top-0 z-30 hidden h-dvh w-[300px] flex-col border-r border-black/[0.06] bg-white lg:flex">
      {/* ── Profile — mono header art + glass card overlapping it ── */}
      <div className="relative shrink-0">
        {/* Mono backdrop — full-width, full height of this block; glass sits inside it */}
        <div
          aria-hidden="true"
          className="sidebar-mono absolute inset-0 isolate overflow-hidden bg-blush-50"
        >
          <div
            className="sidebar-mono-img absolute inset-0"
            style={{
              backgroundImage: "url('/card.webp')",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
          <div className="sidebar-mono-tint absolute inset-0" />
          <div className="sidebar-mono-fade absolute inset-0" />
        </div>

        {/* Glass card inside the backdrop — m-2.5 gives the equal padding frame */}
        <div className="profile-glass relative m-2.5 rounded-[22px] p-4">
          <div className="relative">
            <div className="flex items-center gap-3">
              <span className="relative shrink-0">
                <img
                  src={profile.avatar}
                  alt={profile.name}
                  className="h-12 w-12 rounded-full object-cover ring-1 ring-white/70"
                />
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-sage-600 ring-2 ring-white" />
              </span>
              <p className="min-w-0 flex-1 truncate text-[15px] font-medium leading-none tracking-[-0.02em] text-ink-900">
                {profile.name}
              </p>
              <span className="shrink-0 rounded-full bg-sage-800 px-2 py-1 font-mono text-[10px] font-medium leading-none text-white ring-1 ring-white/40">
                TOP {topPercent}%
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 divide-x divide-white/70 overflow-hidden rounded-[14px] bg-white/55 ring-1 ring-white/60">
              <div className="px-2 py-2.5 text-center">
                <p className="flex items-center justify-center gap-1 text-[9px] font-medium uppercase tracking-[0.16em] text-ink-500">
                  <Trophy size={9} weight="fill" /> Rank
                </p>
                <p className="mt-1.5 text-[13px] font-medium leading-none text-ink-900">
                  #{profile.rank}
                </p>
              </div>
              <div className="px-2 py-2.5 text-center">
                <p className="flex items-center justify-center gap-1 text-[9px] font-medium uppercase tracking-[0.16em] text-ink-500">
                  <Fire size={9} weight="fill" /> Streak
                </p>
                <p className="mt-1.5 text-[13px] font-medium leading-none text-ink-900">
                  {profile.streak}d
                </p>
              </div>
              <div className="px-2 py-2.5 text-center">
                <p className="text-[9px] font-medium uppercase tracking-[0.16em] text-ink-500">
                  XP
                </p>
                <p className="mt-1.5 text-[13px] font-medium leading-none text-ink-900">
                  {profile.xp.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="mt-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium leading-none text-ink-700">
                  Level {profile.level}
                </span>
                <span className="font-mono text-[10px] leading-none text-ink-700">
                  {profile.xp}/{profile.xpToNextLevel}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/70 ring-1 ring-white/60">
                <div
                  className="h-full rounded-full bg-sage-700"
                  style={{ width: `${levelPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-8">
        <p className="mb-4 px-3 text-[11px] font-medium tracking-[0.14em] text-ink-300">
          MENU
        </p>
        <nav className="flex flex-col gap-1.5">
          {navItems.map((item) => {
            const active = activeNav === item.label;
            return (
              <button
                key={item.label}
                onClick={() => setActiveNav(item.label)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-sage-700 text-white shadow-sm"
                    : "text-ink-500 hover:bg-blush-50 hover:text-ink-900",
                )}
                aria-current={active ? "page" : undefined}
              >
                <item.icon size={18} weight={active ? "fill" : "regular"} />
                <span className="flex-1 text-left">{item.label}</span>
                {active && (
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                )}
              </button>
            );
          })}
        </nav>
        <p className="mb-4 mt-10 px-3 text-[11px] font-medium tracking-[0.14em] text-ink-300">
          ACCOUNT
        </p>
        <button
          onClick={() => setActiveNav("Settings")}
          className={cn(
            "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
            activeNav === "Settings"
              ? "bg-sage-700 text-white shadow-sm"
              : "text-ink-500 hover:bg-blush-50 hover:text-ink-900",
          )}
        >
          <GearSix
            size={18}
            weight={activeNav === "Settings" ? "fill" : "regular"}
          />
          <span className="flex-1 text-left">Settings</span>
        </button>
      </div>
      <div className="border-t border-black/[0.06] px-5 py-4">
        <p className="text-center text-[11px] font-light leading-none text-ink-300">
          © 2026 Petals Learn
        </p>
      </div>
    </aside>
  );
}
