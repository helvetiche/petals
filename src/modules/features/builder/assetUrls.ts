import { useEffect, useState } from "react";
import { assetBlob, readAsset } from "./quizAssets";

/**
 * Object URLs for stored image bytes.
 *
 * Assets are Blobs in IndexedDB, so rendering one means creating a URL for it.
 * URLs are memoised per asset id: several places show the same picture (canvas,
 * seedling strip, learner preview) and each `<img>` only needs the string. They
 * are intentionally never revoked — a builder session holds a handful of images,
 * and freeing them mid-render risks handing a dead URL to a component. An id
 * whose bytes have gone returns null rather than a broken image.
 */

const urls = new Map<string, string>();

export async function resolveAssetUrl(id: string): Promise<string | null> {
  if (!id) return null;
  const cached = urls.get(id);
  if (cached) return cached;
  const asset = await readAsset(id);
  if (!asset) return null;
  const url = URL.createObjectURL(assetBlob(asset));
  urls.set(id, url);
  return url;
}

/** Forget an asset's URL — call when its bytes are deleted. */
export function forgetAssetUrl(id: string): void {
  const url = urls.get(id);
  if (!url) return;
  URL.revokeObjectURL(url);
  urls.delete(id);
}

/**
 * The URL for an asset, or null while it loads. Keyed by id, so a stale URL is
 * never handed out for a different picture.
 */
export function useAssetUrl(imageId: string): string | null {
  const [resolved, setResolved] = useState<{ id: string; url: string } | null>(
    null,
  );

  useEffect(() => {
    if (!imageId) return;
    let cancelled = false;
    void (async () => {
      try {
        const url = await resolveAssetUrl(imageId);
        if (!cancelled && url) setResolved({ id: imageId, url });
      } catch {
        // A missing asset renders as "no image" rather than a broken one.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [imageId]);

  // Guard `resolved` itself: older drafts can load with an undefined id, and
  // `undefined === undefined` would otherwise reach into a null object.
  return resolved && resolved.id === imageId ? resolved.url : null;
}
