import type { ElementType } from "react";

export interface NavItem {
  label: string;
  icon: ElementType;
}

export type ActiveNav =
  "Garden" | "Explore" | "My Shelf" | "Settings" | string;
