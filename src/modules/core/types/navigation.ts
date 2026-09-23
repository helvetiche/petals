import type { ElementType } from "react";

export interface NavItem {
  label: string;
  icon: ElementType;
}

export type ActiveNav =
  "Bloom Space" | "Courses" | "Library" | "Assessments" | "Settings" | string;
