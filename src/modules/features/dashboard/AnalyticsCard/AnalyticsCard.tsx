import { ChartBar } from "@phosphor-icons/react";
import * as m from "motion/react-m";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Props = {
  reduce: boolean | null;
  selectedYear: number;
};

/** Eight weeks of study hours — mock data until a real activity feed lands. */
const WEEKS = [
  { week: "W1", hours: 12 },
  { week: "W2", hours: 18 },
  { week: "W3", hours: 9 },
  { week: "W4", hours: 22 },
  { week: "W5", hours: 15 },
  { week: "W6", hours: 19 },
  { week: "W7", hours: 11 },
  { week: "W8", hours: 16 },
];

export function AnalyticsCard({ reduce, selectedYear }: Props) {
  const total = WEEKS.reduce((sum, week) => sum + week.hours, 0);
  const average = total / WEEKS.length;
  const best = Math.max(...WEEKS.map((week) => week.hours));
  const quietest = Math.min(...WEEKS.map((week) => week.hours));

  return (
    <m.div
      initial={reduce ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="col-span-12 min-w-0 overflow-hidden rounded-[20px] border border-blush-200 bg-white p-5 lg:col-span-12 xl:col-span-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[12px] font-medium text-ink-500">
            Learning rhythm
          </p>
          <p className="mt-2 font-serif text-[32px] font-semibold leading-none tracking-[-0.02em] text-ink-900">
            {average.toFixed(1)}
            <span className="ml-1 font-sans text-sm font-medium text-ink-500">
              h / week
            </span>
          </p>
          <p className="mt-1.5 text-[11px] text-ink-500">
            {selectedYear} · best {best}h · quiet {quietest}h
          </p>
        </div>
        <ChartBar
          size={18}
          weight="bold"
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-sage-700"
        />
      </div>

      <div className="mt-4 h-[150px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={WEEKS}
            margin={{ top: 6, right: 4, bottom: 0, left: 4 }}
          >
            <defs>
              <linearGradient id="rhythm-fill" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor="var(--color-sage-500, #8fa98b)"
                  stopOpacity={0.28}
                />
                <stop
                  offset="100%"
                  stopColor="var(--color-sage-500, #8fa98b)"
                  stopOpacity={0.02}
                />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="week"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "var(--color-ink-300)", fontSize: 9.5 }}
              interval={0}
              padding={{ left: 8, right: 8 }}
              dy={6}
            />
            <YAxis hide domain={[0, 24]} />
            <Tooltip
              cursor={{
                stroke: "var(--border, #f2d5d9)",
                strokeDasharray: "4 4",
              }}
              contentStyle={{
                background: "var(--card, #ffffff)",
                border: "1px solid var(--border, #f2d5d9)",
                borderRadius: 12,
                padding: "7px 10px",
                boxShadow: "0 12px 28px -16px rgba(26,30,29,0.35)",
              }}
              labelStyle={{
                color: "var(--color-ink-300)",
                fontSize: 9,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                marginBottom: 2,
              }}
              itemStyle={{
                color: "var(--color-ink-900)",
                fontSize: 11,
                fontWeight: 600,
              }}
              formatter={(value) => [`${value}h`, "Studied"]}
            />
            <Area
              type="monotone"
              dataKey="hours"
              stroke="var(--color-sage-600, #7a9676)"
              strokeWidth={2}
              fill="url(#rhythm-fill)"
              activeDot={{
                r: 4,
                fill: "var(--card, #ffffff)",
                stroke: "var(--color-sage-600, #7a9676)",
                strokeWidth: 2,
              }}
              isAnimationActive={!reduce}
              animationDuration={700}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-3 text-[10.5px] text-ink-500">
        {total}h studied across eight weeks.
      </p>
    </m.div>
  );
}
