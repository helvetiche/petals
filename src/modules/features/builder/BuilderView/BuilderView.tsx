import { useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import type { QuizDraft } from "@/modules/core/types";
import { useQuizBuilder } from "@/modules/features/builder/useQuizBuilder";
import { persistQuizDraft } from "@/modules/features/builder/quizFactory";
import { useOverlayDismiss } from "@/modules/hooks/useOverlayDismiss";
import { BuilderTopBar } from "@/modules/features/builder/BuilderView/BuilderTopBar";
import { Background } from "@/modules/layout/Background/Background";
import { ToolsSidebar } from "@/modules/features/builder/BuilderView/ToolsSidebar";
import { SeedlingStrip } from "@/modules/features/builder/BuilderView/SeedlingStrip";
import { QuestionCanvas } from "@/modules/features/builder/BuilderView/QuestionCanvas";
import { BuilderPreview } from "@/modules/features/builder/BuilderView/BuilderPreview";

type Props = {
  open: boolean;
  initial?: QuizDraft;
  stargaze?: boolean;
  onClose: () => void;
  onSave?: (draft: QuizDraft) => void;
};

export function BuilderView({
  open,
  initial,
  stargaze = false,
  onClose,
  onSave,
}: Props) {
  const reduce = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const builder = useQuizBuilder(initial);
  const [previewing, setPreviewing] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  useOverlayDismiss({ open, onClose, panelRef });

  const meta = useMemo(() => {
    const n = builder.draft.questions.length;
    return `${n} ${n === 1 ? "slide" : "slides"} · ${builder.totals.complete}/${n} ready · ${builder.totals.totalPoints} pts`;
  }, [builder.draft.questions.length, builder.totals]);

  if (typeof document === "undefined") return null;

  const handleSave = () => {
    persistQuizDraft(builder.draft);
    setSavedAt(Date.now());
    onSave?.(builder.draft);
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <m.div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Quiz builder"
          tabIndex={-1}
          data-testid="quiz-builder"
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
          transition={
            reduce
              ? { duration: 0 }
              : { duration: 0.28, ease: [0.16, 1, 0.3, 1] }
          }
          className="fixed inset-0 z-[70] flex flex-col overscroll-contain bg-[var(--background)] pt-[env(safe-area-inset-top)]"
        >
          {/* Themed canvas — space (stargaze) or grid (day), same as the app shell. */}
          <Background stargaze={stargaze} />
          <BuilderTopBar
            title={builder.draft.title}
            onTitleChange={builder.setTitle}
            meta={meta}
            previewing={previewing}
            onTogglePreview={() => setPreviewing((v) => !v)}
            onSave={handleSave}
            savedLabel={
              savedAt
                ? `Saved ${new Date(savedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
                : "Unsaved changes"
            }
            onClose={onClose}
          />
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
              {!previewing && <ToolsSidebar onAdd={builder.addQuestion} />}
              {previewing ? (
                <BuilderPreview draft={builder.draft} />
              ) : builder.active ? (
                <QuestionCanvas
                  question={builder.active}
                  index={builder.activeIndex}
                  total={builder.draft.questions.length}
                  onUpdate={builder.updateQuestion}
                />
              ) : null}
            </div>
            {!previewing && (
              <SeedlingStrip
                questions={builder.draft.questions}
                activeId={builder.activeId}
                onSelect={(id) => {
                  builder.setActiveId(id);
                  setPreviewing(false);
                }}
                onDuplicate={builder.duplicateQuestion}
                onDelete={builder.deleteQuestion}
                onMove={builder.moveQuestion}
                onMoveTo={builder.moveQuestionTo}
              />
            )}
          </div>
          <div className="shrink-0 border-t border-blush-200 bg-white px-4 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2 text-center text-[11px] text-ink-300 lg:hidden">
            Tools up top · seedlings below
          </div>
        </m.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
