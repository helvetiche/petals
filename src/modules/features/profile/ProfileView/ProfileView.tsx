// Reading this as: a unified contributor profile — student or teacher,
// anyone can share. Calm minimalist language, Petals system
// (Tailwind + Poppins/Newsreader + blush/sage + restrained motion).
"use client";

import {
  Books,
  Fire,
  GearSix,
  GitFork,
  PencilSimple,
  ShareNetwork,
  SignOut,
  Star,
} from "@phosphor-icons/react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";
import { USER_PROFILE } from "@/modules/core/data/profile";
import { COURSES } from "@/modules/core/data/courses";

type Props = {
  isDark?: boolean;
  reduce: boolean | null;
  setActiveNav?: (v: string) => void;
};

const WEEK_BARS = [12, 18, 9, 22, 15, 19, 11, 16];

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

export function ProfileView({ isDark = false, reduce, setActiveNav }: Props) {
  const profile = USER_PROFILE;
  const levelPercent = Math.min(
    100,
    Math.round((profile.xp / profile.xpToNextLevel) * 100),
  );
  const enrolled = COURSES.slice(0, 2);

  return (
    <div className="w-full">
      {/* ── Identity hero — content left, cover right (mirrors shelf split) ── */}
      <m.section
        aria-labelledby="profile-name"
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="grid items-stretch overflow-hidden rounded-[24px] border border-black/[0.06] bg-white shadow-[0_1px_2px_rgba(26,30,29,0.04)] md:grid-cols-[1.08fr_0.92fr]"
      >
        <div className="flex min-h-full flex-col justify-center p-6 sm:p-8">
          <header className="flex items-center gap-4">
            <span className="relative shrink-0">
              <img
                src={profile.avatar}
                alt=""
                className="h-16 w-16 rounded-full object-cover ring-1 ring-black/10"
                width={64}
                height={64}
                loading="eager"
                decoding="async"
              />
              <span
                aria-hidden="true"
                className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full bg-sage-600 ring-2 ring-white"
              />
            </span>
            <div className="flex min-h-16 min-w-0 flex-col justify-center">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="profile-name"
                  className={cn(
                    "truncate text-xl font-medium tracking-[-0.02em] sm:text-2xl",
                    isDark ? "text-white" : "text-ink-900",
                  )}
                >
                  {profile.name}
                </h2>
                <span className="inline-flex shrink-0 items-center rounded-full bg-sage-800 px-2 py-1 font-mono text-[10px] font-medium leading-none text-white ring-1 ring-white/40">
                  {profile.shared} SHARED
                </span>
              </div>
              <p className="mt-1 text-sm leading-none text-ink-500">
                {profile.handle}
              </p>
            </div>
          </header>

          <p className="mt-4 max-w-[44ch] text-sm leading-relaxed text-ink-500">
            {profile.bio}
          </p>

          <ul className="mt-4 flex min-h-5 flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-500">
            <li className="inline-flex items-center gap-1.5 leading-none">
              <ShareNetwork size={14} weight="regular" aria-hidden="true" />
              {profile.shared} shared · {profile.forked} regrown
            </li>
          </ul>

          {/* Level — same bar language as the sidebar card */}
          <div className="mt-6">
            <div className="flex h-5 items-center justify-between">
              <span className="text-xs font-medium leading-none text-ink-700">
                Level {profile.level}
              </span>
              <span className="font-mono text-[11px] leading-none text-ink-500">
                {profile.xp.toLocaleString()}/
                {profile.xpToNextLevel.toLocaleString()} XP
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={levelPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuetext={`${profile.xp} of ${profile.xpToNextLevel} XP to level ${profile.level + 1}`}
              aria-label={`Level progress ${levelPercent}%`}
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-blush-100 ring-1 ring-black/[0.04]"
            >
              <div
                className="h-full rounded-full bg-sage-700"
                style={{ width: `${levelPercent}%` }}
              />
            </div>
          </div>

          <div className="mt-6 flex min-h-9 flex-wrap items-center gap-2.5">
            <button
              type="button"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-sage-700 px-4 text-[13px] font-medium leading-none text-white transition hover:bg-sage-800 active:scale-[0.98]"
            >
              <PencilSimple size={14} weight="bold" aria-hidden="true" />
              Edit profile
            </button>
            <button
              type="button"
              onClick={() => setActiveNav?.("Explore")}
              className="inline-flex h-9 items-center rounded-xl border border-black/[0.08] bg-white px-4 text-[13px] font-medium leading-none text-ink-700 transition hover:bg-black/[0.02] active:scale-[0.98]"
            >
              Explore gardens
            </button>
          </div>
        </div>

        {/* Cover — sidebar mono-art pattern, glass stats echo the nav card */}
        <div className="relative flex min-h-[280px] flex-col justify-end overflow-hidden bg-blush-50 md:min-h-[380px]">
          <div
            aria-hidden="true"
            className="sidebar-mono-img absolute inset-0"
            style={{
              backgroundImage: "url('/card.webp')",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
          <div
            aria-hidden="true"
            className="sidebar-mono-tint absolute inset-0"
          />
          <div
            aria-hidden="true"
            className="sidebar-mono-fade absolute inset-0"
          />
          <div className="profile-glass relative m-4 mt-auto rounded-[18px] p-4 sm:m-5">
            <dl className="grid grid-cols-3 divide-x divide-white/70 overflow-hidden rounded-[14px] bg-white/55 ring-1 ring-white/60">
              <div className="px-2 py-2.5 text-center">
                <dt className="flex h-4 items-center justify-center gap-1 text-[9px] font-medium uppercase tracking-[0.16em] text-ink-500">
                  <ShareNetwork size={9} weight="fill" aria-hidden="true" />{" "}
                  Shared
                </dt>
                <dd className="mt-1.5 text-[13px] font-medium leading-none text-ink-900">
                  {profile.shared}
                </dd>
              </div>
              <div className="px-2 py-2.5 text-center">
                <dt className="flex h-4 items-center justify-center gap-1 text-[9px] font-medium uppercase tracking-[0.16em] text-ink-500">
                  <Fire size={9} weight="fill" aria-hidden="true" /> Streak
                </dt>
                <dd className="mt-1.5 text-[13px] font-medium leading-none text-ink-900">
                  {profile.streak}d
                </dd>
              </div>
              <div className="px-2 py-2.5 text-center">
                <dt className="flex h-4 items-center justify-center text-[9px] font-medium uppercase tracking-[0.16em] text-ink-500">
                  XP
                </dt>
                <dd className="mt-1.5 text-[13px] font-medium leading-none text-ink-900">
                  {profile.xp.toLocaleString()}
                </dd>
              </div>
            </dl>
            <p className="mt-2.5 text-center text-[11px] leading-none text-ink-500">
              {profile.shared} shared · {profile.forked} regrown by{" "}
              {profile.handle}
            </p>
          </div>
        </div>
      </m.section>

      {/* ── Body — 8/4 split like Garden ── */}
      <div className="mt-4 grid grid-cols-12 items-start gap-4 lg:mt-6 lg:gap-6">
        <div className="col-span-12 flex flex-col gap-4 lg:col-span-8 lg:gap-6">
          {/* Weekly activity — AnalyticsCard pattern */}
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

          {/* Enrolled courses — CoursesGrid card language, list form */}
          <m.section
            aria-labelledby="profile-courses-title"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-[20px] border border-blush-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-5"
          >
            <header className="flex min-h-9 items-center justify-between gap-4">
              <div className="flex min-w-0 flex-col justify-center">
                <h3
                  id="profile-courses-title"
                  className={cn(
                    "text-[17px] font-medium leading-tight tracking-tight",
                    isDark ? "text-white" : "text-ink-900",
                  )}
                >
                  Shared gardens
                </h3>
                <p className="mt-1 text-xs leading-none text-ink-500">
                  {COURSES.length} shared with the community
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveNav?.("Explore")}
                className="inline-flex h-9 shrink-0 items-center px-1 text-xs font-medium leading-none text-sage-700 transition-colors hover:text-sage-800 active:scale-[0.98]"
              >
                View all
              </button>
            </header>
            <ul className="mt-4 flex flex-col gap-3">
              {enrolled.map((c) => (
                <li key={c.id}>
                  <article
                    aria-labelledby={`profile-course-${c.id}`}
                    className="flex min-h-[80px] items-center gap-3.5 rounded-2xl border border-black/[0.06] bg-white p-3 transition-colors hover:border-black/10"
                  >
                    <img
                      src={c.img}
                      alt=""
                      className="h-14 w-14 shrink-0 self-center rounded-xl object-cover"
                      width={56}
                      height={56}
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="flex min-h-14 min-w-0 flex-1 flex-col justify-center">
                      <p className="text-[11px] font-medium leading-none tracking-wide text-ink-400">
                        {c.meta} · {c.authorHandle}
                      </p>
                      <h4
                        id={`profile-course-${c.id}`}
                        className="mt-1.5 truncate text-sm font-medium leading-tight tracking-tight text-ink-900"
                      >
                        {c.title}
                      </h4>
                      <div
                        role="progressbar"
                        aria-valuenow={c.progress ?? 0}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${c.title} progress ${c.progress ?? 0}%`}
                        className="mt-2 h-1.5 overflow-hidden rounded-full bg-blush-100"
                      >
                        <div
                          className="h-full rounded-full bg-sage-700"
                          style={{ width: `${c.progress ?? 0}%` }}
                        />
                      </div>
                    </div>
                    <span className="shrink-0 self-center font-mono text-xs font-medium leading-none text-ink-700">
                      {c.progress ?? 0}%
                    </span>
                  </article>
                </li>
              ))}
            </ul>
          </m.section>
        </div>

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
                  onClick={() => setActiveNav?.("Settings")}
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
      </div>
    </div>
  );
}
