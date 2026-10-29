import { useEffect, useRef, useState } from "react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import {
  ArrowLeft,
  Books,
  CheckCircle,
  CircleNotch,
  Eye,
  FloppyDisk,
  ImageSquare,
  List,
  PencilSimple,
  TextAa,
  Trash,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { useAssetUrl } from "@/modules/features/builder/assetUrls";
import { useCoverImage } from "@/modules/features/builder/BuilderView/useCoverImage";
import { ImageCropDialog } from "@/modules/features/builder/BuilderView/ImageCropDialog";
import { BuilderMascotTip } from "@/modules/features/builder/BuilderView/BuilderMascotTip";
import { usePopoverDismiss } from "@/modules/hooks/usePopoverDismiss";
import { QUIZ_LIMITS } from "@/modules/features/builder/quizValidation";

type Props = {
  title: string;
  onTitleChange: (v: string) => void;
  description: string;
  onDescriptionChange: (v: string) => void;
  previewing: boolean;
  onTogglePreview: () => void;
  onSave: () => void;
  savedLabel: string;
  /** When the draft was last written, for the menu's "last saved" readout. */
  savedAt?: number | null;
  /** Autosave in flight — only then does the status line appear. */
  saving?: boolean;
  /** Last autosave error, mirrored from the drawer/alert surfaces. */
  saveError?: string | null;
  /** Quiz cover, shown in the large tile so it can actually be seen. */
  coverImageId: string;
  onCoverChange: (id: string) => void;
  onClose: () => void;
  onOpenLibrary: () => void;
};

const MENU_ITEM_CLASS =
  "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left text-[13px] font-medium text-ink-700 transition hover:bg-blush-50 hover:text-ink-900 active:scale-[0.99]";

/** "3h 04m 12s" / "2m 07s" / "9s" — seconds always tick so it feels alive. */
function formatElapsed(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");

  if (hours > 0) return `${hours}h ${pad(minutes)}m ${pad(seconds)}s`;
  if (minutes > 0) return `${minutes}m ${pad(seconds)}s`;
  return `${seconds}s`;
}

/**
 * BuilderTopBar — the workspace header.
 *
 * Carries the same botanical language as the app page headers: the Newsreader
 * display face for the quiz title and a calm, mascot-free action row. The cover
 * tile doubles as the quiz's identity mark, so the bar earns its height instead
 * of being a thin toolbar.
 *
 * Movement lives behind the hamburger rather than in the bar itself: the quiz
 * header stays quiet and every action keeps one predictable home.
 */
