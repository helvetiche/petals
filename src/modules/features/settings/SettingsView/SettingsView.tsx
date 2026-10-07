import { STARGAZE_DEFAULT_DEPTH } from "@/modules/core/constants/stargaze";
import { StargazeCard } from "./StargazeCard";
import { PalettePicker } from "./PalettePicker";

type Props = {
  paletteId: string;
  setPaletteId: (v: string) => void;
  isDark?: boolean;
  stargaze?: boolean;
  onToggleStargaze?: () => void;
  nightDepth?: number;
  onDepthChange?: (d: number) => void;
};

export function SettingsView({
  paletteId,
  setPaletteId,
  stargaze = false,
  onToggleStargaze,
  nightDepth = STARGAZE_DEFAULT_DEPTH,
  onDepthChange,
}: Props) {
  return (
    <div>
      <StargazeCard
        paletteId={paletteId}
        stargaze={stargaze}
        onToggle={onToggleStargaze ?? (() => {})}
        nightDepth={nightDepth}
        onDepthChange={onDepthChange}
      />
      <PalettePicker paletteId={paletteId} setPaletteId={setPaletteId} />
    </div>
  );
}
