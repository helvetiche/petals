import type {
  ChoiceOption,
  MatchingPair,
  QuestionType,
  QuizDraft,
  QuizQuestion,
} from "@/modules/core/types";

export function uid(prefix = "q"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

function blankOptions(): ChoiceOption[] {
  return [
    { id: uid("opt"), text: "" },
    { id: uid("opt"), text: "" },
    { id: uid("opt"), text: "" },
    { id: uid("opt"), text: "" },
  ];
}

function blankPairs(): MatchingPair[] {
  return [
    { id: uid("pair"), left: "", right: "" },
    { id: uid("pair"), left: "", right: "" },
    { id: uid("pair"), left: "", right: "" },
  ];
}

export function createQuestion(type: QuestionType): QuizQuestion {
  const id = uid("q");
  const base = { id, prompt: "", description: "", points: 1, explanation: "" };
  switch (type) {
    case "multiple-choice": {
      const options = blankOptions();
      return {
        ...base,
        type: "multiple-choice",
        options,
        correctOptionId: null,
      };
    }
    case "identification":
      return {
        ...base,
        type: "identification",
        acceptedAnswers: [{ id: uid("ans"), text: "" }],
        caseSensitive: false,
      };
    case "true-false":
      return { ...base, type: "true-false", correctAnswer: null };
    case "matching":
      return { ...base, type: "matching", pairs: blankPairs() };
  }
}

export function createQuizDraft(): QuizDraft {
  const now = Date.now();
  return {
    id: uid("quiz"),
    title: "Untitled garden quiz",
    description: "",
    questions: [createQuestion("multiple-choice")],
    createdAt: now,
    updatedAt: now,
  };
}

export function questionLabel(type: QuestionType): string {
  switch (type) {
    case "multiple-choice":
      return "Multiple choice";
    case "identification":
      return "Identification";
    case "true-false":
      return "True or False";
    case "matching":
      return "Matching";
  }
}

/** A question counts as complete when a learner could actually answer it. */
export function isQuestionComplete(q: QuizQuestion): boolean {
  if (!q.prompt.trim()) return false;
  switch (q.type) {
    case "multiple-choice": {
      const filled = q.options.filter((o) => o.text.trim());
      return filled.length >= 2 && q.correctOptionId !== null;
    }
    case "identification":
      return q.acceptedAnswers.some((a) => a.text.trim());
    case "true-false":
      return q.correctAnswer !== null;
    case "matching": {
      const filled = q.pairs.filter((p) => p.left.trim() && p.right.trim());
      return filled.length >= 2;
    }
  }
}

export function quizTotals(draft: QuizDraft): {
  totalPoints: number;
  complete: number;
} {
  return {
    totalPoints: draft.questions.reduce(
      (sum, q) => sum + (Number.isFinite(q.points) ? q.points : 0),
      0,
    ),
    complete: draft.questions.filter(isQuestionComplete).length,
  };
}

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
