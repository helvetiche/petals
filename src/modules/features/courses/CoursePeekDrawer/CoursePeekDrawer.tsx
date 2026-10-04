// Reading this as: the courses feature's slide-in peek panel — a thin composition of the reusable Drawer over core course data. Owns presentation only; CoursesView owns which course is open.
import {
  ArrowRight,
  CheckCircle,
  CircleNotch,
  Clock,
  Database,
  DownloadSimple,
  FilePdf,
  GraduationCap,
  Note,
  PresentationChart,
  Table,
  UserCircle,
  Users,
} from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import { Drawer } from "@/modules/ui/primitives/Drawer/Drawer";
import { ProgressBar } from "@/modules/ui/primitives/ProgressBar";
import { ButterflyRating } from "@/modules/ui/primitives/ButterflyRating";
import type {
  Course,
  CourseModule,
  CourseResource,
} from "@/modules/core/types";

const RESOURCE_ICON: Record<CourseResource["format"], Icon> = {
  PDF: FilePdf,
  Slides: PresentationChart,
  Dataset: Table,
  Notes: Note,
};

const MODULE_TONE: Record<
  CourseModule["kind"],
  { label: string; className: string }
> = {
  Lesson: { label: "Lesson", className: "bg-blush-50 text-ink-600" },
  Reading: { label: "Reading", className: "bg-blush-50 text-ink-600" },
  Practice: { label: "Practice", className: "bg-sage-50 text-sage-700" },
  Assessment: { label: "Assessment", className: "bg-ink-900 text-white" },
};

function moduleStatus(progress: number) {
  if (progress >= 100) {
    return { IconGlyph: CheckCircle, tone: "text-sage-700", label: "Complete" };
  }
  if (progress > 0) {
    return {
      IconGlyph: CircleNotch,
      tone: "text-ink-400",
      label: "In progress",
    };
  }
  return { IconGlyph: CircleNotch, tone: "text-ink-200", label: "Not started" };
}

