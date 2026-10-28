import { useEffect, useRef, useState } from "react";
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
  Feather,
  ImageSquare,
  ListChecks,
  ListNumbers,
  Notebook,
  Plant,
  Plus,
  SortAscending,
  TextAa,
  Trash,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import type { QuestionType, QuizQuestion } from "@/modules/core/types";
import { isQuestionComplete } from "@/modules/features/builder/quizValidation";
import { QUESTION_DRAG_TYPE } from "@/modules/features/builder/questionDrag";

const TYPE_ICON: Record<QuestionType, typeof ListChecks> = {
  "multiple-choice": ListChecks,
  identification: TextAa,
  "true-false": CheckCircle,
  matching: ArrowsLeftRight,
  essay: Notebook,
  reflection: Feather,
  enumeration: ListNumbers,
  sequence: SortAscending,
};

const TYPE_SHORT: Record<QuestionType, string> = {
  "multiple-choice": "Choice",
  identification: "Identify",
  "true-false": "True/False",
  matching: "Match",
  essay: "Essay",
  reflection: "Reflect",
  enumeration: "List",
  sequence: "Order",
};

/**
 * How many answer units the card's minimap should sketch. It is the shape of
 * the question, not a count of slides: options, accepted answers, pairs, etc.
 * Open-response formats get two bars to suggest a written body.
 */
function skeletonCount(q: QuizQuestion): number {
  switch (q.type) {
    case "multiple-choice":
      return q.options.length;
    case "identification":
      return q.acceptedAnswers.length;
    case "true-false":
      return 2;
    case "matching":
      return q.pairs.length;
    case "essay":
      return 2;
    case "reflection":
      return Math.max(1, q.guidingQuestions.length);
    case "enumeration":
      return q.items.length;
    case "sequence":
      return q.steps.length;
  }
}

/**
 * The card's minimap. Written answers get a tall body + short closing line;
 * a short answer gets one word-sized bar; everything with discrete units gets
 * the side-by-side grid.
 */
function QuestionMinimap({
  q,
  selected,
}: {
  q: QuizQuestion;
  selected: boolean;
}) {
  const units = skeletonCount(q);
  const tone = selected ? "bg-sage-500/25" : "bg-black/[0.07]";

  if (q.type === "essay" || q.type === "reflection") {
    return (
      <span aria-hidden="true" className="mt-1 flex h-[26px] flex-col gap-1">
        <span className={cn("w-full flex-[3] rounded-[3px]", tone)} />
        <span className={cn("w-full flex-[1] rounded-[3px]", tone)} />
      </span>
    );
  }

  if (q.type === "identification") {
    return (
      <span aria-hidden="true" className="mt-1 flex h-[26px] items-center">
        <span className={cn("h-2 w-1/2 rounded-[3px]", tone)} />
      </span>
    );
  }

  return (
    <span aria-hidden="true" className="mt-1 flex h-[26px] items-start gap-1">
      <span className="grid flex-1 grid-cols-2 gap-1">
        {Array.from({ length: Math.min(6, units) }, (_, mark) => (
          <span key={mark} className={cn("h-1.5 rounded-full", tone)} />
        ))}
      </span>
      {units > 6 ? (
        <span className="shrink-0 text-[8.5px] font-medium tabular-nums text-ink-300">
          +{units - 6}
        </span>
      ) : null}
    </span>
  );
}

/** Respects the repo's relative `base` (Vercel, Netlify and Capacitor). */
const BANNER_DAY_URL = `${import.meta.env.BASE_URL}mascots/banner-bottom-dark.webp`;
const BANNER_NIGHT_URL = `${import.meta.env.BASE_URL}mascots/banner-bottom.webp`;

type Props = {
  questions: QuizQuestion[];
  activeId: string;
  onSelect: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onMove: (id: string, dir: -1 | 1) => void;
  /** Drag-and-drop reorder — drops the dragged seedling at `toIndex`. */
  onMoveTo: (id: string, toIndex: number) => void;
  /** A question tool was dropped on the bed — add that type. */
  onAddType?: (type: QuestionType) => void;
  /** Night theme — the banner art flips to the white-ink cut. */
  stargaze?: boolean;
};

/**
 * SeedlingStrip — bottom bed of question seedlings. Drag a seedling onto
 * another to realign the quiz; the steppers stay as the keyboard path.
 * Question tools from the top toolbar can also be dropped here to add one.
 */
