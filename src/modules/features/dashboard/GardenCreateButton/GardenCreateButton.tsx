"use client";

import { useState } from "react";
import { Plant } from "@phosphor-icons/react";
import { CreateModal } from "@/modules/features/dashboard/CreateModal/CreateModal";

type Props = {
  /** Fired when "Create Study Materials" is picked (opens the builder). */
  onCreate?: () => void;
};

/**
 * GardenCreateButton — Garden header action, desktop only.
 * Plant mark (not plus) per the garden language; sage primary CTA.
 * Owns the create-choice modal state.
 */
export function GardenCreateButton({ onCreate }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Create new garden"
        aria-haspopup="dialog"
        className="hidden h-9 items-center gap-1.5 rounded-xl bg-sage-700 px-4 text-[13px] font-medium leading-none text-white transition hover:bg-sage-800 active:scale-[0.98] lg:inline-flex"
      >
        <Plant size={15} weight="fill" aria-hidden="true" />
        Create
      </button>
      <CreateModal
        open={open}
        onClose={() => setOpen(false)}
        onSelectStudyMaterials={onCreate}
      />
    </>
  );
}
