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
  Lightbulb,
  ListChecks,
  ListNumbers,
  Notebook,
  Plant,
  Plus,
  SortAscending,
  TextAa,
  Trash,
  X,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import type { QuestionType, QuizQuestion } from "@/modules/core/types";
import { isQuestionComplete } from "@/modules/features/builder/quizValidation";
import { QUESTION_DRAG_TYPE } from "@/modules/features/builder/questionDrag";
import { usePopoverDismiss } from "@/modules/hooks/usePopoverDismiss";
import { Mascot } from "@/modules/ui/primitives/Mascot";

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

/** Respects the repo's relative `base` (Vercel, Netlify and Capacitor). */
const BANNER_DAY_URL = `${import.meta.env.BASE_URL}mascots/banner-bottom-dark.webp`;
const BANNER_NIGHT_URL = `${import.meta.env.BASE_URL}mascots/banner-bottom.webp`;

/** Short enough to read at a glance — one rule per card, not an essay. */
const EXAM_TIPS = [
  {
    title: "Less is More",
    body: "We tend to understand more with fewer, clearer ideas per slide.",
  },
  {
    title: "Plausible Wrongs",
    body: "Make every wrong option believable — nothing that gives the answer away.",
  },
  {
    title: "Mix It Up",
    body: "Vary the four seedling types; ten identical formats test stamina, not knowledge.",
  },
  {
    title: "Ask Why",
    body: "Ask why and how, not just what — recall fades, understanding grows.",
  },
  {
    title: "Keep It Clear",
    body: "Say it plainly. Ambiguity tests reading speed, not the subject.",
  },
] as const;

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
  const [tipOpen, setTipOpen] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);
  const tipRef = useRef<HTMLDivElement>(null);
  const bedRef = useRef<HTMLOListElement>(null);
  const prevCount = useRef(questions.length);
  const reduce = useReducedMotion();
  const tip = EXAM_TIPS[tipIndex];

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

  // Mascot tip is a real disclosure: click, tap, Escape and outside-press all
  // work, and Escape won't take the builder down with it.
  usePopoverDismiss({
    open: tipOpen,
    onClose: () => setTipOpen(false),
    ref: tipRef,
  });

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
        "relative shrink-0 border-t border-blush-200 bg-white px-3 py-2.5 transition-colors",
        toolOver && "bg-sage-50",
      )}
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
      {/* Bedsitter mascot — perched on the top edge, outside the bed itself,
          so she never competes with the seedlings for room. She is also the
          way into a short exam-writing tip, since the builder is where it
          matters. */}
      <div
        ref={tipRef}
        data-testid="seedling-mascot"
        className="absolute bottom-full right-3 z-20 lg:right-6"
      >
        <button
          type="button"
          onClick={() => setTipOpen((prev) => !prev)}
          aria-expanded={tipOpen}
          aria-controls="seedling-exam-tip"
          aria-label="Tip"
          className="block cursor-pointer select-none rounded-2xl outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-sage-300 focus-visible:ring-offset-2 active:translate-y-0"
        >
          <span className="block lg:hidden">
            <Mascot
              expression="happy-laying-down"
              width={84}
              className="-scale-x-100"
            />
          </span>
          <span className="hidden lg:block">
            <Mascot
              expression="happy-laying-down"
              width={132}
              className="-scale-x-100"
            />
          </span>
        </button>
        <AnimatePresence>
          {tipOpen && (
            <m.div
              id="seedling-exam-tip"
              key="exam-tip"
              initial={reduce ? false : { opacity: 0, y: 6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
              transition={
                reduce ? { duration: 0 } : { duration: 0.18, ease: "easeOut" }
              }
              className="absolute bottom-full right-0 mb-1.5 w-[min(19rem,calc(100vw-1.5rem))] rounded-2xl border border-blush-200 bg-white p-3.5 text-left shadow-[0_16px_40px_-16px_rgba(26,30,29,0.35)]"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-blush-100 text-sage-700">
                  <Lightbulb size={13} weight="bold" aria-hidden="true" />
                </span>
                <p className="min-w-0 flex-1 text-[13px] font-semibold leading-snug text-ink-900">
                  {tip.title}
                </p>
                <button
                  type="button"
                  onClick={() => setTipOpen(false)}
                  aria-label="Close tip"
                  className="-mr-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-ink-300 transition hover:bg-blush-100 hover:text-ink-700"
                >
                  <X size={12} weight="bold" />
                </button>
              </div>
              <p className="mt-2 text-[11.5px] leading-snug text-ink-500">
                {tip.body}
              </p>
              <div className="mt-2.5 flex items-center gap-1">
                {EXAM_TIPS.map((entry, index) => (
                  <button
                    key={entry.title}
                    type="button"
                    onClick={() => setTipIndex(index)}
                    aria-label={`Tip ${index + 1} of ${EXAM_TIPS.length}: ${entry.title}`}
                    aria-current={index === tipIndex ? "true" : undefined}
                    className="flex h-4 w-4 items-center justify-center rounded-full transition hover:bg-blush-100"
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full transition-colors",
                        index === tipIndex ? "bg-sage-500" : "bg-blush-300",
                      )}
                    />
                  </button>
                ))}
                <span className="ml-auto text-[10px] font-medium tabular-nums text-ink-300">
                  {tipIndex + 1}/{EXAM_TIPS.length}
                </span>
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </div>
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
                      e.stopPropagation();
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
                      aria-label={
                        dropTarget
                          ? "Drop seedling here"
                          : `Seedling ${i + 1}, ${TYPE_SHORT[q.type]}`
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
                        <>
                          <Plant size={18} weight="bold" aria-hidden="true" />
                          <span className="text-[11px] font-medium">
                            Drop here
                          </span>
                        </>
                      ) : (
                        <>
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
                              <Icon
                                size={12}
                                weight="bold"
                                aria-hidden="true"
                              />
                              <span className="truncate">
                                {TYPE_SHORT[q.type]}
                              </span>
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
                                isQuestionComplete(q)
                                  ? "Complete"
                                  : "Incomplete"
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
                        </>
                      )}
                    </button>
                    {selected && !dropTarget && (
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
              {onAddType && (
                <li className="w-[220px] shrink-0">
                  <AddSeedlingCard onAdd={onAddType} reduce={reduce} />
                </li>
              )}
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
