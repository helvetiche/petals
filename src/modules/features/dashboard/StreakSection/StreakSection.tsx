import { CaretDown, Check, Fire, Star } from "@phosphor-icons/react";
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
  const bestByYear = BEST_BY_YEAR;

  return (
    <m.div
      initial={reduce ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: 0.08 }}
      className="col-span-12 overflow-hidden rounded-[20px] border border-blush-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] lg:col-span-8"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-700 text-white shadow-sm">
            <Fire size={16} weight="fill" />
          </span>
          <div>
            <p className="flex items-center gap-2 text-sm font-medium leading-none">
              {streakCount}-day streak
              <span className="rounded-full bg-sage-50 px-2 py-0.5 font-mono text-[11px] font-medium text-sage-700 ring-1 ring-sage-200">
                Best {bestByYear[selectedYear]}
              </span>
            </p>
            <p className="mt-1 text-xs leading-none text-ink-500">
              {bestByYear[selectedYear] - streakCount} days to beat your record
              — keep it alive!
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full bg-blush-50 px-3 py-1.5 text-xs font-medium text-ink-600 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-sage-700" />{" "}
            {streakCount} days consistent
          </span>
          <div className="relative">
            <button
              onClick={() => setYearOpen((o: boolean) => !o)}
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-blush-200 bg-white px-3.5 text-sm font-medium text-ink-700 shadow-sm hover:bg-blush-50"
            >
              {selectedYear}
              <CaretDown
                size={12}
                weight="bold"
                className={yearOpen ? "rotate-180" : ""}
              />
            </button>
            {yearOpen && (
              <button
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
                  className="absolute right-0 z-20 mt-2 w-[140px] overflow-hidden rounded-xl border border-blush-200 bg-white p-1 shadow-lg"
                >
                  {[2026, 2025, 2024].map((y) => (
                    <button
                      key={y}
                      onClick={() => {
                        setSelectedYear(y);
                        setYearOpen(false);
                      }}
                      className={
                        y === selectedYear
                          ? "flex w-full items-center justify-between rounded-lg bg-sage-700 px-3 py-2 text-sm font-medium text-white"
                          : "flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-ink-700 hover:bg-blush-50"
                      }
                    >
                      {y}
                      {y === selectedYear && <Check size={14} weight="bold" />}
                    </button>
                  ))}
                </m.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
      <div className="mt-5 flex flex-col gap-6 lg:flex-row">
        <div className="-mx-5 flex-1 overflow-x-auto px-5 pb-2 lg:mx-0 lg:px-0">
          <div className="w-max">
            <div className="flex gap-2">
              <div className="w-[14px] shrink-0" />
              <div className="flex w-max min-w-[739px] justify-between px-1 text-[10px] font-mono tracking-wide text-ink-400">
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
              <div className="grid w-max grid-rows-7 grid-flow-col gap-[3px] auto-cols-[11px]">
                {streakData.map((item, i) => {
                  const lvl = item.value;
                  const isToday = selectedYear === 2026 && i === 370;
                  return (
                    <m.div
                      key={item.id}
                      initial={reduce ? false : { opacity: 0, scale: 0.8 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.2, delay: (i % 53) * 0.002 }}
                      className={cn(
                        "h-[11px] w-[11px] rounded-[3px] ring-1 ring-black/[0.03]",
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
      <div className="mt-4 flex flex-col gap-2 border-t border-dashed border-blush-200 pt-3 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-xs text-ink-500">
          {streakData.filter((item) => item.value > 0).length} active days in{" "}
          {selectedYear} · {streakCount} day streak
        </span>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-ink-500">Less</span>
          <span className="h-[11px] w-[11px] rounded-[3px] bg-sage-50 ring-1 ring-black/[0.04]" />
          <span className="h-[11px] w-[11px] rounded-[3px] bg-sage-200" />
          <span className="h-[11px] w-[11px] rounded-[3px] bg-sage-400" />
          <span className="h-[11px] w-[11px] rounded-[3px] bg-sage-700" />
          <span className="text-ink-500">More</span>
          <span className="ml-2 hidden items-center gap-1 font-medium text-sage-700 sm:inline-flex">
            <Star size={10} weight="fill" /> Eager bonus in 2 days
          </span>
        </div>
      </div>
    </m.div>
  );
}
