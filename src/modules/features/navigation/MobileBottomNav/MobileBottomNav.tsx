import {
  BookmarkSimple,
  Books,
  Plant,
  Plus,
  Sparkle,
  UserCircle,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/modules/core/types";

type Props = {
  activeNav: string;
  onNavigate: (v: string) => void;
  /** Opens the study-material creator (quiz builder). */
  onCreate?: () => void;
};

const LEFT_TABS: NavItem[] = [
  { label: "Garden", icon: Sparkle },
  { label: "Explore", icon: Books },
];

const RIGHT_TABS: NavItem[] = [
  { label: "My Shelf", icon: BookmarkSimple },
  { label: "Profile", icon: UserCircle },
];

function TabButton({
  label,
  shortLabel,
  icon: Icon,
  active,
  onSelect,
}: {
  label: string;
  shortLabel?: string;
  icon: NavItem["icon"];
  active: boolean;
  onSelect: (v: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(label)}
      aria-current={active ? "page" : undefined}
      aria-label={label}
      className={cn(
        "flex min-h-[60px] min-w-0 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2 text-[10px] font-medium leading-none transition active:scale-95",
        active ? "text-sage-800" : "text-ink-300 hover:text-ink-700",
      )}
    >
      <Icon
        size={22}
        weight={active ? "fill" : "regular"}
        aria-hidden="true"
        className="shrink-0"
      />
      <span className="max-w-full truncate">{shortLabel ?? label}</span>
      <span
        aria-hidden="true"
        className={cn(
          "h-1 w-1 rounded-full transition-opacity",
          active ? "bg-sage-700 opacity-100" : "opacity-0",
        )}
      />
    </button>
  );
}

/**
 * MobileBottomNav — mobile-only primary navigation.
 * Floating glass dock with 4 destinations + a raised Create action
 * in the middle that opens the study-material builder.
 */
export function MobileBottomNav({ activeNav, onNavigate, onCreate }: Props) {
  return (
    <nav
      aria-label="Mobile primary"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 lg:hidden"
    >
      <div className="pointer-events-auto mx-3 mb-[calc(0.75rem+env(safe-area-inset-bottom))] rounded-[26px] border border-black/[0.06] bg-white/85 shadow-[0_16px_40px_-16px_rgba(26,30,29,0.28)] backdrop-blur-xl">
        <div className="grid grid-cols-5 items-start px-2 pb-1.5 pt-1.5">
          {LEFT_TABS.map((t) => (
            <TabButton
              key={t.label}
              label={t.label}
              icon={t.icon}
              active={activeNav === t.label}
              onSelect={onNavigate}
            />
          ))}

          {/* ── Standout Create action ── */}
          <div className="flex min-w-0 flex-col items-center">
            <button
              type="button"
              onClick={onCreate}
              aria-label="Create study material"
              className="group relative -mt-7 flex h-14 w-14 items-center justify-center rounded-full bg-sage-700 text-white shadow-[0_12px_24px_-8px_rgba(107,132,112,0.8)] ring-4 ring-white transition hover:bg-sage-800 active:scale-95"
            >
              <Plant
                size={26}
                weight="fill"
                aria-hidden="true"
                className="transition-transform group-active:scale-110"
              />
              <span
                aria-hidden="true"
                className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-white text-sage-800 shadow-sm ring-2 ring-sage-700"
              >
                <Plus size={14} weight="bold" />
              </span>
            </button>
            <span
              aria-hidden="true"
              className={cn(
                "mt-1.5 text-[10px] font-medium leading-none",
                activeNav === "Builder" ? "text-sage-800" : "text-ink-500",
              )}
            >
              Create
            </span>
            <span
              aria-hidden="true"
              className={cn(
                "mt-1 h-1 w-1 rounded-full transition-opacity",
                activeNav === "Builder"
                  ? "bg-sage-700 opacity-100"
                  : "opacity-0",
              )}
            />
          </div>

          {RIGHT_TABS.map((t) => (
            <TabButton
              key={t.label}
              label={t.label}
              shortLabel={t.label === "My Shelf" ? "Shelf" : undefined}
              icon={t.icon}
              active={activeNav === t.label}
              onSelect={onNavigate}
            />
          ))}
        </div>
      </div>
    </nav>
  );
}
