import type { QuizDraft } from "@/modules/core/types";
import { coerceDrafts } from "./quizStorage";
import { adoptInlineImages } from "./quizMigrations";
import { assetBlob, readAsset } from "./quizAssets";
import { listDraftSummaries, loadDraft, saveDraft } from "./quizDb";
import { blobToDataUrl } from "./imageCodec";

/**
 * Export / import for the learner's saved work.
 *
 * Local storage is a working store, not a vault: a cleared browser, a lost
 * phone or an uninstall takes everything with it. A single self-contained file
 * — images included, as inline data URLs — is what makes the work actually the
 * learner's rather than the device's.
 */

const FILE_KIND = "petals.quiz-shelf";
const FILE_VERSION = 1;

export type ShelfFile = {
  kind: string;
  version: number;
  exportedAt: number;
  drafts: QuizDraft[];
};

export type ImportResult = {
  imported: number;
  skipped: number;
  total: number;
};

export function shelfFilename(date: Date = new Date()): string {
  return `petals-quizzes-${date.toISOString().slice(0, 10)}.json`;
}

/**
 * Every saved draft, newest first, as one portable JSON document.
 *
 * The app keeps images as Blobs in the asset store, but a backup has to stand
 * on its own — so each one is written back out as an inline data URL. The file
 * format is therefore unchanged, and files exported before the asset store
 * existed still import.
 */
export async function buildShelfExport(): Promise<string> {
  const summaries = await listDraftSummaries();
  const drafts: unknown[] = [];
  for (const summary of summaries) {
    const draft = await loadDraft(summary.id);
    if (draft) drafts.push(await inlineDraftImages(draft));
  }
  const file: ShelfFile = {
    kind: FILE_KIND,
    version: FILE_VERSION,
    exportedAt: Date.now(),
    drafts: drafts as QuizDraft[],
  };
  return JSON.stringify(file, null, 2);
}

async function inlineDraftImages(draft: QuizDraft): Promise<unknown> {
  const questions: unknown[] = [];
  for (const question of draft.questions) {
    if (!question.imageId) {
      questions.push(question);
      continue;
    }
    const asset = await readAsset(question.imageId);
    const { imageId: _assetId, ...rest } = question;
    questions.push(
      asset
        ? { ...rest, image: await blobToDataUrl(assetBlob(asset)) }
        : { ...rest, image: "" },
    );
  }
  return { ...draft, questions };
}

/**
 * Merge an exported file back in.
 *
 * Nothing is clobbered: a draft is only replaced when the incoming copy was
 * edited later than the stored one, so importing an old backup can never
 * quietly undo newer work. Imported drafts keep their original timestamps.
 */
export async function importShelf(json: string): Promise<ImportResult> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json) as unknown;
  } catch {
    throw new Error("That file isn't valid JSON.");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("That file isn't a Petals quiz export.");
  }

  const file = parsed as Partial<ShelfFile>;
  if (file.kind !== FILE_KIND) {
    throw new Error("That file isn't a Petals quiz export.");
  }
  if (typeof file.version !== "number" || file.version > FILE_VERSION) {
    throw new Error(
      "That export came from a newer version of Petals than this one.",
    );
  }

  // Imported files carry images inline as data URLs, so they are turned into
  // assets before the drafts are sanitised — the runtime shape has no `image`.
  const rawDrafts = Array.isArray(file.drafts) ? file.drafts : [];
  const incoming = coerceDrafts(await adoptInlineImages(rawDrafts));
  const stored = new Map(
    (await listDraftSummaries()).map((summary) => [
      summary.id,
      summary.updatedAt,
    ]),
  );

  let imported = 0;
  let skipped = 0;
  for (const draft of incoming) {
    const existing = stored.get(draft.id);
    if (existing !== undefined && existing >= draft.updatedAt) {
      skipped += 1;
      continue;
    }
    await saveDraft(draft, { touch: false });
    imported += 1;
  }

  return { imported, skipped, total: incoming.length };
}

/** Save a string to the user's downloads. Web + WebView both honour this. */
export function downloadTextFile(
  text: string,
  filename: string = shelfFilename(),
): void {
  const blob = new Blob([text], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Revoke on the next tick so the download has started.
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
