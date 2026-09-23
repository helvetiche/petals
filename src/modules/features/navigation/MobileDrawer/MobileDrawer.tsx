import { useEffect } from "react";
import { GearSix, X } from "@phosphor-icons/react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";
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
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!mobileOpen || typeof document === "undefined") return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  return (
    <AnimatePresence>
      {mobileOpen && (
        <>
          <m.div
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.18 }}
            className="fixed inset-0 z-40 bg-ink-900/30 lg:hidden"
            onClick={() => setMobileOpen(false)}
            onKeyDown={(e) => {
              if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
                setMobileOpen(false);
              }
            }}
            role="button"
            tabIndex={0}
            aria-label="Close navigation menu"
          />
          <m.div
            initial={reduce ? false : { transform: "translateX(-320px)" }}
            animate={{ transform: "translateX(0px)" }}
            exit={{ transform: "translateX(-320px)" }}
            transition={
              reduce
                ? { duration: 0 }
                : { type: "spring", stiffness: 300, damping: 30 }
            }
            className="fixed left-0 top-0 z-50 flex h-dvh w-[300px] flex-col overscroll-contain border-r border-blush-200 bg-white lg:hidden"
          >
            <div className="flex items-center justify-between px-6 py-6">
              <div className="flex items-center gap-3">
                <span className="text-[15px] font-medium tracking-tight">
                  petals
                </span>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-full p-2 hover:bg-blush-50"
              >
                <X size={18} />
              </button>
            </div>
            <nav className="flex-1 px-3">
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
          </m.div>
        </>
      )}
    </AnimatePresence>
  );
}
