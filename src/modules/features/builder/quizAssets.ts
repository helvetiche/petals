import { readOne, removeOne, writeOne } from "@/modules/core/utils/idb";
import { ASSETS, db } from "./quizConnection";
import { uid } from "./quizIds";

/**
 * Image bytes.
 *
 * Pictures live in their own store rather than inside a draft: a draft then
 * holds a reference, so editing a title never rewrites image bytes and an
 * image is only stored once no matter how many times it is displayed.
 */

export type QuizAsset = {
  id: string;
  /**
   * Bytes rather than a Blob: ArrayBuffer is structured-cloneable everywhere
   * (including the test environment) and sidesteps the WebKit bugs that made
   * Blob-in-IndexedDB unreliable.
   */
  bytes: ArrayBuffer;
  type: string;
  createdAt: number;
};

/** Rebuild a Blob for rendering or export. */
export function assetBlob(asset: QuizAsset): Blob {
  return new Blob([asset.bytes], { type: asset.type });
}

/** Store image bytes and return the id a question references them by. */
export async function putAsset(blob: Blob): Promise<string> {
  const id = uid("img");
  await writeOne(await db(), ASSETS, {
    id,
    bytes: await blob.arrayBuffer(),
    type: blob.type,
    createdAt: Date.now(),
  } satisfies QuizAsset);
  return id;
}

export async function readAsset(id: string): Promise<QuizAsset | null> {
  return (await readOne<QuizAsset>(await db(), ASSETS, id)) ?? null;
}

export async function deleteAsset(id: string): Promise<void> {
  if (!id) return;
  await removeOne(await db(), ASSETS, id);
}
