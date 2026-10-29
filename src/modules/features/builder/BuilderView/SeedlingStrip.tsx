import { useEffect, useRef, useState } from "react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import {
  ArrowsLeftRight,
  CaretDown,
  CaretLeft,
  CaretRight,
  ChartBar,
  CheckCircle,
  Copy,
  DotsSixVertical,
  Feather,
  ImageSquare,
  Kanban,
  ListChecks,
  ListNumbers,
  Notebook,
  Plant,
  Plus,
  Rows,
  SortAscending,
  SquaresFour,
  TextAa,
  Trash,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import type { QuestionType, QuizQuestion } from "@/modules/core/types";
import {
  isQuestionComplete,
  questionLabel,
} from "@/modules/features/builder/quizValidation";
import { QUESTION_DRAG_TYPE } from "@/modules/features/builder/questionDrag";
import { SeedlingAnalytics } from "@/modules/features/builder/BuilderView/SeedlingAnalytics";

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
        <span className={cn("h-2 w-full rounded-[3px]", tone)} />
      </span>
    );
  }

  if (q.type === "matching" || q.type === "enumeration") {
    return (
      <span aria-hidden="true" className="mt-1 flex h-[26px] flex-col gap-1">
        {Array.from({ length: Math.min(6, units) }, (_, mark) => (
          <span
            key={mark}
            className={cn("min-h-0 w-full flex-1 rounded-full", tone)}
          />
        ))}
      </span>
    );
  }

  if (q.type === "sequence") {
    return (
      <span aria-hidden="true" className="mt-1 flex h-[26px] flex-col gap-1">
        {Array.from({ length: Math.min(6, units) }, (_, mark) => (
          <span key={mark} className="flex min-h-0 flex-1 items-center gap-1">
            <span className={cn("h-full w-1/5 rounded-full", tone)} />
            <span className={cn("h-full flex-1 rounded-full", tone)} />
          </span>
        ))}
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

export type SeedlingView = "bed" | "grid" | "kanban" | "analytics";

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
  /** Current view. Omit to let the strip manage its own view. */
  view?: SeedlingView;
  /** Notifies the workspace so it can give the expanded panel the full height. */
  onViewChange?: (view: SeedlingView) => void;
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
  view: controlledView,
  onViewChange,
}: Props) {
  const bannerUrl = stargaze ? BANNER_NIGHT_URL : BANNER_DAY_URL;
  const [localView, setLocalView] = useState<SeedlingView>("bed");
  const activeView = controlledView ?? localView;
  const expanded = activeView !== "bed";
  const changeView = (next: SeedlingView) => {
    setLocalView(next);
    onViewChange?.(next);
    if (next !== "bed") setOpen(true);
  };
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

  const clearDrag = () => {
    setDragId(null);
    setOverId(null);
  };

  const renderCard = (
    q: QuizQuestion,
    index: number,
    layout: "strip" | "grid" = "strip",
    draggable = true,
  ) => {
    const selected = q.id === activeId;
    const dragging = dragId === q.id;
    const dropTarget = overId === q.id && dragId !== null && !dragging;
    return (
      <SeedlingCard
        key={q.id}
        q={q}
        index={index}
        total={questions.length}
        selected={selected}
        dragging={dragging}
        dropTarget={dropTarget}
        layout={layout}
        draggable={draggable}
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
            onMoveTo(dragId, index);
            onSelect(dragId);
          }
          clearDrag();
        }}
        onDragEnd={clearDrag}
      />
    );
  };

  const dropHandlers = {
    onDragEnter: (e: React.DragEvent<HTMLElement>) => {
      if (!onAddType || !e.dataTransfer?.types.includes(QUESTION_DRAG_TYPE)) {
        return;
      }
      e.preventDefault();
      setToolOver(true);
    },
    onDragOver: (e: React.DragEvent<HTMLElement>) => {
      if (!onAddType || !e.dataTransfer?.types.includes(QUESTION_DRAG_TYPE)) {
        return;
      }
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
      setToolOver(true);
    },
    onDragLeave: (e: React.DragEvent<HTMLElement>) => {
      if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
      setToolOver(false);
    },
    onDrop: (e: React.DragEvent<HTMLElement>) => {
      if (!onAddType || !e.dataTransfer?.types.includes(QUESTION_DRAG_TYPE)) {
        return;
      }
      e.preventDefault();
      const type = e.dataTransfer.getData(QUESTION_DRAG_TYPE) as QuestionType;
      setToolOver(false);
      if (!type) return;
      onAddType(type);
      setOpen(true);
    },
  };

  return (
    <>
      {/* Bed — stays in flow behind the sheet, so collapsing reveals it. */}
      <section
        aria-label="Seedlings"
        {...dropHandlers}
        aria-hidden={expanded || undefined}
        inert={expanded}
        className={cn(
          "relative shrink-0 overflow-hidden bg-white px-3 py-2.5 transition-colors",
          toolOver && "bg-sage-50",
        )}
        style={{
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
        <span
          aria-hidden="true"
          className="mascot-glow pointer-events-none absolute -right-6 bottom-1 z-0 h-[150px] w-[220px] opacity-70"
        />
        <SeedlingHeader
          count={questions.length}
          view={activeView}
          open={open}
          onToggleOpen={() => setOpen((prev) => !prev)}
          onChangeView={changeView}
        />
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
                    backgroundImage: `url("${bannerUrl}")`,
                    backgroundPosition: "right center",
                    backgroundRepeat: "no-repeat",
                    backgroundSize: "auto 130%",
                  }}
                >
                  {questions.map((q, i) => renderCard(q, i, "strip"))}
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

      {/* Expanded sheet — slides up over the canvas and down to reveal it. */}
      <AnimatePresence>
        {expanded && (
          <m.section
            key="seedling-sheet"
            initial={reduce ? false : { y: "100%" }}
            animate={{ y: 0 }}
            exit={reduce ? { opacity: 0 } : { y: "100%" }}
            transition={
              reduce
                ? { duration: 0 }
                : { duration: 0.34, ease: [0.16, 1, 0.3, 1] }
            }
            aria-label="Seedling views"
            {...dropHandlers}
            className="absolute inset-0 z-30 flex min-h-0 flex-col overflow-hidden bg-white px-3 py-2.5"
            style={{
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
            <SeedlingHeader
              count={questions.length}
              view={activeView}
              open={false}
              onToggleOpen={() => changeView("bed")}
              onChangeView={changeView}
            />
            {activeView === "grid" ? (
              <div className="mt-2 min-h-0 flex-1 overflow-y-auto pb-1">
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-2">
                  {questions.map((q, i) => renderCard(q, i, "grid"))}
                  {onAddType && (
                    <li className="w-full">
                      <AddSeedlingCard onAdd={onAddType} reduce={reduce} />
                    </li>
                  )}
                </ul>
              </div>
            ) : activeView === "kanban" ? (
              <div className="mt-2 min-h-0 flex-1 overflow-x-auto pb-1">
                <div className="flex h-full gap-3">
                  {ADD_TYPES.map((type) => {
                    const Icon = TYPE_ICON[type];
                    const group = questions.filter((q) => q.type === type);
                    return (
                      <section
                        key={type}
                        aria-label={`${questionLabel(type)} slides`}
                        className="flex h-full w-[248px] shrink-0 flex-col rounded-2xl border border-blush-200 bg-black/[0.02]"
                      >
                        <header className="flex shrink-0 items-center gap-2 border-b border-blush-200 px-3 py-2.5">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-black/[0.06] text-sage-700">
                            <Icon size={12} weight="bold" aria-hidden="true" />
                          </span>
                          <h3 className="min-w-0 flex-1 truncate text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-500">
                            {questionLabel(type)}
                          </h3>
                          <span className="shrink-0 text-[10px] font-medium tabular-nums text-ink-300">
                            {group.length}
                          </span>
                        </header>
                        <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2">
                          {group.length === 0 ? (
                            <li className="rounded-xl border border-dashed border-blush-200 px-3 py-5 text-center text-[11px] text-ink-300">
                              No slides yet
                            </li>
                          ) : (
                            group.map((q) =>
                              renderCard(
                                q,
                                questions.findIndex((item) => item.id === q.id),
                                "grid",
                                false,
                              ),
                            )
                          )}
                        </ul>
                        {onAddType ? (
                          <button
                            type="button"
                            onClick={() => onAddType(type)}
                            className="mx-2 mb-2 flex h-7 shrink-0 items-center justify-center gap-1 rounded-lg border border-dashed border-blush-200 text-[10px] font-medium text-ink-400 transition hover:border-sage-300 hover:text-sage-700"
                          >
                            <Plus size={11} weight="bold" aria-hidden="true" />
                            Add
                          </button>
                        ) : null}
                      </section>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="mt-2 min-h-0 flex-1 overflow-y-auto pb-1">
                <SeedlingAnalytics questions={questions} reduce={reduce} />
              </div>
            )}
          </m.section>
        )}
      </AnimatePresence>
    </>
  );
}

function SeedlingHeader({
  count,
  view,
  open,
  onToggleOpen,
  onChangeView,
}: {
  count: number;
  view: SeedlingView;
  open: boolean;
  onToggleOpen: () => void;
  onChangeView: (view: SeedlingView) => void;
}) {
  return (
    <div className="flex w-full shrink-0 items-center gap-2">
      <button
        type="button"
        onClick={onToggleOpen}
        aria-expanded={view === "bed" ? open : undefined}
        className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-1 py-1 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-300 transition-colors hover:text-ink-500"
      >
        <Plant size={12} weight="bold" aria-hidden="true" />
        <span className="shrink-0">Seedlings · {count}</span>
        {view === "bed" ? (
          <CaretDown
            size={12}
            weight="bold"
            aria-hidden="true"
            className={cn(
              "ml-auto shrink-0 transition-transform duration-200",
              open ? "rotate-0" : "-rotate-90",
            )}
          />
        ) : null}
      </button>
      <div className="flex shrink-0 items-center gap-0.5">
        <ViewButton
          active={view === "bed"}
          icon={Rows}
          label="Bed view"
          onClick={() => onChangeView("bed")}
        />
        <ViewButton
          active={view === "grid"}
          icon={SquaresFour}
          label="Grid view"
          onClick={() => onChangeView("grid")}
        />
        <ViewButton
          active={view === "kanban"}
          icon={Kanban}
          label="Kanban view"
          onClick={() => onChangeView("kanban")}
        />
        <ViewButton
          active={view === "analytics"}
          icon={ChartBar}
          label="Analytics view"
          onClick={() => onChangeView("analytics")}
        />
      </div>
    </div>
  );
}

function ViewButton({
  active,
  icon: Icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: typeof Rows;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={label}
      title={label}
      className={cn(
        "flex h-7 w-7 items-center justify-center rounded-lg transition",
        active
          ? "bg-sage-700 text-white"
          : "text-ink-300 hover:bg-blush-50 hover:text-ink-700",
      )}
    >
      <Icon size={14} weight={active ? "fill" : "regular"} aria-hidden="true" />
    </button>
  );
}

type SeedlingCardProps = {
  q: QuizQuestion;
  index: number;
  total: number;
  selected: boolean;
  dragging: boolean;
  dropTarget: boolean;
  /** Bed cards are a fixed 220px; grid and kanban cards fill their cell. */
  layout?: "strip" | "grid";
  /** Kanban cards keep selection and actions, but not reordering. */
  draggable?: boolean;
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
  layout = "strip",
  draggable = true,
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
      draggable={draggable}
      title={draggable ? "Drag to reorder" : undefined}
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
        layout === "grid" ? "w-full" : "w-[220px] shrink-0",
        draggable ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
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
          "flex h-full w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-sage-300/60 bg-sage-50/30 text-sage-700 transition hover:border-sage-300 hover:bg-sage-50/70 hover:text-sage-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-300 focus-visible:ring-offset-2",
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
