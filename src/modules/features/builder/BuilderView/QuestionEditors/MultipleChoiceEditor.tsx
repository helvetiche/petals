import { ListChecks, Plus, Trash } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import type { MultipleChoiceQuestion } from "@/modules/core/types";
import { uid } from "@/modules/features/builder/quizIds";
import { LETTERS, type Update } from "./editorShared";

export function MultipleChoiceEditor({
  q,
  onUpdate,
}: {
  q: MultipleChoiceQuestion;
  onUpdate: Update;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-500">
          <ListChecks size={13} weight="bold" aria-hidden="true" />
          Options · tap to mark answer
        </p>
        {q.options.length < 6 && (
          <button
            type="button"
            onClick={() =>
              onUpdate({
                id: q.id,
                options: [...q.options, { id: uid("opt"), text: "" }],
              } as Partial<MultipleChoiceQuestion> & { id: string })
            }
            className="inline-flex items-center gap-1 rounded-lg bg-sage-50 px-2 py-1 text-[12px] font-medium text-sage-700 ring-1 ring-sage-100 transition hover:bg-sage-100"
          >
            <Plus size={12} weight="bold" /> Add
          </button>
        )}
      </div>
      <ul className="space-y-2">
        {q.options.map((opt, i) => {
          const correct = q.correctOptionId === opt.id;
          return (
            <li
              key={opt.id}
              className={cn(
                "flex items-center gap-2 rounded-2xl border p-2 transition",
                correct
                  ? "border-sage-400 bg-sage-50"
                  : "border-blush-200 bg-white",
              )}
            >
              <button
                type="button"
                onClick={() =>
                  onUpdate({
                    id: q.id,
                    correctOptionId: opt.id,
                  } as Partial<MultipleChoiceQuestion> & {
                    id: string;
                  })
                }
                aria-pressed={correct}
                aria-label={`Mark option ${LETTERS[i] ?? i + 1} as correct`}
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[13px] font-bold transition",
                  correct
                    ? "bg-sage-700 text-white"
                    : "bg-blush-100 text-ink-500 hover:bg-blush-200",
                )}
              >
                {LETTERS[i] ?? i + 1}
              </button>
              <label htmlFor={`opt-${opt.id}`} className="sr-only">
                Option {LETTERS[i] ?? i + 1}
              </label>
              <input
                id={`opt-${opt.id}`}
                value={opt.text}
                onChange={(e) =>
                  onUpdate({
                    id: q.id,
                    options: q.options.map((o) =>
                      o.id === opt.id ? { ...o, text: e.target.value } : o,
                    ),
                  } as Partial<MultipleChoiceQuestion> & { id: string })
                }
                placeholder={`Option ${LETTERS[i] ?? i + 1}…`}
                maxLength={140}
                className="min-w-0 flex-1 bg-transparent text-sm text-ink-900 placeholder:text-ink-300 focus:outline-none"
              />
              {q.options.length > 2 && (
                <button
                  type="button"
                  aria-label={`Remove option ${LETTERS[i] ?? i + 1}`}
                  onClick={() =>
                    onUpdate({
                      id: q.id,
                      options: q.options.filter((o) => o.id !== opt.id),
                      correctOptionId:
                        q.correctOptionId === opt.id ? null : q.correctOptionId,
                    } as Partial<MultipleChoiceQuestion> & { id: string })
                  }
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ink-300 transition hover:bg-red-50 hover:text-red-600"
                >
                  <Trash size={14} />
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {q.correctOptionId === null && (
        <p className="mt-2 text-[12px] text-ink-500">
          Pick the correct option — learners see one right answer.
        </p>
      )}
    </div>
  );
}
