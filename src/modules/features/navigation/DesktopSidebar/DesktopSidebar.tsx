import { useState } from "react";
import { Fire, ShareNetwork, SidebarSimple } from "@phosphor-icons/react";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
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
  /** Icon-only rail; labels move into hover tooltips. */
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
};

type TooltipState = { label: string; top: number } | null;
type TooltipHandler = (label: string | null, el?: HTMLElement) => void;

function NavButton({
  label,
  icon: Icon,
  active,
  collapsed,
  onSelect,
  onTooltip,
}: {
  label: string;
  icon: NavItem["icon"];
  active: boolean;
  collapsed: boolean;
  onSelect: (v: string) => void;
  onTooltip: TooltipHandler;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(label)}
      aria-current={active ? "page" : undefined}
      aria-label={collapsed ? label : undefined}
      onMouseEnter={(e) => onTooltip(label, e.currentTarget)}
      onMouseLeave={() => onTooltip(null)}
      onFocus={(e) => onTooltip(label, e.currentTarget)}
      onBlur={() => onTooltip(null)}
      className={cn(
        "group flex min-h-11 w-full items-center rounded-xl text-sm font-medium transition-colors",
        collapsed ? "justify-center px-0 py-2.5" : "gap-3 px-3 py-2.5",
        active
          ? "bg-sage-700 text-white shadow-sm"
          : "text-ink-500 hover:bg-blush-50 hover:text-ink-900",
      )}
    >
      <Icon
        size={18}
        weight={active ? "fill" : "regular"}
        aria-hidden="true"
        className="shrink-0"
      />
      {!collapsed && (
        <span className="flex-1 text-left leading-none">{label}</span>
      )}
      {!collapsed && active && (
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
  collapsed = false,
  onToggleCollapsed,
}: Props) {
  const reduce = useReducedMotion();
  const [tooltip, setTooltip] = useState<TooltipState>(null);

  // Anchored to the hovered/focused icon and rendered `fixed`, so it escapes
  // the nav's scroll clipping instead of being cut off at the rail edge.
  const handleTooltip: TooltipHandler = (label, el) => {
    if (!collapsed || !label || !el) {
      setTooltip(null);
      return;
    }
    const rect = el.getBoundingClientRect();
    setTooltip({ label, top: rect.top + rect.height / 2 });
  };

  const toggleCollapsed = () => {
    setTooltip(null);
    onToggleCollapsed?.();
  };

  return (
    <aside
      id="app-sidebar"
      aria-label="App sidebar"
      className={cn(
        "fixed left-0 top-0 z-30 hidden h-dvh flex-col border-r border-black/[0.06] bg-white transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:flex",
        collapsed ? "w-[88px]" : "w-[300px]",
      )}
    >
      <ProfileCard profile={USER_PROFILE} collapsed={collapsed} />

      <div
        className={cn(
          "flex-1 px-4 py-8",
          collapsed ? "overflow-visible" : "overflow-y-auto",
        )}
      >
        <SidebarActions
          collapsed={collapsed}
          onCreate={onCreate}
          onToggleCollapsed={toggleCollapsed}
          onTooltip={handleTooltip}
        />

        <NavSection
          items={navItems}
          activeNav={activeNav}
          collapsed={collapsed}
          setActiveNav={setActiveNav}
          onTooltip={handleTooltip}
          heading="MENU"
          headingId="sidebar-menu-heading"
          headingClassName="mb-4 px-3 text-[11px] font-medium tracking-[0.14em] text-ink-300"
          navLabel="Menu"
        />

        <NavSection
          items={ACCOUNT_ITEMS}
          activeNav={activeNav}
          collapsed={collapsed}
          setActiveNav={setActiveNav}
          onTooltip={handleTooltip}
          heading="ACCOUNT"
          headingId="sidebar-account-heading"
          headingClassName="mb-4 mt-10 px-3 text-[11px] font-medium tracking-[0.14em] text-ink-300"
          navLabel="Account"
          showDividerWhenCollapsed
        />
      </div>

      {!collapsed && (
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
      )}

      <SidebarTooltip tooltip={tooltip} reduce={reduce ?? false} />
    </aside>
  );
}

function ProfileCard({
  profile,
  collapsed,
}: {
  profile: typeof USER_PROFILE;
  collapsed: boolean;
}) {
  const levelPercent = Math.min(
    100,
    Math.round((profile.xp / profile.xpToNextLevel) * 100),
  );

  return (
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
      <div
        className={cn(
          "profile-glass relative m-2.5 rounded-[22px]",
          collapsed ? "p-2.5" : "p-4",
        )}
      >
        <header
          className={cn(
            "flex min-h-12 items-center gap-3",
            collapsed && "justify-center",
          )}
        >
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
          {!collapsed && (
            <>
              <h2
                id="sidebar-profile-name"
                className="min-w-0 flex-1 truncate text-[15px] font-medium leading-none tracking-[-0.02em] text-ink-900"
              >
                {profile.name}
              </h2>
              <span className="shrink-0 rounded-full bg-sage-800 px-2 py-1 font-mono text-[10px] font-medium leading-none text-white ring-1 ring-white/40">
                {profile.shared} SHARED
              </span>
            </>
          )}
        </header>

        {!collapsed && (
          <>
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
          </>
        )}
      </div>
    </section>
  );
}

function SidebarActions({
  collapsed,
  onCreate,
  onToggleCollapsed,
  onTooltip,
}: {
  collapsed: boolean;
  onCreate?: () => void;
  onToggleCollapsed: () => void;
  onTooltip: TooltipHandler;
}) {
  return (
    <div
      className={cn(
        "mb-6 flex gap-2",
        collapsed ? "flex-col items-center" : "items-end",
      )}
    >
      <SidebarCreateButton onCreate={onCreate} collapsed={collapsed} />
      <button
        type="button"
        onClick={onToggleCollapsed}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        aria-controls="app-sidebar"
        aria-expanded={!collapsed}
        onMouseEnter={
          collapsed
            ? (e) => onTooltip("Expand sidebar", e.currentTarget)
            : undefined
        }
        onMouseLeave={collapsed ? () => onTooltip(null) : undefined}
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-sage-700 text-white transition hover:bg-sage-800 active:scale-[0.97]"
      >
        <SidebarSimple
          size={18}
          weight="regular"
          aria-hidden="true"
          className={cn(
            "transition-transform duration-300",
            collapsed && "scale-x-[-1]",
          )}
        />
      </button>
    </div>
  );
}

function NavSection({
  items,
  activeNav,
  collapsed,
  setActiveNav,
  onTooltip,
  heading,
  headingId,
  headingClassName,
  navLabel,
  showDividerWhenCollapsed = false,
}: {
  items: NavItem[];
  activeNav: string;
  collapsed: boolean;
  setActiveNav: (value: string) => void;
  onTooltip: TooltipHandler;
  heading: string;
  headingId: string;
  headingClassName: string;
  navLabel: string;
  showDividerWhenCollapsed?: boolean;
}) {
  return (
    <>
      {!collapsed ? (
        <h2 id={headingId} className={headingClassName}>
          {heading}
        </h2>
      ) : showDividerWhenCollapsed ? (
        <div aria-hidden="true" className="my-4 border-t border-black/[0.06]" />
      ) : null}
      <nav
        aria-labelledby={collapsed ? undefined : headingId}
        aria-label={collapsed ? navLabel : undefined}
      >
        <ul className="flex flex-col gap-1.5">
          {items.map((item) => (
            <li key={item.label}>
              <NavButton
                label={item.label}
                icon={item.icon}
                active={activeNav === item.label}
                collapsed={collapsed}
                onSelect={setActiveNav}
                onTooltip={onTooltip}
              />
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

function SidebarTooltip({
  tooltip,
  reduce,
}: {
  tooltip: TooltipState;
  reduce: boolean;
}) {
  if (!tooltip) return null;
  return (
    <span
      className="pointer-events-none fixed z-40 -translate-y-1/2"
      style={{ top: tooltip.top, left: 100 }}
    >
      <m.span
        role="tooltip"
        initial={reduce ? false : { opacity: 0, x: -6 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="relative block whitespace-nowrap rounded-lg bg-ink-900 px-2.5 py-1.5 text-xs font-medium text-white shadow-[0_8px_24px_rgba(0,0,0,0.2)]"
      >
        {tooltip.label}
        <span
          aria-hidden="true"
          className="absolute right-full top-1/2 h-2 w-2 -translate-y-1/2 translate-x-1/2 rotate-45 bg-ink-900"
        />
      </m.span>
    </span>
  );
}
