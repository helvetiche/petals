import { useEffect, useRef, useState } from "react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import {
  CaretDown,
  Check,
  CheckCircle,
  Clock,
  CloudCheck,
  FunnelSimple,
  Hammer,
  HardDrive,
  ImageSquare,
  MagnifyingGlass,
  PencilLine,
  PencilSimple,
  Trash,
  UploadSimple,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { useAssetUrl } from "@/modules/features/builder/assetUrls";
import { Drawer } from "@/modules/ui/primitives/Drawer/Drawer";
import { Mascot } from "@/modules/ui/primitives/Mascot";
import { usePopoverDismiss } from "@/modules/hooks/usePopoverDismiss";
import { useToast } from "@/modules/ui/primitives/Toast/toastContext";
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
  importShelf,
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

function messageFor(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

async function readSnapshot(): Promise<{
  list: DraftSummary[];
  storage: StorageStatus;
}> {
  const [list, storage] = await Promise.all([
    listDraftSummaries(),
    storageStatus(),
  ]);
  return { list, storage };
}

type ShelfStatus = "editing" | "cloud" | "saved" | "draft";

/** Status reads as icon + word, not a coloured pill. */
const STATUS_META: Record<
  ShelfStatus,
  { label: string; icon: typeof CheckCircle; tone: string }
> = {
  editing: {
    label: "Editing",
    icon: PencilSimple,
    tone: "text-sage-700",
  },
  cloud: {
    label: "Saved on Cloud",
    icon: CloudCheck,
    tone: "text-sage-700",
  },
  saved: {
    label: "Saved",
    icon: CheckCircle,
    tone: "text-sage-700",
  },
  draft: {
    label: "Draft",
    icon: PencilLine,
    tone: "text-orange-600",
  },
};

/** The quiz cover as a square anchor, with a quiet placeholder until one exists. */
function DraftCover({ imageId }: { imageId: string }) {
  const url = useAssetUrl(imageId);
  return (
    <div className="aspect-square w-24 shrink-0 overflow-hidden rounded-xl border-2 border-dashed border-sage-300 bg-blush-100 sm:w-28">
      {url ? (
        <img
          src={url}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          draggable={false}
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-ink-300">
          <ImageSquare size={22} weight="regular" aria-hidden="true" />
        </span>
      )}
    </div>
  );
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
 * Uses the page-header language from Garden / My Shelf so opening it feels like
 * visiting a page, not a utility panel. The list is the product: search and
 * readiness filters keep portability one tap away, then each quiz reads as a
 * small seed packet — what it covers, how complete it is, and where to pick it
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
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ShelfFilter>("all");
  const [lastBackupAt, setLastBackupAt] = useState<number | null>(() =>
    readLastBackupAt(),
  );
  const fileInputRef = useRef<HTMLInputElement>(null);
  const reduce = useReducedMotion();
  const { toast } = useToast();

  const notifyError = (title: string, err: unknown, fallback: string) => {
    toast({
      title,
      description: messageFor(err, fallback),
      tone: "error",
      mascot: "sad",
      duration: 8000,
    });
  };

  const notifySuccess = (title: string, description?: string) => {
    toast({
      title,
      description,
      tone: "success",
      mascot: "thumbs-up",
      duration: 6000,
    });
  };

  // Load whenever the drawer opens or the caller reports a save.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void (async () => {
      try {
        const { list, storage } = await readSnapshot();
        if (cancelled) return;
        setDrafts(list);
        setStatus(storage);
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
  }, [open, refreshKey]);

  const handleOpen = async (id: string) => {
    setBusyId(id);
    try {
      const draft = await loadDraft(id);
      if (draft) onOpenDraft(draft);
      onClose();
    } catch (err) {
      notifyError("Couldn't open that quiz", err, "Could not open that quiz.");
    }
    setBusyId(null);
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    setConfirmId(null);
    try {
      await deleteDraft(id);
      const { list, storage } = await readSnapshot();
      setDrafts(list);
      setStatus(storage);
      notifySuccess("Quiz deleted", "It is off your shelf.");
    } catch (err) {
      notifyError(
        "Couldn't remove that quiz",
        err,
        "Could not remove that quiz.",
      );
    }
    setBusyId(null);
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const result = await importShelf(await file.text());
      const { list, storage } = await readSnapshot();
      setDrafts(list);
      setStatus(storage);
      notifySuccess(
        "Backup imported",
        `Imported ${result.imported} ${result.imported === 1 ? "quiz" : "quizzes"}` +
          (result.skipped > 0
            ? ` · kept ${result.skipped} newer ${result.skipped === 1 ? "copy" : "copies"} already here`
            : ""),
      );
    } catch (err) {
      notifyError(
        "Couldn't import that file",
        err,
        "Could not import that file.",
      );
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const count = drafts?.length ?? 0;
  const list = drafts ?? [];
  const readyCount = list.filter(isReady).length;
  const shelfCounts = {
    all: list.length,
    ready: readyCount,
    inProgress: list.length - readyCount,
  };
  const filterCount: Record<ShelfFilter, number> = {
    all: shelfCounts.all,
    "in-progress": shelfCounts.inProgress,
    ready: shelfCounts.ready,
  };
  const term = query.trim().toLowerCase();
  const visible = list.filter((draft) => {
    if (filter === "ready" && !isReady(draft)) return false;
    if (filter === "in-progress" && isReady(draft)) return false;
    if (!term) return true;
    return (
      draft.title.toLowerCase().includes(term) ||
      draft.preview.toLowerCase().includes(term)
    );
  });

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="My quizzes"
      description="Your saved quizzes — pick up where you left off."
      headerVariant="page"
      mascot={
        <>
          <span className="block sm:hidden">
            <Mascot expression="shelf-happy" width={52} glow />
          </span>
          <span className="hidden sm:block">
            <Mascot expression="shelf-happy" width={80} glow />
          </span>
        </>
      }
      closeLabel="Close my quizzes"
      elevated
      className="sm:w-[min(94vw,880px)] sm:max-w-[880px]"
      bodyClassName="px-4 py-4 sm:px-6 sm:py-5"
      footer={
        <ShelfFooter
          saveError={saveError}
          status={status}
          lastBackupAt={lastBackupAt}
          count={count}
        />
      }
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        aria-label="Import saved quizzes"
        className="sr-only"
        onChange={(e) => void handleImportFile(e.target.files?.[0])}
      />

      {error ? <ShelfError message={error} /> : null}
      {drafts === null ? <ShelfLoading /> : null}

      {drafts !== null ? (
        <>
          {count > 0 ? (
            <ShelfToolbar
              query={query}
              filter={filter}
              filterCount={filterCount}
              onQueryChange={setQuery}
              onFilterChange={setFilter}
            />
          ) : null}

          {count > 0 && visible.length === 0 ? (
            <ShelfEmptyMatch
              query={query}
              filter={filter}
              onClear={() => {
                setQuery("");
                setFilter("all");
              }}
            />
          ) : null}

          {/* Kept mounted so removing the last card still runs its exit
              animation instead of unmounting with AnimatePresence. */}
          <ul
            aria-label="Saved quizzes"
            className={cn(
              "grid gap-3 md:grid-cols-2",
              visible.length > 0 && "mt-3",
            )}
          >
            <AnimatePresence initial={false}>
              {visible.map((draft, index) => (
                <ShelfCard
                  key={draft.id}
                  draft={draft}
                  index={index}
                  active={activeDraftId === draft.id}
                  confirming={confirmId === draft.id}
                  busy={busyId === draft.id}
                  lastBackupAt={lastBackupAt}
                  reduce={reduce ?? false}
                  onOpen={() => void handleOpen(draft.id)}
                  onDelete={() => void handleDelete(draft.id)}
                  onConfirm={() => setConfirmId(draft.id)}
                  onCancelConfirm={() => setConfirmId(null)}
                />
              ))}
            </AnimatePresence>
          </ul>
        </>
      ) : null}

      {drafts !== null && count === 0 && !error ? (
        <ShelfEmpty
          onImport={() => fileInputRef.current?.click()}
          onClose={onClose}
        />
      ) : null}
    </Drawer>
  );
}

