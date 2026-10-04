import {
  Sparkle,
  Books,
  BookmarkSimple,
  ClipboardText,
  UserCircle,
} from "@phosphor-icons/react";
import type { NavItem } from "@/modules/core/types";

export const NAV_ITEMS: NavItem[] = [
  { label: "Bloom Space", icon: Sparkle },
  { label: "Courses", icon: Books },
  { label: "Library", icon: BookmarkSimple },
  { label: "Assessments", icon: ClipboardText },
  { label: "Profile", icon: UserCircle },
];