export function BuilderTopBar({
  title,
  onTitleChange,
  description = "",
  onDescriptionChange,
  previewing,
  onTogglePreview,
  onSave,
  savedLabel,
  savedAt = null,
  saving = false,
  saveError = null,
  coverImageId = "",
  onCoverChange,
  onClose,
  onOpenLibrary,
}: Props) {
  const coverUrl = useAssetUrl(coverImageId);
  const {
    inputRef,
    openPicker,
    acceptFile,
    removeImage,
    cropOpen,
    cropSource,
    cancelCrop,
    applyCrop,
  } = useCoverImage(coverImageId, onCoverChange);

  // The bar itself becomes the cover once its bytes resolve, so the quiz
  // reads as one image rather than a white strip with a thumbnail.
  const hasCover = Boolean(coverUrl);

  const [descriptionOpen, setDescriptionOpen] = useState(false);
  const [descriptionDraft, setDescriptionDraft] = useState("");
  const descriptionRef = useRef<HTMLDivElement>(null);

  usePopoverDismiss({
    open: descriptionOpen,
    onClose: () => setDescriptionOpen(false),
    ref: descriptionRef,
  });

  const openDescription = () => {
    setDescriptionDraft(description);
    setDescriptionOpen(true);
  };

  const saveDescription = () => {
    onDescriptionChange(descriptionDraft.trim());
    setDescriptionOpen(false);
  };

  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center border-b border-blush-200 px-3 py-2.5 sm:px-5 sm:py-3",
        hasCover ? "bg-cover bg-center" : "bg-white",
      )}
      style={coverUrl ? { backgroundImage: `url("${coverUrl}")` } : undefined}
    >
      {/* Theme scrim — fully opaque at the left edge and resolved by 30% of
          the width, so the title stays on solid colour while the picture owns
          the rest of the bar. Uses the palette's own card colour. */}
      {hasCover ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, var(--card) 0%, var(--card) 18%, color-mix(in srgb, var(--card) 55%, transparent) 25%, transparent 30%)",
          }}
        />
      ) : null}
      <div className="relative z-10 flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <BuilderMenu
          previewing={previewing}
          onTogglePreview={onTogglePreview}
          onSave={onSave}
          savedLabel={savedLabel}
          savedAt={savedAt}
          saving={saving}
          saveError={saveError}
          coverImageId={coverImageId}
          description={description}
          onEditDescription={openDescription}
          onPickCover={openPicker}
          onRemoveCover={removeImage}
          onOpenLibrary={onOpenLibrary}
          onClose={onClose}
        />
        <BuilderIdentity
          title={title}
          onTitleChange={onTitleChange}
          savedLabel={savedLabel}
          savedAt={savedAt}
          saving={saving}
          saveError={saveError}
        />
        {/* The bedsitter lives at the far right of the header now — same
            mascot, same tips, but out of the seedling bed's way. */}
        <BuilderMascotTip className="-my-1" />
      </div>

      {descriptionOpen ? (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-[#1a1e1d]/45 p-4">
          <div
            ref={descriptionRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="builder-description-title"
            className="w-full max-w-md rounded-2xl border border-blush-200 bg-white p-4 shadow-[0_24px_60px_-24px_rgba(26,30,29,0.5)] sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2
                  id="builder-description-title"
                  className="font-serif text-[20px] font-semibold leading-tight tracking-[-0.01em] text-ink-900"
                >
                  Quiz description
                </h2>
                <p className="mt-0.5 text-[11.5px] leading-snug text-ink-500">
                  Shown on the shelf card and with the learner preview.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDescriptionOpen(false)}
                aria-label="Close description"
                className="-mr-1 -mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg text-ink-300 transition hover:bg-blush-50 hover:text-ink-700"
              >
                <X size={14} weight="bold" />
              </button>
            </div>
            <textarea
              autoFocus
              value={descriptionDraft}
              onChange={(e) => setDescriptionDraft(e.target.value)}
              maxLength={QUIZ_LIMITS.description}
              rows={3}
              placeholder="What is this material about?"
              aria-label="Quiz description"
              className="mt-3 w-full resize-none rounded-xl border border-blush-200 bg-white px-3 py-2.5 text-sm leading-relaxed text-ink-900 placeholder:text-ink-300 focus:border-sage-400 focus:outline-none focus:ring-2 focus:ring-sage-200"
            />
            <div className="mt-2 flex items-center justify-between gap-3">
              <span className="text-[10px] tabular-nums text-ink-300">
                {descriptionDraft.length}/{QUIZ_LIMITS.description}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setDescriptionOpen(false)}
                  className="inline-flex h-8 items-center rounded-lg px-3 text-[12px] font-medium text-ink-500 transition hover:bg-blush-50 hover:text-ink-900"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={saveDescription}
                  className="inline-flex h-8 items-center rounded-lg bg-sage-700 px-3 text-[12px] font-semibold text-white transition hover:bg-sage-800 active:scale-[0.98]"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Kept mounted outside the menu so the picker survives its exit. */}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        aria-label="Upload cover image"
        className="sr-only"
        onChange={(e) => {
          acceptFile(e.target.files?.[0]);
          // Allow picking the same file again after a cancel.
          e.target.value = "";
        }}
      />
      <ImageCropDialog
        open={cropOpen}
        source={cropSource}
        onCancel={cancelCrop}
        onApply={applyCrop}
      />
    </div>
  );
}

type BuilderMenuProps = {
  previewing: boolean;
  onTogglePreview: () => void;
  onSave: () => void;
  savedLabel: string;
  savedAt: number | null;
  saving: boolean;
  saveError: string | null;
  coverImageId: string;
  description: string;
  onEditDescription: () => void;
  onPickCover: () => void;
  onRemoveCover: () => void;
  onOpenLibrary: () => void;
  onClose: () => void;
};

