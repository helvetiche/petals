import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import {
  ArrowRight,
  ArrowsLeftRight,
  CheckCircle,
  Clock,
  CloudArrowUp,
  DownloadSimple,
  HardDrive,
  ImageSquare,
  ListChecks,
  MagnifyingGlass,
  Plant,
  ShieldCheck,
  TextAa,
  Trash,
  UploadSimple,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { Drawer } from "@/modules/ui/primitives/Drawer/Drawer";
import { Mascot } from "@/modules/ui/primitives/Mascot";
import type { QuestionType, QuizDraft } from "@/modules/core/types";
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
  /** Draft currently open in the builder, marked on its shelf card. */
  activeDraftId?: string;
  /** Bumped by the caller after a save so an open list stays current. */
  refreshKey?: number;
  /** Last autosave error, so a broken store is visible from the shelf too. */
  saveError?: string | null;
};

type ShelfFilter = "all" | "in-progress" | "ready";

const TYPE_META: Array<{
  type: QuestionType;
  label: string;
  Icon: typeof ListChecks;
}> = [
  { type: "multiple-choice", label: "choice", Icon: ListChecks },
  { type: "identification", label: "identify", Icon: TextAa },
  { type: "true-false", label: "true or false", Icon: CheckCircle },
  { type: "matching", label: "match", Icon: ArrowsLeftRight },
];

/** A backup older than this earns a nudge. */
const BACKUP_STALE_MS = 7 * 24 * 60 * 60 * 1000;

function isReady(draft: DraftSummary): boolean {
  return draft.questionCount > 0 && draft.readyCount === draft.questionCount;
}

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

const FILTERS: Array<{ id: ShelfFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "in-progress", label: "In progress" },
  { id: "ready", label: "Ready" },
];

/**
 * QuizLibraryDrawer — the learner's shelf.
 *
 * The list is the product, so the drawer leads with shelf health (readiness,
 * marks, slide mix), keeps portability one tap away, then shows each quiz as a
 * small seed packet: what it covers, how complete it is, and where to pick it
 * back up. Deletes take two steps and removal is never one click.
 */
