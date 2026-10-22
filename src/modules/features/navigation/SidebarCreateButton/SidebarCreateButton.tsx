import { useState } from "react";
import { Plant } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { Mascot } from "@/modules/ui/primitives/Mascot";
import { CreateModal } from "@/modules/features/dashboard/CreateModal/CreateModal";

type Props = {
  /** Fired when "Create Study Materials" is picked (opens the builder). */
  onCreate?: () => void;
  /** Icon-only variant for the collapsed sidebar rail. */
  collapsed?: boolean;
};

/**
 * SidebarCreateButton — the primary Create action, pinned above MENU.
 *
 * She stands on the button's top edge, so the CTA reads as a little stage
 * rather than a plain block. Owns the create-choice modal state.
 */
export function SidebarCreateButton({ onCreate, collapsed = false }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className={cn("relative min-w-0", collapsed ? "w-14" : "flex-1 pt-24")}
    >
      {!collapsed && (
        <Mascot
          expression="lets-go-happy"
          width={124}
          glow
          className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2"
        />
      )}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Create new garden"
        aria-haspopup="dialog"
        className={cn(
          "group relative flex h-14 w-full items-center justify-center rounded-2xl bg-sage-700 text-[15px] font-medium tracking-[-0.01em] text-white create-glow transition hover:bg-sage-800 active:scale-[0.99]",
          !collapsed && "gap-2.5",
        )}
      >
        <Plant
          size={19}
          weight="fill"
          aria-hidden="true"
          className="transition-transform group-active:scale-110"
        />
        {!collapsed && "Create"}
      </button>
      <CreateModal
        open={open}
        onClose={() => setOpen(false)}
        onSelectStudyMaterials={onCreate}
      />
    </div>
  );
}
