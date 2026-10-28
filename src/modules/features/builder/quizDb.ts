import {
  readAll,
  readOne,
  removeOne,
  writeOne,
} from "@/modules/core/utils/idb";
import { QUIZ_LIMITS } from "./quizValidation";
import { DRAFTS, db } from "./quizConnection";
import { deleteAsset } from "./quizAssets";
import { isQuestionComplete } from "./quizValidation";
import { sanitizeDraft } from "./quizStorage";
import type { QuestionType, QuizDraft } from "@/modules/core/types";

/**
 * The saved-quiz store.
 *
 * Everything the learner creates lives here — this is user work, not a cache,
 * so writes resolve only once the transaction has committed and every read
 * returns sanitised data. Upgrades for older shapes live in `quizMigrations`.
 */

/** List-row projection — enough to render the shelf without loading drafts. */
export type DraftSummary = {
  id: string;
  title: string;
  /** The quiz's own short description, independent of any slide. */
  description: string;
  /** Cover asset id, so the shelf can show the quiz's face. */
  coverImageId: string;
  updatedAt: number;
  questionCount: number;
  readyCount: number;
  hasImage: boolean;
  /** Total marks across every slide. */
  totalPoints: number;
  /** How many slides carry a picture. */
  imageCount: number;
  /** Slide mix, so the shelf can show what kind of exam this is. */
  typeCounts: Record<QuestionType, number>;
  /** First filled prompt — a one-line preview of the quiz. */
  preview: string;
};

export type StorageStatus = {
  /** True once the browser/OS promises not to evict this origin unprompted. */
  persisted: boolean;
  usageMB: number;
  quotaMB: number;
};

function summarize(draft: QuizDraft): DraftSummary {
  const typeCounts: Record<QuestionType, number> = {
    "multiple-choice": 0,
    identification: 0,
    "true-false": 0,
    matching: 0,
    essay: 0,
    reflection: 0,
    enumeration: 0,
    sequence: 0,
  };
  for (const question of draft.questions) typeCounts[question.type] += 1;

  return {
    id: draft.id,
    title: draft.title,
    description: draft.description ?? "",
    coverImageId: draft.coverImageId ?? "",
    updatedAt: draft.updatedAt,
    questionCount: draft.questions.length,
    readyCount: draft.questions.filter(isQuestionComplete).length,
    hasImage: draft.questions.some((q) => q.imageId !== ""),
    totalPoints: draft.questions.reduce((sum, q) => sum + q.points, 0),
    imageCount: draft.questions.filter((q) => q.imageId !== "").length,
    typeCounts,
    preview: draft.questions.find((q) => q.prompt.trim())?.prompt.trim() ?? "",
  };
}

/** Newest first — the order the shelf shows them in. */
export async function listDraftSummaries(): Promise<DraftSummary[]> {
  const all = await readAll<QuizDraft>(await db(), DRAFTS);
  return all
    .map((draft) => summarize(sanitizeDraft(draft)))
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function loadDraft(id: string): Promise<QuizDraft | null> {
  const found = await readOne<QuizDraft>(await db(), DRAFTS, id);
  return found ? sanitizeDraft(found) : null;
}

/**
 * Write a draft, then trim the shelf to its cap (oldest first). Returns the
 * stored draft with its refreshed timestamp. `touch: false` preserves the
 * draft's own `updatedAt` — used when importing, so a restored copy keeps the
 * time it was actually edited.
 */
export async function saveDraft(
  draft: QuizDraft,
  { touch = true }: { touch?: boolean } = {},
): Promise<QuizDraft> {
  const connection = await db();
  const next = sanitizeDraft({
    ...draft,
    updatedAt: touch ? Date.now() : draft.updatedAt,
  });
  await writeOne(connection, DRAFTS, next);

  const all = await readAll<QuizDraft>(connection, DRAFTS);
  if (all.length > QUIZ_LIMITS.drafts) {
    const doomed = all
      .sort((a, b) => a.updatedAt - b.updatedAt)
      .slice(0, all.length - QUIZ_LIMITS.drafts);
    await Promise.all(doomed.map((stale) => deleteDraft(stale.id)));
  }
  return next;
}

export async function deleteDraft(id: string): Promise<void> {
  const connection = await db();
  // Take the draft's images with it rather than leaving bytes behind.
  const draft = await readOne<QuizDraft>(connection, DRAFTS, id);
  if (draft) {
    const assetIds: string[] = [];
    for (const question of draft.questions) {
      if (question.imageId) assetIds.push(question.imageId);
    }
    if (draft.coverImageId) assetIds.push(draft.coverImageId);
    await Promise.all(assetIds.map((assetId) => deleteAsset(assetId)));
  }
  await removeOne(connection, DRAFTS, id);
}

/**
 * Ask the browser/OS to keep this origin's data. Granted silently or not at
 * all depending on engagement and platform — never an error the user sees.
 */
export async function requestPersistence(): Promise<boolean> {
  try {
    if (!navigator.storage?.persist) return false;
    if (await navigator.storage.persisted()) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

export async function storageStatus(): Promise<StorageStatus> {
  let persisted = false;
  let usageMB = 0;
  let quotaMB = 0;
  try {
    persisted = (await navigator.storage?.persisted?.()) ?? false;
    const estimate = await navigator.storage?.estimate?.();
    usageMB = (estimate?.usage ?? 0) / 1024 / 1024;
    quotaMB = (estimate?.quota ?? 0) / 1024 / 1024;
  } catch {
    // Reported as "unknown" rather than failing the caller.
  }
  return { persisted, usageMB, quotaMB };
}
