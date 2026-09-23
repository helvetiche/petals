import type { UserProfile } from "@/modules/core/types";
import { CURRENT_STREAK } from "./streak";

export const USER_PROFILE: UserProfile = {
  name: "Amara Sato",
  avatar: "https://picsum.photos/seed/amara/80/80",
  rank: 48,
  cohortSize: 812,
  level: 14,
  xp: 2480,
  xpToNextLevel: 3000,
  streak: CURRENT_STREAK,
};