function ShelfFooter({
  saveError,
  status,
  lastBackupAt,
  count,
}: {
  saveError: string | null;
  status: StorageStatus | null;
  lastBackupAt: number | null;
  count: number;
}) {
  return (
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
      <div className="px-1">
        <div className="flex items-center gap-2 text-[10.5px] text-ink-500">
          <HardDrive
            size={12}
            weight="bold"
            aria-hidden="true"
            className="shrink-0"
          />
          <span className="min-w-0 flex-1 truncate">
            {status
              ? status.persisted
                ? "Protected on this device"
                : "Stored on this device"
              : "Checking this device…"}
          </span>
          {status && status.quotaMB > 0 ? (
            <span className="shrink-0 tabular-nums text-ink-300">
              {status.usageMB.toFixed(1)} / {Math.round(status.quotaMB)} MB
            </span>
          ) : null}
        </div>
        <p className="mt-1 text-[10px] leading-relaxed text-ink-300">
          {backupLine(lastBackupAt, count > 0)}
        </p>
      </div>
    </div>
  );
}

function ShelfError({ message }: { message: string }) {
  return (
    <div
      role="alert"
      style={{
        backgroundColor:
          "color-mix(in srgb, var(--color-red-500, #ef4444) 10%, var(--card))",
      }}
      className="mb-3 flex items-start gap-2 rounded-xl border border-red-500/25 px-3 py-2 text-[11.5px] leading-snug text-red-500"
    >
      <WarningCircle
        size={14}
        weight="fill"
        aria-hidden="true"
        className="mt-0.5 shrink-0"
      />
      <span>{message}</span>
    </div>
  );
}

