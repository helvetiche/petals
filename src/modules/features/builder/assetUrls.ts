import { useEffect, useState } from "react";
import { assetBlob, readAsset } from "./quizAssets";

/**
 * Object URLs for stored image bytes.
 *
 * Assets are Blobs in IndexedDB, so rendering one means creating a URL for it.
 * URLs are shared per asset id: several places show the same picture (canvas,
 * seedling strip, learner preview) and each `<img>` only needs the string.
 * Consumers retain a URL while they render it and release it on cleanup; the
 * last release revokes the URL so the Blob does not outlive the view.
 */

type CachedUrl = { url: string; refs: number };

const urls = new Map<string, CachedUrl>();
const pending = new Map<string, Promise<string | null>>();

function retain(id: string): string | null {
  const entry = urls.get(id);
  if (!entry) return null;
  entry.refs += 1;
  return entry.url;
}

function release(id: string): void {
  const entry = urls.get(id);
  if (!entry) return;
  entry.refs -= 1;
  if (entry.refs > 0) return;
  URL.revokeObjectURL(entry.url);
  urls.delete(id);
}

export async function resolveAssetUrl(id: string): Promise<string | null> {
  if (!id) return null;
  const cached = urls.get(id);
  if (cached) return cached.url;

  // Coalesce concurrent readers so one asset never mints two object URLs.
  let inflight = pending.get(id);
  if (!inflight) {
    inflight = (async () => {
      const asset = await readAsset(id);
      if (!asset) return null;
      const url = URL.createObjectURL(assetBlob(asset));
      urls.set(id, { url, refs: 0 });
      return url;
    })().finally(() => pending.delete(id));
    pending.set(id, inflight);
  }
  return inflight;
}

/** Take a reference so the URL survives until the matching release. */
export function retainAssetUrl(id: string): string | null {
  return retain(id);
}

/** Drop a reference; the last one revokes the URL and frees the Blob. */
export function releaseAssetUrl(id: string): void {
  release(id);
}

/** Forget an asset's URL — call when its bytes are deleted. */
export function forgetAssetUrl(id: string): void {
  const entry = urls.get(id);
  if (!entry) return;
  URL.revokeObjectURL(entry.url);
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
    let retained = false;
    void (async () => {
      try {
        const url = await resolveAssetUrl(imageId);
        if (cancelled || !url) return;
        if (!retainAssetUrl(imageId)) return;
        retained = true;
        setResolved({ id: imageId, url });
      } catch {
        // A missing asset renders as "no image" rather than a broken one.
      }
    })();
    return () => {
      cancelled = true;
      if (retained) releaseAssetUrl(imageId);
    };
  }, [imageId]);

  // Guard `resolved` itself: older drafts can load with an undefined id, and
  // `undefined === undefined` would otherwise reach into a null object.
  return resolved && resolved.id === imageId ? resolved.url : null;
}
