import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import type { QuizDraft, QuizQuestion } from "@/modules/core/types";
import { useQuizBuilder } from "@/modules/features/builder/useQuizBuilder";
import { useDraftAutosave } from "@/modules/features/builder/useDraftAutosave";
import { useStorageHealth } from "@/modules/features/builder/useStorageHealth";
import { createQuizDraft } from "@/modules/features/builder/quizFactory";
import { loadDraft as loadStoredDraft } from "@/modules/features/builder/quizDb";
import {
  hashForMaterial,
  materialIdFromHash,
} from "@/modules/features/builder/materialId";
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
import { useToast } from "@/modules/ui/primitives/Toast/toastContext";

type Props = {
  open: boolean;
  initial?: QuizDraft;
  stargaze?: boolean;
  onClose: () => void;
  onSave?: (draft: QuizDraft) => void;
};

/**
 * Resolve the draft for a `#/builder/<id>` address. An unknown id is still a
 * material: adopt it rather than silently swapping the address for another
 * one. Storage being unavailable keeps the address too, so the URL never
 * points at a draft the editor refuses to open.
 */
async function draftForMaterial(id: string): Promise<QuizDraft> {
  try {
    return (await loadStoredDraft(id)) ?? createQuizDraft(id);
  } catch {
    return createQuizDraft(id);
  }
}

/** Write an in-memory draft straight to a file. Returns false on failure. */
async function downloadDraftCopy(draft: QuizDraft): Promise<boolean> {
  try {
    downloadTextFile(await buildDraftFile(draft), draftFilename(draft));
    return true;
  } catch {
    return false;
  }
}

function storageAlertFor(
  probe: ReturnType<typeof useStorageHealth>["probe"],
  saveError: string | null,
) {
  if (probe && !probe.available) {
    return {
      kind: "unavailable" as const,
      title: "Saving is unavailable on this device.",
      detail: `${probe.reason ? `${probe.reason} ` : ""}Your work isn't being kept — download a copy before closing.`,
    };
  }
  if (saveError) {
    return {
      kind: "failed" as const,
      title: "Couldn't save your latest changes.",
      detail: `${saveError}. Download a copy to keep it.`,
    };
  }
  return null;
}

/**
 * The hash owns which material is open: `#/builder/<id>`. Opening the builder
 * without an id mints the current draft's id into the URL, and every shelf pick
 * rewrites it, so each material has its own address.
 */
