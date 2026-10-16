import { useCallback, useRef, useState, type DragEvent } from "react";
import type { QuizQuestion } from "@/modules/core/types";
import type { CropSource } from "@/modules/features/builder/BuilderView/ImageCropDialog";
import { deleteAsset, putAsset } from "@/modules/features/builder/quizAssets";
import {
  forgetAssetUrl,
  resolveAssetUrl,
} from "@/modules/features/builder/assetUrls";

type Update = (patch: Partial<QuizQuestion> & { id: string }) => void;

/** True while a drag carries at least one image file. */
function carriesImage(dataTransfer: DataTransfer | null): boolean {
  if (!dataTransfer) return false;
  const types = dataTransfer.types ? Array.from(dataTransfer.types) : [];
  if (!types.includes("Files")) return false;
  const items = dataTransfer.items ? Array.from(dataTransfer.items) : [];
  if (items.length === 0) return true;
  return items.some(
    (item) => item.kind === "file" && item.type.startsWith("image/"),
  );
}

/**
 * useQuestionImage — owns the slide's picture: the hidden picker, the crop
 * dialog and the drag-and-drop state. Split out of the view so the trigger
 * (a small icon in the question row) and the drop target (the whole slide)
 * can live in different places while sharing one input.
 */
export function useQuestionImage(question: QuizQuestion, onUpdate: Update) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [source, setSource] = useState<CropSource | null>(null);
  const [dropActive, setDropActive] = useState(false);
  // dragenter/leave fire per child, so count them instead of toggling.
  const dragDepth = useRef(0);

  const imageId = question.imageId ?? "";

  const openPicker = useCallback(() => inputRef.current?.click(), []);

  const acceptFile = useCallback((file: File | undefined) => {
    if (file) setSource({ kind: "file", file });
  }, []);

  const cancelCrop = useCallback(() => setSource(null), []);

  const applyCrop = useCallback(
    async (blob: Blob) => {
      const previous = question.imageId;
      const imageId = await putAsset(blob);
      onUpdate({ id: question.id, imageId });
      // Replacing a picture leaves the old bytes unreferenced; drop them here
      // rather than letting them linger.
      if (previous) {
        forgetAssetUrl(previous);
        void deleteAsset(previous).catch(() => undefined);
      }
    },
    [onUpdate, question.id, question.imageId],
  );

  const editImage = useCallback(() => {
    void (async () => {
      const url = await resolveAssetUrl(question.imageId);
      if (url) setSource({ kind: "data", src: url });
    })();
  }, [question.imageId]);

  const removeImage = useCallback(() => {
    const previous = question.imageId;
    onUpdate({ id: question.id, imageId: "" });
    if (previous) {
      forgetAssetUrl(previous);
      void deleteAsset(previous).catch(() => undefined);
    }
  }, [onUpdate, question.id, question.imageId]);

  const dropHandlers = {
    onDragEnter: (event: DragEvent<HTMLElement>) => {
      if (!carriesImage(event.dataTransfer)) return;
      event.preventDefault();
      dragDepth.current += 1;
      setDropActive(true);
    },
    onDragOver: (event: DragEvent<HTMLElement>) => {
      if (!dropActive) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "copy";
    },
    onDragLeave: () => {
      if (dragDepth.current === 0) return;
      dragDepth.current -= 1;
      if (dragDepth.current === 0) setDropActive(false);
    },
    onDrop: (event: DragEvent<HTMLElement>) => {
      event.preventDefault();
      dragDepth.current = 0;
      setDropActive(false);
      acceptFile(event.dataTransfer.files?.[0]);
    },
  };

  return {
    imageId,
    inputRef,
    openPicker,
    acceptFile,
    dropActive,
    dropHandlers,
    editImage,
    removeImage,
    cropOpen: source !== null,
    cropSource: source,
    cancelCrop,
    applyCrop,
  };
}
