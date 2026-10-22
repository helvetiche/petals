import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { X } from "@phosphor-icons/react";
import type { QuizDraft } from "@/modules/core/types";
import { useQuizBuilder } from "@/modules/features/builder/useQuizBuilder";
import { useDraftAutosave } from "@/modules/features/builder/useDraftAutosave";
import { useStorageHealth } from "@/modules/features/builder/useStorageHealth";
import {
  buildDraftFile,
  downloadTextFile,
  draftFilename,
  markBackedUp,
} from "@/modules/features/builder/quizTransfer";
import { useOverlayDismiss } from "@/modules/hooks/useOverlayDismiss";
import { BuilderTopBar } from "@/modules/features/builder/BuilderView/BuilderTopBar";
import { Background } from "@/modules/layout/Background/Background";
import { ToolsSidebar } from "@/modules/features/builder/BuilderView/ToolsSidebar";
import { SeedlingStrip } from "@/modules/features/builder/BuilderView/SeedlingStrip";
import { QuestionCanvas } from "@/modules/features/builder/BuilderView/QuestionCanvas";
import { BuilderPreview } from "@/modules/features/builder/BuilderView/BuilderPreview";
import { QuizLibraryDrawer } from "@/modules/features/builder/BuilderView/QuizLibraryDrawer";
import { StorageAlert } from "@/modules/features/builder/BuilderView/StorageAlert";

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
  const autosave = useDraftAutosave(builder.draft);
  const { probe, recheck } = useStorageHealth();
  const [previewing, setPreviewing] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useOverlayDismiss({ open, onClose, panelRef });

  const meta = useMemo(() => {
    const n = builder.draft.questions.length;
    return `${n} ${n === 1 ? "slide" : "slides"} · ${builder.totals.complete}/${n} ready · ${builder.totals.totalPoints} pts`;
  }, [builder.draft.questions.length, builder.totals]);

  // Autosave is the safety net; this label tells the truth about it. The
  // banner carries the detail, so the status stays a short state word.
  const savedLabel = useMemo(() => {
    if (autosave.error) return "Not saved";
    if (autosave.saving) return "Saving…";
    if (autosave.savedAt) {
      return `Saved ${new Date(autosave.savedAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })}`;
    }
    return "Saved automatically";
  }, [autosave.error, autosave.saving, autosave.savedAt]);

  const { lastDeleted, dismissDelete, undoDelete } = builder;

  // The undo affordance is a safety net for a durable store, so it retires
  // itself rather than sitting on screen. Declared before the early return
  // below so the hook order never changes.
  useEffect(() => {
    if (!lastDeleted) return;
    const timer = window.setTimeout(() => dismissDelete(), 7000);
    return () => window.clearTimeout(timer);
  }, [lastDeleted, dismissDelete]);

  if (typeof document === "undefined") return null;

  const handleSave = () => {
    void autosave.saveNow();
    onSave?.(builder.draft);
  };

  const handleOpenDraft = (draft: QuizDraft) => {
    builder.loadDraft(draft);
    setPreviewing(false);
  };

  /**
   * Last resort when storage can't hold the work: write what is in memory
   * straight to a file. Deliberately independent of the database.
   */
  const handleEmergencyDownload = async () => {
    setDownloading(true);
    try {
      downloadTextFile(
        await buildDraftFile(builder.draft),
        draftFilename(builder.draft),
      );
      markBackedUp();
    } catch {
      // Nothing left to try — but never let this throw inside a render path.
    } finally {
      setDownloading(false);
    }
  };

  const storageAlert =
    probe && !probe.available
      ? {
          kind: "unavailable" as const,
          title: "Saving is unavailable on this device.",
          detail: `${probe.reason ? `${probe.reason} ` : ""}Your work isn't being kept — download a copy before closing.`,
        }
      : autosave.error
        ? {
            kind: "failed" as const,
            title: "Couldn't save your latest changes.",
            detail: `${autosave.error}. Download a copy to keep it.`,
          }
        : null;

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
          className="builder-shell fixed inset-0 z-[70] flex flex-col overscroll-contain bg-[var(--background)] pt-[env(safe-area-inset-top)]"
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
            savedLabel={savedLabel}
            onClose={onClose}
            onOpenLibrary={() => setLibraryOpen(true)}
          />
          {storageAlert ? (
            <StorageAlert
              kind={storageAlert.kind}
              title={storageAlert.title}
              detail={storageAlert.detail}
              onDownload={() => void handleEmergencyDownload()}
              downloading={downloading}
              onRetry={
                storageAlert.kind === "failed"
                  ? () => void autosave.saveNow()
                  : recheck
              }
            />
          ) : null}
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
          <QuizLibraryDrawer
            open={libraryOpen}
            onClose={() => setLibraryOpen(false)}
            onOpenDraft={handleOpenDraft}
            refreshKey={autosave.savedAt ?? 0}
            saveError={autosave.error}
          />

          {/* Undo for a removed slide — dismissal is automatic, undo is one tap. */}
          <AnimatePresence>
            {lastDeleted ? (
              <m.div
                key="undo-toast"
                role="status"
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: reduce ? 0 : 0.2 }}
                className="pointer-events-none absolute inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-[75] flex justify-center px-4"
              >
                <div className="pointer-events-auto flex items-center gap-3 rounded-2xl bg-ink-900 px-3.5 py-2.5 text-[12px] font-medium text-white shadow-[0_12px_32px_-12px_rgba(26,30,29,0.7)]">
                  <span>Slide removed</span>
                  <button
                    type="button"
                    onClick={undoDelete}
                    className="font-semibold text-sage-200 underline underline-offset-2 transition hover:text-white"
                  >
                    Undo
                  </button>
                  <button
                    type="button"
                    onClick={dismissDelete}
                    aria-label="Dismiss"
                    className="text-white/50 transition hover:text-white"
                  >
                    <X size={13} weight="bold" />
                  </button>
                </div>
              </m.div>
            ) : null}
          </AnimatePresence>
        </m.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
