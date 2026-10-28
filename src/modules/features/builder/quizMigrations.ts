import { readAll, readOne, writeOne } from "@/modules/core/utils/idb";
import type { QuizDraft } from "@/modules/core/types";
import { DRAFTS, db } from "./quizConnection";
import { putAsset } from "./quizAssets";
import { saveDraft } from "./quizDb";
import {
  clearLegacyDrafts,
  hasLegacyDrafts,
  readLegacyDraftsRaw,
  sanitizeDraft,
} from "./quizStorage";
import { dataUrlToBlob } from "./imageCodec";

/**
 * One-way upgrades for data written by earlier versions.
 *
 * Both migrations are read-modify-write and idempotent, and both de-duplicate
 * concurrent runs: React StrictMode remounts its effects, so the same upgrade
 * would otherwise convert one image into two.
 */

function hasInlineImage(draft: unknown): boolean {
  if (!draft || typeof draft !== "object") return false;
  const questions = (draft as { questions?: unknown }).questions;
  if (!Array.isArray(questions)) return false;
  return questions.some(
    (question) =>
      question &&
      typeof question === "object" &&
      typeof (question as { image?: unknown }).image === "string" &&
      (question as { image: string }).image.startsWith("data:image/"),
  );
}

/**
 * Turn inline `image` data URLs into stored assets plus `imageId` references.
 * Works on raw, unsanitised records — the sanitiser drops the legacy field, so
 * this has to run first or every picture would be lost.
 */
export async function adoptInlineImages(
  rawDrafts: readonly unknown[],
): Promise<unknown[]> {
  return Promise.all(
    rawDrafts.map(async (raw) => {
      if (!raw || typeof raw !== "object") return raw;
      const questions = (raw as { questions?: unknown }).questions;
      if (!Array.isArray(questions)) return raw;

      const converted = await Promise.all(
        questions.map(async (question) => {
          if (!question || typeof question !== "object") return question;
          const { image, ...rest } = question as { image?: unknown };
          if (typeof image === "string" && image.startsWith("data:image/")) {
            return {
              ...rest,
              imageId: await putAsset(dataUrlToBlob(image)),
            };
          }
          return rest;
        }),
      );

      // A cover travels inline too (see `inlineDraftImages`).
      const { cover, ...rest } = raw as { cover?: unknown };
      const coverImageId =
        typeof cover === "string" && cover.startsWith("data:image/")
          ? await putAsset(dataUrlToBlob(cover))
          : undefined;
      return {
        ...rest,
        questions: converted,
        ...(coverImageId ? { coverImageId } : {}),
      };
    }),
  );
}

/** Convert drafts carrying inline data URLs into draft + asset pairs. */
let inlineMigration: Promise<number> | null = null;

export function migrateInlineImages(): Promise<number> {
  inlineMigration ??= runInlineImageMigration().finally(() => {
    inlineMigration = null;
  });
  return inlineMigration;
}

async function runInlineImageMigration(): Promise<number> {
  const connection = await db();
  const drafts = await readAll<unknown>(connection, DRAFTS);
  const stale = drafts.filter(hasInlineImage);
  if (stale.length === 0) return 0;

  const migrated = await Promise.all(
    stale.map(async (draft) => {
      const id = (draft as { id?: unknown }).id;
      if (typeof id !== "string") return 0;
      // Re-read: a concurrent run may have upgraded it already, and converting
      // twice would leave an orphaned duplicate behind.
      const current = await readOne<unknown>(connection, DRAFTS, id);
      if (!hasInlineImage(current)) return 0;
      const [converted] = (await adoptInlineImages([current])) as QuizDraft[];
      if (!converted) return 0;
      await writeOne(connection, DRAFTS, sanitizeDraft(converted));
      return 1;
    }),
  );
  return migrated.reduce<number>((sum, count) => sum + count, 0);
}

/**
 * Move any drafts left in localStorage into IndexedDB. Images are lifted first
 * (see `adoptInlineImages`). The legacy keys are cleared only after every draft
 * has been written, so a failure part-way leaves the originals to retry.
 */
let legacyMigration: Promise<number> | null = null;

export function migrateLegacyDrafts(): Promise<number> {
  legacyMigration ??= runLegacyMigration().finally(() => {
    legacyMigration = null;
  });
  return legacyMigration;
}

async function runLegacyMigration(): Promise<number> {
  if (!hasLegacyDrafts()) return 0;
  const adopted = (await adoptInlineImages(
    readLegacyDraftsRaw(),
  )) as QuizDraft[];
  // Serial on purpose: saveDraft trims the shelf against the live draft count,
  // so writing these concurrently could evict the wrong records.
  await adopted.reduce<Promise<void>>(
    (previous, draft) =>
      previous.then(async () => {
        await saveDraft(draft);
      }),
    Promise.resolve(),
  );
  clearLegacyDrafts();
  return adopted.length;
}
