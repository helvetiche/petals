import type { QuizQuestion } from "@/modules/core/types";
import { questionLabel } from "@/modules/features/builder/quizFactory";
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
    <div className="min-w-0 flex-1 overflow-y-auto bg-blush-50 p-3 sm:p-6">
      <div className="mx-auto w-full max-w-[640px]">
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
          <div className="border-b border-blush-100 bg-gradient-to-r from-sage-50 via-white to-blush-50 px-5 pb-4 pt-5 sm:px-7 sm:pt-6">
            <label
              htmlFor="q-prompt"
              className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-300"
            >
              Question
            </label>
            <textarea
              id="q-prompt"
              value={question.prompt}
              onChange={(e) =>
                onUpdate({ id: question.id, prompt: e.target.value })
              }
              placeholder="Ask something worth growing… e.g. Which organelle is the post office of the cell?"
              rows={3}
              maxLength={300}
              className={cn(
                "mt-1.5 w-full resize-none bg-transparent font-serif text-[20px] font-semibold leading-snug tracking-[-0.01em] text-ink-900",
                "placeholder:font-sans placeholder:text-[15px] placeholder:font-normal placeholder:italic placeholder:text-ink-300",
                "focus:outline-none",
              )}
            />
          </div>
          <div className="px-5 py-5 sm:px-7 sm:py-6">
            <QuestionEditors question={question} onUpdate={onUpdate} />
          </div>
        </article>

        <p className="mx-auto mt-3 max-w-[52ch] text-center text-[11px] leading-relaxed text-ink-300">
          Learners see the prompt big, like a Canva slide — keep it to one
          idea per slide.
        </p>
      </div>
    </div>
  );
}
