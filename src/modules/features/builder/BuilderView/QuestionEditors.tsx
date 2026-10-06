import {
  ArrowsLeftRight,
  CheckCircle,
  ListChecks,
  Plus,
  TextAa,
  Trash,
  X,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import type {
  IdentificationQuestion,
  MatchingQuestion,
  MultipleChoiceQuestion,
  QuizQuestion,
  TrueFalseQuestion,
} from "@/modules/core/types";
import { uid } from "@/modules/features/builder/quizFactory";

type Update = (patch: Partial<QuizQuestion> & { id: string }) => void;

export function QuestionEditors({
  question,
  onUpdate,
}: {
  question: QuizQuestion;
  onUpdate: Update;
}) {
  switch (question.type) {
    case "multiple-choice":
      return <MultipleChoiceEditor q={question} onUpdate={onUpdate} />;
    case "identification":
      return <IdentificationEditor q={question} onUpdate={onUpdate} />;
    case "true-false":
      return <TrueFalseEditor q={question} onUpdate={onUpdate} />;
    case "matching":
      return <MatchingEditor q={question} onUpdate={onUpdate} />;
  }
}

const LETTERS = ["A", "B", "C", "D", "E", "F"];

function fieldClass(extra?: string) {
  return cn(
    "w-full rounded-xl border border-blush-200 bg-white px-3 py-2.5 text-sm text-ink-900 placeholder:text-ink-300 transition focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200",
    extra,
  );
}

function MultipleChoiceEditor({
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

function IdentificationEditor({
  q,
  onUpdate,
}: {
  q: IdentificationQuestion;
  onUpdate: Update;
}) {
  return (
    <div>
      <p className="mb-2 inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-500">
        <TextAa size={13} weight="bold" aria-hidden="true" />
        Accepted answers
      </p>
      <ul className="space-y-2">
        {q.acceptedAnswers.map((ans, i) => (
          <li key={ans.id} className="flex items-center gap-2">
            <input
              value={ans.text}
              onChange={(e) => {
                const next = q.acceptedAnswers.map((a) =>
                  a.id === ans.id ? { ...a, text: e.target.value } : a,
                );
                onUpdate({
                  id: q.id,
                  acceptedAnswers: next,
                } as Partial<IdentificationQuestion> & {
                  id: string;
                });
              }}
              placeholder={
                i === 0 ? "e.g. Mitochondria" : "Alternate spelling…"
              }
              maxLength={80}
              aria-label={`Accepted answer ${i + 1}`}
              className={fieldClass()}
            />
            {q.acceptedAnswers.length > 1 && (
              <button
                type="button"
                aria-label={`Remove accepted answer ${i + 1}`}
                onClick={() =>
                  onUpdate({
                    id: q.id,
                    acceptedAnswers: q.acceptedAnswers.filter(
                      (a) => a.id !== ans.id,
                    ),
                  } as Partial<IdentificationQuestion> & { id: string })
                }
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-ink-300 transition hover:bg-red-50 hover:text-red-600"
              >
                <X size={15} weight="bold" />
              </button>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() =>
            onUpdate({
              id: q.id,
              acceptedAnswers: [
                ...q.acceptedAnswers,
                { id: uid("ans"), text: "" },
              ],
            } as Partial<IdentificationQuestion> & { id: string })
          }
          className="inline-flex items-center gap-1 rounded-lg bg-sage-50 px-2.5 py-1.5 text-[12px] font-medium text-sage-700 ring-1 ring-sage-100 transition hover:bg-sage-100"
        >
          <Plus size={12} weight="bold" /> Accept another answer
        </button>
        <label className="ml-auto inline-flex cursor-pointer items-center gap-2 text-[12px] text-ink-500">
          <input
            type="checkbox"
            checked={q.caseSensitive}
            onChange={(e) =>
              onUpdate({
                id: q.id,
                caseSensitive: e.target.checked,
              } as Partial<IdentificationQuestion> & { id: string })
            }
            className="h-4 w-4 accent-[#6b8470]"
          />
          Case sensitive
        </label>
      </div>
    </div>
  );
}

function TrueFalseEditor({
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

function MatchingEditor({
  q,
  onUpdate,
}: {
  q: MatchingQuestion;
  onUpdate: Update;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-500">
          <ArrowsLeftRight size={13} weight="bold" aria-hidden="true" />
          Pairs · left matches right
        </p>
        {q.pairs.length < 6 && (
          <button
            type="button"
            onClick={() =>
              onUpdate({
                id: q.id,
                pairs: [...q.pairs, { id: uid("pair"), left: "", right: "" }],
              } as Partial<MatchingQuestion> & { id: string })
            }
            className="inline-flex items-center gap-1 rounded-lg bg-sage-50 px-2 py-1 text-[12px] font-medium text-sage-700 ring-1 ring-sage-100 transition hover:bg-sage-100"
          >
            <Plus size={12} weight="bold" /> Add pair
          </button>
        )}
      </div>
      <ul className="space-y-2">
        {q.pairs.map((p, i) => (
          <li
            key={p.id}
            className="flex items-center gap-2 rounded-2xl border border-blush-200 bg-white p-2"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blush-100 text-[12px] font-bold text-ink-500">
              {i + 1}
            </span>
            <label htmlFor={`pair-l-${p.id}`} className="sr-only">
              Pair {i + 1} left
            </label>
            <input
              id={`pair-l-${p.id}`}
              value={p.left}
              onChange={(e) =>
                onUpdate({
                  id: q.id,
                  pairs: q.pairs.map((x) =>
                    x.id === p.id ? { ...x, left: e.target.value } : x,
                  ),
                } as Partial<MatchingQuestion> & { id: string })
              }
              placeholder="This…"
              maxLength={60}
              className="min-w-0 flex-1 rounded-xl bg-blush-50 px-2.5 py-2 text-sm text-ink-900 placeholder:text-ink-300 focus:outline-none focus:ring-2 focus:ring-sage-200"
            />
            <span aria-hidden="true" className="shrink-0 text-ink-300">
              →
            </span>
            <label htmlFor={`pair-r-${p.id}`} className="sr-only">
              Pair {i + 1} right
            </label>
            <input
              id={`pair-r-${p.id}`}
              value={p.right}
              onChange={(e) =>
                onUpdate({
                  id: q.id,
                  pairs: q.pairs.map((x) =>
                    x.id === p.id ? { ...x, right: e.target.value } : x,
                  ),
                } as Partial<MatchingQuestion> & { id: string })
              }
              placeholder="…that"
              maxLength={60}
              className="min-w-0 flex-1 rounded-xl bg-blush-50 px-2.5 py-2 text-sm text-ink-900 placeholder:text-ink-300 focus:outline-none focus:ring-2 focus:ring-sage-200"
            />
            {q.pairs.length > 2 && (
              <button
                type="button"
                aria-label={`Remove pair ${i + 1}`}
                onClick={() =>
                  onUpdate({
                    id: q.id,
                    pairs: q.pairs.filter((x) => x.id !== p.id),
                  } as Partial<MatchingQuestion> & { id: string })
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
