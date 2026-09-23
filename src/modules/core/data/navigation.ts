import {
  House,
  Books,
  BookmarkSimple,
  ClipboardText,
} from "@phosphor-icons/react";
import type { NavItem } from "@/modules/core/types";

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", icon: House },
  { label: "Courses", icon: Books },
  { label: "Library", icon: BookmarkSimple },
  { label: "Assessments", icon: ClipboardText },
];
