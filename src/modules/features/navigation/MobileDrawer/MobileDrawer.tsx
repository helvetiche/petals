import { UserCircle } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { Drawer } from "@/modules/ui/primitives/Drawer/Drawer";
import { ACCOUNT_ITEMS } from "@/modules/core/data/navigation";
import { USER_PROFILE } from "@/modules/core/data/profile";
import type { NavItem } from "@/modules/core/types";

type Props = {
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
  activeNav: string;
  setActiveNav: (v: string) => void;
  navItems: NavItem[];
};

function DrawerNavButton({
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
        "flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors",
        active
          ? "bg-sage-700 text-white"
          : "text-ink-500 hover:bg-blush-50 hover:text-ink-900",
      )}
    >
      <Icon size={20} weight={active ? "fill" : "regular"} aria-hidden="true" />
      <span className="leading-none">{label}</span>
    </button>
  );
}

export function MobileDrawer({
  mobileOpen,
  setMobileOpen,
  activeNav,
  setActiveNav,
  navItems,
}: Props) {
  const profile = USER_PROFILE;

  function go(label: string) {
    setActiveNav(label);
    setMobileOpen(false);
  }

  return (
    <Drawer
      open={mobileOpen}
      onClose={() => setMobileOpen(false)}
      side="left"
      title="garden"
      closeLabel="Close navigation menu"
      className="lg:hidden"
      bodyClassName="flex flex-col"
    >
      <div className="flex-1 overflow-y-auto px-3 pt-2">
        <h2
          id="drawer-menu-heading"
          className="mb-2 px-3 text-[11px] font-medium tracking-[0.14em] text-ink-300"
        >
          MENU
        </h2>
        <nav aria-labelledby="drawer-menu-heading">
          <ul className="flex flex-col">
            {navItems.map((n) => (
              <li key={n.label}>
                <DrawerNavButton
                  label={n.label}
                  icon={n.icon}
                  active={activeNav === n.label}
                  onSelect={go}
                />
              </li>
            ))}
          </ul>
        </nav>
        <h2
          id="drawer-account-heading"
          className="mb-2 mt-6 px-3 text-[11px] font-medium tracking-[0.14em] text-ink-300"
        >
          ACCOUNT
        </h2>
        <nav aria-labelledby="drawer-account-heading">
          <ul className="flex flex-col">
            {ACCOUNT_ITEMS.map((n) => (
              <li key={n.label}>
                <DrawerNavButton
                  label={n.label}
                  icon={n.icon}
                  active={activeNav === n.label}
                  onSelect={go}
                />
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-blush-100 p-4">
        <button
          type="button"
          onClick={() => go("Profile")}
          aria-label="Open your profile"
          className="flex min-h-14 w-full items-center gap-3 rounded-2xl bg-blush-50 p-3 text-left transition-colors hover:bg-blush-100 active:scale-[0.99]"
        >
          <img
            src={profile.avatar}
            alt=""
            className="h-9 w-9 shrink-0 rounded-full object-cover"
            width={36}
            height={36}
            decoding="async"
          />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium leading-tight">
              {profile.name}
            </span>
            <span className="mt-0.5 block text-xs leading-none text-ink-500">
              View profile
            </span>
          </span>
          <UserCircle
            size={20}
            weight={activeNav === "Profile" ? "fill" : "regular"}
            className="shrink-0 text-ink-300"
            aria-hidden="true"
          />
        </button>
      </div>
    </Drawer>
  );
}
