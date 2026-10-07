"use client";

import { Star } from "@phosphor-icons/react";
import * as m from "motion/react-m";

const WEEK_BARS = [12, 18, 9, 22, 15, 19, 11, 16];

type Props = {
  reduce: boolean | null;
};

export function ProfileActivity({ reduce }: Props) {
  return (
    <m.section
      aria-labelledby="profile-activity-title"
      initial={reduce ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-[20px] border border-blush-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-5"
    >
      <header className="flex min-h-9 items-center gap-2.5">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage-700 text-white shadow-sm"
        >
          <Star size={16} weight="fill" />
        </span>
        <div className="flex min-w-0 flex-col justify-center">
          <h3
            id="profile-activity-title"
            className="text-sm font-medium leading-none"
          >
            Weekly activity
          </h3>
          <p className="mt-1 text-xs leading-none text-ink-500">
            Avg. 18h / week · steady pace
          </p>
        </div>
        <span className="ml-auto inline-flex shrink-0 items-center rounded-full bg-sage-700 px-2.5 py-1 text-[11px] font-medium leading-none text-white">
          +12%
        </span>
      </header>
      <div
        className="mt-5 flex items-end gap-2"
        role="img"
        aria-label="Weekly study hours across 8 weeks, trending up 12 percent"
      >
        {WEEK_BARS.map((v, i) => (
          <div
            key={`week-${i}-${v}`}
            aria-hidden="true"
            className="flex flex-1 flex-col items-center gap-1.5"
          >
            <div className="flex h-[84px] w-full items-end justify-center">
              <div
                className="w-full max-w-[36px] rounded-full bg-sage-700"
                style={{ height: `${(v / 22) * 100}%` }}
              />
            </div>
            <span className="font-mono text-[10px] leading-none text-ink-400">
              W{i + 1}
            </span>
          </div>
        ))}
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-dashed border-blush-200 pt-4">
        <div className="flex flex-col rounded-xl border border-blush-100 bg-blush-50/50 p-3 text-center">
          <dt className="order-2 mt-1 text-[11px] leading-none text-ink-500">
            Daily avg
          </dt>
          <dd className="order-1 font-mono text-sm font-medium leading-none">
            3.2h
          </dd>
        </div>
        <div className="flex flex-col rounded-xl border border-blush-100 bg-white p-3 text-center">
          <dt className="order-2 mt-1 text-[11px] leading-none text-ink-500">
            Consistency
          </dt>
          <dd className="order-1 font-mono text-sm font-medium leading-none">
            86%
          </dd>
        </div>
      </dl>
    </m.section>
  );
}
