import type { UserProfile } from "@/modules/core/types";
import { CURRENT_STREAK } from "./streak";

export const USER_PROFILE: UserProfile = {
  name: "Amara Sato",
  handle: "@amara.learns",
  avatar: "https://picsum.photos/seed/amara/80/80",
  bio: "Biology first, math second. Sharing notes in the open and regrowing good gardens.",
  shared: 6,
  forked: 4,
  level: 14,
  xp: 2480,
  xpToNextLevel: 3000,
  streak: CURRENT_STREAK,
};
