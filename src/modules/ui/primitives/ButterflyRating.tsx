import { Butterfly as ButterflyGlyph } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

type Props = {
  rating: number;
  reviews?: number;
  className?: string;
};

const MAX_BUTTERFLIES = 5;

export function ButterflyRating({ rating, reviews, className }: Props) {
  const normalizedRating = Math.max(0, Math.min(MAX_BUTTERFLIES, rating));
  const filledButterflies = Math.round(normalizedRating);
  const ratingLabel = `${normalizedRating.toFixed(1)} out of 5 butterfly rating`;

  return (
    <div className={cn("flex min-w-0 items-center gap-2", className)}>
      <span
        role="img"
        aria-label={ratingLabel}
        className="inline-flex shrink-0 items-center gap-0.5"
      >
        {Array.from({ length: MAX_BUTTERFLIES }, (_, index) => (
          <ButterflyGlyph
            key={index}
            aria-hidden="true"
            size={14}
            weight={index < filledButterflies ? "fill" : "regular"}
            className={
              index < filledButterflies ? "text-sage-700" : "text-ink-300"
            }
          />
        ))}
      </span>
      <span
        aria-hidden="true"
        className="shrink-0 font-mono text-xs font-medium text-ink-700"
      >
        {normalizedRating.toFixed(1)}
      </span>
      {reviews !== undefined && (
        <span className="min-w-0 truncate text-[11px] text-ink-500">
          {reviews} {reviews === 1 ? "review" : "reviews"}
        </span>
      )}
    </div>
  );
}
