import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

const HEATMAP_CELLS = Array.from({ length: 126 }, (_, index) => ({
  id: `heat-cell-${index}`,
  index,
}));
const MONTH_MARKERS = Array.from(
  { length: 6 },
  (_, index) => `month-marker-${index}`,
);
const DASHBOARD_COURSES = [
  "dashboard-course-1",
  "dashboard-course-2",
  "dashboard-course-3",
] as const;
const COURSE_CARDS = [
  "catalog-course-1",
  "catalog-course-2",
  "catalog-course-3",
  "catalog-course-4",
  "catalog-course-5",
  "catalog-course-6",
] as const;
const SAVED_RESOURCES = [
  "saved-resource-1",
  "saved-resource-2",
  "saved-resource-3",
  "saved-resource-4",
] as const;
const PALETTE_CARDS = [
  "palette-1",
  "palette-2",
  "palette-3",
  "palette-4",
  "palette-5",
  "palette-6",
] as const;
const WEEK_BARS = [
  { id: "week-1", height: 44 },
  { id: "week-2", height: 68 },
  { id: "week-3", height: 36 },
  { id: "week-4", height: 84 },
  { id: "week-5", height: 58 },
  { id: "week-6", height: 76 },
  { id: "week-7", height: 42 },
  { id: "week-8", height: 64 },
] as const;