function ShelfLoading() {
  return (
    <div className="space-y-3" aria-hidden="true">
      <div className="h-9 animate-pulse rounded-xl bg-blush-50 motion-reduce:animate-none" />
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="h-[190px] animate-pulse rounded-2xl bg-blush-50 motion-reduce:animate-none" />
        <div className="h-[190px] animate-pulse rounded-2xl bg-blush-50 motion-reduce:animate-none" />
      </div>
      <p role="status" className="sr-only">
        Reading your shelf…
      </p>
    </div>
  );
}

function ShelfToolbar({
  query,
  filter,
  filterCount,
  onQueryChange,
  onFilterChange,
}: {
  query: string;
  filter: ShelfFilter;
  filterCount: Record<ShelfFilter, number>;
  onQueryChange: (value: string) => void;
  onFilterChange: (value: ShelfFilter) => void;
}) {
  const [open, setOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  usePopoverDismiss({ open, onClose: () => setOpen(false), ref: filterRef });
  const activeFilter = FILTERS.find((option) => option.id === filter);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <label className="relative block min-w-[180px] flex-1">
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
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search titles and prompts…"
          className="h-9 w-full rounded-xl border border-blush-200 bg-white pl-9 pr-9 text-[12px] text-ink-900 placeholder:text-ink-300 focus:border-sage-300 focus:outline-none focus:ring-2 focus:ring-sage-200/70 [&::-webkit-search-cancel-button]:hidden"
        />
        {query ? (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-ink-300 transition hover:bg-blush-50 hover:text-ink-700"
          >
            <X size={11} weight="bold" />
          </button>
        ) : null}
      </label>

      <div ref={filterRef} className="relative ml-auto">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-haspopup="menu"
          aria-controls="shelf-filter-menu"
          className={cn(
            "inline-flex h-9 items-center gap-1.5 rounded-xl border bg-white px-2.5 text-[11px] font-medium transition active:scale-[0.98]",
            open || filter !== "all"
              ? "border-sage-300 text-ink-900"
              : "border-blush-200 text-ink-500 hover:bg-blush-50 hover:text-ink-900",
          )}
        >
          <FunnelSimple size={13} weight="bold" aria-hidden="true" />
          {filter === "all" ? "Filter" : activeFilter?.label}
          {filter !== "all" ? (
            <span className="rounded-full bg-sage-800 px-1.5 py-0.5 text-[9.5px] font-semibold tabular-nums text-white">
              {filterCount[filter]}
            </span>
          ) : null}
          <CaretDown
            size={10}
            weight="bold"
            aria-hidden="true"
            className={cn(
              "transition-transform",
              open ? "rotate-180" : "rotate-0",
            )}
          />
        </button>

        <AnimatePresence>
          {open ? (
            <m.div
              initial={{ opacity: 0, y: -4, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.97 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="absolute right-0 top-full z-50 mt-1.5 w-52 origin-top-right"
            >
              <div
                id="shelf-filter-menu"
                role="menu"
                aria-label="Filter saved quizzes"
                className="rounded-xl border border-blush-200 bg-white p-1 shadow-[0_16px_40px_-16px_rgba(26,30,29,0.35)]"
              >
                {FILTERS.map((option) => {
                  const selected = filter === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={selected}
                      onClick={() => {
                        onFilterChange(option.id);
                        setOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[12px] transition",
                        selected
                          ? "bg-sage-800 font-medium text-white"
                          : "text-ink-500 hover:bg-blush-50 hover:text-ink-900",
                      )}
                    >
                      <span className="min-w-0 flex-1">{option.label}</span>
                      <span
                        className={cn(
                          "text-[10px] font-semibold tabular-nums",
                          selected ? "text-white/70" : "text-ink-300",
                        )}
                      >
                        {filterCount[option.id]}
                      </span>
                      {selected ? (
                        <Check size={12} weight="bold" aria-hidden="true" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </m.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}

function ShelfEmptyMatch({
  query,
  filter,
  onClear,
}: {
  query: string;
  filter: ShelfFilter;
  onClear: () => void;
}) {
  return (
    <div
      style={{
        backgroundColor:
          "color-mix(in srgb, var(--color-sage-500, #8fa98b) 6%, var(--card))",
      }}
      className="mt-3 rounded-2xl border border-dashed border-blush-200 px-6 py-10 text-center"
    >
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
        onClick={onClear}
        className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-lg bg-white px-3 text-[11px] font-semibold text-ink-900 ring-1 ring-blush-200 transition hover:bg-blush-50 active:scale-[0.98]"
      >
        Show all quizzes
      </button>
    </div>
  );
}

function ShelfEmpty({
  onImport,
  onClose,
}: {
  onImport: () => void;
  onClose: () => void;
}) {
  return (
    <div
      style={{
        backgroundColor:
          "color-mix(in srgb, var(--color-sage-500, #8fa98b) 6%, var(--card))",
      }}
      className="rounded-[20px] border border-dashed border-blush-200 px-6 py-8 text-center sm:py-10"
    >
      <Mascot expression="sleeping" width={118} glow className="mx-auto" />
      <h3 className="mt-2 text-sm font-semibold tracking-[-0.01em] text-ink-900">
        The shelf is still bare
      </h3>
      <p className="mx-auto mt-1.5 max-w-[38ch] text-[12px] leading-relaxed text-ink-500">
        Your quizzes save here automatically as you build. You can also bring
        back a backup you exported earlier.
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={onImport}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white px-3.5 text-[12px] font-semibold text-ink-900 ring-1 ring-blush-200 transition hover:bg-blush-50 active:scale-[0.98]"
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
  );
}

type ShelfCardProps = {
  draft: DraftSummary;
  index: number;
  active: boolean;
  confirming: boolean;
  busy: boolean;
  lastBackupAt: number | null;
  reduce: boolean;
  onOpen: () => void;
  onDelete: () => void;
  onConfirm: () => void;
  onCancelConfirm: () => void;
};

function ShelfCard({
  draft,
  index,
  active,
  confirming,
  busy,
  lastBackupAt,
  reduce,
  onOpen,
  onDelete,
  onConfirm,
  onCancelConfirm,
}: ShelfCardProps) {
  const { label, ready, titleId, StatusIcon, statusLabel, statusTone, blurb } =
    summarizeCard(draft, active, lastBackupAt);

  return (
    <m.li
      layout
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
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
        aria-labelledby={titleId}
        aria-current={active ? "true" : undefined}
        className="shelf-card group flex h-full flex-col rounded-2xl bg-white p-3.5 text-ink-900 transition"
      >
        <div className="flex items-start gap-3">
          <DraftCover imageId={draft.coverImageId} />
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex min-w-0 items-center gap-1 text-[9.5px] font-semibold uppercase tracking-[0.06em] text-ink-500">
                <StatusIcon
                  size={11}
                  weight="bold"
                  aria-hidden="true"
                  className={cn("shrink-0", statusTone)}
                />
                <span className="truncate">{statusLabel}</span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 text-[10px] text-ink-300">
                <Clock size={10} aria-hidden="true" />
                {relativeTime(draft.updatedAt)}
              </span>
            </div>

            <h3
              id={titleId}
              className="mt-1 line-clamp-1 text-[13.5px] font-semibold tracking-[-0.01em] text-ink-900"
            >
              {label}
            </h3>
            <p className="mt-0.5 line-clamp-2 min-h-[2.5em] text-[11px] leading-relaxed text-ink-500">
              {blurb}
            </p>
          </div>
        </div>

        <ShelfCardActions
          confirming={confirming}
          busy={busy}
          active={active}
          ready={ready}
          label={label}
          onOpen={onOpen}
          onDelete={onDelete}
          onConfirm={onConfirm}
          onCancelConfirm={onCancelConfirm}
        />
      </article>
    </m.li>
  );
}

function summarizeCard(
  draft: DraftSummary,
  active: boolean,
  lastBackupAt: number | null,
) {
  const ready = isReady(draft);
  const backedUp = lastBackupAt !== null && draft.updatedAt <= lastBackupAt;
  const statusKey: ShelfStatus = active
    ? "editing"
    : backedUp
      ? "cloud"
      : ready
        ? "saved"
        : "draft";
  const {
    icon: StatusIcon,
    label: statusLabel,
    tone: statusTone,
  } = STATUS_META[statusKey];
  return {
    label: draft.title.trim() || "Untitled garden quiz",
    ready,
    titleId: `quiz-${draft.id}-title`,
    StatusIcon,
    statusLabel,
    statusTone,
    blurb:
      draft.description.trim() ||
      draft.preview ||
      "No description yet — open it and plant the first slide.",
  };
}

function ShelfCardActions({
  confirming,
  busy,
  active,
  ready,
  label,
  onOpen,
  onDelete,
  onConfirm,
  onCancelConfirm,
}: {
  confirming: boolean;
  busy: boolean;
  active: boolean;
  ready: boolean;
  label: string;
  onOpen: () => void;
  onDelete: () => void;
  onConfirm: () => void;
  onCancelConfirm: () => void;
}) {
  if (confirming) {
    return (
      <div className="mt-auto pt-2.5">
        <div
          style={{
            backgroundColor:
              "color-mix(in srgb, var(--color-red-500, #ef4444) 8%, var(--card))",
          }}
          className="rounded-lg border border-red-500/25 p-2"
        >
          <p className="flex items-start gap-1.5 text-[10.5px] leading-snug text-red-500">
            <WarningCircle
              size={12}
              weight="fill"
              aria-hidden="true"
              className="mt-0.5 shrink-0"
            />
            Delete this quiz and its images? This can&apos;t be undone.
          </p>
          <div className="mt-1.5 flex gap-1.5">
            <button
              type="button"
              onClick={onCancelConfirm}
              className="inline-flex h-7 flex-1 items-center justify-center rounded-md bg-white text-[10.5px] font-semibold text-ink-900 ring-1 ring-blush-200 transition hover:bg-blush-50"
            >
              Keep
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={onDelete}
              className="inline-flex h-7 flex-1 items-center justify-center rounded-md bg-red-600 text-[10.5px] font-semibold text-white transition hover:bg-red-700 disabled:opacity-40"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-auto flex items-center gap-1.5 pt-2.5">
      <button
        type="button"
        disabled={busy}
        onClick={onOpen}
        className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg bg-sage-700 px-2 text-[11px] font-semibold text-white shadow-[0_6px_14px_-8px_rgba(26,30,29,0.45)] transition hover:bg-sage-800 active:scale-[0.98] disabled:opacity-40"
      >
        {active || !ready ? "Continue" : "Review"}
        <Hammer size={12} weight="bold" />
      </button>
      <button
        type="button"
        onClick={onConfirm}
        aria-label={`Delete ${label}`}
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-ink-300 transition hover:bg-red-50 hover:text-red-600"
      >
        <Trash size={14} />
      </button>
    </div>
  );
}
