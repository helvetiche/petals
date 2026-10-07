import { memo } from "react";
import { cn } from "@/lib/utils";

/**
 * Background — isolated decorative layer.
 *
 * The visual wash is built from cacheable gradients rather than large CSS
 * filters. Stargaze uses a small deterministic star field, with only a handful
 * of subtle twinklers, so the persistent shell stays inexpensive to composite.
 */

type Star = {
  left: string;
  top: string;
  size: number;
  base: number;
  dur: string;
  delay: string;
  animated: boolean;
};

function mulberry(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeStars(count: number, seed: number, animatedCount: number): Star[] {
  const rand = mulberry(seed);
  return Array.from({ length: count }, (_, index) => ({
    left: `${(rand() * 100).toFixed(2)}%`,
    top: `${(rand() * 100).toFixed(2)}%`,
    size: rand() < 0.12 ? 2.5 : rand() < 0.45 ? 1.8 : 1.2,
    base: 0.45 + rand() * 0.5,
    dur: `${(4.8 + rand() * 4.2).toFixed(2)}s`,
    delay: `${(-rand() * 8).toFixed(2)}s`,
    animated: index < animatedCount,
  }));
}

const STARS = makeStars(32, 20260923, 6);
const BRIGHT_STARS = makeStars(10, 77, 4);

const DAY_WASHES = [
  "radial-gradient(ellipse 58% 52% at 4% 2%, rgba(232,237,231,0.72) 0%, rgba(232,237,231,0) 72%)",
  "radial-gradient(ellipse 55% 48% at 98% 7%, rgba(250,218,221,0.42) 0%, rgba(250,218,221,0) 73%)",
  "radial-gradient(ellipse 64% 42% at 42% 58%, rgba(253,242,244,0.38) 0%, rgba(253,242,244,0) 74%)",
  "radial-gradient(ellipse 52% 46% at 96% 96%, rgba(184,201,181,0.34) 0%, rgba(184,201,181,0) 72%)",
  "linear-gradient(180deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0) 38%)",
].join(",");

function StargazeSky() {
  return (
    <div className="absolute inset-0" aria-hidden="true">
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, var(--stargaze-sky) 0%, var(--stargaze-deep) 62%, var(--stargaze-sky) 100%)",
        }}
      />

      {/* Static radial gradients avoid moving multi-megapixel blur surfaces. */}
      <div
        className="absolute -top-32 left-[-10%] h-[560px] w-[720px] rounded-full"
        style={{
          background:
            "radial-gradient(ellipse at center, var(--stargaze-glow-soft) 0%, transparent 72%)",
        }}
      />
      <div
        className="absolute right-[-12%] top-[30%] h-[620px] w-[640px] rounded-full"
        style={{
          background:
            "radial-gradient(ellipse at center, var(--stargaze-glow-soft) 0%, transparent 72%)",
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-[36vh]"
        style={{
          background:
            "linear-gradient(0deg, color-mix(in srgb, var(--stargaze-glow) 10%, transparent) 0%, transparent 100%)",
        }}
      />

      {STARS.map((star, index) => (
        <span
          key={`star-${index}`}
          className={cn(
            "stargaze-star absolute rounded-full bg-[#FFF9F0]",
            star.animated && "stargaze-star--twinkle",
          )}
          style={{
            left: star.left,
            top: star.top,
            width: star.size,
            height: star.size,
            opacity: star.base,
            ...(star.animated
              ? {
                  ["--star-base" as string]: star.base,
                  ["--twinkle-dur" as string]: star.dur,
                  ["--twinkle-delay" as string]: star.delay,
                }
              : {}),
          }}
        />
      ))}

      {BRIGHT_STARS.map((star, index) => (
        <span
          key={`bright-star-${index}`}
          className={cn(
            "stargaze-star absolute rounded-full",
            star.animated && "stargaze-star--twinkle",
          )}
          style={{
            left: star.left,
            top: star.top,
            width: star.size + 1,
            height: star.size + 1,
            opacity: 0.95,
            background:
              "radial-gradient(circle, #FFFFFF 0%, var(--stargaze-glow) 55%, transparent 75%)",
            boxShadow: "0 0 10px 0 var(--stargaze-glow-soft)",
            ...(star.animated
              ? {
                  ["--star-base" as string]: 0.95,
                  ["--twinkle-dur" as string]: star.dur,
                  ["--twinkle-delay" as string]: star.delay,
                }
              : {}),
          }}
        />
      ))}

      <div
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='240' height='240' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M 240 0 V 240 M 0 240 H 240' stroke='%23FFF9F0' stroke-width='1' stroke-dasharray='2 10' stroke-linecap='round' fill='none'/%3E%3C/svg%3E")`,
          backgroundSize: "240px 240px",
        }}
      />
    </div>
  );
}

function DayBackground() {
  return (
    <>
      {/* Palette-reactive base: follows --background so every palette tints
          the canvas. Previously a hardcoded blush-sage that clashed with
          all other themes. */}
      <div className="absolute inset-0 bg-[var(--background)]" />
      <div
        className="absolute inset-0"
        style={{ backgroundImage: DAY_WASHES }}
      />
      <div
        className="absolute inset-0 opacity-[0.16]"
        style={{
          color: "var(--color-blush-400)",
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='240' height='240' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M 240 0 V 240 M 0 240 H 240' stroke='currentColor' stroke-width='2.5' stroke-dasharray='10 10' stroke-linecap='round' fill='none'/%3E%3C/svg%3E")`,
          backgroundSize: "240px 240px",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.022]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, #1A1E1D 1px, transparent 0)",
          backgroundSize: "28px 28px",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(-45deg, transparent 0 28px, #5A7060 28px 29px)",
        }}
      />
    </>
  );
}

export const Background = memo(function Background({
  stargaze = false,
}: {
  stargaze?: boolean;
}) {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      aria-hidden="true"
    >
      {stargaze ? <StargazeSky /> : <DayBackground />}
    </div>
  );
});
