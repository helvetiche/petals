import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

function SkeletonBlock({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return <div className={cn("bg-ink-100", className)}>{children}</div>;
}

type ViewSkeletonProps = {
  view: string;
};

/**
 * Generic loading skeleton for lazily loaded views.
 * Single visual fallback so navigation does not collapse into a blank
 * page or cause a large layout shift when the view resolves.
 */
export function ViewSkeleton({ view }: ViewSkeletonProps) {
  return (
    <div role="status" aria-busy="true" aria-label={`Loading ${view}`}>
      <span className="sr-only">Loading {view}</span>
      <div aria-hidden="true" className="skeleton-loading w-full">
        <span className="skeleton-status" />
        <div className="grid overflow-hidden rounded-[20px] border border-blush-200 bg-white p-5">
          <SkeletonBlock className="h-5 w-2/5 rounded-full" />
          <SkeletonBlock className="mt-3 h-3 w-full rounded-full" />
          <SkeletonBlock className="mt-2 h-3 w-4/5 rounded-full" />
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="overflow-hidden rounded-[20px] border border-black/[0.06] bg-white"
              >
                <SkeletonBlock className="h-[148px] w-full bg-blush-100" />
                <div className="p-4">
                  <SkeletonBlock className="h-4 w-4/5 rounded-full" />
                  <SkeletonBlock className="mt-2 h-2.5 w-3/5 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
