"use client";

import {
  Books,
  Fire,
  GearSix,
  GitFork,
  SignOut,
  Star,
} from "@phosphor-icons/react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";

const ACHIEVEMENTS = [
  { icon: Fire, label: "12-day streak", detail: "Personal best" },
  { icon: GitFork, label: "4 regrows", detail: "Grown from others" },
  { icon: Star, label: "Close reader", detail: "5 gardens starred" },
  { icon: Books, label: "Bookworm", detail: "24 saves" },
] as const;

const DETAILS = [
  { label: "Handle", value: "@amara.learns" },
  { label: "Shared", value: "6 gardens" },
  { label: "Regrown", value: "4 gardens" },
] as const;

type Props = {
  isDark?: boolean;
  reduce: boolean | null;
  onSettings?: () => void;
};

export function ProfileSidebar({ isDark = false, reduce, onSettings }: Props) {
  return (
    <aside
      aria-label="Profile details"
      className="col-span-12 flex flex-col gap-4 lg:col-span-4 lg:gap-6"
    >
      {/* Details — label/value rows, Settings card padding */}
      <m.section
        aria-labelledby="profile-details-title"
        initial={reduce ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-[20px] border border-blush-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
      >
        <h3
          id="profile-details-title"
          className="text-sm font-medium leading-none tracking-tight"
        >
          Details
        </h3>
        <dl className="mt-4 flex flex-col divide-y divide-blush-100">
          {DETAILS.map((d) => (
            <div
              key={d.label}
              className="flex min-h-10 items-center justify-between gap-4 py-2.5"
            >
              <dt className="shrink-0 text-xs leading-none text-ink-500">
                {d.label}
              </dt>
              <dd className="truncate text-right text-[13px] font-medium leading-none text-ink-900">
                {d.value}
              </dd>
            </div>
          ))}
        </dl>
      </m.section>

      {/* Achievements — 2-col mini grid, tinted variety like AnalyticsCard */}
      <m.section
        aria-labelledby="profile-badges-title"
        initial={reduce ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-[20px] border border-blush-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
      >
        <h3
          id="profile-badges-title"
          className="text-sm font-medium leading-none tracking-tight"
        >
          Achievements
        </h3>
        <p className="mt-1 text-xs leading-none text-ink-500">
          4 earned sharing
        </p>
        <ul className="mt-4 grid grid-cols-2 items-stretch gap-2.5">
          {ACHIEVEMENTS.map((a, i) => (
            <li key={a.label} className="min-h-[108px]">
              <div
                className={cn(
                  "flex h-full min-h-[108px] flex-col items-center justify-center rounded-xl border p-3 text-center",
                  i % 2 === 0
                    ? "border-blush-100 bg-blush-50/50"
                    : "border-blush-100 bg-white",
                )}
              >
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sage-700 text-white"
                >
                  <a.icon size={15} weight="fill" />
                </span>
                <p className="mt-2 text-xs font-medium leading-tight text-ink-900">
                  {a.label}
                </p>
                <p className="mt-1 text-[11px] leading-none text-ink-500">
                  {a.detail}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </m.section>

      {/* Account — nav shortcut, mirrors sidebar ACCOUNT block */}
      <m.nav
        aria-labelledby="profile-account-title"
        initial={reduce ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-[20px] border border-blush-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
      >
        <h3
          id="profile-account-title"
          className="text-sm font-medium leading-none tracking-tight"
        >
          Account
        </h3>
        <ul className="mt-4 flex flex-col gap-1.5">
          <li>
            <button
              type="button"
              onClick={onSettings}
              className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium leading-none text-ink-500 transition-colors hover:bg-blush-50 hover:text-ink-900"
            >
              <GearSix size={18} weight="regular" aria-hidden="true" />
              <span className="flex-1 text-left">Settings</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium leading-none text-ink-500 transition-colors hover:bg-blush-50 hover:text-ink-900"
            >
              <SignOut size={18} weight="regular" aria-hidden="true" />
              <span className="flex-1 text-left">Sign out</span>
            </button>
          </li>
        </ul>
        <p
          className={cn(
            "mt-4 border-t border-dashed border-blush-200 pt-3 text-center text-[11px] font-light leading-none",
            isDark ? "text-white/40" : "text-ink-300",
          )}
        >
          Mock UI — actions are visual only
        </p>
      </m.nav>
    </aside>
  );
}
