import {
  ArrowsClockwise,
  Crop,
  ImageSquare,
  Trash,
} from "@phosphor-icons/react";
import { useAssetUrl } from "@/modules/features/builder/assetUrls";
import { cn } from "@/lib/utils";

const ACTION_CLASS =
  "inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-medium backdrop-blur-sm transition active:scale-[0.97]";

/**
 * QuestionImageButton — the compact picture trigger that rides in the question
 * row. Picking a file opens the cropper, so this stays a single small icon
 * instead of a full-width drop target.
 */
export function QuestionImageButton({
  hasImage,
  onClick,
}: {
  hasImage: boolean;
  onClick: () => void;
}) {
  const label = hasImage ? "Replace image" : "Add image";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blush-200 bg-white text-ink-400 transition hover:bg-blush-50 hover:text-sage-700 active:scale-[0.96]"
    >
      <ImageSquare size={15} weight="bold" aria-hidden="true" />
    </button>
  );
}

/** The slide's picture, above the prompt, with its own reframe/remove actions. */
export function QuestionImagePreview({
  imageId,
  alt,
  onEdit,
  onReplace,
  onRemove,
}: {
  imageId: string;
  alt: string;
  onEdit: () => void;
  onReplace: () => void;
  onRemove: () => void;
}) {
  const url = useAssetUrl(imageId);
  if (!url) return null;
  return (
    <div className="px-5 pt-5 sm:px-7 sm:pt-6">
      <figure className="relative overflow-hidden rounded-2xl border border-blush-200 bg-blush-50">
        <img
          src={url}
          alt={alt}
          className="max-h-[260px] w-full object-contain"
        />
        <div className="absolute right-2 top-2 flex gap-1.5">
          <button
            type="button"
            onClick={onEdit}
            className={cn(
              ACTION_CLASS,
              "bg-white/90 text-ink-700 ring-1 ring-black/5 hover:bg-white",
            )}
          >
            <Crop size={12} weight="bold" aria-hidden="true" />
            Edit
          </button>
          <button
            type="button"
            onClick={onReplace}
            aria-label="Replace image"
            className={cn(
              ACTION_CLASS,
              "bg-white/90 text-ink-500 ring-1 ring-black/5 hover:bg-white hover:text-ink-900",
            )}
          >
            <ArrowsClockwise size={12} weight="bold" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onRemove}
            aria-label="Remove image"
            className={cn(
              ACTION_CLASS,
              "bg-white/90 text-ink-500 ring-1 ring-black/5 hover:bg-white hover:text-red-600",
            )}
          >
            <Trash size={12} aria-hidden="true" />
          </button>
        </div>
      </figure>
    </div>
  );
}

/**
 * QuestionImageDropTarget — only mounted while an image is being dragged over
 * the slide, so the slot stays invisible until it is actually useful.
 */
export function QuestionImageDropTarget() {
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center gap-2 rounded-[20px] border-2 border-dashed border-sage-400 bg-sage-50/90 text-sage-700">
      <ImageSquare size={30} weight="bold" aria-hidden="true" />
      <p className="text-[13px] font-semibold">Drop image here</p>
      <p className="text-[11px] opacity-80">It'll open the cropper</p>
    </div>
  );
}
