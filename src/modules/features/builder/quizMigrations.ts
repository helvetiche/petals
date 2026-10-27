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
  const prepared: unknown[] = [];
  for (const raw of rawDrafts) {
    if (!raw || typeof raw !== "object") {
      prepared.push(raw);
      continue;
    }
    const questions = (raw as { questions?: unknown }).questions;
    if (!Array.isArray(questions)) {
      prepared.push(raw);
      continue;
    }
    const converted: unknown[] = [];
    for (const question of questions) {
      if (!question || typeof question !== "object") {
        converted.push(question);
        continue;
      }
      const { image, ...rest } = question as { image?: unknown };
      if (typeof image === "string" && image.startsWith("data:image/")) {
        converted.push({
          ...rest,
          imageId: await putAsset(dataUrlToBlob(image)),
        });
      } else {
        converted.push(rest);
      }
    }

    // A cover travels inline too (see `inlineDraftImages`).
    const { cover, ...rest } = raw as { cover?: unknown };
    const coverImageId =
      typeof cover === "string" && cover.startsWith("data:image/")
        ? await putAsset(dataUrlToBlob(cover))
        : undefined;
    prepared.push({
      ...rest,
      questions: converted,
      ...(coverImageId ? { coverImageId } : {}),
    });
  }
  return prepared;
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

  let migrated = 0;
  for (const draft of stale) {
    const id = (draft as { id?: unknown }).id;
    if (typeof id !== "string") continue;
    // Re-read: a concurrent run may have upgraded it already, and converting
    // twice would leave an orphaned duplicate behind.
    const current = await readOne<unknown>(connection, DRAFTS, id);
    if (!hasInlineImage(current)) continue;
    const [converted] = (await adoptInlineImages([current])) as QuizDraft[];
    if (!converted) continue;
    await writeOne(connection, DRAFTS, sanitizeDraft(converted));
    migrated += 1;
  }
  return migrated;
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
  for (const draft of adopted) {
    await saveDraft(draft);
  }
  clearLegacyDrafts();
  return adopted.length;
}
