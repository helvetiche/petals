import { CaretDown, Check, Fire } from "@phosphor-icons/react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";
import { BEST_BY_YEAR, CURRENT_STREAK } from "@/modules/core/data/streak";
import type { StreakCell } from "@/modules/core/types";

type Props = {
  reduce: boolean | null;
  streakData: StreakCell[];
  selectedYear: number;
  setSelectedYear: (v: number) => void;
  yearOpen: boolean;
  setYearOpen: (v: boolean | ((o: boolean) => boolean)) => void;
};

export function StreakSection({
  reduce,
  streakData,
  selectedYear,
  setSelectedYear,
  yearOpen,
  setYearOpen,
}: Props) {
  const streakCount = CURRENT_STREAK;
  const best = BEST_BY_YEAR[selectedYear] ?? streakCount;
  const toBest = Math.max(0, best - streakCount);
  const activeDayCount = streakData.reduce(
    (count, item) => count + (item.value > 0 ? 1 : 0),
    0,
  );

  return (
    <m.div
      initial={reduce ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: 0.08 }}
      className="col-span-12 overflow-hidden rounded-[20px] border border-blush-200 bg-white p-5 xl:col-span-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p
            aria-label={`${streakCount}-day streak`}
            className="flex items-baseline gap-2 font-serif text-[34px] font-semibold leading-none tracking-[-0.02em] text-ink-900"
          >
            <Fire
              size={20}
              weight="fill"
              aria-hidden="true"
              className="translate-y-0.5 text-sage-700"
            />
            {streakCount}
            <span className="font-sans text-[13px] font-medium text-ink-500">
              day streak
            </span>
          </p>
          <p className="mt-1.5 text-[11px] text-ink-500">
            {toBest > 0
              ? `${toBest} more days to beat your ${best}-day best.`
              : "This is your best streak yet."}
          </p>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setYearOpen((o: boolean) => !o)}
            aria-label="Choose year"
            aria-expanded={yearOpen}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-blush-200 bg-white px-2.5 text-[11px] font-medium text-ink-700 transition hover:bg-blush-50"
          >
            {selectedYear}
            <CaretDown
              size={11}
              weight="bold"
              aria-hidden="true"
              className={yearOpen ? "rotate-180" : ""}
            />
          </button>
          {yearOpen && (
            <button
              type="button"
              className="fixed inset-0 z-10"
              onClick={() => setYearOpen(false)}
              aria-label="Close year selector"
            />
          )}
          <AnimatePresence>
            {yearOpen && (
              <m.div
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.98 }}
                transition={{ duration: 0.16 }}
                className="absolute right-0 z-20 mt-2 w-[130px] overflow-hidden rounded-xl border border-blush-200 bg-white p-1 shadow-lg"
              >
                {[2026, 2025, 2024].map((y) => (
                  <button
                    key={y}
                    type="button"
                    onClick={() => {
                      setSelectedYear(y);
                      setYearOpen(false);
                    }}
                    className={
                      y === selectedYear
                        ? "flex w-full items-center justify-between rounded-lg bg-sage-700 px-3 py-2 text-left text-[12px] font-medium text-white"
                        : "flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[12px] font-medium text-ink-700 hover:bg-blush-50"
                    }
                  >
                    {y}
                    {y === selectedYear && <Check size={13} weight="bold" />}
                  </button>
                ))}
              </m.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-6">
        <div className="w-full">
          <div className="w-full">
            <div className="flex gap-2">
              <div className="w-[14px] shrink-0" />
              <div className="flex min-w-0 flex-1 justify-between px-1 text-[9px] font-mono tracking-wide text-ink-400">
                <span>Jan</span>
                <span>Feb</span>
                <span>Mar</span>
                <span>Apr</span>
                <span>May</span>
                <span>Jun</span>
                <span>Jul</span>
                <span>Aug</span>
                <span>Sep</span>
                <span>Oct</span>
                <span>Nov</span>
                <span>Dec</span>
              </div>
            </div>
            <div className="mt-1.5 flex gap-2">
              <div className="flex w-[14px] shrink-0 flex-col justify-between py-1 text-[9px] font-mono leading-none text-ink-400">
                <span>M</span>
                <span>W</span>
                <span>F</span>
              </div>
              <div className="grid min-w-0 flex-1 grid-rows-7 grid-flow-col gap-[1px] auto-cols-[minmax(0,1fr)]">
                {streakData.map((item, i) => {
                  const lvl = item.value;
                  const isToday = selectedYear === 2026 && i === 370;
                  return (
                    <div
                      key={item.id.slice(item.id.indexOf("-") + 1)}
                      className={cn(
                        "aspect-square w-full rounded-[2px] ring-1 ring-black/[0.03]",
                        lvl === 0
                          ? "bg-sage-50"
                          : lvl === 1
                            ? "bg-sage-200"
                            : lvl === 2
                              ? "bg-sage-400"
                              : "bg-sage-700",
                        lvl === 3 && "shadow-[0_1px_2px_rgba(90,112,96,0.12)]",
                        isToday &&
                          "ring-2 ring-sage-700 ring-offset-1 ring-offset-white",
                      )}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-blush-100 pt-3">
        <span className="text-[10.5px] text-ink-500">
          {activeDayCount} active days in {selectedYear}
        </span>
        <div className="ml-auto flex items-center gap-1.5 text-[10px] text-ink-500">
          <span>Less</span>
          <span className="h-2 w-2 rounded-[2px] bg-sage-50 ring-1 ring-black/[0.04]" />
          <span className="h-2 w-2 rounded-[2px] bg-sage-200" />
          <span className="h-2 w-2 rounded-[2px] bg-sage-400" />
          <span className="h-2 w-2 rounded-[2px] bg-sage-700" />
          <span>More</span>
        </div>
      </div>
    </m.div>
  );
}
