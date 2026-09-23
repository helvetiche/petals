import { useMemo } from "react";

/**
 * Background — isolated decorative layer.
 * Single responsibility: ambient visuals, no logic coupling.
 *
 * In Stargaze mode the pastel washes are replaced by a tinted night sky:
 * deep gradient + palette-glow nebulas + twinkling stars + an occasional
 * shooting star. Star positions are deterministic (seeded) so the sky is
 * stable across re-renders.
 */

type Star = {
  left: string;
  top: string;
  size: number;
  base: number;
  dur: string;
  delay: string;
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

function makeStars(count: number, seed: number): Star[] {
  const rand = mulberry(seed);
  return Array.from({ length: count }, () => ({
    left: `${(rand() * 100).toFixed(2)}%`,
    top: `${(rand() * 100).toFixed(2)}%`,
    size: rand() < 0.12 ? 2.5 : rand() < 0.45 ? 1.8 : 1.2,
    base: 0.45 + rand() * 0.5,
    dur: `${(2.4 + rand() * 3.6).toFixed(2)}s`,
    delay: `${(-rand() * 6).toFixed(2)}s`,
  }));
}

function StargazeSky() {
  const stars = useMemo(() => makeStars(150, 20260923), []);
  const bright = useMemo(() => makeStars(26, 77), []);

  return (
    <div className="absolute inset-0" aria-hidden="true">
      {/* Night canvas — tinted black follows the palette via --stargaze-* */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, var(--stargaze-sky) 0%, var(--stargaze-deep) 62%, var(--stargaze-sky) 100%)",
        }}
      />
      {/* Nebula washes in the palette's glow */}
      <div
        className="stargaze-nebula absolute -top-32 left-[-10%] h-[560px] w-[720px] rounded-full blur-[100px]"
        style={{ background: "var(--stargaze-glow-soft)" }}
      />
      <div
        className="stargaze-nebula absolute right-[-12%] top-[30%] h-[620px] w-[640px] rounded-full blur-[110px]"
        style={{
          background: "var(--stargaze-glow-soft)",
          animationDelay: "-13s",
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-[36vh]"
        style={{
          background:
            "linear-gradient(0deg, color-mix(in srgb, var(--stargaze-glow) 10%, transparent) 0%, transparent 100%)",
        }}
      />
      {/* Star layers */}
      {stars.map((s, i) => (
        <span
          key={`s-${i}`}
          className="stargaze-star absolute rounded-full bg-[#FFF9F0]"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            ["--star-base" as string]: s.base,
            ["--twinkle-dur" as string]: s.dur,
            ["--twinkle-delay" as string]: s.delay,
            boxShadow: "0 0 6px 0 rgba(255,249,240,0.55)",
          }}
        />
      ))}
      {bright.map((s, i) => (
        <span
          key={`b-${i}`}
          className="stargaze-star absolute rounded-full"
          style={{
            left: s.left,
            top: s.top,
            width: s.size + 1,
            height: s.size + 1,
            ["--star-base" as string]: 0.95,
            ["--twinkle-dur" as string]: s.dur,
            ["--twinkle-delay" as string]: s.delay,
            background:
              "radial-gradient(circle, #FFFFFF 0%, var(--stargaze-glow) 55%, transparent 75%)",
            boxShadow: "0 0 12px 1px var(--stargaze-glow-soft)",
          }}
        />
      ))}
      {/* Faint constellation grid */}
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

export function Background({ stargaze = false }: { stargaze?: boolean }) {
  if (stargaze) {
    return (
      <div className="theme-layer-in pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <StargazeSky />
      </div>
    );
  }

  return (
    <div className="theme-layer-in pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[#FFF7F8]" />
      <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-transparent" />
      <div className="absolute -top-24 -left-24 h-[680px] w-[680px] rounded-full bg-gradient-to-br from-sage-100/40 via-sage-50/20 to-transparent blur-[80px]" />
      <div className="absolute -top-32 right-[-8%] h-[720px] w-[720px] rounded-full bg-gradient-to-br from-[#FADADD]/28 via-[#FADADD]/14 to-transparent blur-[90px]" />
      <div className="absolute left-[18%] top-[42%] h-[520px] w-[760px] -translate-x-1/2 rounded-full bg-gradient-to-r from-sage-50/30 via-blush-100/20 to-transparent blur-[70px]" />
      <div className="absolute inset-x-0 bottom-0 h-[420px] bg-gradient-to-t from-white/25 via-blush-50/15 to-transparent" />
      <div className="absolute bottom-[-6%] right-[-4%] h-[640px] w-[720px] rounded-full bg-gradient-to-tl from-sage-300/28 via-sage-200/18 to-transparent blur-[80px]" />
      <div className="absolute bottom-0 right-0 h-[520px] w-[520px] rounded-full bg-sage-400/14 blur-[65px]" />
      <div className="absolute bottom-[4%] right-[10%] h-[380px] w-[420px] rounded-full bg-sage-200/20 blur-[55px]" />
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
          backgroundImage: `radial-gradient(circle at 1px 1px, #1A1E1D 1px, transparent 0)`,
          backgroundSize: "28px 28px",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage: `repeating-linear-gradient( -45deg, transparent 0 28px, #5A7060 28px 29px)`,
        }}
      />
    </div>
  );
}

export function NoiseOverlay() {
  return (
    <div
      className="stargaze-noise pointer-events-none fixed inset-0 z-10 opacity-[0.025] mix-blend-multiply"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
      }}
    />
  );
}