export function SeedlingStrip({
  questions,
  activeId,
  onSelect,
  onDuplicate,
  onDelete,
  onMove,
  onMoveTo,
  onAddType,
  stargaze = false,
}: Props) {
  const bannerUrl = stargaze ? BANNER_NIGHT_URL : BANNER_DAY_URL;
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [toolOver, setToolOver] = useState(false);
  const [open, setOpen] = useState(true);
  const bedRef = useRef<HTMLOListElement>(null);
  const prevCount = useRef(questions.length);
  const reduce = useReducedMotion();

  // New seedlings are appended on the right; keep them in view instead of
  // leaving the user to hunt for the card that was just created.
  useEffect(() => {
    const bed = bedRef.current;
    if (questions.length > prevCount.current && bed) {
      bed.scrollTo({
        left: bed.scrollWidth,
        behavior: reduce ? "auto" : "smooth",
      });
    }
    prevCount.current = questions.length;
  }, [questions.length, reduce]);

  const readyCount = questions.filter(isQuestionComplete).length;

  const clearDrag = () => {
    setDragId(null);
    setOverId(null);
  };

  return (
    <section
      aria-label="Seedlings"
      onDragEnter={(e) => {
        if (!onAddType || !e.dataTransfer?.types.includes(QUESTION_DRAG_TYPE)) {
          return;
        }
        e.preventDefault();
        setToolOver(true);
      }}
      onDragOver={(e) => {
        if (!onAddType || !e.dataTransfer?.types.includes(QUESTION_DRAG_TYPE)) {
          return;
        }
        e.preventDefault();
        e.dataTransfer.dropEffect = "copy";
        setToolOver(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
        setToolOver(false);
      }}
      onDrop={(e) => {
        if (!onAddType || !e.dataTransfer?.types.includes(QUESTION_DRAG_TYPE)) {
          return;
        }
        e.preventDefault();
        const type = e.dataTransfer.getData(QUESTION_DRAG_TYPE) as QuestionType;
        setToolOver(false);
        if (!type) return;
        onAddType(type);
        setOpen(true);
      }}
      className={cn(
        "relative shrink-0 bg-white px-3 py-2.5 transition-colors",
        toolOver && "bg-sage-50",
      )}
      style={{
        // No hard rule above the bed — only a soft upward bloom, tinted by
        // the active palette. Deliberately no 0-blur layer: that reads as a
        // solid border.
        boxShadow:
          "0 -24px 44px -30px color-mix(in srgb, var(--stargaze-glow, var(--color-sage-500)) 65%, transparent)",
      }}
    >
      {toolOver && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-1 z-30 rounded-xl border-2 border-dashed border-sage-400"
        />
      )}
      {/* Minimal halo under the banner art so the mascot sits in light rather
          than floating on a flat bed. Palette-aware via `.mascot-glow`. */}
      <span
        aria-hidden="true"
        className="mascot-glow pointer-events-none absolute -right-6 bottom-1 z-0 h-[150px] w-[220px] opacity-70"
      />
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
      {/* The outer layout layer stays mounted, so opening and closing the bed
          is projected with transforms instead of animating height each frame. */}
      <m.div layout className="overflow-hidden">
        <AnimatePresence initial={false}>
          {open && (
            <m.div
              key="seedling-bed"
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={
                reduce
                  ? { duration: 0 }
                  : { duration: 0.24, ease: [0.16, 1, 0.3, 1] }
              }
            >
              <ol
                ref={bedRef}
                className="relative z-10 flex gap-2 overflow-x-auto pb-1 pt-2"
                style={{
                  // Banner art anchors to the right so an empty bed still feels
                  // tended; cards paint over it as the row fills up. Day mode
                  // needs the dark-ink cut, night the white-ink one.
                  backgroundImage: `url("${bannerUrl}")`,
                  backgroundPosition: "right center",
                  backgroundRepeat: "no-repeat",
                  backgroundSize: "auto 130%",
                }}
              >
                {questions.map((q, i) => {
                  const selected = q.id === activeId;
                  const dragging = dragId === q.id;
                  const dropTarget =
                    overId === q.id && dragId !== null && !dragging;
                  return (
                    <SeedlingCard
                      key={q.id}
                      q={q}
                      index={i}
                      total={questions.length}
                      selected={selected}
                      dragging={dragging}
                      dropTarget={dropTarget}
                      onSelect={() => onSelect(q.id)}
                      onDuplicate={() => onDuplicate(q.id)}
                      onDelete={() => onDelete(q.id)}
                      onMove={(dir) => onMove(q.id, dir)}
                      onDragStart={() => setDragId(q.id)}
                      onDragOver={() => {
                        if (dragId !== null && dragId !== q.id) setOverId(q.id);
                      }}
                      onDrop={() => {
                        if (dragId !== null && dragId !== q.id) {
                          onMoveTo(dragId, i);
                          onSelect(dragId);
                        }
                        clearDrag();
                      }}
                      onDragEnd={clearDrag}
                    />
                  );
                })}
                {onAddType && (
                  <li className="w-[220px] shrink-0">
                    <AddSeedlingCard onAdd={onAddType} reduce={reduce} />
                  </li>
                )}
              </ol>
            </m.div>
          )}
        </AnimatePresence>
      </m.div>
    </section>
  );
}

