import { Feather, Plus, X } from "@phosphor-icons/react";
import type { ReflectionQuestion } from "@/modules/core/types";
import { QUIZ_LIMITS } from "@/modules/features/builder/quizValidation";
import { uid } from "@/modules/features/builder/quizIds";
import { fieldClass, type Update } from "./editorShared";

export function ReflectionEditor({
  q,
  onUpdate,
}: {
  q: ReflectionQuestion;
  onUpdate: Update;
}) {
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-500">
          <Feather size={13} weight="bold" aria-hidden="true" />
          Reflection prompts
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
              } as Partial<ReflectionQuestion> & { id: string });
            }}
            className="h-8 w-16 rounded-lg border border-blush-200 bg-white px-2 text-center text-[12px] tabular-nums text-ink-900 focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200"
          />
          words
        </label>
      </div>
      <ul className="space-y-2">
        {q.guidingQuestions.map((guide, i) => (
          <li key={guide.id} className="flex items-center gap-2">
            <label htmlFor={`guide-${q.id}-${guide.id}`} className="sr-only">
              Guiding prompt {i + 1}
            </label>
            <input
              id={`guide-${q.id}-${guide.id}`}
              value={guide.text}
              onChange={(e) => {
                const next = q.guidingQuestions.map((entry) =>
                  entry.id === guide.id
                    ? { ...entry, text: e.target.value }
                    : entry,
                );
                onUpdate({
                  id: q.id,
                  guidingQuestions: next,
                } as Partial<ReflectionQuestion> & { id: string });
              }}
              placeholder={
                i === 0 ? "e.g. What surprised you?" : "Another nudge…"
              }
              maxLength={QUIZ_LIMITS.option}
              className={fieldClass("text-[13px]")}
            />
            {q.guidingQuestions.length > 1 && (
              <button
                type="button"
                aria-label={`Remove guiding prompt ${i + 1}`}
                onClick={() =>
                  onUpdate({
                    id: q.id,
                    guidingQuestions: q.guidingQuestions.filter(
                      (entry) => entry.id !== guide.id,
                    ),
                  } as Partial<ReflectionQuestion> & { id: string })
                }
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-ink-300 transition hover:bg-red-50 hover:text-red-600"
              >
                <X size={15} weight="bold" />
              </button>
            )}
          </li>
        ))}
      </ul>
      {q.guidingQuestions.length < QUIZ_LIMITS.guidingQuestions && (
        <button
          type="button"
          onClick={() =>
            onUpdate({
              id: q.id,
              guidingQuestions: [
                ...q.guidingQuestions,
                { id: uid("guide"), text: "" },
              ],
            } as Partial<ReflectionQuestion> & { id: string })
          }
          className="mt-2 inline-flex items-center gap-1 rounded-lg bg-sage-50 px-2.5 py-1.5 text-[12px] font-medium text-sage-700 ring-1 ring-sage-100 transition hover:bg-sage-100"
        >
          <Plus size={12} weight="bold" /> Add a nudge
        </button>
      )}
    </div>
  );
}
