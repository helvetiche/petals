// Reading this as: the shared-garden peek panel — a thin composition of the reusable Drawer over core garden data. Owns presentation only; CoursesView owns which garden is open.
import { ArrowRight } from "@phosphor-icons/react";
import { Drawer } from "@/modules/ui/primitives/Drawer/Drawer";
import { CoursePeekBody } from "./CoursePeekBody";
import type { Course } from "@/modules/core/types";

type Props = {
  /** The course to inspect. `null` closes the panel. */
  course: Course | null;
  onClose: () => void;
};

export function CoursePeekDrawer({ course, onClose }: Props) {
  return (
    <Drawer
      open={course !== null}
      onClose={onClose}
      title={course?.title ?? "Garden"}
      description={
        course ? `${course.meta} · by ${course.authorHandle}` : undefined
      }
      closeLabel="Close garden details"
      bodyClassName="px-6 pb-8 pt-5 lg:px-8"
      footer={
        course ? (
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-ink-900 text-[13.5px] font-medium text-white transition hover:bg-ink-700 active:scale-[0.99]"
            >
              {course.progress > 0 ? "Continue practicing" : "Start practicing"}
              <ArrowRight size={14} weight="bold" />
            </button>
          </div>
        ) : null
      }
    >
      {course && <CoursePeekBody course={course} />}
    </Drawer>
  );
}
