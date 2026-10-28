import { ImageSquare, X } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { useAssetUrl } from "@/modules/features/builder/assetUrls";
import { useCoverImage } from "@/modules/features/builder/BuilderView/useCoverImage";
import { ImageCropDialog } from "@/modules/features/builder/BuilderView/ImageCropDialog";
import { QUIZ_LIMITS } from "@/modules/features/builder/quizValidation";

type Props = {
  description: string;
  onDescriptionChange: (v: string) => void;
  coverImageId: string;
  onCoverChange: (id: string) => void;
};

/**
 * QuizDetailsBar — the quiz's identity, not its content.
 *
 * Title lives in the top bar; this row adds the two things a learner sees
 * before answering: a cover picture (optional, stored as an asset) and a short
 * description. Both stay out of the slide canvas so they never compete with the
 * question itself.
 */
export function QuizDetailsBar({
  description,
  onDescriptionChange,
  coverImageId,
  onCoverChange,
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

  return (
    <div className="flex shrink-0 items-center gap-3 border-b border-blush-200 bg-white px-3 py-2">
      <div className="relative shrink-0">
        <button
          type="button"
          onClick={openPicker}
          aria-label={coverImageId ? "Change cover image" : "Add a cover image"}
          className={cn(
            "group relative flex h-10 w-16 items-center justify-center overflow-hidden rounded-xl border transition",
            coverImageId
              ? "border-blush-200 bg-blush-50"
              : "border-dashed border-blush-300 bg-blush-50/50 text-ink-300 hover:border-sage-300 hover:text-sage-700",
          )}
        >
          {coverUrl ? (
            <img
              src={coverUrl}
              alt=""
              className="h-full w-full object-cover"
              draggable={false}
            />
          ) : (
            <ImageSquare size={17} weight="regular" aria-hidden="true" />
          )}
        </button>
        {coverImageId ? (
          <button
            type="button"
            onClick={removeImage}
            aria-label="Remove cover image"
            className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-white text-ink-500 shadow-sm ring-1 ring-blush-200 transition hover:text-ink-900 active:scale-95"
          >
            <X size={10} weight="bold" aria-hidden="true" />
          </button>
        ) : null}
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
      </div>

      <label htmlFor="quiz-description" className="sr-only">
        Quiz description
      </label>
      <input
        id="quiz-description"
        value={description}
        onChange={(e) => onDescriptionChange(e.target.value)}
        maxLength={QUIZ_LIMITS.description}
        placeholder="Add a short description for this quiz…"
        className="h-10 min-w-0 flex-1 rounded-xl border border-transparent bg-transparent px-2 text-[13px] text-ink-900 transition placeholder:text-ink-300 hover:bg-blush-50/50 focus:border-blush-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-100"
      />
      <span
        title="Description length"
        className="hidden shrink-0 text-[10px] font-medium tabular-nums tracking-[0.08em] text-ink-300 sm:block"
      >
        {description.length}/{QUIZ_LIMITS.description}
      </span>

      <ImageCropDialog
        open={cropOpen}
        source={cropSource}
        onCancel={cancelCrop}
        onApply={applyCrop}
      />
    </div>
  );
}
