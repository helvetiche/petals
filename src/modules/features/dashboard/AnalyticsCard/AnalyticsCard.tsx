import { ChartBar, TrendUp } from "@phosphor-icons/react";
import * as m from "motion/react-m";

type Props = {
  reduce: boolean | null;
  selectedYear: number;
};

export function AnalyticsCard({ reduce, selectedYear }: Props) {
  return (
    <m.div
      initial={reduce ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="col-span-12 overflow-hidden rounded-[20px] border border-blush-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] lg:col-span-4"
    >
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-700 text-white shadow-sm">
          <ChartBar size={18} weight="fill" />
        </span>
        <div>
          <p className="text-sm font-medium leading-none">Weekly analytics</p>
          <p className="mt-1 text-xs leading-none text-ink-500">
            Avg. 18h / week · {selectedYear}
          </p>
        </div>
        <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-sage-700 px-2.5 py-1 text-[11px] font-medium text-white">
          <TrendUp size={12} weight="bold" /> +12%
        </span>
      </div>
      <div className="mt-5 flex h-[84px] items-end gap-2">
        {[12, 18, 9, 22, 15, 19, 11, 16].map((v, i) => (
          <div
            key={`week-${i}-${v}`}
            className="flex flex-1 flex-col items-center gap-1.5"
          >
            <div className="flex h-[84px] w-full items-end justify-center">
              <div
                className="w-full max-w-[36px] rounded-full bg-sage-700"
                style={{ height: `${(v / 22) * 100}%` }}
              />
            </div>
            <span className="font-mono text-[10px] text-ink-400">W{i + 1}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-dashed border-blush-200 pt-4">
        <div className="rounded-xl border border-blush-100 bg-blush-50/50 p-3 text-center">
          <p className="font-mono text-sm font-medium">3.2h</p>
          <p className="text-[11px] text-ink-500">Daily avg</p>
        </div>
        <div className="rounded-xl border border-blush-100 bg-white p-3 text-center">
          <p className="font-mono text-sm font-medium">86%</p>
          <p className="text-[11px] text-ink-500">Consistency</p>
        </div>
      </div>
    </m.div>
  );
}
