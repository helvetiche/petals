import { GraduationCap, PencilSimple, Play, Star } from "@phosphor-icons/react";
import * as m from "motion/react-m";

type Props = {
  reduce: boolean | null;
};

export function ContinueCard({ reduce }: Props) {
  return (
    <m.article
      initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay: 0.05 }}
      aria-label="Continue learning card"
      className="col-span-12 overflow-hidden rounded-[20px] border border-blush-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] lg:col-span-12"
    >
      <div className="grid h-full lg:grid-cols-[1.15fr_0.85fr]">
        <section className="flex flex-col p-4">
          <header>
            <div className="mb-2 flex items-center gap-2 text-xs text-ink-500">
              <span className="inline-flex items-center gap-1 rounded-full bg-sage-700 px-2 py-0.5 text-[10px] font-medium tracking-wide text-white">
                <Play size={8} weight="fill" /> CONTINUE
              </span>
              <span className="text-[11px]">Lesson 8 · 12 min</span>
            </div>
            <h2 className="text-[19px] font-medium leading-[1.3] tracking-[-0.01em] lg:text-[21px]">
              Cell Structure & Function: The Endomembrane System
            </h2>
            <p className="mt-1 text-sm leading-[1.6] text-ink-500">
              ER, Golgi and vesicles as one shipping network — with your
              bookmarked diagrams.
            </p>
          </header>
          <div className="mt-auto pt-4">
            <div
              className="flex items-center gap-3"
              role="progressbar"
              aria-valuenow={68}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Lesson progress 68%"
            >
              <div className="relative flex h-[22px] flex-1 items-center overflow-hidden rounded-full bg-blush-100 p-1 ring-1 ring-black/[0.04]">
                <div
                  className="relative h-full overflow-hidden rounded-full bg-sage-700"
                  style={{ width: "68%" }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-sage-700 via-sage-600 to-sage-700" />
                  <div
                    className="absolute inset-0 opacity-[0.12]"
                    style={{
                      backgroundImage: `repeating-linear-gradient(-45deg, transparent 0 7px, white 7px 8px)`,
                    }}
                  />
                  <div className="absolute inset-0 rounded-full shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]" />
                </div>
                <div
                  className="pointer-events-none absolute left-[68%] top-1/2 flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-[0_1px_4px_rgba(26,30,29,0.18)] ring-1 ring-sage-200"
                  style={{ marginLeft: "-4px" }}
                >
                  <Star size={10} weight="fill" className="text-sage-700" />
                </div>
              </div>
              <span className="min-w-[40px] text-right font-mono text-sm font-medium tracking-tight">
                68%
              </span>
            </div>
            <footer className="mt-3 flex items-center gap-3">
              <button className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-sage-700 px-3.5 text-[13px] font-medium text-white hover:bg-sage-800 active:scale-[0.98]">
                <Play size={13} weight="fill" />
                Resume lesson
              </button>
              <span className="hidden items-center gap-1.5 text-xs text-ink-500 lg:inline-flex">
                <GraduationCap size={14} weight="regular" /> Biology ·
                @amara.learns
              </span>
            </footer>
          </div>
        </section>
        <figure className="relative flex flex-col overflow-hidden border-t border-blush-100 bg-blush-50 lg:border-l lg:border-t-0">
          <picture className="contents">
            <source srcSet="/cell-diagram.avif" type="image/avif" />
            <img
              src="/cell-diagram.jpg"
              alt="Endomembrane system diagram showing ER, Golgi and vesicles"
              className="h-[130px] w-full flex-1 object-cover lg:h-full lg:min-h-[160px]"
              width={600}
              height={600}
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          </picture>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white/25 to-transparent lg:bg-gradient-to-l" />
          <figcaption className="absolute bottom-3 left-3 right-3 flex items-center gap-3 rounded-2xl border border-white/60 bg-white/95 p-3 shadow-[0_8px_24px_rgba(0,0,0,0.08)] lg:bottom-4 lg:left-4 lg:right-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-700 text-white">
              <PencilSimple size={16} weight="bold" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-medium leading-none">Your bookmark</p>
              <p className="mt-1 text-xs leading-none text-ink-500">
                “Golgi = post office” — p. 4
              </p>
            </div>
          </figcaption>
        </figure>
      </div>
    </m.article>
  );
}
