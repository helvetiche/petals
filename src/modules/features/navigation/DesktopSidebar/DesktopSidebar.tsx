import { Fire, ShareNetwork } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { Mascot } from "@/modules/ui/primitives/Mascot";
import type { NavItem } from "@/modules/core/types";
import { ACCOUNT_ITEMS } from "@/modules/core/data/navigation";
import { USER_PROFILE } from "@/modules/core/data/profile";
import { SidebarCreateButton } from "@/modules/features/navigation/SidebarCreateButton/SidebarCreateButton";

type Props = {
  activeNav: string;
  setActiveNav: (v: string) => void;
  navItems: NavItem[];
  /** Opens the study-material creator (quiz builder). */
  onCreate?: () => void;
};

function NavButton({
  label,
  icon: Icon,
  active,
  onSelect,
}: {
  label: string;
  icon: NavItem["icon"];
  active: boolean;
  onSelect: (v: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(label)}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
        active
          ? "bg-sage-700 text-white shadow-sm"
          : "text-ink-500 hover:bg-blush-50 hover:text-ink-900",
      )}
    >
      <Icon size={18} weight={active ? "fill" : "regular"} aria-hidden="true" />
      <span className="flex-1 text-left leading-none">{label}</span>
      {active && (
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-white"
        />
      )}
    </button>
  );
}

export function DesktopSidebar({
  activeNav,
  setActiveNav,
  navItems,
  onCreate,
}: Props) {
  const profile = USER_PROFILE;
  const levelPercent = Math.min(
    100,
    Math.round((profile.xp / profile.xpToNextLevel) * 100),
  );

  return (
    <aside
      aria-label="App sidebar"
      className="fixed left-0 top-0 z-30 hidden h-dvh w-[300px] flex-col border-r border-black/[0.06] bg-white lg:flex"
    >
      {/* ── Learner card — mono header art + glass card inside it ── */}
      <section
        aria-labelledby="sidebar-profile-name"
        className="relative shrink-0"
      >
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
          <header className="flex min-h-12 items-center gap-3">
            <span className="relative shrink-0">
              <img
                src={profile.avatar}
                alt=""
                className="h-12 w-12 rounded-full object-cover ring-1 ring-white/70"
                width={48}
                height={48}
                decoding="async"
              />
              <span
                aria-hidden="true"
                className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-sage-600 ring-2 ring-white"
              />
            </span>
            <h2
              id="sidebar-profile-name"
              className="min-w-0 flex-1 truncate text-[15px] font-medium leading-none tracking-[-0.02em] text-ink-900"
            >
              {profile.name}
            </h2>
            <span className="shrink-0 rounded-full bg-sage-800 px-2 py-1 font-mono text-[10px] font-medium leading-none text-white ring-1 ring-white/40">
              {profile.shared} SHARED
            </span>
          </header>

          <dl className="mt-4 grid grid-cols-3 divide-x divide-white/70 overflow-hidden rounded-[14px] bg-white/55 ring-1 ring-white/60">
            <div className="px-2 py-2.5 text-center">
              <dt className="flex h-4 items-center justify-center gap-1 text-[9px] font-medium uppercase tracking-[0.16em] text-ink-500">
                <ShareNetwork size={9} weight="fill" aria-hidden="true" />{" "}
                Shared
              </dt>
              <dd className="mt-1.5 text-[13px] font-medium leading-none text-ink-900">
                {profile.shared}
              </dd>
            </div>
            <div className="px-2 py-2.5 text-center">
              <dt className="flex h-4 items-center justify-center gap-1 text-[9px] font-medium uppercase tracking-[0.16em] text-ink-500">
                <Fire size={9} weight="fill" aria-hidden="true" /> Streak
              </dt>
              <dd className="mt-1.5 text-[13px] font-medium leading-none text-ink-900">
                {profile.streak}d
              </dd>
            </div>
            <div className="px-2 py-2.5 text-center">
              <dt className="flex h-4 items-center justify-center text-[9px] font-medium uppercase tracking-[0.16em] text-ink-500">
                XP
              </dt>
              <dd className="mt-1.5 text-[13px] font-medium leading-none text-ink-900">
                {profile.xp.toLocaleString()}
              </dd>
            </div>
          </dl>

          <div className="mt-3.5">
            <div className="flex h-4 items-center justify-between">
              <span className="text-[11px] font-medium leading-none text-ink-700">
                Level {profile.level}
              </span>
              <span className="font-mono text-[10px] leading-none text-ink-700">
                {profile.xp}/{profile.xpToNextLevel}
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={levelPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Level ${profile.level} progress ${levelPercent}%`}
              className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/70 ring-1 ring-white/60"
            >
              <div
                className="h-full rounded-full bg-sage-700"
                style={{ width: `${levelPercent}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="flex-1 overflow-y-auto px-4 py-8">
        <SidebarCreateButton onCreate={onCreate} />
        <h2
          id="sidebar-menu-heading"
          className="mb-4 px-3 text-[11px] font-medium tracking-[0.14em] text-ink-300"
        >
          MENU
        </h2>
        <nav aria-labelledby="sidebar-menu-heading">
          <ul className="flex flex-col gap-1.5">
            {navItems.map((item) => (
              <li key={item.label}>
                <NavButton
                  label={item.label}
                  icon={item.icon}
                  active={activeNav === item.label}
                  onSelect={setActiveNav}
                />
              </li>
            ))}
          </ul>
        </nav>
        <h2
          id="sidebar-account-heading"
          className="mb-4 mt-10 px-3 text-[11px] font-medium tracking-[0.14em] text-ink-300"
        >
          ACCOUNT
        </h2>
        <nav aria-labelledby="sidebar-account-heading">
          <ul className="flex flex-col gap-1.5">
            {ACCOUNT_ITEMS.map((item) => (
              <li key={item.label}>
                <NavButton
                  label={item.label}
                  icon={item.icon}
                  active={activeNav === item.label}
                  onSelect={setActiveNav}
                />
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <footer className="shrink-0 px-4 pt-1">
        {/* She rests on the sidebar floor — off-centre to the left, so the column
            reads a little asymmetric instead of neatly stacked. */}
        <Mascot
          expression="happy-laying-down"
          width={112}
          glow
          className="-ml-2"
        />
      </footer>
    </aside>
  );
}
