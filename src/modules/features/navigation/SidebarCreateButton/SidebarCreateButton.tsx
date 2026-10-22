import { useState } from "react";
import { Plant } from "@phosphor-icons/react";
import { Mascot } from "@/modules/ui/primitives/Mascot";
import { CreateModal } from "@/modules/features/dashboard/CreateModal/CreateModal";

type Props = {
  /** Fired when "Create Study Materials" is picked (opens the builder). */
  onCreate?: () => void;
};

/**
 * SidebarCreateButton — the primary Create action, pinned above MENU.
 *
 * She stands on the button's top edge, so the CTA reads as a little stage
 * rather than a plain block. Owns the create-choice modal state.
 */
export function SidebarCreateButton({ onCreate }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative mb-8 pt-24">
      <Mascot
        expression="lets-go-happy"
        width={124}
        glow
        className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2"
      />
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Create new garden"
        aria-haspopup="dialog"
        className="group relative flex h-14 w-full items-center justify-center gap-2.5 rounded-2xl bg-sage-700 text-[15px] font-medium tracking-[-0.01em] text-white shadow-[0_12px_28px_-12px_rgba(107,132,112,0.85)] transition hover:bg-sage-800 active:scale-[0.99]"
      >
        <Plant
          size={19}
          weight="fill"
          aria-hidden="true"
          className="transition-transform group-active:scale-110"
        />
        Create
      </button>
      <CreateModal
        open={open}
        onClose={() => setOpen(false)}
        onSelectStudyMaterials={onCreate}
      />
    </div>
  );
}
