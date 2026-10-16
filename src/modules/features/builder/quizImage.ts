import {
  AUTO_LONG_EDGE,
  encodeWithinBudget,
  makeCanvas,
  type Size,
} from "./imageCodec";

/**
 * Crop geometry and rendering.
 *
 * The cropper shows a frame and lets the picture be panned, zoomed and rotated
 * inside it. Only the frame's *relative* geometry matters here, so the same
 * maths works at any preview size.
 */

export type { Size };

function decode(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      if (!image.naturalWidth || !image.naturalHeight) {
        reject(new Error("That image has no dimensions to draw."));
        return;
      }
      resolve(image);
    };
    image.onerror = () => reject(new Error("That image couldn't be read."));
    image.src = src;
  });
}

/** Decode any browser-usable source (data URL or live object URL). */
export function loadImageFromSrc(src: string): Promise<HTMLImageElement> {
  return decode(src);
}

/**
 * Automatic output size: `aspect` bounded by a long-edge budget. Square and
 * portrait crops are bounded by their tallest side, so the pixel count (and
 * therefore the payload) stays predictable whatever the shape.
 */
export function outputSize(aspect: number, longEdge: number): Size {
  const safeAspect = Number.isFinite(aspect) && aspect > 0 ? aspect : 1;
  return safeAspect >= 1
    ? {
        width: Math.max(1, Math.round(longEdge)),
        height: Math.max(1, Math.round(longEdge / safeAspect)),
      }
    : {
        width: Math.max(1, Math.round(longEdge * safeAspect)),
        height: Math.max(1, Math.round(longEdge)),
      };
}

/**
 * Smallest scale at which `natural` fully covers `frame` (no letterboxing).
 * This is the base scale the cropper pans and zooms around.
 */
export function coverScale(natural: Size, frame: Size): number {
  if (!natural.width || !natural.height || !frame.width || !frame.height) {
    return 1;
  }
  return Math.max(frame.width / natural.width, frame.height / natural.height);
}

/** Size an image occupies once scaled to cover the frame and rotated. */
export function scaledSize(
  natural: Size,
  frame: Size,
  zoom: number,
  rotation: number,
): Size {
  const scale = coverScale(natural, frame) * zoom;
  const width = natural.width * scale;
  const height = natural.height * scale;
  return rotation % 180 === 0
    ? { width, height }
    : { width: height, height: width };
}

/**
 * Clamp a pan so the (rotated) image never reveals a gap inside the frame —
 * the crop can be reframed but never leave empty space.
 */
export function clampOffset(
  offset: { x: number; y: number },
  displayed: Size,
  frame: Size,
): { x: number; y: number } {
  const maxX = Math.max(0, (displayed.width - frame.width) / 2);
  const maxY = Math.max(0, (displayed.height - frame.height) / 2);
  return {
    x: Math.min(maxX, Math.max(-maxX, offset.x)),
    y: Math.min(maxY, Math.max(-maxY, offset.y)),
  };
}

export type CropRequest = {
  image: HTMLImageElement;
  /** Visible crop frame in CSS px — only the relative geometry matters. */
  frame: Size;
  /** Frame aspect (width / height); also the output aspect. */
  aspect: number;
  zoom: number;
  offset: { x: number; y: number };
  /** Quarter-turn steps: 0 | 90 | 180 | 270. */
  rotation: number;
};

/**
 * Bakes the cropper's frame (pan + zoom + rotation) into fresh image bytes,
 * sized and compressed automatically. These are the bytes that get stored, in
 * the asset store rather than inline — so a draft stays small no matter how
 * many pictures it carries.
 */
export function renderCropToBlob(request: CropRequest): Promise<Blob> {
  const size = outputSize(request.aspect, AUTO_LONG_EDGE);
  const { canvas, ctx } = makeCanvas(size);

  const k = size.width / request.frame.width;
  const scale =
    coverScale(
      {
        width: request.image.naturalWidth,
        height: request.image.naturalHeight,
      },
      request.frame,
    ) * request.zoom;
  const width = request.image.naturalWidth * scale * k;
  const height = request.image.naturalHeight * scale * k;

  ctx.translate(
    size.width / 2 + request.offset.x * k,
    size.height / 2 + request.offset.y * k,
  );
  ctx.rotate((request.rotation * Math.PI) / 180);
  ctx.drawImage(request.image, -width / 2, -height / 2, width, height);

  return encodeWithinBudget(canvas);
}
