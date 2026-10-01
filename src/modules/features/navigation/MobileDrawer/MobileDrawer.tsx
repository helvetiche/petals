import { GearSix } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { Drawer } from "@/modules/ui/primitives/Drawer/Drawer";
import type { NavItem } from "@/modules/core/types";

type Props = {
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
  activeNav: string;
  setActiveNav: (v: string) => void;
  navItems: NavItem[];
};

export function MobileDrawer({
  mobileOpen,
  setMobileOpen,
  activeNav,
  setActiveNav,
  navItems,
}: Props) {
  return (
    <Drawer
      open={mobileOpen}
      onClose={() => setMobileOpen(false)}
      side="left"
      title="petals"
      closeLabel="Close navigation menu"
      className="lg:hidden"
      bodyClassName="flex flex-col"
    >
      <nav className="flex-1 px-3 pt-2">
        {navItems.map((n) => (
          <button
            key={n.label}
            onClick={() => {
              setActiveNav(n.label);
              setMobileOpen(false);
            }}
            className={cn(
              "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors",
              activeNav === n.label
                ? "bg-sage-700 text-white"
                : "text-ink-500 hover:bg-blush-50 hover:text-ink-900",
            )}
          >
            <n.icon
              size={20}
              weight={activeNav === n.label ? "fill" : "regular"}
            />
            {n.label}
          </button>
        ))}
        <button
          onClick={() => {
            setActiveNav("Settings");
            setMobileOpen(false);
          }}
          className={cn(
            "mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors",
            activeNav === "Settings"
              ? "bg-sage-700 text-white"
              : "text-ink-500 hover:bg-blush-50 hover:text-ink-900",
          )}
        >
          <GearSix
            size={20}
            weight={activeNav === "Settings" ? "fill" : "regular"}
          />
          Settings
        </button>
      </nav>
      <div className="border-t border-blush-100 p-4">
        <div className="flex items-center gap-3 rounded-2xl bg-blush-50 p-3">
          <img
            src="https://picsum.photos/seed/amara/80/80"
            alt="Amara"
            className="h-9 w-9 rounded-full object-cover"
            width={80}
            height={80}
            decoding="async"
          />
          <div className="flex-1">
            <p className="text-sm font-medium leading-none">Amara Sato</p>
          </div>
          <GearSix size={18} className="text-ink-300" />
        </div>
      </div>
    </Drawer>
  );
}
