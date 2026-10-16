import {
  ArrowLeft,
  Eye,
  FloppyDisk,
  FolderOpen,
  PencilSimple,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  onTitleChange: (v: string) => void;
  meta: string;
  previewing: boolean;
  onTogglePreview: () => void;
  onSave: () => void;
  savedLabel: string;
  onClose: () => void;
  onOpenLibrary: () => void;
};

export function BuilderTopBar({
  title,
  onTitleChange,
  meta,
  previewing,
  onTogglePreview,
  onSave,
  savedLabel,
  onClose,
  onOpenLibrary,
}: Props) {
  return (
    <div className="flex shrink-0 items-center gap-2 border-b border-blush-200 bg-white px-3 py-2.5 sm:gap-3 sm:px-5">
      <button
        type="button"
        onClick={onClose}
        aria-label="Back to Garden"
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-ink-500 transition hover:bg-blush-50 hover:text-ink-900"
      >
        <ArrowLeft size={17} weight="bold" />
      </button>
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage-700 text-white sm:inline-flex">
          <PencilSimple size={16} weight="bold" />
        </span>
        <div className="min-w-0 flex-1">
          <label htmlFor="builder-title" className="sr-only">
            Quiz title
          </label>
          <input
            id="builder-title"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="Untitled garden quiz"
            maxLength={80}
            className="w-full min-w-0 truncate bg-transparent text-[15px] font-semibold tracking-tight text-ink-900 placeholder:text-ink-300 focus:outline-none sm:text-base"
          />
          <p className="truncate text-[11px] text-ink-500">{meta}</p>
        </div>
      </div>
      <span
        role="status"
        className={cn("hidden shrink-0 text-[11px] text-ink-500 md:inline")}
      >
        {savedLabel}
      </span>
      <button
        type="button"
        onClick={onOpenLibrary}
        aria-label="Open my quizzes"
        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-white px-3 text-[13px] font-medium text-ink-700 ring-1 ring-blush-200 transition hover:bg-blush-50 active:scale-[0.98]"
      >
        <FolderOpen size={15} weight="bold" aria-hidden="true" />
        <span className="hidden sm:inline">My quizzes</span>
      </button>
      <button
        type="button"
        onClick={onTogglePreview}
        aria-pressed={previewing}
        className={cn(
          "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-3 text-[13px] font-medium ring-1 transition active:scale-[0.98]",
          previewing
            ? "bg-ink-900 text-white ring-ink-900"
            : "bg-white text-ink-700 ring-blush-200 hover:bg-blush-50",
        )}
      >
        <Eye size={15} weight="bold" />
        <span className="hidden sm:inline">
          {previewing ? "Editing" : "Preview"}
        </span>
      </button>
      <button
        type="button"
        onClick={onSave}
        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-sage-700 px-3.5 text-[13px] font-medium text-white transition hover:bg-sage-800 active:scale-[0.98]"
      >
        <FloppyDisk size={15} weight="bold" />
        <span className="hidden sm:inline">Save draft</span>
        <span className="sm:hidden">Save</span>
      </button>
    </div>
  );
}
