import { MoonStars, Sun } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { PALETTES } from "@/modules/core/constants/palettes";
import {
  STARGAZE_DEFAULT_DEPTH,
  depthLabel,
  getStargazeColors,
} from "@/modules/core/constants/stargaze";

const STAR_DOTS: Array<[number, number]> = [
  [8, 22],
  [18, 64],
  [30, 30],
  [42, 74],
  [55, 20],
  [63, 52],
  [74, 30],
  [84, 62],
  [92, 26],
  [25, 82],
  [68, 84],
  [48, 44],
];

export function StargazeCard({
  paletteId,
  stargaze,
  onToggle,
  nightDepth = STARGAZE_DEFAULT_DEPTH,
  onDepthChange,
}: {
  paletteId: string;
  stargaze: boolean;
  onToggle: () => void;
  nightDepth?: number;
  onDepthChange?: (d: number) => void;
}) {
  const sky = getStargazeColors(paletteId, nightDepth);

  return (
    <div className="mb-5 overflow-hidden rounded-[20px] border border-blush-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blush-50 text-sage-700 ring-1 ring-blush-200">
            <MoonStars size={18} weight="fill" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-medium leading-none tracking-tight">
                Stargaze
              </h2>
              <span
                className={cn(
                  "inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium",
                  stargaze
                    ? "bg-sage-700 text-white"
                    : "bg-blush-50 text-ink-500 ring-1 ring-blush-200",
                )}
              >
                {stargaze ? "Night on" : "Night off"}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-500">
              Starry night instead of a plain dark mode — the shade of black
              follows your palette.
            </p>
            <p className="mt-1 text-xs text-ink-300">
              Saved on this device · now viewing{" "}
              {PALETTES.find((p) => p.id === paletteId)?.name} night
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={stargaze}
          aria-label="Toggle Stargaze night mode"
          onClick={onToggle}
          className={cn(
            "relative inline-flex h-8 w-[52px] shrink-0 items-center rounded-full px-1 transition-colors",
            stargaze
              ? "justify-end bg-sage-700"
              : "justify-start bg-blush-100 ring-1 ring-inset ring-blush-200",
          )}
        >
          <span
            className={cn(
              "flex h-6 w-6 items-center justify-center rounded-full shadow-sm transition-colors",
              stargaze ? "bg-white text-sage-700" : "bg-white text-ink-300",
            )}
          >
            {stargaze ? (
              <MoonStars size={13} weight="fill" />
            ) : (
              <Sun size={13} weight="regular" />
            )}
          </span>
        </button>
      </div>

      <div className="border-t border-blush-200 px-6 py-4">
        <div className="flex items-center gap-3">
          <span className="w-10 shrink-0 text-[11px] font-medium text-ink-500">
            Dusk
          </span>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={nightDepth}
            onChange={(e) => onDepthChange?.(Number(e.target.value))}
            aria-label="Night depth — how dark the Stargaze sky is"
            className="h-1.5 flex-1 cursor-pointer"
            style={{ accentColor: sky.glow }}
          />
          <span className="w-10 shrink-0 text-right text-[11px] font-medium text-ink-500">
            Abyss
          </span>
          <span className="inline-flex shrink-0 items-center rounded-full bg-blush-50 px-2.5 py-1 text-[11px] font-medium text-ink-700 ring-1 ring-blush-200">
            {depthLabel(nightDepth)} · {nightDepth}
          </span>
        </div>
        <div
          className="relative mt-3 h-20 overflow-hidden rounded-2xl"
          style={{
            background: `linear-gradient(180deg, ${sky.sky} 0%, ${sky.deep} 100%)`,
          }}
          aria-hidden="true"
        >
          <div
            className="absolute -top-8 left-[12%] h-28 w-56 rounded-full"
            style={{
              background: `radial-gradient(ellipse at center, ${sky.glowSoft} 0%, transparent 72%)`,
            }}
          />
          <div
            className="absolute bottom-[-30%] right-[8%] h-24 w-48 rounded-full"
            style={{
              background: `radial-gradient(ellipse at center, ${sky.glowSoft} 0%, transparent 72%)`,
            }}
          />
          {STAR_DOTS.map(([l, t], i) => (
            <span
              key={i}
              className="absolute rounded-full bg-[#FFF9F0]"
              style={{
                left: `${l}%`,
                top: `${t}%`,
                width: i % 4 === 0 ? 2 : 1.2,
                height: i % 4 === 0 ? 2 : 1.2,
                opacity: 0.85 * sky.starDim,
              }}
            />
          ))}
          <span
            className="absolute bottom-2 left-3 rounded-full px-2 py-0.5 text-[10px] font-medium"
            style={{
              background: sky.card,
              color: "#F3EFE7",
              border: `1px solid ${sky.border}`,
            }}
          >
            {sky.sky} night
          </span>
        </div>
      </div>
    </div>
  );
}
