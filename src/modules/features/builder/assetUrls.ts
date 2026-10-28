import { useEffect, useState } from "react";
import { assetBlob, readAsset } from "./quizAssets";

/**
 * Object URL for one stored image.
 *
 * Assets are Blobs in IndexedDB, so rendering one means minting a URL. Each
 * consumer owns its URL and revokes it when the id changes or the component
 * unmounts, so the Blob never outlives the view that needed it.
 */
export function useAssetUrl(imageId: string): string | null {
  const [resolved, setResolved] = useState<{ id: string; url: string } | null>(
    null,
  );

  useEffect(() => {
    if (!imageId) return;
    let cancelled = false;
    let objectUrl: string | null = null;

    void (async () => {
      try {
        const asset = await readAsset(imageId);
        if (cancelled || !asset) return;
        objectUrl = URL.createObjectURL(assetBlob(asset));
        setResolved({ id: imageId, url: objectUrl });
      } catch {
        // A missing asset renders as "no image" rather than a broken one.
      }
    })();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [imageId]);

  // Guard `resolved` itself: older drafts can load with an undefined id, and
  // `undefined === undefined` would otherwise reach into a null object.
  return resolved && resolved.id === imageId ? resolved.url : null;
}
