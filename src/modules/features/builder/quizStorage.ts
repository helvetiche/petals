import type { QuizDraft, QuizQuestion } from "@/modules/core/types";
import { uid } from "./quizIds";
import { QUIZ_LIMITS, truncateText } from "./quizValidation";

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
      next.push({
        id: uid("ans"),
        text: truncateText(item, QUIZ_LIMITS.option),
      });
    } else if (
      item &&
      typeof item === "object" &&
      typeof item.text === "string"
    ) {
      next.push({
        id: typeof item.id === "string" && item.id ? item.id : uid("ans"),
        text: truncateText(item.text, QUIZ_LIMITS.option),
      });
    }
    if (next.length >= QUIZ_LIMITS.optionsPerQuestion) break;
  }
  return next.length > 0 ? next : [{ id: uid("ans"), text: "" }];
}

function sanitizeQuestion(q: QuizQuestion): QuizQuestion {
  const base = {
    prompt: truncateText(q.prompt, QUIZ_LIMITS.prompt),
    description: truncateText(
      (q as { description?: unknown }).description,
      QUIZ_LIMITS.description,
    ),
    explanation: truncateText(
      (q as { explanation?: unknown }).explanation,
      QUIZ_LIMITS.explanation,
    ),
    points:
      typeof q.points === "number" && Number.isFinite(q.points)
        ? Math.max(0, Math.min(1000, Math.round(q.points)))
        : 0,
  };
  switch (q.type) {
    case "multiple-choice":
      return {
        ...q,
        ...base,
        options: Array.isArray(q.options)
          ? q.options.slice(0, QUIZ_LIMITS.optionsPerQuestion).map((o) => ({
              id: typeof o.id === "string" ? o.id.slice(0, 64) : uid("opt"),
              text: truncateText(o.text, QUIZ_LIMITS.option),
            }))
          : [],
      };
    case "identification":
      return {
        ...q,
        ...base,
        acceptedAnswers: normalizeAcceptedAnswers(
          (q as { acceptedAnswers?: unknown }).acceptedAnswers,
        ),
      };
    case "matching":
      return {
        ...q,
        ...base,
        pairs: Array.isArray(q.pairs)
          ? q.pairs.slice(0, QUIZ_LIMITS.pairsPerQuestion).map((p) => ({
              id: typeof p.id === "string" ? p.id.slice(0, 64) : uid("pair"),
              left: truncateText(p.left, QUIZ_LIMITS.option),
              right: truncateText(p.right, QUIZ_LIMITS.option),
            }))
          : [],
      };
    default:
      return { ...q, ...base };
  }
}

function coerceDrafts(value: unknown): QuizDraft[] {
  if (!Array.isArray(value)) return [];
  return (value as QuizDraft[])
    .slice(0, QUIZ_LIMITS.drafts)
    .map((d) => ({
      ...d,
      id: typeof d.id === "string" ? d.id.slice(0, 64) : uid("quiz"),
      title: truncateText(d.title, QUIZ_LIMITS.title),
      description: truncateText(d.description, QUIZ_LIMITS.description),
      questions: Array.isArray(d.questions)
        ? d.questions
            .slice(0, QUIZ_LIMITS.questionsPerQuiz)
            .map((q) =>
              q?.type === "identification"
                ? sanitizeQuestion({
                    ...q,
                    acceptedAnswers: normalizeAcceptedAnswers(
                      (q as { acceptedAnswers?: unknown }).acceptedAnswers,
                    ),
                  } as QuizQuestion)
                : q && typeof q === "object" && "type" in q
                  ? sanitizeQuestion(q as QuizQuestion)
                  : q,
            )
        : [],
    }));
}

export function loadQuizDrafts(): QuizDraft[] {
  try {
    // Guard against a multi-MB hostile value before JSON.parse.
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      if (raw.length > 500_000) return [];
      const parsed = JSON.parse(raw) as unknown;
      return Array.isArray(parsed) ? coerceDrafts(parsed) : [];
    }
    // One-time migration: legacy unversioned key → :v1, tolerating the
    // pre-v1 string[] answer shape. v1 wins once it exists so a cleared
    // shelf is never resurrected from legacy data.
    const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!legacyRaw) return [];
    if (legacyRaw.length > 500_000) return [];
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
  const [sanitized] = coerceDrafts([
    { ...draft, updatedAt: Date.now() },
  ]);
  const next = sanitized ?? { ...draft, updatedAt: Date.now() };
  try {
    const prev = loadQuizDrafts();
    const idx = prev.findIndex((d) => d.id === next.id);
    const merged =
      idx >= 0
        ? prev.map((d, i) => (i === idx ? next : d))
        : [next, ...prev].slice(0, QUIZ_LIMITS.drafts);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    return merged;
  } catch {
    return [next];
  }
}
