import type { ElementType } from "react";

/** A single unit of a course syllabus, in teaching order. */
export interface CourseModule {
  id: number;
  title: string;
  detail: string;
  /** Estimated study time in minutes. */
  minutes: number;
  /** Completion for this unit, 0-100. */
  progress: number;
  kind: "Lesson" | "Reading" | "Practice" | "Assessment";
}

/** A downloadable / openable attachment attached to a course. */
export interface CourseResource {
  id: number;
  title: string;
  format: "PDF" | "Slides" | "Dataset" | "Notes";
  size: string;
}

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
  /** Syllabus units, in teaching order. */
  modules: CourseModule[];
  /** Attachments surfaced in the course peek panel. */
  resources: CourseResource[];
}

export type CourseCategory = "All" | "Biology" | "Mathematics" | "Literature";
