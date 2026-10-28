import { useRef, useState } from "react";
import type { CropSource } from "@/modules/features/builder/BuilderView/ImageCropDialog";
import { deleteAsset, putAsset } from "@/modules/features/builder/quizAssets";
import { forgetAssetUrl } from "@/modules/features/builder/assetUrls";

/**
 * useCoverImage — the quiz's background picture.
 *
 * Same asset pipeline as a slide picture (bytes in the asset store, a draft
 * holding only the id), but without the crop UI being tied to a question.
 */
export function useCoverImage(
  coverImageId: string,
  onChange: (id: string) => void,
) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [source, setSource] = useState<CropSource | null>(null);

  const openPicker = () => inputRef.current?.click();

  const acceptFile = (file: File | undefined) => {
    if (file) setSource({ kind: "file", file });
  };

  const cancelCrop = () => setSource(null);

  const applyCrop = async (blob: Blob) => {
    const previous = coverImageId;
    const nextId = await putAsset(blob);
    onChange(nextId);
    setSource(null);
    // Replacing a cover leaves the old bytes unreferenced; drop them here.
    if (previous) {
      forgetAssetUrl(previous);
      void deleteAsset(previous).catch(() => undefined);
    }
  };

  const removeImage = () => {
    if (!coverImageId) return;
    onChange("");
    forgetAssetUrl(coverImageId);
    void deleteAsset(coverImageId).catch(() => undefined);
  };

  return {
    inputRef,
    openPicker,
    acceptFile,
    removeImage,
    cropOpen: source !== null,
    cropSource: source,
    cancelCrop,
    applyCrop,
  };
}
