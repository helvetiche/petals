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

const LAST_BACKUP_KEY = "petals:last-backup";

/** When a copy of the work last left this device, if ever. */
export function readLastBackupAt(): number | null {
  try {
    const raw = localStorage.getItem(LAST_BACKUP_KEY);
    const value = raw === null ? NaN : Number(raw);
    return Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}

export function markBackedUp(at: number = Date.now()): void {
  try {
    localStorage.setItem(LAST_BACKUP_KEY, String(at));
  } catch {
    // Nothing to do — the file itself is the backup.
  }
}

/**
 * One draft as a standalone file.
 *
 * This is the degraded path: when the store is full, blocked or unavailable,
 * downloading the draft in memory is the only thing standing between the
 * learner and losing it. Asset reads are best-effort for the same reason — a
 * copy without its picture still beats no copy.
 */
export async function buildDraftFile(draft: QuizDraft): Promise<string> {
  const file: ShelfFile = {
    kind: FILE_KIND,
    version: FILE_VERSION,
    exportedAt: Date.now(),
    drafts: [await inlineDraftImages(draft)] as QuizDraft[],
  };
  return JSON.stringify(file, null, 2);
}

export function draftFilename(
  draft: QuizDraft,
  date: Date = new Date(),
): string {
  const slug =
    draft.title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "quiz";
  return `petals-${slug}-${date.toISOString().slice(0, 10)}.json`;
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
  const loaded = await Promise.all(
    summaries.map(async (summary) => {
      const draft = await loadDraft(summary.id);
      return draft ? inlineDraftImages(draft) : null;
    }),
  );
  const drafts = loaded.filter((draft) => draft !== null);
  const file: ShelfFile = {
    kind: FILE_KIND,
    version: FILE_VERSION,
    exportedAt: Date.now(),
    drafts: drafts as QuizDraft[],
  };
  return JSON.stringify(file, null, 2);
}

async function inlineDraftImages(draft: QuizDraft): Promise<unknown> {
  const questions = await Promise.all(
    draft.questions.map(async (question) => {
      if (!question.imageId) return question;
      let image = "";
      try {
        const asset = await readAsset(question.imageId);
        if (asset) image = await blobToDataUrl(assetBlob(asset));
      } catch {
        // The store may be unavailable — export the draft without the picture
        // rather than failing the whole copy.
      }
      const { imageId: _assetId, ...rest } = question;
      return { ...rest, image };
    }),
  );

  // The cover follows the same rule: inline it so the file stands alone.
  const { coverImageId, ...rest } = draft;
  let cover = "";
  if (coverImageId) {
    try {
      const asset = await readAsset(coverImageId);
      if (asset) cover = await blobToDataUrl(assetBlob(asset));
    } catch {
      // Same graceful degradation as a slide picture.
    }
  }
  return { ...rest, questions, cover };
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
  // Serial on purpose: saveDraft trims the shelf against the live draft count,
  // so parallel writes could evict the wrong records or miscount the result.
  await incoming.reduce<Promise<void>>(
    (previous, draft) =>
      previous.then(async () => {
        const existing = stored.get(draft.id);
        if (existing !== undefined && existing >= draft.updatedAt) {
          skipped += 1;
          return;
        }
        await saveDraft(draft, { touch: false });
        imported += 1;
      }),
    Promise.resolve(),
  );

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