type SeedlingCardProps = {
  q: QuizQuestion;
  index: number;
  total: number;
  selected: boolean;
  dragging: boolean;
  dropTarget: boolean;
  onSelect: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onMove: (dir: -1 | 1) => void;
  onDragStart: () => void;
  onDragOver: () => void;
  onDrop: () => void;
  onDragEnd: () => void;
};

function SeedlingCard({
  q,
  index,
  total,
  selected,
  dragging,
  dropTarget,
  onSelect,
  onDuplicate,
  onDelete,
  onMove,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: SeedlingCardProps) {
  const complete = isQuestionComplete(q);

  return (
    <li
      draggable
      title="Drag to reorder"
      onDragStart={(event) => {
        onDragStart();
        if (event.dataTransfer) {
          event.dataTransfer.effectAllowed = "move";
          // Firefox needs a payload to start dragging; order itself is tracked
          // in component state.
          try {
            event.dataTransfer.setData("text/plain", q.id);
          } catch {
            /* state-tracked reorder needs no payload */
          }
        }
      }}
      onDragOver={(event) => {
        event.preventDefault();
        onDragOver();
      }}
      onDrop={(event) => {
        event.stopPropagation();
        event.preventDefault();
        onDrop();
      }}
      onDragEnd={onDragEnd}
      className={cn(
        "w-[220px] shrink-0 cursor-grab active:cursor-grabbing",
        dragging && "opacity-50",
      )}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected ? "true" : undefined}
        aria-label={
          dropTarget
            ? "Drop seedling here"
            : `Seedling ${index + 1}, ${TYPE_SHORT[q.type]}`
        }
        className={cn(
          "flex h-[148px] w-full flex-col rounded-2xl border p-2.5 text-left transition",
          dropTarget
            ? "items-center justify-center gap-1.5 border-2 border-dashed border-sage-400 bg-sage-50/70 text-sage-700 shadow-[0_10px_24px_-16px_rgba(107,132,112,0.6)]"
            : [
                "gap-1",
                selected
                  ? "border-sage-300 bg-sage-50 shadow-[0_2px_10px_rgba(107,132,112,0.15)]"
                  : "border-blush-200 bg-white hover:border-blush-300 hover:bg-blush-50",
              ],
        )}
      >
        {dropTarget ? (
          <SeedlingDropTarget />
        ) : (
          <SeedlingDetails
            q={q}
            index={index}
            selected={selected}
            complete={complete}
          />
        )}
      </button>
      {selected && !dropTarget ? (
        <SeedlingTools
          index={index}
          total={total}
          onMove={onMove}
          onDuplicate={onDuplicate}
          onDelete={onDelete}
        />
      ) : null}
    </li>
  );
}

function SeedlingDropTarget() {
  return (
    <>
      <Plant size={18} weight="bold" aria-hidden="true" />
      <span className="text-[11px] font-medium">Drop here</span>
    </>
  );
}

