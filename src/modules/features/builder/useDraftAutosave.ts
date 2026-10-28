import { useCallback, useEffect, useRef, useState } from "react";
import type { QuizDraft } from "@/modules/core/types";
import { migrateInlineImages, migrateLegacyDrafts } from "./quizMigrations";
import { requestPersistence, saveDraft } from "./quizDb";

const AUTOSAVE_DELAY_MS = 900;

type SaveOutcome = { ok: true } | { ok: false; message: string };

/** Persist one draft, reporting failure instead of throwing at the caller. */
async function persistDraft(draft: QuizDraft): Promise<SaveOutcome> {
  try {
    await saveDraft(draft);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Could not save this quiz.",
    };
  }
}

export type AutosaveState = {
  /** Wall-clock time of the last successful write, or null before the first. */
  savedAt: number | null;
  saving: boolean;
  error: string | null;
  /** Consecutive failures — used to distinguish a blip from a broken store. */
  failureCount: number;
  /** Force a write now (the explicit Save button). */
  saveNow: () => Promise<void>;
};

/**
 * useDraftAutosave — keeps the stored copy in step with the editor.
 *
 * Reliability comes first here: every edit is persisted shortly after typing
 * stops, so a refresh, a crash or a mis-click can't lose work. The explicit
 * Save button stays as a "do it now" affordance rather than being the only
 * path to durability.
 *
 * Opening a different draft (new id) is treated as already-saved, so simply
 * loading something never rewrites it.
 */
export function useDraftAutosave(draft: QuizDraft): AutosaveState {
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [failureCount, setFailureCount] = useState(0);

  // Revision of the last write, plus the id it belongs to. Both start empty on
  // purpose: the first draft we ever see is treated as already saved, whatever
  // React did with the initializer (StrictMode runs it twice, so the state's
  // `updatedAt` is not necessarily the one a ref captured during render).
  const written = useRef<number | null>(null);
  const currentId = useRef<string | null>(null);
  const latest = useRef(draft);
  const persistRef = useRef<(() => Promise<void>) | null>(null);

  useEffect(() => {
    latest.current = draft;

    // First sight of a draft, or a different one opened: adopt its timestamp so
    // merely loading something never rewrites it. The same timestamp seeds the
    // "last saved" readout, so an opened draft doesn't claim it was never saved.
    if (currentId.current !== draft.id || written.current === null) {
      currentId.current = draft.id;
      written.current = draft.updatedAt;
      setSavedAt(draft.updatedAt);
      return;
    }
    if (draft.updatedAt === written.current) return;

    const timer = window.setTimeout(() => {
      void persistRef.current?.();
    }, AUTOSAVE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [draft]);

  // One-time bootstrap: bring drafts written by earlier versions into the
  // database, lift any inline images into the asset store, then ask for storage
  // that won't be evicted under pressure. Silent by design — the persistence
  // answer is surfaced in the UI, and a failed migration leaves data untouched.
  useEffect(() => {
    void (async () => {
      try {
        await migrateLegacyDrafts();
        await migrateInlineImages();
      } catch {
        // Original drafts stay in localStorage for the next attempt.
      }
      await requestPersistence();
    })();
  }, []);

  const persist = useCallback(async () => {
    const current = latest.current;
    setSaving(true);
    const outcome = await persistDraft(current);
    if (outcome.ok) {
      written.current = current.updatedAt;
      setSavedAt(Date.now());
      setError(null);
      setFailureCount(0);
    } else {
      setError(outcome.message);
      setFailureCount((count) => count + 1);
    }
    setSaving(false);
  }, []);

  // The debounced save reaches the callback through a ref, so the effect above
  // depends on the draft alone and never re-arms on an unrelated render.
  useEffect(() => {
    persistRef.current = persist;
  }, [persist]);

  return { savedAt, saving, error, failureCount, saveNow: persist };
}
