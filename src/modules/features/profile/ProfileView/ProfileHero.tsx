"use client";

import { Fire, PencilSimple, ShareNetwork } from "@phosphor-icons/react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";
import { USER_PROFILE } from "@/modules/core/data/profile";

type Props = {
  isDark?: boolean;
  reduce: boolean | null;
  onExplore?: () => void;
};

export function ProfileHero({ isDark = false, reduce, onExplore }: Props) {
  const profile = USER_PROFILE;
  const levelPercent = Math.min(
    100,
    Math.round((profile.xp / profile.xpToNextLevel) * 100),
  );

  return (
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
            onClick={onExplore}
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
  );
}
