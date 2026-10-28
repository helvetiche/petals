import {
  Check,
  Copy,
  ListChecks,
  Plus,
  Trash,
  WarningCircle,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import type { MultipleChoiceQuestion } from "@/modules/core/types";
import { uid } from "@/modules/features/builder/quizIds";
import { duplicateOptionIds } from "@/modules/features/builder/quizValidation";
import { LETTERS, type Update } from "./editorShared";

export function MultipleChoiceEditor({
  q,
  onUpdate,
}: {
  q: MultipleChoiceQuestion;
  onUpdate: Update;
}) {
  const duplicates = duplicateOptionIds(q.options);
  const correctOptionIds = new Set(q.correctOptionIds);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-500">
          <ListChecks size={13} weight="bold" aria-hidden="true" />
          Options · tap to mark answers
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
      <ul className="grid grid-cols-2 gap-2 max-[420px]:grid-cols-1">
        {q.options.map((opt, i) => {
          const correct = correctOptionIds.has(opt.id);
          const toggleCorrect = () =>
            onUpdate({
              id: q.id,
              correctOptionIds: correct
                ? q.correctOptionIds.filter((id) => id !== opt.id)
                : [...q.correctOptionIds, opt.id],
            } as Partial<MultipleChoiceQuestion> & { id: string });
          return (
            <li
              key={opt.id}
              className={cn(
                "flex items-center gap-2 rounded-2xl border border-dashed p-2 transition",
                correct
                  ? "border-sage-400 bg-sage-50"
                  : "border-blush-200 bg-white",
              )}
              style={
                correct
                  ? {
                      boxShadow:
                        "0 0 0 1px color-mix(in srgb, var(--color-sage-300) 70%, transparent), 0 0 20px -6px color-mix(in srgb, var(--color-sage-500) 55%, transparent)",
                    }
                  : undefined
              }
            >
              <span className="relative shrink-0">
                <button
                  type="button"
                  onClick={toggleCorrect}
                  aria-pressed={correct}
                  aria-label={`Mark option ${LETTERS[i] ?? i + 1} as correct`}
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-xl text-[13px] font-bold transition",
                    correct
                      ? "bg-sage-700 text-white"
                      : "bg-blush-100 text-ink-500 hover:bg-blush-200",
                  )}
                >
                  {LETTERS[i] ?? i + 1}
                </button>
                {correct ? <OptionBadge tone="correct" /> : null}
                {!opt.text.trim() ? (
                  <OptionBadge tone="empty" />
                ) : duplicates.has(opt.id) ? (
                  <OptionBadge tone="duplicate" />
                ) : null}
              </span>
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
                      correctOptionIds: q.correctOptionIds.filter(
                        (id) => id !== opt.id,
                      ),
                    } as Partial<MultipleChoiceQuestion> & { id: string })
                  }
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ink-300 transition hover:bg-red-50 hover:text-red-600"
                >
                  <Trash size={14} />
                </button>
              )}
              <label
                className="ml-0.5 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg transition hover:bg-sage-50"
                title={`Mark option ${LETTERS[i] ?? i + 1} as correct`}
              >
                <input
                  type="checkbox"
                  checked={correct}
                  onChange={toggleCorrect}
                  aria-label={`Mark option ${LETTERS[i] ?? i + 1} as correct`}
                  className="h-[18px] w-[18px] cursor-pointer rounded accent-[var(--color-sage-700)]"
                />
              </label>
            </li>
          );
        })}
      </ul>
      {q.correctOptionIds.length === 0 && (
        <p className="mt-2 text-[12px] text-ink-500">
          Pick at least one correct option — learners can see more than one
          right answer.
        </p>
      )}
    </div>
  );
}

type BadgeTone = "empty" | "duplicate" | "correct";

const BADGE_COPY: Record<BadgeTone, { title: string; detail: string }> = {
  empty: {
    title: "Blank option",
    detail: "Give it an answer — or remove it.",
  },
  duplicate: {
    title: "Duplicate answer",
    detail: "Another option already says this. Keep each one unique.",
  },
  correct: {
    title: "Correct answer",
    detail: "Learners can pick this one — mark more than one when it fits.",
  },
};

/**
 * OptionBadge — status mark pinned to an option's letter circle. Red means the
 * option has no text yet; orange means it repeats another option; green means
 * it is part of the answer key. Hovering pops a small explainer card; the same
 * copy reaches assistive tech through the badge's own label.
 */
function OptionBadge({ tone }: { tone: BadgeTone }) {
  const { title, detail } = BADGE_COPY[tone];
  const Icon =
    tone === "duplicate" ? Copy : tone === "correct" ? Check : WarningCircle;
  const isCorrect = tone === "correct";

  return (
    <span
      role="img"
      aria-label={`${title}. ${detail}`}
      className={cn(
        "group/badge absolute flex h-[15px] w-[15px] cursor-help items-center justify-center rounded-full text-[10px] font-bold leading-none text-white",
        isCorrect ? "-right-1 -top-1 ring-2 ring-white" : "-bottom-1 -right-1",
        tone === "duplicate"
          ? "bg-orange-500"
          : isCorrect
            ? "bg-sage-600"
            : "bg-red-500",
      )}
    >
      {isCorrect ? <Check size={9} weight="bold" /> : "!"}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-full top-0 z-20 ml-2.5 w-max max-w-[180px] origin-left scale-90 opacity-0 transition duration-150 ease-out group-hover/badge:scale-100 group-hover/badge:opacity-100 sm:max-w-[232px] motion-reduce:transition-none"
      >
        <span className="flex flex-col rounded-2xl bg-ink-900 px-3 py-2 shadow-[0_18px_40px_-16px_rgba(26,30,29,0.7)] ring-1 ring-white/10">
          <span className="flex items-center gap-2">
            <span
              className={cn(
                "flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                tone === "duplicate"
                  ? "bg-orange-500/25 text-orange-200"
                  : isCorrect
                    ? "bg-sage-500/25 text-sage-200"
                    : "bg-red-500/25 text-red-200",
              )}
            >
              <Icon size={12} weight="fill" aria-hidden="true" />
            </span>
            <span className="text-[11px] font-semibold leading-none text-white">
              {title}
            </span>
          </span>
          <span className="mt-1.5 block text-[11px] leading-snug text-white/70">
            {detail}
          </span>
        </span>
        <span className="absolute -left-1 top-2 h-2.5 w-2.5 -translate-y-1/2 rotate-45 rounded-[2px] bg-ink-900" />
      </span>
    </span>
  );
}
