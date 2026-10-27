import { beforeEach, describe, expect, it } from "vitest";
import { createQuizDraft } from "@/modules/features/builder/quizFactory";
import {
  deleteDraft,
  listDraftSummaries,
  loadDraft,
  saveDraft,
} from "@/modules/features/builder/quizDb";
import {
  buildDraftFile,
  buildShelfExport,
  importShelf,
  markBackedUp,
  readLastBackupAt,
} from "@/modules/features/builder/quizTransfer";
import { QUIZ_LIMITS } from "@/modules/features/builder/quizValidation";
import {
  deleteAsset,
  putAsset,
  readAsset,
} from "@/modules/features/builder/quizAssets";
import {
  migrateInlineImages,
  migrateLegacyDrafts,
} from "@/modules/features/builder/quizMigrations";

/**
 * Empty the store between cases. The database itself is left in place: dropping
 * it would need every open connection to close first, and clearing the object
 * store gives the same isolation without that race.
 */
async function clearShelf(): Promise<void> {
  await listDraftSummaries(); // ensures the database and store exist
  const connection = await new Promise<IDBDatabase>((resolve, reject) => {
    // No version given: open whatever exists rather than forcing an upgrade.
    const request = indexedDB.open("petals");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  await new Promise<void>((resolve, reject) => {
    const tx = connection.transaction(["drafts", "assets"], "readwrite");
    tx.objectStore("drafts").clear();
    tx.objectStore("assets").clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  connection.close();
}

beforeEach(async () => {
  localStorage.clear();
  await clearShelf();
});

describe("quizDb", () => {
  it("stores a draft and reads it back intact", async () => {
    const draft = createQuizDraft();
    draft.title = "Cell quiz";
    draft.questions[0]!.prompt = "Powerhouse?";

    const saved = await saveDraft(draft);
    const loaded = await loadDraft(draft.id);

    expect(loaded?.title).toBe("Cell quiz");
    expect(loaded?.questions[0]?.prompt).toBe("Powerhouse?");
    // The write stamps the draft so the shelf can order by it.
    expect(saved.updatedAt).toBeGreaterThanOrEqual(draft.updatedAt);
  });

  it("preserves the timestamp when asked (import path)", async () => {
    const draft = { ...createQuizDraft(), updatedAt: 1234 };
    const saved = await saveDraft(draft, { touch: false });
    expect(saved.updatedAt).toBe(1234);
  });

  it("summarises newest first with ready counts and the image flag", async () => {
    const older = createQuizDraft();
    older.title = "Older";
    await saveDraft({ ...older, updatedAt: 1000 }, { touch: false });

    const newer = createQuizDraft();
    newer.title = "Newer";
    newer.questions[0]!.prompt = "Ready?";
    if (newer.questions[0]!.type === "multiple-choice") {
      newer.questions[0]!.options[0]!.text = "Yes";
      newer.questions[0]!.options[1]!.text = "No";
      newer.questions[0]!.correctOptionIds = [
        newer.questions[0]!.options[0]!.id,
      ];
    }
    newer.questions[0]!.imageId = "img_11111111-2222-3333-4444-555555555555";
    await saveDraft({ ...newer, updatedAt: 2000 }, { touch: false });

    const list = await listDraftSummaries();

    expect(list.map((d) => d.title)).toEqual(["Newer", "Older"]);
    expect(list[0]).toMatchObject({
      questionCount: 1,
      readyCount: 1,
      hasImage: true,
    });
    expect(list[1]).toMatchObject({ readyCount: 0, hasImage: false });
  });

  it("removes a draft", async () => {
    const draft = createQuizDraft();
    await saveDraft(draft);
    await deleteDraft(draft.id);
    expect(await loadDraft(draft.id)).toBeNull();
    expect(await listDraftSummaries()).toHaveLength(0);
  });

  it("trims the shelf to the cap, dropping the oldest", async () => {
    const total = QUIZ_LIMITS.drafts + 2;
    for (let i = 0; i < total; i++) {
      const draft = createQuizDraft();
      draft.title = `Draft ${i}`;
      await saveDraft({ ...draft, updatedAt: 1000 + i }, { touch: false });
    }

    const list = await listDraftSummaries();
    expect(list).toHaveLength(QUIZ_LIMITS.drafts);
    // The two oldest went; the newest stayed.
    expect(list.some((d) => d.title === "Draft 0")).toBe(false);
    expect(list.some((d) => d.title === "Draft 1")).toBe(false);
    expect(list.some((d) => d.title === `Draft ${total - 1}`)).toBe(true);
  });
});

/** Write a record straight to the store, the way an older version left it. */
async function putRawDraft(draft: unknown): Promise<void> {
  await listDraftSummaries(); // ensures the database and store exist
  const connection = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("petals");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  await new Promise<void>((resolve, reject) => {
    const tx = connection.transaction("drafts", "readwrite");
    tx.objectStore("drafts").put(draft);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  connection.close();
}

async function countAssets(): Promise<number> {
  const connection = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("petals");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  const count = await new Promise<number>((resolve, reject) => {
    const request = connection
      .transaction("assets", "readonly")
      .objectStore("assets")
      .count();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  connection.close();
  return count;
}

/** A 1x1 transparent PNG, exactly as the old format stored it. */
const INLINE_PNG =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR4nGNgYGAAAAAEAAH2FzhVAAAAAElFTkSuQmCC";

function legacyDraftWithInlineImage() {
  const draft = createQuizDraft();
  return {
    ...draft,
    questions: [{ ...draft.questions[0]!, image: INLINE_PNG }],
  };
}

describe("assets", () => {
  it("stores bytes and reads them back as a Blob", async () => {
    const blob = new Blob([new Uint8Array([1, 2, 3, 4])], {
      type: "image/webp",
    });
    const id = await putAsset(blob);

    const asset = await readAsset(id);
    expect(asset?.type).toBe("image/webp");
    expect(asset?.bytes.byteLength).toBe(4);

    await deleteAsset(id);
    expect(await readAsset(id)).toBeNull();
  });

  it("takes a deleted draft's images with it", async () => {
    const id = await putAsset(
      new Blob([new Uint8Array([9])], { type: "image/webp" }),
    );
    const draft = createQuizDraft();
    draft.questions[0]!.imageId = id;
    await saveDraft(draft);

    await deleteDraft(draft.id);
    expect(await readAsset(id)).toBeNull();
  });

  it("upgrades a draft written with an inline data URL", async () => {
    const draft = createQuizDraft();
    await putRawDraft({ ...legacyDraftWithInlineImage(), id: draft.id });

    expect(await migrateInlineImages()).toBe(1);

    const stored = await loadDraft(draft.id);
    const imageId = stored?.questions[0]?.imageId ?? "";
    expect(imageId.startsWith("img_")).toBe(true);
    // The inline payload is gone and the bytes are reachable by reference.
    expect("image" in (stored?.questions[0] ?? {})).toBe(false);
    expect((await readAsset(imageId))?.bytes.byteLength).toBeGreaterThan(0);
    expect(await countAssets()).toBe(1);

    // Idempotent: a second pass finds nothing left to upgrade.
    expect(await migrateInlineImages()).toBe(0);
    expect(await countAssets()).toBe(1);
  });

  it("stores one asset when the upgrade runs twice at once", async () => {
    const draft = createQuizDraft();
    await putRawDraft({ ...legacyDraftWithInlineImage(), id: draft.id });

    // StrictMode remounts fire the bootstrap twice; both used to convert the
    // same image, leaving a duplicate taking up space forever.
    await Promise.all([migrateInlineImages(), migrateInlineImages()]);

    expect(await countAssets()).toBe(1);
  });
});

describe("legacy migration", () => {
  function seedLegacy(): void {
    const draft = createQuizDraft();
    draft.title = "From the old store";
    localStorage.setItem("petals:quiz-drafts:v1", JSON.stringify([draft]));
  }

  it("moves localStorage drafts in and clears the source", async () => {
    seedLegacy();

    expect(await migrateLegacyDrafts()).toBe(1);
    expect(await listDraftSummaries()).toHaveLength(1);
    expect(localStorage.getItem("petals:quiz-drafts:v1")).toBeNull();
    expect(localStorage.getItem("petals:quiz-drafts")).toBeNull();
  });

  it("is a no-op once there is nothing left to migrate", async () => {
    expect(await migrateLegacyDrafts()).toBe(0);
    seedLegacy();
    expect(await migrateLegacyDrafts()).toBe(1);
    expect(await migrateLegacyDrafts()).toBe(0);
  });
});

describe("quizTransfer", () => {
  it("round-trips an export back in without duplicating", async () => {
    const draft = createQuizDraft();
    draft.title = "Portable";
    await saveDraft(draft);

    const exported = await buildShelfExport();
    const parsed = JSON.parse(exported) as { kind: string; drafts: unknown[] };
    expect(parsed.kind).toBe("petals.quiz-shelf");
    expect(parsed.drafts).toHaveLength(1);

    await clearShelf();
    expect(await listDraftSummaries()).toHaveLength(0);

    const result = await importShelf(exported);
    expect(result.imported).toBe(1);
    expect((await listDraftSummaries())[0]?.title).toBe("Portable");

    // Importing the same file again changes nothing.
    expect((await importShelf(exported)).imported).toBe(0);
  });

  it("never replaces a newer local copy with an older import", async () => {
    const draft = createQuizDraft();
    draft.title = "Original";
    await saveDraft({ ...draft, updatedAt: 5000 }, { touch: false });
    const stale = await buildShelfExport();

    draft.title = "Edited later";
    await saveDraft({ ...draft, updatedAt: 9000 }, { touch: false });

    const result = await importShelf(stale);
    expect(result.imported).toBe(0);
    expect(result.skipped).toBe(1);
    expect((await loadDraft(draft.id))?.title).toBe("Edited later");
  });

  it("rejects a file that isn't a Petals export", async () => {
    await expect(importShelf("{not json")).rejects.toThrow(/valid JSON/i);
    await expect(importShelf("[]")).rejects.toThrow(/Petals quiz export/i);
    await expect(
      importShelf(JSON.stringify({ kind: "something-else", version: 1 })),
    ).rejects.toThrow(/Petals quiz export/i);
  });

  it("refuses an export from a newer version", async () => {
    await expect(
      importShelf(
        JSON.stringify({ kind: "petals.quiz-shelf", version: 99, drafts: [] }),
      ),
    ).rejects.toThrow(/newer version/i);
  });

  it("builds a single-draft file with its image inlined", async () => {
    const id = await putAsset(
      new Blob([new Uint8Array([1, 2, 3])], { type: "image/webp" }),
    );
    const draft = createQuizDraft();
    draft.title = "Emergency copy";
    draft.questions[0]!.imageId = id;
    await saveDraft(draft);

    const file = JSON.parse(await buildDraftFile(draft)) as {
      kind: string;
      drafts: { questions: { image?: string; imageId?: string }[] }[];
    };
    const question = file.drafts[0]!.questions[0]!;

    expect(file.kind).toBe("petals.quiz-shelf");
    expect(question.imageId).toBeUndefined();
    expect(question.image).toMatch(/^data:image\/webp;base64,/);
  });

  it("still produces a copy when an image cannot be read", async () => {
    // The degraded path: the store may be broken, but the work still leaves.
    const draft = createQuizDraft();
    draft.questions[0]!.imageId = "img_missing";

    const file = JSON.parse(await buildDraftFile(draft)) as {
      drafts: { questions: { image?: string }[] }[];
    };
    expect(file.drafts[0]!.questions[0]!.image).toBe("");
  });

  it("remembers when a backup was last taken", () => {
    expect(readLastBackupAt()).toBeNull();
    markBackedUp(1_730_000_000_000);
    expect(readLastBackupAt()).toBe(1_730_000_000_000);
  });
});
