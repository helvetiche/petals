import { Check, PaintRoller } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { PALETTES } from "@/modules/core/constants/palettes";

export function PalettePicker({
  paletteId,
  setPaletteId,
}: {
  paletteId: string;
  setPaletteId: (v: string) => void;
}) {
  return (
    <div className="grid grid-cols-12 gap-5">
      <div className="col-span-12">
        <div className="rounded-[20px] border border-blush-200 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blush-50 text-sage-700 ring-1 ring-blush-200">
              <PaintRoller size={16} weight="fill" />
            </span>
            <div>
              <h2 className="text-sm font-medium leading-none tracking-tight">
                Color palette
              </h2>
              <p className="mt-1 text-xs text-ink-500">
                Blush is canvas, sage is accent — pick a preset
              </p>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PALETTES.map((pal) => {
              const active = pal.id === paletteId;
              return (
                <button
                  key={pal.id}
                  onClick={() => setPaletteId(pal.id)}
                  className={cn(
                    "group relative overflow-hidden rounded-2xl border p-4 text-left transition-all",
                    active
                      ? "border-sage-700 bg-sage-50/50 shadow-[0_4px_12px_rgba(90,112,96,0.12)]"
                      : "border-blush-200 bg-white hover:border-blush-300 hover:bg-blush-50/30",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-1.5">
                      <span
                        className="h-8 w-8 rounded-full border-2 border-white shadow-sm"
                        style={{ background: pal.preview.bg }}
                      />
                      <span
                        className="h-8 w-8 rounded-full border-2 border-white shadow-sm"
                        style={{ background: pal.preview.blush }}
                      />
                      <span
                        className="h-8 w-8 rounded-full border-2 border-white shadow-sm"
                        style={{ background: pal.preview.sage }}
                      />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium leading-none">
                        {pal.name}
                      </p>
                      <p className="mt-1 text-xs leading-none text-ink-500">
                        {pal.desc}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "flex h-6 w-6 items-center justify-center rounded-full border",
                        active
                          ? "border-sage-700 bg-sage-700 text-white"
                          : "border-blush-200 bg-white text-transparent",
                      )}
                    >
                      <Check size={12} weight="bold" />
                    </span>
                  </div>
                  <div className="mt-3 flex gap-1.5">
                    <span
                      className="h-1.5 flex-1 rounded-full"
                      style={{
                        background: pal.preview.bg,
                        border: "1px solid rgba(0,0,0,0.06)",
                      }}
                    />
                    <span
                      className="h-1.5 flex-1 rounded-full"
                      style={{ background: pal.preview.blush }}
                    />
                    <span
                      className="h-1.5 flex-1 rounded-full"
                      style={{ background: pal.preview.sage }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
