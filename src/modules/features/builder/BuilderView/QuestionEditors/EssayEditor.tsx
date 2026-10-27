import { Notebook } from "@phosphor-icons/react";
import type { EssayQuestion } from "@/modules/core/types";
import { QUIZ_LIMITS } from "@/modules/features/builder/quizValidation";
import { fieldClass, type Update } from "./editorShared";

export function EssayEditor({
  q,
  onUpdate,
}: {
  q: EssayQuestion;
  onUpdate: Update;
}) {
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-500">
          <Notebook size={13} weight="bold" aria-hidden="true" />
          Long response
        </p>
        <label className="inline-flex items-center gap-1.5 text-[12px] text-ink-500">
          Target
          <input
            type="number"
            min={0}
            max={QUIZ_LIMITS.minWords}
            step={10}
            value={q.minWords}
            aria-label="Target word count"
            onChange={(e) => {
              const parsed = Number.parseInt(e.target.value, 10);
              const next = Number.isFinite(parsed)
                ? Math.min(QUIZ_LIMITS.minWords, Math.max(0, parsed))
                : 0;
              onUpdate({
                id: q.id,
                minWords: next,
              } as Partial<EssayQuestion> & { id: string });
            }}
            className="h-8 w-16 rounded-lg border border-blush-200 bg-white px-2 text-center text-[12px] tabular-nums text-ink-900 focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200"
          />
          words
        </label>
      </div>
      <label
        htmlFor={`essay-sample-${q.id}`}
        className="mb-1 block text-[11px] font-medium text-ink-500"
      >
        Model answer{" "}
        <span className="font-normal text-ink-300">
          — a reference for you, not the learner
        </span>
      </label>
      <textarea
        id={`essay-sample-${q.id}`}
        value={q.sampleAnswer}
        onChange={(e) =>
          onUpdate({
            id: q.id,
            sampleAnswer: e.target.value,
          } as Partial<EssayQuestion> & { id: string })
        }
        placeholder="Sketch what a strong answer covers…"
        rows={3}
        maxLength={QUIZ_LIMITS.explanation}
        className={fieldClass("resize-y text-[13px]")}
      />
    </div>
  );
}
