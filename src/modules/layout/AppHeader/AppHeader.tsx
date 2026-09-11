import { Bell, List } from "@phosphor-icons/react";

type Props = {
  onOpenMenu: () => void;
};

export function AppHeader({ onOpenMenu }: Props) {
  return (
    <header className="sticky top-0 z-20 border-b border-blush-200/70 bg-blush-50/70 backdrop-blur-xl">
      <div className="flex h-[64px] w-full items-center gap-4 px-4 lg:h-[68px] lg:px-8">
        <div className="flex items-center gap-3 lg:hidden">
          <button
            onClick={onOpenMenu}
            aria-label="Open navigation menu"
            className="rounded-xl bg-white p-2.5 shadow-sm ring-1 ring-blush-200"
          >
            <List size={18} />
          </button>
          <div className="flex items-center gap-2">
            <span className="text-[15px] font-medium tracking-tight">petals</span>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <button
            aria-label="View notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-blush-200 bg-white text-ink-500 shadow-sm hover:text-ink-900"
          >
            <Bell size={18} weight="regular" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-sage-500 ring-2 ring-white" />
          </button>
          <div className="hidden items-center gap-3 rounded-full border border-blush-200 bg-white py-1 pl-1 pr-3 shadow-sm sm:flex">
            <img src="https://picsum.photos/seed/amara/80/80" alt="Amara" className="h-8 w-8 rounded-full object-cover" />
            <div className="hidden leading-none lg:block">
              <p className="text-sm font-medium">Amara</p>
              <p className="text-[11px] text-ink-500">Grade 11</p>
            </div>
          </div>
          <img
            src="https://picsum.photos/seed/amara/80/80"
            alt="Amara mobile"
            className="h-9 w-9 rounded-full object-cover ring-2 ring-white sm:hidden"
          />
        </div>
      </div>
    </header>
  );
}
