import type { ElementType } from "react";

export interface Course {
  id: number;
  title: string;
  meta: string;
  progress: number;
  tag: string;
  img: string;
  icon: ElementType;
  iconWrap: string;
  description: string;
  instructor: string;
  level: string;
  students: number;
  /** Average community rating, from 0 to 5. */
  rating: number;
  reviews: number;
}

export type CourseCategory = "All" | "Biology" | "Mathematics" | "Literature";
