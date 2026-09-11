import { ArrowCounterClockwise, BookOpen, Check, PaintRoller, Palette } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { PALETTES } from "@/modules/core/constants/palettes";

type Props = {
  paletteId: string;
  setPaletteId: (v: string) => void;
  isDark: boolean;
};

export function SettingsView({ paletteId, setPaletteId, isDark }: Props) {
  return (
    <div>
      <div className="mb-4 flex items-center gap-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-700 text-white shadow-sm">
          <Palette size={22} weight="fill" />
        </span>
        <div>
          <h1 className={cn("text-[24px] font-medium leading-none tracking-[-0.02em] lg:text-[28px]", isDark ? "text-white" : "text-ink-900")}>
            Settings
          </h1>
          <p className={cn("mt-1 text-sm", isDark ? "text-white/60" : "text-ink-500")}>
            Manage appearance and color palette — changes apply instantly
          </p>
        </div>
        <button
          onClick={() => setPaletteId("blush-sage")}
          className="ml-auto hidden items-center gap-1.5 rounded-xl border border-blush-200 bg-white px-4 py-2 text-sm font-medium text-ink-700 hover:bg-blush-50 sm:inline-flex"
        >
          <ArrowCounterClockwise size={14} weight="bold" /> Reset to default
        </button>
      </div>
      <div className="grid grid-cols-12 gap-5">
        <div className="col-span-12 lg:col-span-8">
          <div className="rounded-[20px] border border-blush-200 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blush-50 text-sage-700 ring-1 ring-blush-200">
                <PaintRoller size={16} weight="fill" />
              </span>
              <div>
                <h2 className="text-sm font-medium leading-none tracking-tight">Color palette</h2>
                <p className="mt-1 text-xs text-ink-500">Blush is canvas, sage is accent — pick a preset</p>
              </div>
              <span className="ml-auto hidden rounded-full bg-sage-700 px-2.5 py-1 text-[11px] font-medium text-white sm:inline-flex">
                Live preview
              </span>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {PALETTES.map((pal) => {
                const active = pal.id === paletteId;
                return (
                  <button
                    key={pal.id}
                    onClick={() => setPaletteId(pal.id)}
                    className={cn(
                      "group relative overflow-hidden rounded-2xl border p-4 text-left transition-all",
                      active ? "border-sage-700 bg-sage-50/50 shadow-[0_4px_12px_rgba(90,112,96,0.12)]" : "border-blush-200 bg-white hover:border-blush-300 hover:bg-blush-50/30"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex -space-x-1.5">
                        <span className="h-8 w-8 rounded-full border-2 border-white shadow-sm" style={{ background: pal.preview.bg }} />
                        <span className="h-8 w-8 rounded-full border-2 border-white shadow-sm" style={{ background: pal.preview.blush }} />
                        <span className="h-8 w-8 rounded-full border-2 border-white shadow-sm" style={{ background: pal.preview.sage }} />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium leading-none">{pal.name}</p>
                        <p className="mt-1 text-xs leading-none text-ink-500">{pal.desc}</p>
                      </div>
                      <span
                        className={cn(
                          "flex h-6 w-6 items-center justify-center rounded-full border",
                          active ? "border-sage-700 bg-sage-700 text-white" : "border-blush-200 bg-white text-transparent"
                        )}
                      >
                        <Check size={12} weight="bold" />
                      </span>
                    </div>
                    <div className="mt-3 flex gap-1.5">
                      <span className="h-1.5 flex-1 rounded-full" style={{ background: pal.preview.bg, border: "1px solid rgba(0,0,0,0.06)" }} />
                      <span className="h-1.5 flex-1 rounded-full" style={{ background: pal.preview.blush }} />
                      <span className="h-1.5 flex-1 rounded-full" style={{ background: pal.preview.sage }} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <div className="col-span-12 lg:col-span-4">
          <div className="sticky top-[84px] rounded-[20px] border border-blush-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <p className="text-xs font-medium tracking-wide text-ink-500">LIVE PREVIEW</p>
            <div className="mt-4 overflow-hidden rounded-2xl border border-blush-200">
              <div className="h-20 bg-gradient-to-br from-blush-50 to-sage-50 p-4">
                <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-sage-700 text-white">
                  <BookOpen size={14} weight="fill" />
                </div>
              </div>
              <div className="bg-white p-4">
                <p className="text-[11px] font-medium tracking-wide text-ink-500">Biology · 12 lessons</p>
                <p className="mt-1 text-sm font-medium leading-tight">Cell Structure Preview</p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-blush-100">
                  <div className="h-full w-[68%] rounded-full bg-sage-700" />
                </div>
                <button className="mt-3 w-full rounded-xl bg-sage-700 py-2 text-xs font-medium text-white">Sage button</button>
                <div className="mt-3 h-8 rounded-xl border border-blush-200 bg-blush-50" />
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-ink-500">
              Palette: <span className="font-medium text-ink-700">{PALETTES.find((p) => p.id === paletteId)?.name}</span> · persists via localStorage
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
