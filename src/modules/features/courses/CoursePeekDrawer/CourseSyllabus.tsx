import { CheckCircle, CircleNotch } from "@phosphor-icons/react";
import { ProgressBar } from "@/modules/ui/primitives/ProgressBar";
import { SectionHeading } from "./SectionHeading";
import type { CourseModule } from "@/modules/core/types";

const MODULE_TONE: Record<
  CourseModule["kind"],
  { label: string; className: string }
> = {
  Lesson: { label: "Lesson", className: "bg-blush-50 text-ink-600" },
  Reading: { label: "Reading", className: "bg-blush-50 text-ink-600" },
  Practice: { label: "Practice", className: "bg-sage-50 text-sage-700" },
  Quiz: { label: "Quiz", className: "bg-ink-900 text-white" },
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

export function CourseSyllabus({ modules }: { modules: CourseModule[] }) {
  const completedUnits = modules.filter((m) => m.progress >= 100).length;

  return (
    <section aria-label="Syllabus">
      <SectionHeading
        icon={CheckCircle}
        title="Syllabus"
        trailing={`${completedUnits}/${modules.length}`}
      />
      <ol className="mt-3 flex max-w-[75ch] flex-col">
        {modules.map((module, index) => {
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
                {index < modules.length - 1 && (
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
  );
}
