import {
  Sparkle,
  Books,
  BookmarkSimple,
  GearSix,
  UserCircle,
} from "@phosphor-icons/react";
import type { NavItem } from "@/modules/core/types";

export const NAV_ITEMS: NavItem[] = [
  { label: "Garden", icon: Sparkle },
  { label: "Explore", icon: Books },
  { label: "My Shelf", icon: BookmarkSimple },
];

/** Account group — rendered under ACCOUNT, Profile sits below Settings. */
export const ACCOUNT_ITEMS: NavItem[] = [
  { label: "Settings", icon: GearSix },
  { label: "Profile", icon: UserCircle },
];
