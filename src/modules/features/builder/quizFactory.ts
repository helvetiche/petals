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
        acceptedAnswers: [""],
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
      return q.acceptedAnswers.some((a) => a.trim());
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

const STORAGE_KEY = "petals:quiz-drafts";

export function loadQuizDrafts(): QuizDraft[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as QuizDraft[];
    return Array.isArray(parsed) ? parsed : [];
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
