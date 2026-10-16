import { QUIZ_LIMITS } from "./quizValidation";

/**
 * Turning images into bytes, and back.
 *
 * The app is offline and backend-less: pictures are stored as their own bytes
 * in the asset store, never as base64 inside a draft. A photo is far too big to
 * keep as-is, so everything is downscaled and re-encoded here first.
 */

/** Refuse absurd source files before we bother decoding them. */
export const MAX_SOURCE_BYTES = 8 * 1024 * 1024;
/** Long edge of a cropped image — plenty for a slide, cheap to store. */
export const AUTO_LONG_EDGE = 1280;
/** Quality ladder: the first rung that fits the budget wins. */
const QUALITY_LADDER = [0.82, 0.72, 0.6, 0.5] as const;
/** Budget for a stored image, in bytes — the real payload, not base64. */
const TARGET_IMAGE_BYTES = 120_000;
const MAX_SHRINK_PASSES = 3;

export type Size = { width: number; height: number };

/** Guard a picked file before it is read into memory. */
export function assertUsableImageFile(file: File): void {
  if (!file.type.startsWith("image/")) {
    throw new Error("That file isn't an image.");
  }
  if (file.size > MAX_SOURCE_BYTES) {
    throw new Error("That image is too large — pick one under 8 MB.");
  }
}

export function makeCanvas(size: Size): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(size.width));
  canvas.height = Math.max(1, Math.round(size.height));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser can't process images.");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  return { canvas, ctx };
}

async function toBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number,
): Promise<Blob> {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, type, quality),
  );
  if (!blob) throw new Error("This browser can't encode images.");
  return blob;
}

/** WebP first (best ratio), JPEG for engines that can't encode WebP via canvas. */
async function encodeCanvas(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<Blob> {
  const blob = await toBlob(canvas, "image/webp", quality);
  return blob.type === "image/webp"
    ? blob
    : toBlob(canvas, "image/jpeg", quality);
}

function shrink(source: HTMLCanvasElement, factor: number): HTMLCanvasElement {
  const size = {
    width: Math.max(1, Math.round(source.width * factor)),
    height: Math.max(1, Math.round(source.height * factor)),
  };
  const { canvas, ctx } = makeCanvas(size);
  ctx.drawImage(source, 0, 0, size.width, size.height);
  return canvas;
}

/**
 * Encode as small as possible while staying legible: walk the quality ladder,
 * then step the dimensions down and try again. Returns the first attempt that
 * fits the budget — so an already-lean image is never degraded for nothing.
 */
export async function encodeWithinBudget(
  canvas: HTMLCanvasElement,
): Promise<Blob> {
  let current = canvas;
  let best: Blob | null = null;

  for (let pass = 0; pass <= MAX_SHRINK_PASSES; pass++) {
    for (const quality of QUALITY_LADDER) {
      const blob = await encodeCanvas(current, quality);
      if (!best || blob.size < best.size) best = blob;
      if (blob.size <= TARGET_IMAGE_BYTES) return blob;
    }
    current = shrink(current, 0.75);
  }

  if (!best || best.size > QUIZ_LIMITS.imageBytes) {
    throw new Error(
      "That picture is too detailed to store — try a simpler one.",
    );
  }
  return best;
}

/**
 * Read a data URL back into bytes — used when importing an exported file.
 * Decoded by hand rather than through `fetch`, so it works anywhere (including
 * the test environment) with no network stack.
 */
export function dataUrlToBlob(dataUrl: string): Blob {
  const [header, payload] = dataUrl.split(",");
  const type =
    /^data:([^;]+)/.exec(header ?? "")?.[1] ?? "application/octet-stream";
  const binary = atob(payload ?? "");
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type });
}

/** Bytes back into a data URL — used when writing an export file. */
export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("That image couldn't be read."));
    };
    reader.onerror = () => reject(new Error("That image couldn't be read."));
    reader.readAsDataURL(blob);
  });
}
