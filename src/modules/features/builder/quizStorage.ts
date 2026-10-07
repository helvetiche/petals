import type { QuizDraft } from "@/modules/core/types";
import { uid } from "./quizIds";

const STORAGE_KEY = "petals:quiz-drafts:v1";
const LEGACY_STORAGE_KEY = "petals:quiz-drafts";

type StoredAnswer = string | { id?: unknown; text?: unknown };

function normalizeAcceptedAnswers(
  value: unknown,
): { id: string; text: string }[] {
  if (!Array.isArray(value)) return [{ id: uid("ans"), text: "" }];
  const next: { id: string; text: string }[] = [];
  for (const item of value as StoredAnswer[]) {
    if (typeof item === "string") {
      next.push({ id: uid("ans"), text: item });
    } else if (
      item &&
      typeof item === "object" &&
      typeof item.text === "string"
    ) {
      next.push({
        id: typeof item.id === "string" && item.id ? item.id : uid("ans"),
        text: item.text,
      });
    }
  }
  return next.length > 0 ? next : [{ id: uid("ans"), text: "" }];
}

function coerceDrafts(value: unknown): QuizDraft[] {
  if (!Array.isArray(value)) return [];
  return (value as QuizDraft[]).map((d) => ({
    ...d,
    questions: Array.isArray(d.questions)
      ? d.questions.map((q) =>
          q?.type === "identification"
            ? {
                ...q,
                acceptedAnswers: normalizeAcceptedAnswers(
                  (q as { acceptedAnswers?: unknown }).acceptedAnswers,
                ),
              }
            : q,
        )
      : [],
  }));
}

export function loadQuizDrafts(): QuizDraft[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw) as unknown;
      return Array.isArray(parsed) ? coerceDrafts(parsed) : [];
    }
    // One-time migration: legacy unversioned key → :v1, tolerating the
    // pre-v1 string[] answer shape. v1 wins once it exists so a cleared
    // shelf is never resurrected from legacy data.
    const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!legacyRaw) return [];
    const parsed = JSON.parse(legacyRaw) as unknown;
    const migrated = Array.isArray(parsed) ? coerceDrafts(parsed) : [];
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // Best-effort migration; callers still get the in-memory drafts.
    }
    return migrated;
  } catch {
    return [];
  }
}

export function persistQuizDraft(draft: QuizDraft): QuizDraft[] {
  const next = { ...draft, updatedAt: Date.now() };
  try {
    const prev = loadQuizDrafts();
    const idx = prev.findIndex((d) => d.id === next.id);
    const merged =
      idx >= 0
        ? prev.map((d, i) => (i === idx ? next : d))
        : [next, ...prev].slice(0, 20);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    return merged;
  } catch {
    return [next];
  }
}
