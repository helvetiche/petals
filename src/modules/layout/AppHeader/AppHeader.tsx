import { Bell, List } from "@phosphor-icons/react";
import * as m from "motion/react-m";

type Props = {
  activeNav: string;
  onOpenMenu: () => void;
};

type HeaderMeta = {
  title: React.ReactNode;
  subtitle: string;
};

function getMeta(activeNav: string): HeaderMeta {
  switch (activeNav) {
    case "Dashboard":
      return {
        title: (
          <>
            Good morning, <span className="font-serif italic font-[300] tracking-[-0.02em] text-sage-700">Amara</span>
          </>
        ),
        subtitle: "Continue where you left off.",
      };
    case "Courses":
      return {
        title: (
          <>
            Courses <span className="font-serif italic font-[300] tracking-[-0.02em] text-sage-700">shaped around you</span>
          </>
        ),
        subtitle: "Six courses · one quiet place.",
      };
    case "Library":
      return {
        title: <>Library</>,
        subtitle: "Your saved readings.",
      };
    case "Assessments":
      return {
        title: <>Assessments</>,
        subtitle: "Tests and feedback.",
      };
    case "Settings":
      return {
        title: <>Settings</>,
        subtitle: "Appearance and preferences.",
      };
    default:
      return {
        title: <>{activeNav}</>,
        subtitle: "",
      };
  }
}

export function AppHeader({ activeNav, onOpenMenu }: Props) {
  const meta = getMeta(activeNav);

  return (
    <header className="sticky top-0 z-20 border-b border-black/[0.06] bg-white/80 backdrop-blur-xl supports-[backdrop-filter]:bg-white/70">
      <div className="flex min-h-[64px] items-center gap-6 px-5 lg:min-h-[88px] lg:gap-10 lg:px-10">
        {/* Mobile menu */}
        <button
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-ink-700 ring-1 ring-black/5 transition hover:bg-blush-50 active:scale-[0.96] lg:hidden"
        >
          <List size={18} weight="regular" />
        </button>

        {/* Title — generous whitespace, typographic presence */}
        <m.div
          key={activeNav}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="min-w-0 flex-1"
        >
          <h1 className="truncate text-[19px] font-[550] leading-none tracking-[-0.035em] text-ink-900 lg:text-[30px]">
            {meta.title}
          </h1>
          {meta.subtitle && (
            <p className="mt-2 hidden text-[13px] font-light leading-none tracking-[0.02em] text-ink-400/90 sm:block lg:mt-2.5 lg:text-[13.5px]">
              {meta.subtitle}
            </p>
          )}
        </m.div>

        {/* Actions — quiet, reduced */}
        <div className="flex shrink-0 items-center gap-2 lg:gap-3">
          <button
            aria-label="View notifications"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink-500 ring-1 ring-black/5 transition hover:text-ink-900 hover:ring-black/10 active:scale-[0.96] lg:h-10 lg:w-10"
          >
            <Bell size={18} weight="regular" />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-sage-600 ring-2 ring-white" />
          </button>

          <div className="hidden h-6 w-px bg-black/[0.06] sm:block" />

          <img
            src="https://picsum.photos/seed/amara/80/80"
            alt="Amara"
            className="h-9 w-9 rounded-full object-cover ring-1 ring-black/5 lg:h-10 lg:w-10"
          />
        </div>
      </div>
    </header>
  );
}
