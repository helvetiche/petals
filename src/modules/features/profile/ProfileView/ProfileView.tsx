// Reading this as: a unified contributor profile — student or teacher,
// anyone can share. Calm minimalist language, Petals system
// (Tailwind + Poppins/Newsreader + blush/sage + restrained motion).
"use client";

import { ProfileActivity } from "./ProfileActivity";
import { ProfileHero } from "./ProfileHero";
import { ProfileSharedGardens } from "./ProfileSharedGardens";
import { ProfileSidebar } from "./ProfileSidebar";

type Props = {
  isDark?: boolean;
  reduce: boolean | null;
  setActiveNav?: (v: string) => void;
};

export function ProfileView({ isDark = false, reduce, setActiveNav }: Props) {
  return (
    <div className="w-full">
      {/* ── Identity hero — content left, cover right (mirrors shelf split) ── */}
      <ProfileHero
        isDark={isDark}
        reduce={reduce}
        onExplore={() => setActiveNav?.("Explore")}
      />

      {/* ── Body — 8/4 split like Garden ── */}
      <div className="mt-4 grid grid-cols-12 items-start gap-4 lg:mt-6 lg:gap-6">
        <div className="col-span-12 flex flex-col gap-4 lg:col-span-8 lg:gap-6">
          {/* Weekly activity — AnalyticsCard pattern */}
          <ProfileActivity reduce={reduce} />
          {/* Enrolled courses — CoursesGrid card language, list form */}
          <ProfileSharedGardens
            isDark={isDark}
            reduce={reduce}
            onExplore={() => setActiveNav?.("Explore")}
          />
        </div>

        <ProfileSidebar
          isDark={isDark}
          reduce={reduce}
          onSettings={() => setActiveNav?.("Settings")}
        />
      </div>
    </div>
  );
}
