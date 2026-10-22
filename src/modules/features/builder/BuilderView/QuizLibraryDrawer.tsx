import { useCallback, useEffect, useRef, useState } from "react";
import {
  DownloadSimple,
  Plant,
  Trash,
  UploadSimple,
} from "@phosphor-icons/react";
import { Drawer } from "@/modules/ui/primitives/Drawer/Drawer";
import type { QuizDraft } from "@/modules/core/types";
import {
  deleteDraft,
  listDraftSummaries,
  loadDraft,
  storageStatus,
  type DraftSummary,
  type StorageStatus,
} from "@/modules/features/builder/quizDb";
import {
  buildShelfExport,
  downloadTextFile,
  importShelf,
  markBackedUp,
  readLastBackupAt,
} from "@/modules/features/builder/quizTransfer";

type Props = {
  open: boolean;
  onClose: () => void;
  /** Handed the full draft when the learner picks one. */
  onOpenDraft: (draft: QuizDraft) => void;
  /** Bumped by the caller after a save so an open list stays current. */
  refreshKey?: number;
  /** Last autosave error, so a broken store is visible from the shelf too. */
  saveError?: string | null;
};

/** A backup older than this earns a nudge. */
const BACKUP_STALE_MS = 7 * 24 * 60 * 60 * 1000;

function backupLine(lastBackupAt: number | null, hasDrafts: boolean): string {
  if (!hasDrafts) return "Nothing to back up yet.";
  if (lastBackupAt === null) {
    return "Never backed up. A copy is the only thing that survives a cleared browser or a lost device.";
  }
  const age = Date.now() - lastBackupAt;
  if (age > BACKUP_STALE_MS) {
    return `Last backup ${relativeTime(lastBackupAt)} — worth a fresh copy.`;
  }
  return `Last backup ${relativeTime(lastBackupAt)}.`;
}

