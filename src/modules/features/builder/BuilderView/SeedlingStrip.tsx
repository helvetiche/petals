import { useState } from "react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import {
  ArrowsLeftRight,
  CaretDown,
  CaretLeft,
  CaretRight,
  CheckCircle,
  Copy,
  DotsSixVertical,
  ImageSquare,
  ListChecks,
  Plant,
  TextAa,
  Trash,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import type { QuestionType, QuizQuestion } from "@/modules/core/types";
import { isQuestionComplete } from "@/modules/features/builder/quizValidation";

const TYPE_ICON: Record<QuestionType, typeof ListChecks> = {
  "multiple-choice": ListChecks,
  identification: TextAa,
  "true-false": CheckCircle,
  matching: ArrowsLeftRight,
};

const TYPE_SHORT: Record<QuestionType, string> = {
  "multiple-choice": "Choice",
  identification: "Identify",
  "true-false": "True/False",
  matching: "Match",
};

type Props = {
  questions: QuizQuestion[];
  activeId: string;
  onSelect: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onMove: (id: string, dir: -1 | 1) => void;
  /** Drag-and-drop reorder — drops the dragged seedling at `toIndex`. */
  onMoveTo: (id: string, toIndex: number) => void;
};

/**
 * SeedlingStrip — bottom bed of question seedlings. Drag a seedling onto
 * another to realign the quiz; the steppers stay as the keyboard path.
 * Adding new seedlings lives in the left ToolsSidebar.
 */
export function SeedlingStrip({
  questions,
  activeId,
  onSelect,
  onDuplicate,
  onDelete,
  onMove,
  onMoveTo,
}: Props) {
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [open, setOpen] = useState(true);
  const reduce = useReducedMotion();

  const readyCount = questions.filter(isQuestionComplete).length;

  const clearDrag = () => {
    setDragId(null);
    setOverId(null);
  };

  return (
    <section
      aria-label="Seedlings"
      className="shrink-0 border-t border-blush-200 bg-white px-3 py-2.5"
    >
      {/* Collapsible bed header — stays a one-line summary when closed so the
          canvas can breathe, and always reports how many seedlings exist. */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 rounded-lg px-1 py-1 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-300 transition-colors hover:text-ink-500"
      >
        <Plant size={12} weight="bold" aria-hidden="true" />
        <span className="shrink-0">Seedlings · {questions.length}</span>
        <span className="truncate font-medium normal-case tracking-normal text-ink-500">
          {readyCount}/{questions.length} ready
        </span>
        <CaretDown
          size={12}
          weight="bold"
          aria-hidden="true"
          className={cn(
            "ml-auto shrink-0 transition-transform duration-200",
            open ? "rotate-0" : "-rotate-90",
          )}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <m.div
            key="seedling-bed"
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={
              reduce
                ? { duration: 0 }
                : { duration: 0.24, ease: [0.16, 1, 0.3, 1] }
            }
            className="overflow-hidden"
          >
            <ol className="flex gap-2 overflow-x-auto pb-1 pt-2">
              {questions.map((q, i) => {
                const Icon = TYPE_ICON[q.type];
                const selected = q.id === activeId;
                const dragging = dragId === q.id;
                const dropTarget =
                  overId === q.id && dragId !== null && !dragging;
                return (
                  <li
                    key={q.id}
                    draggable
                    title="Drag to reorder"
                    onDragStart={(e) => {
                      setDragId(q.id);
                      if (e.dataTransfer) {
                        e.dataTransfer.effectAllowed = "move";
                        // Firefox needs a payload to start dragging; order itself
                        // is tracked in component state.
                        try {
                          e.dataTransfer.setData("text/plain", q.id);
                        } catch {
                          /* state-tracked reorder needs no payload */
                        }
                      }
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (dragId !== null && dragId !== q.id) setOverId(q.id);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (dragId !== null && dragId !== q.id) {
                        onMoveTo(dragId, i);
                        onSelect(dragId);
                      }
                      clearDrag();
                    }}
                    onDragEnd={clearDrag}
                    className={cn(
                      "w-[220px] shrink-0 cursor-grab active:cursor-grabbing",
                      dragging && "opacity-50",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => onSelect(q.id)}
                      aria-current={selected ? "true" : undefined}
                      aria-label={`Seedling ${i + 1}, ${TYPE_SHORT[q.type]}`}
                      className={cn(
                        "flex h-[148px] w-full flex-col gap-1 rounded-2xl border p-2.5 text-left transition",
                        selected
                          ? "border-sage-300 bg-sage-50 shadow-[0_2px_10px_rgba(107,132,112,0.15)]"
                          : "border-blush-200 bg-white hover:border-blush-300 hover:bg-blush-50",
                        dropTarget &&
                          "border-sage-500 ring-2 ring-sage-300 ring-offset-1",
                      )}
                    >
                      <span className="flex items-center gap-1.5">
                        <span
                          className={cn(
                            "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-semibold",
                            selected
                              ? "bg-sage-700 text-white"
                              : "bg-blush-100 text-ink-500",
                          )}
                        >
                          {i + 1}
                        </span>
                        <span className="flex min-w-0 flex-1 items-center gap-1 text-[10px] font-medium text-ink-500">
                          <Icon size={12} weight="bold" aria-hidden="true" />
                          <span className="truncate">{TYPE_SHORT[q.type]}</span>
                        </span>
                        {q.imageId ? (
                          <ImageSquare
                            size={11}
                            weight="bold"
                            role="img"
                            aria-label="Has an image"
                            className="shrink-0 text-ink-400"
                          />
                        ) : null}
                        <span
                          aria-label={
                            isQuestionComplete(q) ? "Complete" : "Incomplete"
                          }
                          className={cn(
                            "h-1.5 w-1.5 shrink-0 rounded-full",
                            isQuestionComplete(q)
                              ? "bg-sage-500"
                              : "bg-blush-300",
                          )}
                        />
                      </span>
                      <span className="line-clamp-2 block text-[13px] font-semibold leading-snug text-ink-900">
                        {q.prompt.trim() || (
                          <span className="font-sans text-[12px] font-normal italic text-ink-300">
                            Untitled question…
                          </span>
                        )}
                      </span>
                      <span className="mt-auto flex items-center gap-1 pt-0.5 text-[10px] font-medium text-ink-500">
                        {q.points} {q.points === 1 ? "pt" : "pts"}
                        <DotsSixVertical
                          size={14}
                          aria-hidden="true"
                          className="ml-auto shrink-0 text-ink-300"
                        />
                      </span>
                    </button>
                    {selected && (
                      <div className="mt-1 flex items-center gap-1 px-1">
                        <StripMini
                          label={`Move seedling ${i + 1} earlier`}
                          disabled={i === 0}
                          onClick={() => onMove(q.id, -1)}
                        >
                          <CaretLeft size={13} weight="bold" />
                        </StripMini>
                        <StripMini
                          label={`Move seedling ${i + 1} later`}
                          disabled={i === questions.length - 1}
                          onClick={() => onMove(q.id, 1)}
                        >
                          <CaretRight size={13} weight="bold" />
                        </StripMini>
                        <StripMini
                          label={`Duplicate seedling ${i + 1}`}
                          onClick={() => onDuplicate(q.id)}
                        >
                          <Copy size={13} />
                        </StripMini>
                        <StripMini
                          label={`Delete seedling ${i + 1}`}
                          disabled={questions.length <= 1}
                          onClick={() => onDelete(q.id)}
                          danger
                        >
                          <Trash size={13} />
                        </StripMini>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </m.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function StripMini({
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
