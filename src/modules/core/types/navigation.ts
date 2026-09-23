import type { ElementType } from "react";

export interface NavItem {
  label: string;
  icon: ElementType;
}

export type ActiveNav =
  "Dashboard" | "Courses" | "Library" | "Assessments" | "Settings" | string;