function useMaterialRoute(
  open: boolean,
  builder: ReturnType<typeof useQuizBuilder>,
) {
  const builderRef = useRef(builder);
  const resolvingRoute = useRef(false);

  useEffect(() => {
    builderRef.current = builder;
  });

  const openMaterial = (id: string) => {
    resolvingRoute.current = true;
    void draftForMaterial(id).then((draft) => {
      builderRef.current.loadDraft(draft);
      resolvingRoute.current = false;
    });
  };
  // Effects read the latest loader without re-subscribing on every render.
  const openMaterialRef = useRef(openMaterial);
  openMaterialRef.current = openMaterial;

  useEffect(() => {
    if (!open) return;
    const requested = materialIdFromHash(window.location.hash);
    if (!requested) {
      window.history.replaceState(
        null,
        "",
        hashForMaterial(builderRef.current.draft.id),
      );
      return;
    }
    if (requested !== builderRef.current.draft.id) {
      openMaterialRef.current(requested);
    }
  }, [open]);

  // Keep the address on the draft that is actually open (new draft, shelf pick).
  useEffect(() => {
    if (!open || resolvingRoute.current) return;
    const target = hashForMaterial(builder.draft.id);
    if (window.location.hash !== target) {
      window.history.replaceState(null, "", target);
    }
  }, [open, builder.draft.id]);

  // A pasted link or back/forward that lands inside the builder.
  useEffect(() => {
    if (!open) return;
    const onHashChange = () => {
      const requested = materialIdFromHash(window.location.hash);
      if (!requested || requested === builderRef.current.draft.id) return;
      openMaterialRef.current(requested);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [open]);

  // The tab names the material being written, not the generic page.
  useEffect(() => {
    if (!open) return;
    const name = builder.draft.title.trim();
    document.title = name ? `${name} · Garden` : "Builder · Garden";
  }, [open, builder.draft.title]);
}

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

  // Autosave is the safety net, not a status feed. The status line only
  // appears while saving or when something failed — no permanent "saved"
  // chatter competing with the quiz title.
  const savedLabel = autosave.error ? "Not saved" : "";

  const { deleted, dismissDelete, undoDelete } = builder;
  const { toast, dismiss: dismissToast } = useToast();

  // Undo closes over the current draft, so its identity changes on every
  // keystroke. Keep the latest one in a ref — the toast action must stay
  // stable or the notification would be re-created while typing.
  const undoRef = useRef(undoDelete);
  // Deletion id → toast id. Retiring either side retires the other.
  const deletionToasts = useRef(new Map<string, string>());

  useEffect(() => {
    undoRef.current = undoDelete;
  });

  const handleUndo = (deleteId: string) => undoRef.current(deleteId);

  // One toast per removed slide, up to the stack's four slots. Undo restores
  // that specific slide; letting the toast expire makes the removal final.
  useEffect(() => {
    const live = new Set(deleted.map((d) => d.id));

    for (const [deleteId, toastId] of deletionToasts.current) {
      if (!live.has(deleteId)) {
        dismissToast(toastId);
        deletionToasts.current.delete(deleteId);
      }
    }

    for (const entry of deleted) {
      if (deletionToasts.current.has(entry.id)) continue;
      const toastId = toast({
        title: "Slide removed",
        description: entry.question.prompt.trim()
          ? `“${entry.question.prompt.trim()}” is out of the deck.`
          : "It is out of the deck — put it back?",
        tone: "warning",
        mascot: "shock",
        duration: 7000,
        action: { label: "Undo", onClick: () => handleUndo(entry.id) },
        onDismiss: () => dismissDelete(entry.id),
      });
      deletionToasts.current.set(entry.id, toastId);
    }
  }, [deleted, toast, dismissToast, handleUndo, dismissDelete]);

  // ── Material route ──────────────────────────────────────────────────
  // The hash owns which material is open: `#/builder/<id>`. Opening the
  // builder without an id mints the current draft's id into the URL, and every
  // shelf pick rewrites it, so each material has its own address.
  const builderRef = useRef(builder);
  const resolvingRoute = useRef(false);

  useEffect(() => {
    builderRef.current = builder;
  });

  const openMaterial = async (id: string) => {
    resolvingRoute.current = true;
    builderRef.current.loadDraft(await draftForMaterial(id));
    resolvingRoute.current = false;
  };

  useEffect(() => {
    if (!open) return;
    const requested = materialIdFromHash(window.location.hash);
    if (!requested) {
      window.history.replaceState(
        null,
        "",
        hashForMaterial(builderRef.current.draft.id),
      );
      return;
    }
    if (requested !== builderRef.current.draft.id) {
      void openMaterial(requested);
    }
  }, [open, openMaterial]);

  // Keep the address on the draft that is actually open (new draft, shelf pick).
  useEffect(() => {
    if (!open || resolvingRoute.current) return;
    const target = hashForMaterial(builder.draft.id);
    if (window.location.hash !== target) {
      window.history.replaceState(null, "", target);
    }
  }, [open, builder.draft.id]);

  // A pasted link or back/forward that lands inside the builder.
  useEffect(() => {
    if (!open) return;
    const onHashChange = () => {
      const requested = materialIdFromHash(window.location.hash);
      if (!requested || requested === builderRef.current.draft.id) return;
      void openMaterial(requested);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [open, openMaterial]);

  // The tab names the material being written, not the generic page.
  useEffect(() => {
    if (!open) return;
    const name = builder.draft.title.trim();
    document.title = name ? `${name} · Garden` : "Builder · Garden";
  }, [open, builder.draft.title]);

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
    // Nothing left to try if this fails — but never let it throw inside a
    // render path.
    if (await downloadDraftCopy(builder.draft)) markBackedUp();
    setDownloading(false);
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
            description={builder.draft.description}
            onDescriptionChange={builder.setDescription}
            previewing={previewing}
            onTogglePreview={() => setPreviewing((v) => !v)}
            onSave={handleSave}
            savedLabel={savedLabel}
            savedAt={autosave.savedAt}
            saving={autosave.saving}
            saveError={autosave.error}
            coverImageId={builder.draft.coverImageId}
            onCoverChange={builder.setCoverImageId}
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
            <div className="flex min-h-0 flex-1 flex-col">
              {!previewing && <ToolsSidebar onAdd={builder.addQuestion} />}
              {previewing ? (
                <BuilderPreview draft={builder.draft} />
              ) : builder.active ? (
                <QuestionCanvas
                  question={builder.active}
                  index={builder.activeIndex}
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
                onAddType={builder.addQuestion}
                stargaze={stargaze}
              />
            )}
          </div>
          <QuizLibraryDrawer
            open={libraryOpen}
            onClose={() => setLibraryOpen(false)}
            onOpenDraft={handleOpenDraft}
            activeDraftId={builder.draft.id}
            refreshKey={autosave.savedAt ?? 0}
            saveError={autosave.error}
          />
        </m.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
