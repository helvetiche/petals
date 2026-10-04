import type { ElementType } from "react";

/** A single unit of a shared garden, in the author's order. */
export interface CourseModule {
  id: number;
  title: string;
  detail: string;
  /** Practice progress for this unit, 0-100. */
  progress: number;
  kind: "Lesson" | "Reading" | "Practice" | "Quiz";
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
  /** Display name of the person who shared this — any learner can share. */
  author: string;
  /** Public handle of the sharer, e.g. "@amara.learns". */
  authorHandle: string;
  /** How many times others have regrown (forked) this garden. */
  forks: number;
  /** Average community rating, from 0 to 5. */
  rating: number;
  reviews: number;
  /** Syllabus units, in teaching order. */
  modules: CourseModule[];
  /** Attachments surfaced in the course peek panel. */
  resources: CourseResource[];
}

export type CourseCategory = "All" | "Biology" | "Mathematics" | "Literature";
