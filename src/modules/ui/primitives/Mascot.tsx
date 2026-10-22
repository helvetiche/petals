import { cn } from "@/lib/utils";

/**
 * Mascot — the ink-drawn chibi, used only at emotional beats.
 *
 * The art is raster (each source SVG wraps embedded PNGs), so it is served as a
 * trimmed 512px WebP from `public/mascots/` and addressed by expression. Intrinsic
 * sizes are declared per expression so the box is reserved before the image
 * loads — no layout shift in a footer or an empty state.
 *
 * Decorative by default: the surrounding copy carries the meaning, so the image
 * is `alt=""` unless a caller has a reason to describe it.
 */

export type MascotExpression =
  | "404"
  | "angry-smug"
  | "checked-created"
  | "cheerful"
  | "confused"
  | "explore-happy"
  | "happy-garden-page"
  | "happy-laying-down"
  | "lets-go-happy"
  | "puppy-eyes-love"
  | "sad"
  | "shelf-happy"
  | "shock"
  | "sleeping"
  | "thinking"
  | "thumbs-up";

/** Trimmed artwork size, used to reserve the right box up front. */
const ART: Record<MascotExpression, { width: number; height: number }> = {
  "404": { width: 512, height: 497 },
  "angry-smug": { width: 512, height: 509 },
  "checked-created": { width: 512, height: 491 },
  cheerful: { width: 512, height: 458 },
  confused: { width: 512, height: 486 },
  "explore-happy": { width: 512, height: 468 },
  "happy-garden-page": { width: 512, height: 507 },
  "happy-laying-down": { width: 512, height: 387 },
  "lets-go-happy": { width: 512, height: 429 },
  "puppy-eyes-love": { width: 496, height: 457 },
  sad: { width: 483, height: 479 },
  "shelf-happy": { width: 512, height: 491 },
  shock: { width: 512, height: 473 },
  sleeping: { width: 512, height: 426 },
  thinking: { width: 512, height: 512 },
  "thumbs-up": { width: 512, height: 480 },
};

/** Respects the repo's relative `base` so the art works under any deploy root. */
const BASE = import.meta.env.BASE_URL;

type Props = {
  expression: MascotExpression;
  /** Rendered width in px; height follows the artwork's own ratio. */
  width?: number;
  className?: string;
  /** Leave empty (the default) when nearby text already says what happened. */
  alt?: string;
  /** Soft halo behind the character. Opt-in: not every placement wants one. */
  glow?: boolean;
};

export function Mascot({
  expression,
  width = 96,
  className,
  alt = "",
  glow = false,
}: Props) {
  const art = ART[expression];
  const height = Math.round((width * art.height) / art.width);

  return (
    <span className={cn("relative block", className)} style={{ width }}>
      {glow ? (
        <span
          aria-hidden="true"
          className="mascot-glow pointer-events-none absolute left-1/2 top-[58%] -translate-x-1/2 -translate-y-1/2"
          style={{
            width: Math.round(width * 1.65),
            height: Math.round(width * 1.05),
          }}
        />
      ) : null}
      <img
        src={`${BASE}mascots/${expression}.webp`}
        width={width}
        height={height}
        alt={alt}
        loading="lazy"
        decoding="async"
        draggable={false}
        // Painted above the halo, which sits behind and never over the art.
        className="relative block h-auto w-full select-none"
      />
    </span>
  );
}