function BuilderMenu({
  previewing,
  onTogglePreview,
  onSave,
  savedLabel,
  savedAt,
  saving,
  saveError,
  coverImageId,
  description,
  onEditDescription,
  onPickCover,
  onRemoveCover,
  onOpenLibrary,
  onClose,
}: BuilderMenuProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const menuRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  usePopoverDismiss({
    open: menuOpen,
    onClose: () => setMenuOpen(false),
    ref: menuRef,
  });

  // The readout only needs a heartbeat while someone can actually see it.
  useEffect(() => {
    if (!menuOpen) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [menuOpen]);

  const toggleMenu = () => {
    // Re-stamp on open so the first frame is accurate, not up to a second old.
    setNow(Date.now());
    setMenuOpen((open) => !open);
  };

  const run = (action: () => void) => {
    setMenuOpen(false);
    action();
  };

  const elapsed = savedAt === null ? null : formatElapsed(now - savedAt);

  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        type="button"
        onClick={toggleMenu}
        aria-label="Builder menu"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-controls="builder-menu"
        title="Builder menu"
        className={cn(
          "inline-flex h-12 w-12 items-center justify-center rounded-xl ring-1 transition active:scale-[0.96] sm:h-14 sm:w-14",
          menuOpen
            ? "bg-ink-900 text-white ring-ink-900"
            : "bg-white/90 text-ink-700 ring-blush-200 hover:bg-white hover:text-ink-900 hover:ring-blush-300",
        )}
      >
        <List size={26} weight="bold" aria-hidden="true" />
      </button>

      <AnimatePresence>
        {menuOpen ? (
          <m.div
            key="builder-menu"
            initial={reduce ? false : { opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.97 }}
            transition={
              reduce ? { duration: 0 } : { duration: 0.16, ease: "easeOut" }
            }
            className="absolute left-0 top-full z-50 mt-2 w-[min(17rem,calc(100vw-1.5rem))] origin-top-left"
          >
            <BuilderMenuPanel
              previewing={previewing}
              savedLabel={savedLabel}
              saving={saving}
              saveError={saveError}
              coverImageId={coverImageId}
              description={description}
              elapsed={elapsed}
              onRun={run}
              onOpenLibrary={onOpenLibrary}
              onTogglePreview={onTogglePreview}
              onSave={onSave}
              onEditDescription={onEditDescription}
              onPickCover={onPickCover}
              onRemoveCover={onRemoveCover}
              onClose={onClose}
            />
          </m.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

type BuilderMenuPanelProps = {
  previewing: boolean;
  savedLabel: string;
  saving: boolean;
  saveError: string | null;
  coverImageId: string;
  description: string;
  elapsed: string | null;
  onRun: (action: () => void) => void;
  onOpenLibrary: () => void;
  onTogglePreview: () => void;
  onSave: () => void;
  onEditDescription: () => void;
  onPickCover: () => void;
  onRemoveCover: () => void;
  onClose: () => void;
};

function BuilderMenuPanel({
  previewing,
  savedLabel,
  saving,
  saveError,
  coverImageId,
  description,
  elapsed,
  onRun,
  onOpenLibrary,
  onTogglePreview,
  onSave,
  onEditDescription,
  onPickCover,
  onRemoveCover,
  onClose,
}: BuilderMenuPanelProps) {
  return (
    <div
      id="builder-menu"
      role="menu"
      aria-label="Builder actions"
      className="rounded-2xl border border-blush-200 bg-white p-1.5 shadow-[0_24px_60px_-24px_rgba(26,30,29,0.45)]"
    >
      <MenuItem
        icon={Books}
        label="Open quizzes"
        onClick={() => onRun(onOpenLibrary)}
      />
      <MenuItem
        icon={previewing ? PencilSimple : Eye}
        label={previewing ? "Back to editing" : "Preview"}
        onClick={() => onRun(onTogglePreview)}
      />
      <MenuItem
        icon={FloppyDisk}
        label="Save draft"
        onClick={() => onRun(onSave)}
      />
      <MenuItem
        icon={TextAa}
        label={description.trim() ? "Edit description" : "Add description"}
        onClick={() => onRun(onEditDescription)}
      />
      <MenuItem
        icon={ImageSquare}
        label={coverImageId ? "Change cover image" : "Add cover image"}
        onClick={() => onRun(onPickCover)}
      />

      {coverImageId ? (
        <button
          type="button"
          role="menuitem"
          onClick={() => onRun(onRemoveCover)}
          className={cn(MENU_ITEM_CLASS, "text-red-500")}
        >
          <Trash
            size={16}
            weight="bold"
            aria-hidden="true"
            className="shrink-0 text-red-500"
          />
          Remove cover image
        </button>
      ) : null}

      <div className="my-1 h-px bg-blush-100" aria-hidden="true" />

      <button
        type="button"
        role="menuitem"
        onClick={() => onRun(onClose)}
        className={cn(MENU_ITEM_CLASS, "text-ink-500")}
      >
        <ArrowLeft
          size={16}
          weight="bold"
          aria-hidden="true"
          className="shrink-0 text-ink-400"
        />
        Back to Garden
      </button>

      {/* Autosave is the promise; this line is its receipt. */}
      <div className="mt-1 border-t border-blush-100 px-2.5 pb-1 pt-2">
        <SaveReceipt
          saveError={saveError}
          saving={saving}
          savedLabel={savedLabel}
          elapsed={elapsed}
        />
      </div>
    </div>
  );
}

function MenuItem({
  icon: Icon,
  label,
  onClick,
}: {
  icon: typeof Books;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={MENU_ITEM_CLASS}
    >
      <Icon
        size={16}
        weight="bold"
        aria-hidden="true"
        className="shrink-0 text-sage-700"
      />
      {label}
    </button>
  );
}

function SaveReceipt({
  saveError,
  saving,
  savedLabel,
  elapsed,
}: {
  saveError: string | null;
  saving: boolean;
  savedLabel: string;
  elapsed: string | null;
}) {
  if (saveError) {
    return (
      <p className="flex items-center gap-1.5 text-[10.5px] font-medium text-red-500">
        <WarningCircle
          size={11}
          weight="fill"
          aria-hidden="true"
          className="shrink-0"
        />
        Last save failed
      </p>
    );
  }

  if (saving) {
    return (
      <p className="flex items-center gap-1.5 text-[10.5px] font-medium text-ink-500">
        <CircleNotch
          size={11}
          weight="bold"
          aria-hidden="true"
          className="shrink-0 animate-spin motion-reduce:animate-none"
        />
        {savedLabel || "Saving…"}
      </p>
    );
  }

  return (
    <p className="flex items-center gap-1.5 text-[10.5px] leading-relaxed text-ink-500">
      <CheckCircle
        size={11}
        weight="fill"
        aria-hidden="true"
        className="shrink-0 text-sage-600"
      />
      <span className="min-w-0 truncate">
        Autosave on ·{" "}
        <span className="font-medium tabular-nums text-ink-700">
          {elapsed ? `Last saved ${elapsed} ago` : "Not saved yet"}
        </span>
      </span>
    </p>
  );
}

function BuilderIdentity({
  title,
  onTitleChange,
  savedLabel,
  savedAt,
  saving,
  saveError,
}: {
  title: string;
  onTitleChange: (value: string) => void;
  savedLabel: string;
  savedAt: number | null;
  saving: boolean;
  saveError: string | null;
}) {
  const [now, setNow] = useState(() => Date.now());

  // A quiet heartbeat under the title: the receipt stays visible, but the tick
  // is never announced to assistive tech.
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const elapsed = savedAt === null ? null : formatElapsed(now - savedAt);

  return (
    <div className="min-w-0 flex-1">
      <label htmlFor="builder-title" className="sr-only">
        Quiz title
      </label>
      <input
        id="builder-title"
        value={title}
        onChange={(e) => onTitleChange(e.target.value)}
        placeholder="Untitled Material"
        maxLength={80}
        className="w-full min-w-0 truncate bg-transparent font-serif text-[18px] font-semibold leading-tight tracking-[-0.015em] text-ink-900 placeholder:text-ink-300 focus:outline-none sm:text-[21px]"
      />
      <div
        className={cn(
          "mt-0.5 flex min-w-0 items-center gap-1 text-[11px]",
          saveError ? "text-red-500" : "text-ink-500",
        )}
      >
        {saveError ? (
          <WarningCircle
            size={11}
            weight="fill"
            aria-hidden="true"
            className="shrink-0"
          />
        ) : saving ? (
          <CircleNotch
            size={11}
            weight="bold"
            aria-hidden="true"
            className="shrink-0 animate-spin motion-reduce:animate-none"
          />
        ) : (
          <CheckCircle
            size={11}
            weight="fill"
            aria-hidden="true"
            className="shrink-0 text-sage-600"
          />
        )}
        <p className="truncate">
          {saveError
            ? savedLabel || "Not saved"
            : saving
              ? "Saving…"
              : elapsed
                ? `Last saved ${elapsed} ago`
                : "Autosave on"}
        </p>
      </div>
    </div>
  );
}
