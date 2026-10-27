import {
  ArrowDown,
  ArrowUp,
  Plus,
  SortAscending,
  Trash,
} from "@phosphor-icons/react";
import type { SequenceQuestion } from "@/modules/core/types";
import { uid } from "@/modules/features/builder/quizIds";
import { QUIZ_LIMITS } from "@/modules/features/builder/quizValidation";
import { cn } from "@/lib/utils";
import type { Update } from "./editorShared";

export function SequenceEditor({
  q,
  onUpdate,
}: {
  q: SequenceQuestion;
  onUpdate: Update;
}) {
  const move = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= q.steps.length) return;
    const steps = [...q.steps];
    const [item] = steps.splice(index, 1);
    if (!item) return;
    steps.splice(target, 0, item);
    onUpdate({
      id: q.id,
      steps,
    } as Partial<SequenceQuestion> & { id: string });
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-500">
          <SortAscending size={13} weight="bold" aria-hidden="true" />
          Steps · in the correct order
        </p>
        {q.steps.length < QUIZ_LIMITS.stepsPerQuestion && (
          <button
            type="button"
            onClick={() =>
              onUpdate({
                id: q.id,
                steps: [...q.steps, { id: uid("step"), text: "" }],
              } as Partial<SequenceQuestion> & { id: string })
            }
            className="inline-flex items-center gap-1 rounded-lg bg-sage-50 px-2 py-1 text-[12px] font-medium text-sage-700 ring-1 ring-sage-100 transition hover:bg-sage-100"
          >
            <Plus size={12} weight="bold" /> Add step
          </button>
        )}
      </div>
      <ul className="space-y-2">
        {q.steps.map((step, i) => (
          <li
            key={step.id}
            className="flex items-center gap-1.5 rounded-2xl border border-blush-200 bg-white p-2"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blush-100 text-[12px] font-bold text-ink-500">
              {i + 1}
            </span>
            <label htmlFor={`step-${step.id}`} className="sr-only">
              Step {i + 1}
            </label>
            <input
              id={`step-${step.id}`}
              value={step.text}
              onChange={(e) =>
                onUpdate({
                  id: q.id,
                  steps: q.steps.map((x) =>
                    x.id === step.id ? { ...x, text: e.target.value } : x,
                  ),
                } as Partial<SequenceQuestion> & { id: string })
              }
              placeholder={i === 0 ? "First step…" : "Then…"}
              maxLength={QUIZ_LIMITS.option}
              className="min-w-0 flex-1 rounded-xl bg-blush-50 px-2.5 py-2 text-sm text-ink-900 placeholder:text-ink-300 focus:outline-none focus:ring-2 focus:ring-sage-200"
            />
            <button
              type="button"
              aria-label={`Move step ${i + 1} up`}
              disabled={i === 0}
              onClick={() => move(i, -1)}
              className={cn(
                "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ink-400 transition hover:bg-blush-100 hover:text-ink-900",
                "disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent",
              )}
            >
              <ArrowUp size={13} weight="bold" />
            </button>
            <button
              type="button"
              aria-label={`Move step ${i + 1} down`}
              disabled={i === q.steps.length - 1}
              onClick={() => move(i, 1)}
              className={cn(
                "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ink-400 transition hover:bg-blush-100 hover:text-ink-900",
                "disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent",
              )}
            >
              <ArrowDown size={13} weight="bold" />
            </button>
            {q.steps.length > 2 && (
              <button
                type="button"
                aria-label={`Remove step ${i + 1}`}
                onClick={() =>
                  onUpdate({
                    id: q.id,
                    steps: q.steps.filter((x) => x.id !== step.id),
                  } as Partial<SequenceQuestion> & { id: string })
                }
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ink-300 transition hover:bg-red-50 hover:text-red-600"
              >
                <Trash size={14} />
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
