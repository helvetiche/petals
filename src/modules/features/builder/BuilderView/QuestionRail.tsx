import {
  ArrowsLeftRight,
  CaretDown,
  CaretUp,
  CheckCircle,
  Copy,
  ListChecks,
  Plus,
  TextAa,
  Trash,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import type { QuestionType, QuizQuestion } from "@/modules/core/types";
import { isQuestionComplete } from "@/modules/features/builder/quizFactory";

const TYPE_ICON: Record<QuestionType, typeof ListChecks> = {
  "multiple-choice": ListChecks,
  identification: TextAa,
  "true-false": CheckCircle,
  matching: ArrowsLeftRight,
};

const ADD_BUTTONS: Array<{
  type: QuestionType;
  label: string;
  hint: string;
}> = [
  { type: "multiple-choice", label: "Choice", hint: "A–D, one answer" },
  { type: "identification", label: "Identify", hint: "Written answer" },
  { type: "true-false", label: "True/False", hint: "Binary pick" },
  { type: "matching", label: "Match", hint: "Pair this & that" },
];

type Props = {
  questions: QuizQuestion[];
  activeId: string;
  onSelect: (id: string) => void;
  onAdd: (t: QuestionType) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onMove: (id: string, dir: -1 | 1) => void;
};

export function QuestionRail({
  questions,
  activeId,
  onSelect,
  onAdd,
  onDuplicate,
  onDelete,
  onMove,
}: Props) {
  return (
    <aside
      aria-label="Questions"
      className="flex w-full shrink-0 flex-col border-blush-200 bg-white lg:h-full lg:w-[264px] lg:border-r"
    >
      <div className="flex-1 overflow-x-auto p-3 lg:overflow-y-auto">
        <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-300">
          Slides · {questions.length}
        </p>
        <ol className="flex gap-2 lg:flex-col">
          {questions.map((q, i) => {
            const Icon = TYPE_ICON[q.type];
            const selected = q.id === activeId;
            const done = isQuestionComplete(q);
            return (
              <li key={q.id} className="w-[210px] shrink-0 lg:w-auto">
                <button
                  type="button"
                  onClick={() => onSelect(q.id)}
                  aria-current={selected ? "true" : undefined}
                  className={cn(
                    "group flex w-full items-start gap-2.5 rounded-2xl border p-3 text-left transition",
                    selected
                      ? "border-sage-300 bg-sage-50 shadow-[0_2px_10px_rgba(107,132,112,0.15)]"
                      : "border-blush-200 bg-white hover:border-blush-300 hover:bg-blush-50",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[12px] font-semibold",
                      selected
                        ? "bg-sage-700 text-white"
                        : "bg-blush-100 text-ink-500",
                    )}
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 text-[11px] font-medium text-ink-500">
                      <Icon size={13} weight="bold" aria-hidden="true" />
                      <span className="truncate">
                        {
                          ADD_BUTTONS.find((b) => b.type === q.type)?.label ??
                          q.type
                        }
                      </span>
                      <span
                        aria-label={done ? "Complete" : "Incomplete"}
                        className={cn(
                          "ml-auto h-1.5 w-1.5 shrink-0 rounded-full",
                          done ? "bg-sage-500" : "bg-blush-300",
                        )}
                      />
                    </span>
                    <span className="mt-1 line-clamp-2 block text-[13px] leading-snug text-ink-900">
                      {q.prompt.trim() || (
                        <span className="italic text-ink-300">
                          Untitled question…
                        </span>
                      )}
                    </span>
                  </span>
                </button>
                {selected && (
                  <div className="mt-1.5 flex items-center gap-1 px-1">
                    <RailMini
                      label={`Move slide ${i + 1} up`}
                      disabled={i === 0}
                      onClick={() => onMove(q.id, -1)}
                    >
                      <CaretUp size={13} weight="bold" />
                    </RailMini>
                    <RailMini
                      label={`Move slide ${i + 1} down`}
                      disabled={i === questions.length - 1}
                      onClick={() => onMove(q.id, 1)}
                    >
                      <CaretDown size={13} weight="bold" />
                    </RailMini>
                    <RailMini
                      label={`Duplicate slide ${i + 1}`}
                      onClick={() => onDuplicate(q.id)}
                    >
                      <Copy size={13} />
                    </RailMini>
                    <RailMini
                      label={`Delete slide ${i + 1}`}
                      disabled={questions.length <= 1}
                      onClick={() => onDelete(q.id)}
                      danger
                    >
                      <Trash size={13} />
                    </RailMini>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      <div className="shrink-0 border-t border-blush-100 p-3">
        <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-300">
          Add a slide
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {ADD_BUTTONS.map((b) => {
            const Icon = TYPE_ICON[b.type];
            return (
              <button
                key={b.type}
                type="button"
                onClick={() => onAdd(b.type)}
                className="flex items-center gap-2 rounded-xl border border-blush-200 bg-white px-2.5 py-2 text-left transition hover:border-sage-300 hover:bg-sage-50 active:scale-[0.98]"
              >
                <Icon size={15} weight="bold" className="shrink-0 text-sage-700" />
                <span className="min-w-0">
                  <span className="flex items-center gap-1 text-[12px] font-medium leading-none text-ink-900">
                    <Plus size={10} weight="bold" className="text-ink-300" />
                    {b.label}
                  </span>
                  <span className="mt-1 block truncate text-[10px] leading-none text-ink-500">
                    {b.hint}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

function RailMini({
  children,
  label,
  onClick,
  disabled,
  danger,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex h-7 w-7 items-center justify-center rounded-lg transition",
        danger
          ? "text-ink-300 hover:bg-red-50 hover:text-red-600"
          : "text-ink-500 hover:bg-blush-100 hover:text-ink-900",
        "disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent",
      )}
    >
      {children}
    </button>
  );
}
