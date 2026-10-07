import { Article, Question as QuestionIcon } from "@phosphor-icons/react";
import type { QuizQuestion } from "@/modules/core/types";
import { questionLabel } from "@/modules/features/builder/quizValidation";
import { QuestionEditors } from "@/modules/features/builder/BuilderView/QuestionEditors";
import { cn } from "@/lib/utils";

type Update = (patch: Partial<QuizQuestion> & { id: string }) => void;

type Props = {
  question: QuizQuestion;
  index: number;
  total: number;
  onUpdate: Update;
};

export function QuestionCanvas({ question, index, total, onUpdate }: Props) {
  return (
    <div className="min-w-0 flex-1 overflow-y-auto bg-transparent p-3 sm:p-6">
      <div className="w-full">
        <div className="mb-3 flex items-center gap-2 text-[12px] text-ink-500">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 font-medium ring-1 ring-blush-200">
            Slide {index + 1} / {total}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-900 px-2.5 py-1 font-medium text-white">
            {questionLabel(question.type)} · {question.points}{" "}
            {question.points === 1 ? "pt" : "pts"}
          </span>
        </div>

        {/* Canva-style slide */}
        <article
          aria-label={`Editing slide ${index + 1}`}
          className="overflow-hidden rounded-[20px] border border-blush-200 bg-white shadow-[0_8px_30px_rgba(90,112,96,0.10)]"
        >
          <div className="border-b border-blush-100 bg-white px-5 pb-4 pt-5 sm:px-7 sm:pt-6">
            <label
              htmlFor="q-prompt"
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-300"
            >
              <QuestionIcon size={12} weight="bold" aria-hidden="true" />
              Question
            </label>
            <textarea
              id="q-prompt"
              value={question.prompt}
              onChange={(e) =>
                onUpdate({ id: question.id, prompt: e.target.value })
              }
              placeholder="Ask something worth growing… e.g. What is the capital of the United States?"
              rows={3}
              maxLength={300}
              className={cn(
                "mt-1.5 w-full resize-none bg-transparent font-serif text-[20px] font-semibold leading-snug tracking-[-0.01em] text-ink-900",
                "placeholder:font-sans placeholder:text-[15px] placeholder:font-normal placeholder:italic placeholder:text-ink-300",
                "focus:outline-none",
              )}
            />
            <div className="mt-4 flex items-baseline justify-between">
              <label
                htmlFor="q-desc"
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-300"
              >
                <Article size={12} weight="bold" aria-hidden="true" />
                Description
              </label>
              <span className="shrink-0 text-[10px] tabular-nums text-ink-300">
                {(question.description ?? "").length}/150
              </span>
            </div>
            <textarea
              id="q-desc"
              value={question.description ?? ""}
              onChange={(e) =>
                onUpdate({ id: question.id, description: e.target.value })
              }
              placeholder="Add context or a hint… e.g. This place is named after the very first president."
              rows={2}
              maxLength={150}
              className={cn(
                "mt-1.5 w-full resize-none bg-transparent text-[15px] leading-relaxed text-ink-700",
                "placeholder:italic placeholder:text-ink-300",
                "focus:outline-none",
              )}
            />
          </div>
          <div className="px-5 py-5 sm:px-7 sm:py-6">
            <QuestionEditors question={question} onUpdate={onUpdate} />
          </div>
        </article>
      </div>
    </div>
  );
}
