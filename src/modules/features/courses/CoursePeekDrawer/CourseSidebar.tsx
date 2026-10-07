import {
  Database,
  DownloadSimple,
  FilePdf,
  GitFork,
  Note,
  PresentationChart,
  Table,
  UserCircle,
} from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import { ButterflyRating } from "@/modules/ui/primitives/ButterflyRating";
import { SectionHeading } from "./SectionHeading";
import { Stat } from "./CourseStat";
import type { Course, CourseResource } from "@/modules/core/types";

const RESOURCE_ICON: Record<CourseResource["format"], Icon> = {
  PDF: FilePdf,
  Slides: PresentationChart,
  Dataset: Table,
  Notes: Note,
};

export function CourseSidebar({ course }: { course: Course }) {
  return (
    <aside
      aria-label="Garden details"
      className="flex min-w-0 flex-col gap-6 lg:sticky lg:top-0 lg:self-start"
    >
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-2">
        <Stat icon={GitFork} label="Regrows" value={`${course.forks}`} />
        <Stat
          icon={Database}
          label="Files"
          value={`${course.resources.length} files`}
        />
      </dl>

      <div className="rounded-[16px] border border-black/[0.06] bg-blush-50/60 p-4">
        <div className="flex items-center gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-sage-700 ring-1 ring-sage-100">
            <UserCircle size={16} weight="fill" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-medium tracking-[0.08em] text-ink-400">
              SHARED BY
            </p>
            <p className="truncate text-[13.5px] font-medium text-ink-900">
              {course.author} · {course.authorHandle}
            </p>
          </div>
          <ButterflyRating rating={course.rating} className="shrink-0" />
        </div>
        <p className="mt-3 text-[11px] text-ink-500">
          {course.reviews} {course.reviews === 1 ? "review" : "reviews"} from
          learners · anyone can share
        </p>
      </div>

      <section aria-label="Files">
        <SectionHeading
          icon={Database}
          title="Files"
          trailing={`${course.resources.length}`}
        />
        <ul className="mt-3 flex flex-col gap-2">
          {course.resources.map((resource) => {
            const ResourceIcon = RESOURCE_ICON[resource.format];
            return (
              <li key={resource.id}>
                <button
                  type="button"
                  className="group flex w-full items-center gap-3 rounded-[14px] border border-black/[0.06] bg-white p-3 text-left transition hover:border-black/10 hover:bg-black/[0.01]"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-blush-50 text-ink-600 transition group-hover:bg-sage-50 group-hover:text-sage-700">
                    <ResourceIcon size={15} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium text-ink-900">
                      {resource.title}
                    </span>
                    <span className="block text-[11px] text-ink-400">
                      {resource.format} · {resource.size}
                    </span>
                  </span>
                  <DownloadSimple
                    size={15}
                    aria-hidden="true"
                    className="shrink-0 text-ink-300 transition group-hover:text-ink-600"
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </aside>
  );
}
