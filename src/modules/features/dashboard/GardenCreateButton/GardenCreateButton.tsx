import { Plant } from "@phosphor-icons/react";

/**
 * GardenCreateButton — Garden header action, desktop only.
 * Plant mark (not plus) per the garden language; sage primary CTA.
 * Opens the quiz Builder (Canva-style slide editor).
 */
export function GardenCreateButton({ onCreate }: { onCreate?: () => void }) {
  return (
    <button
      type="button"
      onClick={onCreate}
      aria-label="Create new garden"
      className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-sage-700 px-4 text-[13px] font-medium leading-none text-white transition hover:bg-sage-800 active:scale-[0.98]"
    >
      <Plant size={15} weight="fill" aria-hidden="true" />
      Create
    </button>
  );
}