function relativeTime(timestamp: number): string {
  const minutes = Math.round((Date.now() - timestamp) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return new Date(timestamp).toLocaleDateString([], {
    month: "short",
    day: "numeric",
  });
}

/**
 * QuizLibraryDrawer — the learner's saved work.
 *
 * List, open, remove, and get it off the device: export is the only thing that
 * survives a cleared browser or a lost phone, so it sits at the top rather than
 * buried in a menu. Deletes take two steps and removal is never one click.
 */
export function QuizLibraryDrawer({
  open,
  onClose,
  onOpenDraft,
  refreshKey = 0,
  saveError = null,
}: Props) {
  // `null` = never read yet, so "reading…" is derived rather than a flag.
  const [drafts, setDrafts] = useState<DraftSummary[] | null>(null);
  const [status, setStatus] = useState<StorageStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [lastBackupAt, setLastBackupAt] = useState<number | null>(() =>
    readLastBackupAt(),
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const readSnapshot = useCallback(async () => {
    const [list, storage] = await Promise.all([
      listDraftSummaries(),
      storageStatus(),
    ]);
    return { list, storage };
  }, []);

  const messageFor = (err: unknown, fallback: string) =>
    err instanceof Error ? err.message : fallback;

  const applySnapshot = useCallback(
    (list: DraftSummary[], storage: StorageStatus) => {
      setDrafts(list);
      setStatus(storage);
    },
    [],
  );

  // Load whenever the drawer opens or the caller reports a save.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void (async () => {
      try {
        const { list, storage } = await readSnapshot();
        if (cancelled) return;
        applySnapshot(list, storage);
        // The backup timestamp can change while the drawer is mounted (an
        // emergency copy from the alert banner), so re-read it on every open.
        setLastBackupAt(readLastBackupAt());
        setError(null);
      } catch (err: unknown) {
        if (cancelled) return;
        setError(messageFor(err, "Could not read your saved quizzes."));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, refreshKey, readSnapshot, applySnapshot]);

  async function handleOpen(id: string) {
    setBusyId(id);
    try {
      const draft = await loadDraft(id);
      if (draft) onOpenDraft(draft);
      onClose();
    } catch (err) {
      setError(messageFor(err, "Could not open that quiz."));
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    setConfirmId(null);
    try {
      await deleteDraft(id);
      const { list, storage } = await readSnapshot();
      applySnapshot(list, storage);
      setNotice("Quiz deleted.");
    } catch (err) {
      setError(messageFor(err, "Could not remove that quiz."));
    } finally {
      setBusyId(null);
    }
  }

  async function handleExport() {
    try {
      downloadTextFile(await buildShelfExport());
      markBackedUp();
      setLastBackupAt(Date.now());
      setNotice("Exported every saved quiz to a file.");
      setError(null);
    } catch (err) {
      setError(messageFor(err, "Could not export your quizzes."));
    }
  }

  async function handleImportFile(file: File | undefined) {
    if (!file) return;
    try {
      const result = await importShelf(await file.text());
      const { list, storage } = await readSnapshot();
      applySnapshot(list, storage);
      setNotice(
        `Imported ${result.imported} ${result.imported === 1 ? "quiz" : "quizzes"}` +
          (result.skipped > 0
            ? ` · kept ${result.skipped} newer ${result.skipped === 1 ? "copy" : "copies"} already here`
            : ""),
      );
      setError(null);
    } catch (err) {
      setError(messageFor(err, "Could not import that file."));
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  const count = drafts?.length ?? 0;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="My quizzes"
      description={
        drafts === null
          ? "Reading your shelf…"
          : `${count} saved ${count === 1 ? "quiz" : "quizzes"} on this device`
      }
      closeLabel="Close my quizzes"
      elevated
      bodyClassName="px-5 py-5 sm:px-6"
      footer={
        <div className="flex flex-col gap-1.5">
          {saveError ? (
            <p className="text-[11px] font-medium leading-relaxed text-red-600">
              Last save failed: {saveError}
            </p>
          ) : null}
          <p className="text-[11px] leading-relaxed text-ink-500">
            {status
              ? status.persisted
                ? "Saved on this device and protected from cleanup."
                : "Saved on this device. The browser may clear it — export a copy to be safe."
              : "Checking this device's storage…"}
            {status && status.quotaMB > 0
              ? ` · ${status.usageMB.toFixed(1)} MB of ${Math.round(status.quotaMB)} MB used`
              : ""}
          </p>
          <p className="text-[11px] leading-relaxed text-ink-500">
            {backupLine(lastBackupAt, count > 0)}
          </p>
        </div>
      }
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        onChange={(e) => void handleImportFile(e.target.files?.[0])}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void handleExport()}
          disabled={count === 0}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-blush-200 bg-white px-3 text-[12px] font-medium text-ink-700 transition hover:bg-blush-50 active:scale-[0.98] disabled:opacity-40"
        >
          <DownloadSimple size={14} weight="bold" aria-hidden="true" />
          Export all
        </button>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-blush-200 bg-white px-3 text-[12px] font-medium text-ink-700 transition hover:bg-blush-50 active:scale-[0.98]"
        >
          <UploadSimple size={14} weight="bold" aria-hidden="true" />
          Import
        </button>
      </div>

      {error ? (
        <p role="alert" className="mb-4 text-[12px] text-red-600">
          {error}
        </p>
      ) : null}
      {notice && !error ? (
        <p className="mb-4 text-[12px] text-sage-800">{notice}</p>
      ) : null}

      {drafts !== null && count === 0 && !error ? (
        <div className="rounded-[20px] border border-dashed border-blush-200 bg-white px-6 py-12 text-center">
          <span className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-blush-50 text-sage-700 ring-1 ring-blush-200">
            <Plant size={20} weight="fill" />
          </span>
          <h3 className="mt-4 text-sm font-semibold tracking-[-0.01em] text-ink-900">
            Nothing saved yet
          </h3>
          <p className="mx-auto mt-1.5 max-w-[34ch] text-xs leading-relaxed text-ink-500">
            Keep editing and your quiz is saved automatically — it will show up
            here. You can also import a file you exported earlier.
          </p>
        </div>
      ) : null}

      {drafts && count > 0 ? (
        <ul className="flex flex-col gap-2.5">
          {drafts.map((draft) => {
            const label = draft.title.trim() || "Untitled garden quiz";
            const confirming = confirmId === draft.id;
            return (
              <li key={draft.id}>
                <article className="rounded-2xl border border-black/[0.06] bg-white p-3">
                  {confirming ? (
                    <div className="flex items-center gap-2">
                      <p className="min-w-0 flex-1 text-[12px] leading-snug text-ink-700">
                        Delete “{label}”? This can't be undone.
                      </p>
                      <button
                        type="button"
                        onClick={() => setConfirmId(null)}
                        className="inline-flex h-8 shrink-0 items-center rounded-xl border border-blush-200 px-3 text-[12px] font-medium text-ink-700 transition hover:bg-blush-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={busyId === draft.id}
                        onClick={() => void handleDelete(draft.id)}
                        className="inline-flex h-8 shrink-0 items-center rounded-xl bg-red-600 px-3 text-[12px] font-medium text-white transition hover:bg-red-700 disabled:opacity-40"
                      >
                        Delete
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-medium tracking-tight text-ink-900">
                          {label}
                        </h3>
                        <p className="mt-1 text-[11px] leading-none text-ink-500">
                          {draft.questionCount}{" "}
                          {draft.questionCount === 1 ? "slide" : "slides"} ·{" "}
                          {draft.readyCount}/{draft.questionCount} ready
                          {draft.hasImage ? " · has image" : ""}
                        </p>
                        <p className="mt-1 text-[11px] leading-none text-ink-300">
                          Edited {relativeTime(draft.updatedAt)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setConfirmId(draft.id)}
                        aria-label={`Delete ${label}`}
                        className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-ink-300 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash size={14} />
                      </button>
                      <button
                        type="button"
                        disabled={busyId === draft.id}
                        onClick={() => void handleOpen(draft.id)}
                        className="inline-flex h-8 shrink-0 items-center rounded-xl bg-sage-700 px-3 text-[12px] font-medium text-white transition hover:bg-sage-800 active:scale-[0.98] disabled:opacity-40"
                      >
                        Open
                      </button>
                    </div>
                  )}
                </article>
              </li>
            );
          })}
        </ul>
      ) : null}
    </Drawer>
  );
}