export function QuizLibraryDrawer({
  open,
  onClose,
  onOpenDraft,
  activeDraftId,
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
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ShelfFilter>("all");
  const [lastBackupAt, setLastBackupAt] = useState<number | null>(() =>
    readLastBackupAt(),
  );
  const fileInputRef = useRef<HTMLInputElement>(null);
  const reduce = useReducedMotion();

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
        setNotice(null);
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

  const stats = useMemo(() => {
    const list = drafts ?? [];
    const readyQuizzes = list.filter(isReady).length;
    const slides = list.reduce((sum, draft) => sum + draft.questionCount, 0);
    const readySlides = list.reduce((sum, draft) => sum + draft.readyCount, 0);
    const points = list.reduce((sum, draft) => sum + draft.totalPoints, 0);
    const images = list.reduce((sum, draft) => sum + draft.imageCount, 0);
    return {
      readyQuizzes,
      inProgress: list.length - readyQuizzes,
      slides,
      readySlides,
      points,
      images,
      percent: slides > 0 ? Math.round((readySlides / slides) * 100) : 0,
    };
  }, [drafts]);

  const visible = useMemo(() => {
    const list = drafts ?? [];
    const term = query.trim().toLowerCase();
    return list.filter((draft) => {
      if (filter === "ready" && !isReady(draft)) return false;
      if (filter === "in-progress" && isReady(draft)) return false;
      if (!term) return true;
      return (
        draft.title.toLowerCase().includes(term) ||
        draft.preview.toLowerCase().includes(term)
      );
    });
  }, [drafts, filter, query]);

  const filterCount: Record<ShelfFilter, number> = {
    all: count,
    "in-progress": stats.inProgress,
    ready: stats.readyQuizzes,
  };

  const usagePercent =
    status && status.quotaMB > 0
      ? Math.min(100, (status.usageMB / status.quotaMB) * 100)
      : 0;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="My quizzes"
      description={
        drafts === null
          ? "Reading your shelf…"
          : count === 0
            ? "Nothing saved on this device yet"
            : `${count} saved ${count === 1 ? "quiz" : "quizzes"} · ${stats.slides} ${
                stats.slides === 1 ? "slide" : "slides"
              }`
      }
      closeLabel="Close my quizzes"
      elevated
      className="sm:w-[min(94vw,880px)] sm:max-w-[880px]"
      bodyClassName="px-4 py-4 sm:px-6 sm:py-5"
      footer={
        <div className="flex flex-col gap-2">
          {saveError ? (
            <p className="flex items-start gap-1.5 text-[11px] font-medium leading-relaxed text-red-500">
              <WarningCircle
                size={13}
                weight="fill"
                aria-hidden="true"
                className="mt-0.5 shrink-0"
              />
              Last save failed: {saveError}
            </p>
          ) : null}
          <div className="rounded-xl border border-blush-100 bg-blush-50/60 px-3 py-2.5">
            <div className="flex items-center gap-2 text-[11px] font-medium text-ink-700">
              <HardDrive
                size={13}
                weight="bold"
                aria-hidden="true"
                className="shrink-0 text-ink-500"
              />
              <span className="min-w-0 flex-1 truncate">
                {status
                  ? status.persisted
                    ? "Protected on this device"
                    : "Stored on this device"
                  : "Checking this device…"}
              </span>
              {status && status.quotaMB > 0 ? (
                <span className="shrink-0 text-[10.5px] font-normal tabular-nums text-ink-300">
                  {status.usageMB.toFixed(1)} / {Math.round(status.quotaMB)} MB
                </span>
              ) : null}
            </div>
            {status && status.quotaMB > 0 ? (
              <div
                className="mt-2 h-1 overflow-hidden rounded-full bg-blush-100"
                aria-hidden="true"
              >
                <div
                  className="h-full rounded-full bg-sage-400"
                  style={{ width: `${Math.max(2, usagePercent)}%` }}
                />
              </div>
            ) : null}
            <p className="mt-2 flex items-start gap-2 text-[10.5px] leading-relaxed text-ink-500">
              <ShieldCheck
                size={12}
                weight="bold"
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-sage-600"
              />
              <span>
                {status?.persisted
                  ? "The browser won't clear it without asking."
                  : "The browser may clear it when space runs out."}
              </span>
            </p>
            <p className="mt-1 flex items-start gap-2 text-[10.5px] leading-relaxed text-ink-500">
              <CloudArrowUp
                size={12}
                weight="bold"
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-sage-600"
              />
              <span>{backupLine(lastBackupAt, count > 0)}</span>
            </p>
          </div>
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

      {error ? (
        <div
          role="alert"
          className="mb-3 flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-[11.5px] leading-snug text-red-500"
        >
          <WarningCircle
            size={14}
            weight="fill"
            aria-hidden="true"
            className="mt-0.5 shrink-0"
          />
          <span>{error}</span>
        </div>
      ) : null}
      {notice && !error ? (
        <div
          role="status"
          className="mb-3 flex items-start gap-2 rounded-xl border border-sage-200 bg-sage-50 px-3 py-2 text-[11.5px] leading-snug text-sage-800"
        >
          <CheckCircle
            size={14}
            weight="fill"
            aria-hidden="true"
            className="mt-0.5 shrink-0"
          />
          <span>{notice}</span>
        </div>
      ) : null}

      {drafts === null ? (
        <div className="space-y-3" aria-hidden="true">
          <div className="h-[112px] animate-pulse rounded-[20px] bg-blush-50 motion-reduce:animate-none" />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="h-[190px] animate-pulse rounded-2xl bg-blush-50 motion-reduce:animate-none" />
            <div className="h-[190px] animate-pulse rounded-2xl bg-blush-50 motion-reduce:animate-none" />
          </div>
          <p role="status" className="sr-only">
            Reading your shelf…
          </p>
        </div>
      ) : null}

      {drafts && count > 0 ? (
        <>
          {/* Shelf health — the drawer's one dashboard moment. */}
          <section
            aria-label="Shelf overview"
            className="relative overflow-hidden rounded-[20px] border border-blush-200 bg-blush-50/60 px-4 py-4 sm:px-5"
          >
            <div className="flex items-center gap-3 sm:gap-4">
              <span className="shrink-0">
                <Mascot expression="shelf-happy" width={76} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-300">
                  Shelf health
                </p>
                <p className="mt-0.5 truncate text-[15px] font-semibold tracking-[-0.01em] text-ink-900">
                  {stats.readySlides} of {stats.slides} slides exam-ready
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-ink-500">
                  {stats.readyQuizzes}{" "}
                  {stats.readyQuizzes === 1 ? "quiz" : "quizzes"} ready ·{" "}
                  {stats.points} pts · {stats.images}{" "}
                  {stats.images === 1 ? "picture" : "pictures"}
                </p>
                <div
                  className="mt-2 h-1.5 overflow-hidden rounded-full bg-blush-200"
                  aria-hidden="true"
                >
                  <div
                    className="h-full rounded-full bg-sage-500 transition-[width] duration-500"
                    style={{ width: `${stats.percent}%` }}
                  />
                </div>
              </div>
              <div
                aria-hidden="true"
                className="relative hidden size-[68px] shrink-0 rounded-full sm:block"
                style={{
                  background: `conic-gradient(var(--color-sage-500) ${stats.percent}%, var(--color-blush-200) 0)`,
                }}
              >
                <div className="absolute inset-[6px] flex items-center justify-center rounded-full bg-white">
                  <span className="text-[15px] font-semibold tabular-nums tracking-tight text-ink-900">
                    {stats.percent}%
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Search + portability. */}
          <div className="mt-4">
            <label className="relative block">
              <span className="sr-only">Search saved quizzes</span>
              <MagnifyingGlass
                size={14}
                weight="bold"
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-300"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search titles and prompts…"
                className="h-9 w-full rounded-xl border border-blush-200 bg-white pl-9 pr-9 text-[12px] text-ink-900 placeholder:text-ink-300 focus:border-sage-300 focus:outline-none focus:ring-2 focus:ring-sage-200/70 [&::-webkit-search-cancel-button]:hidden"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-ink-300 transition hover:bg-blush-50 hover:text-ink-700"
                >
                  <X size={11} weight="bold" />
                </button>
              ) : null}
            </label>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {FILTERS.map((option) => {
              const selected = filter === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setFilter(option.id)}
                  aria-pressed={selected}
                  className={cn(
                    "inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium transition active:scale-[0.98]",
                    selected
                      ? "bg-sage-800 text-white"
                      : "border border-blush-200 bg-white text-ink-500 hover:bg-blush-50 hover:text-ink-900",
                  )}
                >
                  {option.label}
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold tabular-nums",
                      selected
                        ? "bg-white/20 text-white"
                        : "bg-blush-50 text-ink-500",
                    )}
                  >
                    {filterCount[option.id]}
                  </span>
                </button>
              );
            })}
            <div className="ml-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => void handleExport()}
                disabled={count === 0}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-blush-200 bg-white px-2.5 text-[11px] font-medium text-ink-700 transition hover:bg-blush-50 active:scale-[0.98] disabled:opacity-40"
              >
                <DownloadSimple size={13} weight="bold" aria-hidden="true" />
                Export all
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-blush-200 bg-white px-2.5 text-[11px] font-medium text-ink-700 transition hover:bg-blush-50 active:scale-[0.98]"
              >
                <UploadSimple size={13} weight="bold" aria-hidden="true" />
                Import
              </button>
            </div>
          </div>

          {visible.length === 0 ? (
            <div className="mt-3 rounded-2xl border border-dashed border-blush-200 bg-white px-6 py-10 text-center">
              <span className="mx-auto flex size-10 items-center justify-center rounded-2xl bg-blush-50 text-ink-300 ring-1 ring-blush-200">
                <MagnifyingGlass size={18} weight="bold" />
              </span>
              <h3 className="mt-3 text-[13px] font-semibold text-ink-900">
                {query.trim()
                  ? `No matches for “${query.trim()}”`
                  : filter === "ready"
                    ? "Nothing exam-ready yet"
                    : "Every quiz is already ready"}
              </h3>
              <p className="mx-auto mt-1 max-w-[38ch] text-[11.5px] leading-relaxed text-ink-500">
                {query.trim()
                  ? "Try a shorter title, a word from the prompt, or clear the filters."
                  : "Clear the filter to see the rest of your shelf."}
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setFilter("all");
                }}
                className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-lg border border-blush-200 bg-white px-3 text-[11px] font-medium text-ink-700 transition hover:bg-blush-50 active:scale-[0.98]"
              >
                Show all quizzes
              </button>
            </div>
          ) : (
            <ul
              aria-label="Saved quizzes"
              className="mt-3 grid gap-3 md:grid-cols-2"
            >
              <AnimatePresence initial={false}>
                {visible.map((draft, index) => {
                  const label = draft.title.trim() || "Untitled garden quiz";
                  const confirming = confirmId === draft.id;
                  const active = activeDraftId === draft.id;
                  const ready = isReady(draft);
                  const percent =
                    draft.questionCount > 0
                      ? Math.round(
                          (draft.readyCount / draft.questionCount) * 100,
                        )
                      : 0;
                  const types = TYPE_META.filter(
                    ({ type }) => draft.typeCounts[type] > 0,
                  );

                  return (
                    <m.li
                      key={draft.id}
                      layout
                      initial={reduce ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98 }
                      }
                      transition={
                        reduce
                          ? { duration: 0 }
                          : {
                              duration: 0.24,
                              delay: Math.min(index, 5) * 0.04,
                              ease: [0.16, 1, 0.3, 1],
                            }
                      }
                    >
                      <article
                        className={cn(
                          "group flex h-full flex-col rounded-2xl border bg-white p-3.5 transition",
                          active
                            ? "border-sage-300 ring-1 ring-sage-200"
                            : "border-black/[0.06] hover:border-blush-300 hover:shadow-[0_12px_28px_-22px_rgba(26,30,29,0.4)]",
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1">
                            {types.length > 0 ? (
                              types.map(({ type, label: typeLabel, Icon }) => (
                                <span
                                  key={type}
                                  title={`${draft.typeCounts[type]} ${typeLabel}`}
                                  aria-label={`${draft.typeCounts[type]} ${typeLabel}`}
                                  className="inline-flex h-6 items-center gap-1 rounded-md border border-blush-100 bg-blush-50/70 px-1.5 text-[10px] font-medium tabular-nums text-ink-500"
                                >
                                  <Icon
                                    size={11}
                                    weight="bold"
                                    aria-hidden="true"
                                  />
                                  {draft.typeCounts[type]}
                                </span>
                              ))
                            ) : (
                              <span className="inline-flex h-6 items-center gap-1 rounded-md border border-dashed border-blush-200 px-1.5 text-[10px] font-medium text-ink-300">
                                <Plant size={11} aria-hidden="true" />
                                Empty
                              </span>
                            )}
                          </div>
                          {active ? (
                            <span className="inline-flex h-5 shrink-0 items-center gap-1 rounded-full bg-sage-800 px-2 text-[9px] font-semibold uppercase tracking-[0.05em] text-white">
                              <span
                                aria-hidden="true"
                                className="size-1.5 rounded-full bg-sage-300"
                              />
                              Editing
                            </span>
                          ) : ready ? (
                            <span className="inline-flex h-5 shrink-0 items-center gap-1 rounded-full bg-sage-100 px-2 text-[9px] font-semibold uppercase tracking-[0.05em] text-sage-800">
                              <CheckCircle
                                size={10}
                                weight="fill"
                                aria-hidden="true"
                              />
                              Ready
                            </span>
                          ) : (
                            <span className="inline-flex h-5 shrink-0 items-center rounded-full border border-blush-200 bg-blush-50 px-2 text-[9px] font-semibold uppercase tracking-[0.05em] text-ink-500">
                              Draft
                            </span>
                          )}
                        </div>

                        <h3 className="mt-2.5 line-clamp-1 text-[13.5px] font-semibold tracking-[-0.01em] text-ink-900">
                          {label}
                        </h3>
                        <p className="mt-1 line-clamp-2 min-h-[2.5em] text-[11px] leading-relaxed text-ink-500">
                          {draft.preview ||
                            "No prompt yet — open it and plant the first slide."}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10.5px] text-ink-500">
                          <span className="inline-flex items-center gap-1">
                            <ListChecks
                              size={11}
                              weight="bold"
                              aria-hidden="true"
                              className="text-ink-300"
                            />
                            {draft.questionCount}{" "}
                            {draft.questionCount === 1 ? "slide" : "slides"}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <CheckCircle
                              size={11}
                              weight="bold"
                              aria-hidden="true"
                              className="text-ink-300"
                            />
                            {draft.totalPoints} pts
                          </span>
                          {draft.imageCount > 0 ? (
                            <span className="inline-flex items-center gap-1">
                              <ImageSquare
                                size={11}
                                weight="bold"
                                aria-hidden="true"
                                className="text-ink-300"
                              />
                              {draft.imageCount}
                            </span>
                          ) : null}
                          <span className="ml-auto inline-flex items-center gap-1 text-ink-300">
                            <Clock size={11} aria-hidden="true" />
                            {relativeTime(draft.updatedAt)}
                          </span>
                        </div>

                        <div className="mt-2.5">
                          <div className="flex items-center justify-between text-[10px] font-medium text-ink-500">
                            <span>
                              {draft.readyCount}/{draft.questionCount} ready
                            </span>
                            <span className="tabular-nums text-ink-300">
                              {percent}%
                            </span>
                          </div>
                          <div
                            className="mt-1 h-1 overflow-hidden rounded-full bg-blush-100"
                            aria-hidden="true"
                          >
                            <div
                              className={cn(
                                "h-full rounded-full",
                                ready ? "bg-sage-500" : "bg-sage-400",
                              )}
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>

                        {confirming ? (
                          <div className="mt-auto pt-3">
                            <div className="rounded-lg border border-red-500/25 bg-red-500/[0.07] p-2">
                              <p className="flex items-start gap-1.5 text-[10.5px] leading-snug text-red-500">
                                <WarningCircle
                                  size={12}
                                  weight="fill"
                                  aria-hidden="true"
                                  className="mt-0.5 shrink-0"
                                />
                                Delete this quiz and its images? This can&apos;t
                                be undone.
                              </p>
                              <div className="mt-1.5 flex gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setConfirmId(null)}
                                  className="inline-flex h-7 flex-1 items-center justify-center rounded-md border border-blush-200 bg-white text-[10.5px] font-medium text-ink-700 transition hover:bg-blush-50"
                                >
                                  Keep
                                </button>
                                <button
                                  type="button"
                                  disabled={busyId === draft.id}
                                  onClick={() => void handleDelete(draft.id)}
                                  className="inline-flex h-7 flex-1 items-center justify-center rounded-md bg-red-600 text-[10.5px] font-semibold text-white transition hover:bg-red-700 disabled:opacity-40"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="mt-auto flex items-center gap-1.5 pt-3">
                            <button
                              type="button"
                              disabled={busyId === draft.id}
                              onClick={() => void handleOpen(draft.id)}
                              className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg bg-sage-800 px-2 text-[11px] font-semibold text-white transition hover:bg-sage-900 active:scale-[0.98] disabled:opacity-40"
                            >
                              {active
                                ? "Resume"
                                : ready
                                  ? "Review"
                                  : "Continue"}
                              <ArrowRight size={12} weight="bold" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmId(draft.id)}
                              aria-label={`Delete ${label}`}
                              className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-ink-300 transition hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash size={14} />
                            </button>
                          </div>
                        )}
                      </article>
                    </m.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          )}
        </>
      ) : null}

      {drafts !== null && count === 0 && !error ? (
        <div className="rounded-[20px] border border-dashed border-blush-200 bg-white px-6 py-8 text-center sm:py-10">
          <Mascot expression="sleeping" width={118} glow className="mx-auto" />
          <h3 className="mt-2 text-sm font-semibold tracking-[-0.01em] text-ink-900">
            The shelf is still bare
          </h3>
          <p className="mx-auto mt-1.5 max-w-[38ch] text-[12px] leading-relaxed text-ink-500">
            Your quizzes save here automatically as you build. You can also
            bring back a backup you exported earlier.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-sage-800 px-3.5 text-[12px] font-semibold text-white transition hover:bg-sage-900 active:scale-[0.98]"
            >
              <UploadSimple size={14} weight="bold" aria-hidden="true" />
              Import a backup
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-blush-200 bg-white px-3.5 text-[12px] font-medium text-ink-700 transition hover:bg-blush-50 active:scale-[0.98]"
            >
              Back to builder
            </button>
          </div>
        </div>
      ) : null}
    </Drawer>
  );
}
