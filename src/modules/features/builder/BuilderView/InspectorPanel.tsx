import type { QuestionType, QuizQuestion } from "@/modules/core/types";
import { QUESTION_TYPES } from "@/modules/core/types";
import { cn } from "@/lib/utils";

type Update = (patch: Partial<QuizQuestion> & { id: string }) => void;

type Props = {
  question: QuizQuestion;
  index: number;
  description: string;
  onDescriptionChange: (v: string) => void;
  onTypeChange: (t: QuestionType) => void;
  onUpdate: Update;
};

export function InspectorPanel({
  question,
  index,
  description,
  onDescriptionChange,
  onTypeChange,
  onUpdate,
}: Props) {
  return (
    <aside
      aria-label="Slide settings"
      className="flex w-full shrink-0 flex-col gap-4 border-blush-200 bg-white p-4 lg:h-full lg:w-[280px] lg:overflow-y-auto lg:border-l"
    >
      <section>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-300">
          Slide {index + 1} · type
        </h3>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          {QUESTION_TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => onTypeChange(t.value)}
              aria-pressed={question.type === t.value}
              title={t.hint}
              className={cn(
                "rounded-xl border px-2 py-2 text-left transition active:scale-[0.98]",
                question.type === t.value
                  ? "border-sage-500 bg-sage-700 text-white"
                  : "border-blush-200 bg-white text-ink-700 hover:border-sage-300 hover:bg-sage-50",
              )}
            >
              <span className="block text-[12px] font-medium leading-tight">
                {t.label}
              </span>
              <span
                className={cn(
                  "mt-0.5 block truncate text-[10px] leading-tight",
                  question.type === t.value
                    ? "text-white/70"
                    : "text-ink-500",
                )}
              >
                {t.hint}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-300">
          Scoring
        </h3>
        <div className="mt-2 flex items-center gap-2">
          <label
            htmlFor="q-points"
            className="text-[13px] text-ink-500"
          >
            Points
          </label>
          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              aria-label="Decrease points"
              onClick={() =>
                onUpdate({
                  id: question.id,
                  points: Math.max(1, question.points - 1),
                })
              }
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-blush-200 text-ink-700 transition hover:bg-blush-50"
            >
              −
            </button>
            <input
              id="q-points"
              type="number"
              min={1}
              max={100}
              value={question.points}
              onChange={(e) => {
                const v = Math.max(
                  1,
                  Math.min(100, Number(e.target.value) || 1),
                );
                onUpdate({ id: question.id, points: v });
              }}
              className="h-8 w-14 rounded-lg border border-blush-200 bg-white text-center text-sm font-medium text-ink-900 focus:border-sage-400 focus:outline-none"
            />
            <button
              type="button"
              aria-label="Increase points"
              onClick={() =>
                onUpdate({
                  id: question.id,
                  points: Math.min(100, question.points + 1),
                })
              }
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-blush-200 text-ink-700 transition hover:bg-blush-50"
            >
              +
            </button>
          </div>
        </div>
      </section>

      <section>
        <label
          htmlFor="q-explain"
          className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-300"
        >
          Explanation · shown after answering
        </label>
        <textarea
          id="q-explain"
          value={question.explanation}
          onChange={(e) =>
            onUpdate({ id: question.id, explanation: e.target.value })
          }
          placeholder="Why is this the answer?"
          rows={3}
          maxLength={400}
          className="mt-2 w-full resize-none rounded-xl border border-blush-200 bg-white px-3 py-2.5 text-sm leading-relaxed text-ink-900 placeholder:text-ink-300 transition focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200"
        />
      </section>

      <section className="border-t border-blush-100 pt-4">
        <label
          htmlFor="quiz-desc"
          className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-300"
        >
          Quiz description
        </label>
        <textarea
          id="quiz-desc"
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder="What will learners grow here?"
          rows={3}
          maxLength={280}
          className="mt-2 w-full resize-none rounded-xl border border-blush-200 bg-blush-50 px-3 py-2.5 text-sm leading-relaxed text-ink-900 placeholder:text-ink-300 transition focus:border-sage-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-200"
        />
        <p className="mt-3 rounded-xl bg-blush-50 p-3 text-[12px] leading-relaxed text-ink-500">
          Tip — mix one Identification or Matching slide between Choice
          slides. Short written answers keep regrows honest.
        </p>
      </section>
    </aside>
  );
}
