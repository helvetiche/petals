import { CheckCircle } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import type { TrueFalseQuestion } from "@/modules/core/types";
import type { Update } from "./editorShared";

export function TrueFalseEditor({
  q,
  onUpdate,
}: {
  q: TrueFalseQuestion;
  onUpdate: Update;
}) {
  const opts: Array<{ v: boolean; label: string }> = [
    { v: true, label: "True" },
    { v: false, label: "False" },
  ];
  return (
    <div>
      <p className="mb-2 inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-500">
        <CheckCircle size={13} weight="bold" aria-hidden="true" />
        Correct answer
      </p>
      <div className="grid grid-cols-2 gap-2">
        {opts.map((o) => {
          const selected = q.correctAnswer === o.v;
          return (
            <button
              key={o.label}
              type="button"
              aria-pressed={selected}
              onClick={() =>
                onUpdate({
                  id: q.id,
                  correctAnswer: o.v,
                } as Partial<TrueFalseQuestion> & {
                  id: string;
                })
              }
              className={cn(
                "rounded-2xl border px-4 py-4 text-[15px] font-semibold transition active:scale-[0.98]",
                selected
                  ? o.v
                    ? "border-sage-500 bg-sage-700 text-white shadow-[0_4px_16px_rgba(107,132,112,0.35)]"
                    : "border-ink-700 bg-ink-900 text-white"
                  : "border-blush-200 bg-white text-ink-500 hover:border-blush-300 hover:text-ink-900",
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