type SkeletonBlockProps = {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

function SkeletonBlock({ children, className, style }: SkeletonBlockProps) {
  return (
    <div className={cn("bg-ink-100", className)} style={style}>
      {children}
    </div>
  );
}

type CourseCardSkeletonProps = {
  imageHeightClass?: string;
  contentClassName?: string;
};

function CourseCardSkeleton({
  imageHeightClass = "h-[148px]",
  contentClassName = "p-4",
}: CourseCardSkeletonProps) {
  return (
    <article className="overflow-hidden rounded-[20px] border border-black/[0.06] bg-white">
      <div
        className={cn(
          "relative overflow-hidden bg-blush-100 p-3",
          imageHeightClass,
        )}
      >
        <SkeletonBlock className="h-full w-full rounded-2xl bg-sage-100" />
        <SkeletonBlock className="absolute left-3 top-3 h-6 w-16 rounded-full bg-white/90" />
      </div>
      <div className={cn("flex flex-col", contentClassName)}>
        <SkeletonBlock className="h-2.5 w-20 rounded-full" />
        <SkeletonBlock className="mt-2 h-4 w-4/5 rounded-full" />
        <SkeletonBlock className="mt-3 h-2.5 w-full rounded-full" />
        <SkeletonBlock className="mt-2 h-2.5 w-3/5 rounded-full" />
        <div className="mt-4 flex items-center gap-3">
          <SkeletonBlock className="h-1.5 flex-1 rounded-full" />
          <SkeletonBlock className="h-3 w-8 rounded-full" />
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-black/[0.06] pt-3">
          <SkeletonBlock className="h-2.5 w-20 rounded-full" />
          <SkeletonBlock className="h-2.5 w-16 rounded-full" />
        </div>
      </div>
    </article>
  );
}

function DashboardSkeleton() {
  return (
    <>
      <article className="grid overflow-hidden rounded-[20px] border border-blush-200 bg-white lg:grid-cols-[1.15fr_0.85fr]">
        <div className="flex min-h-64 flex-col p-5">
          <div className="flex items-center gap-2">
            <SkeletonBlock className="h-6 w-20 rounded-full bg-sage-300" />
            <SkeletonBlock className="h-2.5 w-24 rounded-full" />
          </div>
          <SkeletonBlock className="mt-4 h-5 w-[88%] rounded-full" />
          <SkeletonBlock className="mt-2 h-5 w-[67%] rounded-full" />
          <div className="mt-4 space-y-2.5">
            <SkeletonBlock className="h-3 w-full rounded-full" />
            <SkeletonBlock className="h-3 w-4/5 rounded-full" />
          </div>
          <div className="mt-auto pt-8">
            <div className="flex items-center gap-3">
              <SkeletonBlock className="h-5 flex-1 rounded-full" />
              <SkeletonBlock className="h-4 w-10 rounded-full" />
            </div>
            <div className="mt-4 flex items-center gap-4">
              <SkeletonBlock className="h-9 w-32 rounded-xl bg-sage-300" />
              <SkeletonBlock className="hidden h-3 w-40 rounded-full lg:block" />
            </div>
          </div>
        </div>
        <div className="relative min-h-52 overflow-hidden border-t border-blush-100 bg-sage-100 lg:border-l lg:border-t-0">
          <SkeletonBlock className="absolute left-[16%] top-[18%] size-32 rounded-full border-[18px] border-white/20" />
          <SkeletonBlock className="absolute right-[10%] top-[28%] size-44 rounded-full border-[28px] border-sage-200/45" />
          <SkeletonBlock className="absolute bottom-[14%] left-[24%] size-24 rotate-12 rounded-[28px] border border-white/25" />
          <div className="absolute bottom-4 left-4 right-4 flex items-center gap-3 rounded-2xl border border-white/50 bg-white/80 p-3">
            <SkeletonBlock className="size-9 rounded-xl bg-sage-300" />
            <div className="flex-1 space-y-2">
              <SkeletonBlock className="h-2.5 w-24 rounded-full" />
              <SkeletonBlock className="h-2.5 w-36 rounded-full" />
            </div>
          </div>
        </div>
      </article>

      <div className="mt-6 grid grid-cols-12 gap-4 lg:gap-6">
        <section className="col-span-12 overflow-hidden rounded-[20px] border border-blush-200 bg-white p-4 lg:col-span-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <SkeletonBlock className="size-9 rounded-xl bg-sage-300" />
              <div>
                <SkeletonBlock className="h-3.5 w-32 rounded-full" />
                <SkeletonBlock className="mt-2 h-2.5 w-44 rounded-full" />
              </div>
            </div>
            <SkeletonBlock className="h-9 w-20 rounded-xl" />
          </div>

          <div className="mt-5 overflow-hidden pb-2">
            <div className="mb-2 grid grid-cols-6 gap-8 pl-5 sm:grid-cols-8">
              {MONTH_MARKERS.map((marker) => (
                <SkeletonBlock
                  key={marker}
                  className="h-2.5 w-5 rounded-full"
                />
              ))}
            </div>
            <div className="grid grid-flow-col grid-rows-7 gap-[3px] pl-5">
              {HEATMAP_CELLS.map((cell) => (
                <SkeletonBlock
                  key={cell.id}
                  className={cn(
                    "size-[11px] rounded-[3px]",
                    cell.index % 13 === 0
                      ? "bg-sage-400"
                      : cell.index % 5 === 0
                        ? "bg-sage-200"
                        : cell.index % 3 === 0
                          ? "bg-sage-100"
                          : "bg-ink-100",
                  )}
                />
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-dashed border-blush-200 pt-3 sm:flex-row sm:items-center sm:justify-between">
            <SkeletonBlock className="h-2.5 w-52 rounded-full" />
            <div className="flex items-center gap-2">
              <SkeletonBlock className="h-2.5 w-10 rounded-full" />
              <SkeletonBlock className="size-[11px] rounded-[3px]" />
              <SkeletonBlock className="size-[11px] rounded-[3px] bg-sage-200" />
              <SkeletonBlock className="size-[11px] rounded-[3px] bg-sage-400" />
              <SkeletonBlock className="size-[11px] rounded-[3px] bg-sage-600" />
            </div>
          </div>
        </section>

        <section className="col-span-12 overflow-hidden rounded-[20px] border border-blush-200 bg-white p-4 lg:col-span-4">
          <div className="flex items-center gap-2.5">
            <SkeletonBlock className="size-9 rounded-xl bg-sage-300" />
            <div>
              <SkeletonBlock className="h-3.5 w-32 rounded-full" />
              <SkeletonBlock className="mt-2 h-2.5 w-24 rounded-full" />
            </div>
            <SkeletonBlock className="ml-auto h-7 w-14 rounded-full bg-sage-300" />
          </div>
          <div className="mt-6 flex h-24 items-end gap-2">
            {WEEK_BARS.map((week) => (
              <div key={week.id} className="flex h-full flex-1 items-end">
                <SkeletonBlock
                  className="w-full rounded-t-full bg-sage-300"
                  style={{ height: `${week.height}%` }}
                />
              </div>
            ))}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-dashed border-blush-200 pt-4">
            {(["daily-average", "consistency"] as const).map((stat) => (
              <div
                key={stat}
                className="rounded-xl border border-blush-100 bg-blush-50/50 p-3"
              >
                <SkeletonBlock className="mx-auto h-4 w-10 rounded-full" />
                <SkeletonBlock className="mx-auto mt-2 h-2.5 w-14 rounded-full" />
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="mt-10">
        <div className="flex items-baseline justify-between border-b border-blush-100 pb-3">
          <div>
            <SkeletonBlock className="h-4 w-32 rounded-full" />
            <SkeletonBlock className="mt-2 h-2.5 w-36 rounded-full" />
          </div>
          <SkeletonBlock className="hidden h-3 w-24 rounded-full sm:block" />
        </div>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {DASHBOARD_COURSES.map((card) => (
            <CourseCardSkeleton key={card} />
          ))}
        </div>
      </section>
    </>
  );
}

function CoursesSkeleton() {
  return (
    <div className="w-full">
      <div className="flex flex-col gap-3 pb-8 sm:flex-row sm:items-center">
        <SkeletonBlock className="h-[42px] w-full rounded-full sm:max-w-[420px]" />
        <div className="flex items-center gap-3 sm:ml-auto">
          <SkeletonBlock className="h-[42px] w-28 rounded-full" />
          <SkeletonBlock className="hidden h-3 w-12 rounded-full sm:block" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {COURSE_CARDS.map((card) => (
          <CourseCardSkeleton
            key={card}
            imageHeightClass="h-[172px]"
            contentClassName="p-5"
          />
        ))}
      </div>
    </div>
  );
}

function LibrarySkeleton() {
  return (
    <div className="w-full">
      <section className="grid overflow-hidden rounded-[24px] border border-black/[0.06] bg-white md:grid-cols-[1.08fr_0.92fr]">
        <div className="relative min-h-64 overflow-hidden bg-sage-100 md:min-h-[330px]">
          <SkeletonBlock className="absolute left-[14%] top-[18%] size-40 rotate-12 rounded-[42px] border-[20px] border-white/25" />
          <SkeletonBlock className="absolute bottom-[16%] right-[12%] size-48 rounded-full border-[30px] border-sage-200/45" />
          <SkeletonBlock className="absolute left-[38%] top-[34%] size-28 rounded-full border border-white/30" />
          <SkeletonBlock className="absolute left-4 top-4 h-8 w-32 rounded-full bg-white/90" />
        </div>
        <div className="flex flex-col justify-center p-6 sm:p-8">
          <SkeletonBlock className="h-3 w-36 rounded-full" />
          <SkeletonBlock className="mt-3 h-7 w-[82%] rounded-full" />
          <SkeletonBlock className="mt-2 h-7 w-[58%] rounded-full" />
          <div className="mt-5 space-y-2.5">
            <SkeletonBlock className="h-3 w-full rounded-full" />
            <SkeletonBlock className="h-3 w-11/12 rounded-full" />
            <SkeletonBlock className="h-3 w-3/4 rounded-full" />
          </div>
          <div className="mt-8">
            <div className="mb-3 flex items-center justify-between">
              <SkeletonBlock className="h-2.5 w-20 rounded-full" />
              <SkeletonBlock className="h-3 w-8 rounded-full" />
            </div>
            <SkeletonBlock className="h-1.5 w-full rounded-full" />
            <SkeletonBlock className="mt-3 h-2.5 w-32 rounded-full" />
          </div>
        </div>
      </section>

      <section className="mt-8 rounded-[20px] border border-black/[0.06] bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SkeletonBlock className="h-4 w-32 rounded-full" />
            <SkeletonBlock className="mt-2 h-2.5 w-48 rounded-full" />
          </div>
          <SkeletonBlock className="h-2.5 w-24 rounded-full" />
        </div>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <SkeletonBlock className="h-11 w-full rounded-2xl sm:flex-1" />
          <SkeletonBlock className="h-11 w-28 rounded-full" />
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <SkeletonBlock className="h-5 w-36 rounded-full" />
            <SkeletonBlock className="mt-2 h-2.5 w-52 rounded-full" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {SAVED_RESOURCES.map((resource) => (
            <article
              key={resource}
              className="flex min-h-40 gap-4 rounded-[20px] border border-black/[0.06] bg-white p-3"
            >
              <SkeletonBlock className="h-32 w-24 shrink-0 rounded-[14px] bg-sage-100 sm:h-36 sm:w-28" />
              <div className="flex min-w-0 flex-1 flex-col py-1">
                <div className="flex items-start justify-between gap-3">
                  <SkeletonBlock className="h-2.5 w-24 rounded-full" />
                  <SkeletonBlock className="size-8 rounded-full" />
                </div>
                <SkeletonBlock className="mt-3 h-4 w-4/5 rounded-full" />
                <SkeletonBlock className="mt-2 h-2.5 w-2/3 rounded-full" />
                <div className="mt-auto flex gap-2 pt-4">
                  <SkeletonBlock className="h-2.5 w-16 rounded-full" />
                  <SkeletonBlock className="h-2.5 w-14 rounded-full" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function SettingsSkeleton() {
  return (
    <div>
      <section className="mb-5 overflow-hidden rounded-[20px] border border-blush-200 bg-white">
        <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <SkeletonBlock className="size-9 shrink-0 rounded-xl bg-blush-100" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <SkeletonBlock className="h-3.5 w-24 rounded-full" />
                <SkeletonBlock className="h-6 w-20 rounded-full bg-blush-100" />
              </div>
              <SkeletonBlock className="mt-3 h-2.5 w-full max-w-md rounded-full" />
              <SkeletonBlock className="mt-2 h-2.5 w-64 max-w-full rounded-full" />
            </div>
          </div>
          <SkeletonBlock className="h-8 w-[52px] shrink-0 rounded-full" />
        </div>
        <div className="border-t border-blush-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <SkeletonBlock className="h-2.5 w-10 rounded-full" />
            <SkeletonBlock className="h-1.5 flex-1 rounded-full" />
            <SkeletonBlock className="h-2.5 w-10 rounded-full" />
            <SkeletonBlock className="h-7 w-20 rounded-full bg-blush-100" />
          </div>
          <SkeletonBlock className="relative mt-3 h-20 w-full overflow-hidden rounded-2xl bg-ink-900">
            <SkeletonBlock className="absolute -top-6 left-[18%] h-24 w-52 rounded-full bg-sage-400/30" />
            <SkeletonBlock className="absolute -bottom-8 right-[10%] h-24 w-44 rounded-full bg-sage-300/20" />
            <SkeletonBlock className="absolute bottom-3 left-3 h-5 w-20 rounded-full bg-white/15" />
          </SkeletonBlock>
        </div>
      </section>

      <section className="rounded-[20px] border border-blush-200 bg-white p-6">
        <div className="flex items-center gap-2.5">
          <SkeletonBlock className="size-8 rounded-xl bg-blush-100" />
          <div>
            <SkeletonBlock className="h-3.5 w-28 rounded-full" />
            <SkeletonBlock className="mt-2 h-2.5 w-48 rounded-full" />
          </div>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PALETTE_CARDS.map((palette) => (
            <div
              key={palette}
              className="rounded-2xl border border-blush-200 p-4"
            >
              <div className="flex items-center gap-3">
                <div className="flex">
                  <SkeletonBlock className="size-8 rounded-full border-2 border-white bg-ink-100" />
                  <SkeletonBlock className="-ml-1.5 size-8 rounded-full border-2 border-white bg-blush-200" />
                  <SkeletonBlock className="-ml-1.5 size-8 rounded-full border-2 border-white bg-sage-300" />
                </div>
                <div className="min-w-0 flex-1">
                  <SkeletonBlock className="h-3.5 w-24 rounded-full" />
                  <SkeletonBlock className="mt-2 h-2.5 w-32 rounded-full" />
                </div>
                <SkeletonBlock className="size-6 rounded-full" />
              </div>
              <div className="mt-3 flex gap-1.5">
                <SkeletonBlock className="h-1.5 flex-1 rounded-full" />
                <SkeletonBlock className="h-1.5 flex-1 rounded-full bg-blush-200" />
                <SkeletonBlock className="h-1.5 flex-1 rounded-full bg-sage-300" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function PlaceholderSkeleton() {
  return (
    <div className="flex min-h-[42vh] flex-col items-center justify-center rounded-[24px] border border-dashed border-blush-200 bg-white p-10 text-center">
      <SkeletonBlock className="size-12 rounded-2xl bg-blush-100" />
      <SkeletonBlock className="mt-4 h-6 w-24 rounded-full bg-sage-100" />
      <SkeletonBlock className="mt-4 h-3 w-[min(38ch,85%)] rounded-full" />
      <SkeletonBlock className="mt-2 h-3 w-[min(31ch,72%)] rounded-full" />
      <SkeletonBlock className="mt-6 h-10 w-44 rounded-xl bg-sage-300" />
    </div>
  );
}

type ViewSkeletonProps = {
  view: string;
};

function getViewSkeleton(view: string): ReactNode {
  switch (view) {
    case "Bloom Space":
    case "Dashboard":
      return <DashboardSkeleton />;
    case "Courses":
      return <CoursesSkeleton />;
    case "Library":
      return <LibrarySkeleton />;
    case "Settings":
      return <SettingsSkeleton />;
    default:
      return <PlaceholderSkeleton />;
  }
}

/**
 * Route-aware loading skeleton for lazily loaded views. The visual structure
 * mirrors the destination so navigation does not collapse into a generic
 * centered indicator or cause a large layout shift when the view resolves.
 */
export function ViewSkeleton({ view }: ViewSkeletonProps) {
  return (
    <div role="status" aria-busy="true" aria-label={`Loading ${view}`}>
      <span className="sr-only">Loading {view}</span>
      <div aria-hidden="true" className="skeleton-loading w-full">
        <span className="skeleton-status" />
        {getViewSkeleton(view)}
      </div>
    </div>
  );
}