function courseImageAvifSrcSet(src: string): string {
  const base = src.replace(/\.jpg$/, "");
  return `${base}-360.avif 360w, ${base}-600.avif 600w`;
}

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
      title={course?.title ?? "Course"}
      description={course ? `${course.meta} · ${course.level}` : undefined}
      closeLabel="Close course details"
      bodyClassName="px-6 pb-8 pt-5 lg:px-8"
      footer={
        course ? (
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-ink-900 text-[13.5px] font-medium text-white transition hover:bg-ink-700 active:scale-[0.99]"
            >
              {course.progress > 0 ? "Continue course" : "Start course"}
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

function CoursePeekBody({ course }: { course: Course }) {
  const completedUnits = course.modules.filter((m) => m.progress >= 100).length;
  const totalMinutes = course.modules.reduce((sum, m) => sum + m.minutes, 0);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px]">
      {/* Main column — the reading flow: visual, overview, syllabus. */}
      <div className="flex min-w-0 flex-col gap-7">
        {/* Hero — the visual anchor, with progress and status read over it. */}
        <figure className="relative h-[188px] overflow-hidden rounded-[16px] bg-blush-50 lg:h-[260px]">
          <picture className="contents">
            <source
              type="image/avif"
              srcSet={courseImageAvifSrcSet(course.img)}
              sizes="(min-width: 1280px) 45vw, (min-width: 1024px) 50vw, (min-width: 640px) 70vw, 100vw"
            />
            <img
              src={course.img}
              alt={course.title}
              className="h-full w-full object-cover"
              width={1200}
              height={600}
              decoding="async"
            />
          </picture>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-900/75 to-transparent p-4 pt-10">
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-medium text-ink-700 ring-1 ring-black/5">
                {course.tag}
              </span>
              <span className="font-mono text-[12px] font-medium text-white">
                {course.progress}%
              </span>
            </div>
          </div>
        </figure>

        {/* Description + progress */}
        <section aria-label="About this course">
          <p className="max-w-[65ch] text-[13.5px] font-light leading-relaxed text-ink-600">
            {course.description}
          </p>
          <div className="mt-4 max-w-[65ch]">
            <ProgressBar
              value={course.progress}
              size="sm"
              showThumb
              aria-label={`${course.title} progress`}
            />
            <p className="mt-2 text-[11px] text-ink-400">
              {completedUnits} of {course.modules.length} units complete ·{" "}
              {Math.round(totalMinutes / 60)}h {totalMinutes % 60}m total
            </p>
          </div>
        </section>

        {/* Syllabus */}
        <section aria-label="Syllabus">
          <SectionHeading
            icon={CheckCircle}
            title="Syllabus"
            trailing={`${completedUnits}/${course.modules.length}`}
          />
          <ol className="mt-3 flex max-w-[75ch] flex-col">
            {course.modules.map((module, index) => {
              const status = moduleStatus(module.progress);
              const tone = MODULE_TONE[module.kind];
              const StatusIcon = status.IconGlyph;

              return (
                <li
                  key={module.id}
                  className="flex gap-3.5 border-t border-blush-100 py-4 first:border-t-0 first:pt-0"
                >
                  <div className="flex flex-col items-center">
                    <span
                      className={`flex size-7 shrink-0 items-center justify-center rounded-full bg-blush-50 ${status.tone}`}
                    >
                      <StatusIcon
                        size={15}
                        weight={module.progress >= 100 ? "fill" : "regular"}
                        aria-hidden="true"
                      />
                    </span>
                    {index < course.modules.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="mt-1.5 w-px flex-1 bg-blush-100"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-[13.5px] font-medium leading-snug tracking-[-0.01em] text-ink-900">
                        {module.title}
                      </p>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${tone.className}`}
                      >
                        {tone.label}
                      </span>
                    </div>
                    <p className="mt-1 max-w-[60ch] text-[12.5px] font-light leading-relaxed text-ink-500">
                      {module.detail}
                    </p>

                    <div className="mt-2.5 flex items-center gap-3">
                      <span className="inline-flex items-center gap-1 text-[11px] text-ink-400">
                        <Clock size={12} aria-hidden="true" />
                        {module.minutes} min
                      </span>
                      {module.progress > 0 && module.progress < 100 && (
                        <span className="inline-flex items-center gap-1.5">
                          <ProgressBar value={module.progress} size="sm" />
                          <span className="font-mono text-[10px] text-ink-400">
                            {module.progress}%
                          </span>
                        </span>
                      )}
                      {module.progress === 0 && (
                        <span className="text-[11px] text-ink-300">
                          Not started
                        </span>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </div>

      {/* Sidebar — complementary facts that shouldn't stretch full-width. */}
      <aside
        aria-label="Course details"
        className="flex min-w-0 flex-col gap-6 lg:sticky lg:top-0 lg:self-start"
      >
        {/* At a glance */}
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-2">
          <Stat icon={GraduationCap} label="Level" value={course.level} />
          <Stat
            icon={Users}
            label="Enrolled"
            value={`${course.students} students`}
          />
        </dl>

        <div className="rounded-[16px] border border-black/[0.06] bg-blush-50/60 p-4">
          <div className="flex items-center gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-sage-700 ring-1 ring-sage-100">
              <UserCircle size={16} weight="fill" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-medium tracking-[0.08em] text-ink-400">
                INSTRUCTOR
              </p>
              <p className="truncate text-[13.5px] font-medium text-ink-900">
                {course.instructor}
              </p>
            </div>
            <ButterflyRating rating={course.rating} className="shrink-0" />
          </div>
          <p className="mt-3 text-[11px] text-ink-500">
            {course.reviews} {course.reviews === 1 ? "review" : "reviews"} from
            enrolled students
          </p>
        </div>

        {/* Resources */}
        <section aria-label="Resources">
          <SectionHeading
            icon={Database}
            title="Resources"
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
    </div>
  );
}

function SectionHeading({
  icon: HeadingIcon,
  title,
  trailing,
}: {
  icon: Icon;
  title: string;
  trailing?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-blush-100 pb-2.5">
      <h3 className="flex items-center gap-2 text-[11px] font-medium tracking-[0.08em] text-ink-500">
        <HeadingIcon size={13} aria-hidden="true" />
        {title.toUpperCase()}
      </h3>
      {trailing && (
        <span className="font-mono text-[11px] text-ink-400">{trailing}</span>
      )}
    </div>
  );
}

function Stat({
  icon: StatIcon,
  label,
  value,
}: {
  icon: Icon;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[14px] border border-black/[0.06] p-3.5">
      <dt className="flex items-center gap-1.5 text-[10px] font-medium tracking-[0.08em] text-ink-400">
        <StatIcon size={12} aria-hidden="true" />
        {label.toUpperCase()}
      </dt>
      <dd className="mt-1 text-[13.5px] font-medium text-ink-900">{value}</dd>
    </div>
  );
}
