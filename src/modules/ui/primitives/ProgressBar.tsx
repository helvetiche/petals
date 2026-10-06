import { cn } from "@/lib/utils";

type ProgressBarProps = {
  value: number; // 0-100
  size?: "sm" | "md";
  className?: string;
  "aria-label"?: string;
};

export function ProgressBar({
  value,
  size = "md",
  className,
  "aria-label": ariaLabel,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const height = size === "sm" ? "h-1.5" : "h-[16px]";

  if (size === "sm") {
    return (
      <div
        className={cn(
          "overflow-hidden rounded-full bg-blush-100",
          height,
          className,
        )}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={ariaLabel}
      >
        <div
          className="h-full w-full origin-left rounded-full bg-sage-700 transition-transform duration-700 motion-reduce:transition-none"
          style={{ transform: `scaleX(${clamped / 100})` }}
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative flex flex-1 items-center overflow-hidden rounded-full bg-blush-100 p-1 ring-1 ring-black/[0.04]",
        "h-[16px]",
        className,
      )}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={ariaLabel}
    >
      <div
        className="relative h-full w-full origin-left overflow-hidden rounded-full bg-sage-700"
        style={{ transform: `scaleX(${clamped / 100})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-sage-700 via-sage-600 to-sage-700 opacity-90" />
      </div>
    </div>
  );
}
