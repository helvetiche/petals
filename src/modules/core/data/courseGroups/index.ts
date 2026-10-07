import type { Course } from "@/modules/core/types";
import { BIOLOGY_COURSES } from "./biology";
import { LITERATURE_COURSES } from "./literature";
import { MATHEMATICS_COURSES } from "./mathematics";

export const COURSES: Course[] = [
  ...BIOLOGY_COURSES.slice(0, 1),
  ...MATHEMATICS_COURSES.slice(0, 1),
  ...LITERATURE_COURSES.slice(0, 1),
  ...BIOLOGY_COURSES.slice(1),
  ...MATHEMATICS_COURSES.slice(1),
  ...LITERATURE_COURSES.slice(1),
];
