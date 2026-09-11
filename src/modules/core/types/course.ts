import type { ElementType } from "react";

export interface Course {
  id: number;
  title: string;
  meta: string;
  progress: number;
  lessons: string;
  time: string;
  tag: string;
  img: string;
  icon: ElementType;
  iconWrap: string;
  description: string;
  instructor: string;
  level: string;
  students: number;
}

export type CourseCategory = "All" | "Biology" | "Mathematics" | "Literature";
