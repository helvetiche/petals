/**
 * Background — isolated decorative layer.
 * Single responsibility: ambient visuals, no logic coupling.
 */
export function Background() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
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
      className="pointer-events-none fixed inset-0 z-10 opacity-[0.025] mix-blend-multiply"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
      }}
    />
  );
}
