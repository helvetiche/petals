import { useRef } from "react";
import { Question as QuestionIcon } from "@phosphor-icons/react";
import type { QuizQuestion } from "@/modules/core/types";
import { questionLabel } from "@/modules/features/builder/quizValidation";
import { QuestionEditors } from "@/modules/features/builder/BuilderView/QuestionEditors";
import { ImageCropDialog } from "@/modules/features/builder/BuilderView/ImageCropDialog";
import { AiPromptButton } from "@/modules/features/builder/BuilderView/AiPromptMenu";
import { useQuestionImage } from "@/modules/features/builder/BuilderView/useQuestionImage";
import {
  QuestionImageButton,
  QuestionImageDropTarget,
  QuestionImagePreview,
} from "@/modules/features/builder/BuilderView/QuestionImage";
import { cn } from "@/lib/utils";

type Update = (patch: Partial<QuizQuestion> & { id: string }) => void;

type Props = {
  question: QuizQuestion;
  index: number;
  total: number;
  onUpdate: Update;
};

export function QuestionCanvas({ question, index, total, onUpdate }: Props) {
  const promptRef = useRef<HTMLTextAreaElement>(null);
  const {
    imageId,
    inputRef,
    openPicker,
    acceptFile,
    dropActive,
    dropHandlers,
    editImage,
    removeImage,
    cropOpen,
    cropSource,
    cancelCrop,
    applyCrop,
  } = useQuestionImage(question, onUpdate);

  return (
    <div className="min-w-0 flex-1 overflow-y-auto bg-transparent p-3 sm:p-6">
      <div className="w-full">
        <div className="mb-3 flex items-center gap-2 text-[12px] text-ink-500">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 font-medium ring-1 ring-blush-200">
            Slide {index + 1} / {total}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-900 px-2.5 py-1 font-medium text-white">
            {questionLabel(question.type)} · {question.points}{" "}
            {question.points === 1 ? "pt" : "pts"}
          </span>
        </div>

        {/* Canva-style slide. Dropping an image anywhere on it adds/replaces it. */}
        <article
          aria-label={`Editing slide ${index + 1}`}
          className="relative overflow-hidden rounded-[20px] border border-blush-200 bg-white shadow-[0_8px_30px_rgba(90,112,96,0.10)]"
          {...dropHandlers}
        >
          {/* Window chrome — three dots top-left, so the slide reads as a
              desktop window rather than another form panel. Decorative only. */}
          <div
            aria-hidden="true"
            className="flex h-8 items-center gap-1.5 border-b border-blush-100 bg-blush-50/60 px-4"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57] ring-1 ring-black/5" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e] ring-1 ring-black/5" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840] ring-1 ring-black/5" />
          </div>

          {imageId ? (
            <QuestionImagePreview
              imageId={imageId}
              alt={question.prompt.trim() || "Question image"}
              onEdit={editImage}
              onReplace={openPicker}
              onRemove={removeImage}
            />
          ) : null}

          <div className="border-b border-blush-100 bg-white px-5 pb-4 pt-5 sm:px-7 sm:pt-6">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="q-prompt"
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-300"
              >
                <QuestionIcon size={12} weight="bold" aria-hidden="true" />
                Question
              </label>
              <div className="flex items-center gap-1.5">
                <AiPromptButton
                  prompt={question.prompt}
                  onChange={(prompt) => onUpdate({ id: question.id, prompt })}
                  onApplied={() => promptRef.current?.focus()}
                />
                <QuestionImageButton
                  hasImage={imageId !== ""}
                  onClick={openPicker}
                />
              </div>
            </div>
            <textarea
              ref={promptRef}
              id="q-prompt"
              value={question.prompt}
              onChange={(e) =>
                onUpdate({ id: question.id, prompt: e.target.value })
              }
              placeholder="Ask something worth growing… e.g. What is the capital of the United States?"
              rows={3}
              maxLength={300}
              className={cn(
                "mt-1.5 w-full resize-none bg-transparent text-[19px] font-semibold leading-snug tracking-[-0.01em] text-ink-900",
                "placeholder:font-sans placeholder:text-[15px] placeholder:font-normal placeholder:italic placeholder:text-ink-300",
                "focus:outline-none",
              )}
            />
          </div>
          <div className="px-5 py-5 sm:px-7 sm:py-6">
            <QuestionEditors question={question} onUpdate={onUpdate} />
          </div>

          {dropActive ? <QuestionImageDropTarget /> : null}
        </article>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            acceptFile(e.target.files?.[0]);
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
    </div>
  );
}