function SeedlingDetails({
  q,
  index,
  selected,
  complete,
}: {
  q: QuizQuestion;
  index: number;
  selected: boolean;
  complete: boolean;
}) {
  const Icon = TYPE_ICON[q.type];
  return (
    <>
      <span className="flex items-center gap-1.5">
        <span
          className={cn(
            "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-semibold",
            selected ? "bg-sage-700 text-white" : "bg-blush-100 text-ink-500",
          )}
        >
          {index + 1}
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
          aria-label={complete ? "Complete" : "Incomplete"}
          className={cn(
            "h-1.5 w-1.5 shrink-0 rounded-full",
            complete ? "bg-sage-500" : "bg-blush-300",
          )}
        />
      </span>
      <span className="line-clamp-2 break-words text-[11.5px] font-medium leading-snug text-ink-900">
        {q.prompt.trim() || (
          <span className="font-sans text-[11px] font-normal italic text-ink-300">
            Untitled question…
          </span>
        )}
      </span>

      <QuestionMinimap q={q} selected={selected} />

      <span className="mt-auto flex items-center gap-1 pt-0.5 text-[10px] font-medium text-ink-500">
        {q.points} {q.points === 1 ? "pt" : "pts"}
        <DotsSixVertical
          size={14}
          aria-hidden="true"
          className="ml-auto shrink-0 text-ink-300"
        />
      </span>
    </>
  );
}

function SeedlingTools({
  index,
  total,
  onMove,
  onDuplicate,
  onDelete,
}: {
  index: number;
  total: number;
  onMove: (dir: -1 | 1) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="mt-1 flex items-center gap-1 px-1">
      <StripMini
        label={`Move seedling ${index + 1} earlier`}
        disabled={index === 0}
        onClick={() => onMove(-1)}
      >
        <CaretLeft size={13} weight="bold" />
      </StripMini>
      <StripMini
        label={`Move seedling ${index + 1} later`}
        disabled={index === total - 1}
        onClick={() => onMove(1)}
      >
        <CaretRight size={13} weight="bold" />
      </StripMini>
      <StripMini
        label={`Duplicate seedling ${index + 1}`}
        onClick={onDuplicate}
      >
        <Copy size={13} />
      </StripMini>
      <StripMini
        label={`Delete seedling ${index + 1}`}
        disabled={total <= 1}
        onClick={onDelete}
        danger
      >
        <Trash size={13} />
      </StripMini>
    </div>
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

const ADD_TYPES: QuestionType[] = [
  "multiple-choice",
  "identification",
  "true-false",
  "matching",
  "essay",
  "reflection",
  "enumeration",
  "sequence",
];

/**
 * AddSeedlingCard — the dashed slot at the end of the bed.
 *
 * Hovering (or focusing) it swaps the plus for the four seedling types, so a
 * new slide is one pick away without going back to the toolbar. Keeping the
 * menu inside the card means it never gets clipped by the bed's horizontal
 * scroll.
 */
function AddSeedlingCard({
  onAdd,
  reduce,
}: {
  onAdd: (type: QuestionType) => void;
  reduce: boolean | null;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="relative h-[148px] w-full"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setOpen(false);
        }
      }}
    >
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Add a seedling"
        className={cn(
          "flex h-full w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-blush-300 bg-white/40 text-ink-300 transition hover:border-sage-300 hover:bg-sage-50/60 hover:text-sage-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-300 focus-visible:ring-offset-2",
          open && "opacity-0",
        )}
      >
        <Plus size={20} weight="bold" aria-hidden="true" />
        <span className="text-[11px] font-medium">Add seedling</span>
      </button>
      <AnimatePresence>
        {open && (
          <m.div
            role="menu"
            aria-label="Seedling type"
            initial={reduce ? false : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
            transition={
              reduce
                ? { duration: 0 }
                : { duration: 0.16, ease: [0.16, 1, 0.3, 1] }
            }
            className="absolute inset-0 grid grid-cols-3 gap-0.5 rounded-2xl border border-blush-200 bg-white p-1 shadow-[0_14px_32px_-18px_rgba(26,30,29,0.45)]"
          >
            {ADD_TYPES.map((type) => {
              const Icon = TYPE_ICON[type];
              return (
                <button
                  key={type}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    onAdd(type);
                  }}
                  className="flex flex-col items-center justify-center gap-0.5 rounded-lg text-ink-600 transition hover:bg-sage-50 hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-300"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-blush-100 text-sage-700">
                    <Icon size={12} weight="bold" aria-hidden="true" />
                  </span>
                  <span className="text-[10px] font-medium leading-tight">
                    {TYPE_SHORT[type]}
                  </span>
                </button>
              );
            })}
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
